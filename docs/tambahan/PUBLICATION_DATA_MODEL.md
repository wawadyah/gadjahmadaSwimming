# Publication Data Model — Skema Konseptual Snapshot, Versioning & Audit

Dokumen ini merancang model data konseptual untuk mendukung **Publication Snapshot**, **Versioning Buku Hasil**, **Histori Persetujuan**, **Artefak PDF**, dan **Audit Trail Perubahan Hasil** yang terintegrasi rapi dengan skema Prisma PostgreSQL GSC 2026.

---

## 1. Diagram Relasi Entitas (ERD Konseptual)

```mermaid
erDiagram
  USER ||--o{ PUBLICATION_VERSION : creates
  USER ||--o{ PUBLICATION_APPROVAL : reviews
  USER ||--o{ RESULT_AUDIT_LOG : performs
  RACE_RESULT ||--o{ RESULT_AUDIT_LOG : has_history

  PUBLICATION ||--o{ PUBLICATION_VERSION : has_versions
  PUBLICATION_VERSION ||--|| PUBLICATION_SNAPSHOT : freezes
  PUBLICATION_VERSION ||--o{ PUBLICATION_APPROVAL : approval_trail
  PUBLICATION_VERSION ||--o{ PUBLICATION_ARTIFACT : produces_files
```

---

## 2. Siklus Hidup Status Versi Publikasi (*Lifecycle State Machine*)

```mermaid
stateDiagram-v2
  [*] --> DRAFT : Generate Draft Snapshot
  DRAFT --> IN_REVIEW : Submit for Review
  IN_REVIEW --> DRAFT : Request Changes
  IN_REVIEW --> PUBLISHED : SUPER_ADMIN Approve & Publish
  PUBLISHED --> SUPERSEDED : New Version Published (v+1)
  DRAFT --> ARCHIVED : Discard Unused Draft
```

- **Invarian Integritas**: Dalam satu `Publication` (misal `slug = "gsc-2026"`), **maksimal hanya satu** `PublicationVersion` yang boleh berstatus `PUBLISHED` pada satu waktu (ditegakkan melalui *partial unique index* di PostgreSQL: `WHERE status = 'PUBLISHED'`).

---

## 3. Desain Penyimpanan Snapshot yang Efisien (Tanpa Menggandakan DB Operasional)

Menggandakan seluruh tabel operasional (`Athlete`, `Registration`, `RaceHeat`, `RaceResult`) setiap kali menerbitkan versi baru akan memboroskan storage dan menyulitkan migrasi skema. Pendekatan yang efisien untuk skala kejuaraan renang (500–5.000 baris hasil):

1. Simpan satu payload JSON terstruktur (`JSONB` di PostgreSQL) di `PublicationSnapshot.payload_json` berisi hanya data publik siap-saji:
   - `metadata`: identitas kejuaraan, tanggal, versi, kuorum yang dipakai, jumlah kategori final.
   - `summary`: angka ringkasan partisipasi, total instansi, total medali, ringkasan DQ/DNS/SP.
   - `institution_rankings`: array klasemen instansi per jenjang (`SMA`, `PERGURUAN TINGGI`) lengkap dengan rincian medali individu & estafet.
   - `individual_rankings`: array klasemen individu terbaik per `(jenjang, gender)`.
   - `events`: array nomor lomba berurut (`event_number ASC`) berisi hasil per kategori jenjang, termasuk 4 anggota untuk tim estafet dan catatan DQ/DNS/SP.
2. Estimasi ukuran 1 snapshot penuh untuk ~1.000 hasil lomba: sekitar **250 KB – 600 KB** (sangat ringan bagi PostgreSQL `JSONB` yang otomatis terkompresi TOAST!).
3. Simpan `payload_sha256` (`CHAR(64)`) dan `source_data_fingerprint` agar sistem bisa langsung mendeteksi apakah data operasional final saat ini sudah berbeda dari snapshot terakhir yang diterbitkan.

---

## 4. Skema Konseptual (Prisma / PostgreSQL Compatible)

*(Catatan: Skema di bawah bersifat cetak biru desain konseptual, belum diterapkan ke `prisma/schema.prisma` selama tahap read-only ini.)*

```prisma
enum PublicationStatus {
  DRAFT
  IN_REVIEW
  PUBLISHED
  SUPERSEDED
  ARCHIVED
}

enum ApprovalAction {
  SUBMIT_REVIEW
  REQUEST_CHANGES
  APPROVE_PUBLISH
  SUPERSEDE
}

enum ArtifactFormat {
  PDF
  EXCEL
}

model Publication {
  id          String               @id @default(uuid()) @db.Uuid
  public_slug String               @unique @db.VarChar(120) // contoh sintetis: "gsc-2026"
  title       String               @db.VarChar(200)
  created_by  String               @db.Uuid
  created_at  DateTime             @default(now())
  updated_at  DateTime             @updatedAt

  versions    PublicationVersion[]
}

model PublicationVersion {
  id                 String             @id @default(uuid()) @db.Uuid
  publication_id     String             @db.Uuid
  version_number     Int                // 1, 2, 3, ...
  publication_code   String             @unique @db.VarChar(64) // contoh: "PUB-2026-V1"
  status             PublicationStatus  @default(DRAFT)
  release_notes      String?            @db.Text
  created_by         String             @db.Uuid
  published_by       String?            @db.Uuid
  published_at       DateTime?
  superseded_at      DateTime?
  created_at         DateTime           @default(now())

  publication        Publication        @relation(fields: [publication_id], references: [id], onDelete: Restrict)
  snapshot           PublicationSnapshot?
  approvals          PublicationApproval[]
  artifacts          PublicationArtifact[]

  @@unique([publication_id, version_number])
  @@index([publication_id, status])
  // SQL migration tambahan:
  // CREATE UNIQUE INDEX uq_one_published_per_publication
  //   ON "PublicationVersion"(publication_id) WHERE status = 'PUBLISHED';
}

model PublicationSnapshot {
  id                      String             @id @default(uuid()) @db.Uuid
  publication_version_id  String             @unique @db.Uuid
  schema_version          Int                @default(1)
  quorum_min_participants Int                // Mencatat aturan kuorum saat snapshot dibuat
  payload_json            Json               // JSONB terkompresi TOAST; sumber tunggal Web & PDF
  payload_sha256          String             @db.Char(64)
  source_fingerprint      String             @db.Char(64) // Hash deterministik dari hasil final operasional
  generated_at            DateTime           @default(now())

  version                 PublicationVersion @relation(fields: [publication_version_id], references: [id], onDelete: Restrict)
}

model PublicationApproval {
  id                     String             @id @default(uuid()) @db.Uuid
  publication_version_id String             @db.Uuid
  actor_id               String             @db.Uuid
  action                 ApprovalAction
  notes                  String?            @db.Text
  created_at             DateTime           @default(now())

  version                PublicationVersion @relation(fields: [publication_version_id], references: [id], onDelete: Restrict)

  @@index([publication_version_id, created_at])
}

model PublicationArtifact {
  id                     String             @id @default(uuid()) @db.Uuid
  publication_version_id String             @db.Uuid
  format                 ArtifactFormat     // PDF atau EXCEL
  storage_path           String             @db.VarChar(500)
  file_size_bytes        Int
  file_sha256            String             @db.Char(64)
  generated_by           String             @db.Uuid
  generated_at           DateTime           @default(now())

  version                PublicationVersion @relation(fields: [publication_version_id], references: [id], onDelete: Restrict)

  @@unique([publication_version_id, format])
}

model ResultAuditLog {
  id             String   @id @default(uuid()) @db.Uuid
  race_result_id String   @db.Uuid
  category_id    String   @db.Uuid
  actor_id       String   @db.Uuid
  action_type    String   @db.VarChar(50) // "TIME_REVISED", "STATUS_CHANGED", "FINAL_ANNULLED"
  old_value_json Json?
  new_value_json Json?
  reason         String   @db.Text
  created_at     DateTime @default(now())

  @@index([category_id, created_at])
  @@index([race_result_id, created_at])
}
```

---

## 5. Integritas & Keamanan Relasi
- **Proteksi Penghapusan (`onDelete: Restrict`)**: Mencegah arsip versi terbit atau histori persetujuan terhapus secara tidak sengaja melalui cascade delete.
- **Immutability Enforcement**: Service backend wajib menolak operasi `UPDATE` pada `PublicationSnapshot` apabila `PublicationVersion.status` sudah `PUBLISHED` atau `SUPERSEDED`.
- **Deteksi Stale Publication**: Dengan membandingkan `PublicationSnapshot.source_fingerprint` milik versi `PUBLISHED` aktif terhadap fingerprint hasil final operasional saat ini, sistem dapat otomatis memberi notifikasi kepada `SUPER_ADMIN` jika terdapat revisi hasil resmi yang belum dipublikasikan ke Buku Hasil versi baru.
