# Publication Snapshot, Audit Trail & Dynamic Competition Rules Implementation

Dokumen ini mencatat implementasi Work Package 1–5 pada repository `gadjahmadaSwimming`: pengaturan aturan kompetisi dinamis oleh `SUPER_ADMIN`, tabel audit `ResultAuditLog`, sistem **Publication Snapshot** berversi dengan workflow approval, portal **Klasemen Publik tanpa login**, serta keselarasan 100% antara Web Publik dan Buku Hasil PDF.

---

## 1. Perubahan Skema & Migrasi Database

Migrasi aditif dan *backward-compatible*:
- File: `prisma/migrations/20261227222000_add_competition_rules_audit_publication/migration.sql`
- Perubahan pada `event_config` (`EventConfig`):
  - `quorum_enabled` (`BOOLEAN`, default `true`)
  - `quorum_min_participants` (`INTEGER`, default `4` — menjaga kompatibilitas penuh dengan aturan awal sebelum diubah `SUPER_ADMIN`)
  - `include_dq_in_quorum` (`BOOLEAN`, default `true`)
  - `rules_updated_by` (`UUID`, nullable) & `rules_updated_at` (`TIMESTAMP`, nullable)
- Tabel baru:
  - `ResultAuditLog`: tabel audit *append-only* mencatat `race_result_id`, `category_id`, `actor_id`, `actor_role`, `action_type`, `old_value_json`, `new_value_json`, `reason`, `created_at`.
  - `Publication`, `PublicationVersion`, `PublicationSnapshot`, `PublicationApproval`, `PublicationArtifact`.
  - **PostgreSQL Partial Unique Index**: `uq_one_published_per_publication ON "PublicationVersion"(publication_id) WHERE "status" = 'PUBLISHED'` menjamin hanya satu versi `PUBLISHED` aktif per publikasi.

---

## 2. Aturan Kuorum & Perlakuan Status Lomba

Satu sumber konfigurasi dibaca melalui `lib/competitionRules.ts` (`getCompetitionRules()` → `toMedalTallyOptions()`) dan dipakai seragam oleh `computeMedalTally`, `computeDetailedStandings`, `lib/standingsService.ts`, `app/api/export/medals/route.ts`, `app/api/admin/hasil-acara/export/route.ts`, serta `lib/publicationService.ts`:

| Status Peserta | Dihitung dalam Kuorum? | Berhak Medali Kompetitif? |
| :--- | :---: | :---: |
| `NO` (Sah, waktu centiseconds valid > 0) | Ya | Ya (Rank 1–3, tie `1, 1, 3`) |
| `DQ` (Diskualifikasi) | Mengikuti `include_dq_in_quorum` (`true`/`false`) | **Tidak pernah** |
| `DNS` (Did Not Start) | **Tidak pernah** | **Tidak pernah** |
| `SP` (Sparing Partner) | **Tidak pernah** | **Tidak pernah** |

- Jika `quorum_enabled = false`, seluruh nomor final tetap memproduksi medali tanpa batas minimum peserta.
- Salinan aturan aktif (`rules_snapshot_json`) dibekukan di `PublicationSnapshot` saat draft dibuat, sehingga perubahan aturan kompetisi di masa depan **tidak pernah mengubah** angka publikasi yang sudah diterbitkan.

---

## 3. API & Kontrol Keamanan

### Endpoint Khusus `SUPER_ADMIN` (JWT + `user.role === 'SUPER_ADMIN'`)
- `GET/PUT /api/superadmin/competition-rules`: Membaca & memperbarui aturan kuorum secara atomik, menulis `ResultAuditLog(COMPETITION_RULES_UPDATED)`, dan menginvalidasi cache klasemen.
- `GET /api/superadmin/audit-logs`: Membaca `ResultAuditLog` (*read-only*; tidak ada endpoint `PUT`/`DELETE` agar audit trail tidak dapat dimodifikasi pengguna).
- `GET/POST /api/superadmin/publications`: Melihat riwayat versi publikasi, mendeteksi *operational drift* lewat perbandingan `source_fingerprint`, dan membuat versi `DRAFT` baru (tidak pernah menerbitkan otomatis).
- `POST /api/superadmin/publications/[versionId]/transition`: Menjalankan workflow `DRAFT` → `IN_REVIEW` → `PUBLISHED` (atau `REQUEST_CHANGES` kembali ke `DRAFT`), memverifikasi checksum `SHA-256` payload sebelum rilis, dan otomatis menandai versi `PUBLISHED` lama menjadi `SUPERSEDED` dalam satu transaksi.

### Endpoint & Portal Publik Tanpa Login
- `proxy.ts` membuka `/klasemen` dan `/api/public/publications` tanpa login, sementara `/api/standings` tetap terproteksi autentikasi.
- `GET /api/public/publications/[slug]` (mendukung `?version=<n>` untuk arsip `SUPERSEDED`):
  - Hanya mengembalikan snapshot berstatus `PUBLISHED` atau `SUPERSEDED`. Versi `DRAFT`/`IN_REVIEW` mengembalikan `404`.
  - Seluruh UUID internal (`athleteId`, `categoryId`) disanitasi menjadi kunci opak (`ath-1`, `ev-1`) melalui `sanitizeStandingsForPublic()` tanpa field pribadi/kontak.
  - Memverifikasi checksum `payload_sha256` secara langsung.

---

## 4. Antarmuka Pengguna & Konsistensi PDF

- **Superadmin UI (`app/superadmin/pengaturan-kompetisi/page.tsx`)** terdaftar di `components/SidebarSuperadmin.tsx` (*Aturan & Publikasi*):
  - Tab **Aturan Kompetisi**: toggle kuorum, batas minimum peserta, toggle DQ dalam kuorum, dan input alasan audit.
  - Tab **Publikasi Snapshot**: indikator drift operasional, tombol *Buat Draft Snapshot*, workflow *Ajukan Review* → *Setujui & Terbitkan* (`ConfirmDialog`), arsip versi beserta checksum SHA-256, dan tombol unduh PDF per versi.
  - Tab **Audit Trail**: tabel read-only `ResultAuditLog`.
- **Portal Publik (`app/klasemen/page.tsx`)**:
  - Membaca langsung dari `/api/public/publications/gsc-2026` tanpa login.
  - Menyediakan pemilih arsip versi (`PUBLISHED` & `SUPERSEDED`), spanduk penanda arsip, `<KlasemenPanel snapshotOverride={...} />` (Instansi, Individu, Estafet + Side Drawer Kontingen), serta tombol **Unduh Buku Hasil PDF** yang memanggil `generateBukuHasilPdfFromSnapshot` dari payload snapshot yang sama persis.

---

## 5. Integrasi Audit Trail pada Mutasi Hasil
- `PATCH /api/admin/hasil-acara/result/[id]` mencatat `TIME_REVISED` / `STATUS_CHANGED` / `RESULT_REVISED` ke `ResultAuditLog` secara atomik dan menginvalidasi cache klasemen.
- `PATCH /api/admin/hasil-acara/category/[id]/curate` mencatat `CATEGORY_CURATED`, `CATEGORY_FINALIZED`, dan `FINAL_ANNULLED` (saat `REVERT` dari status final) ke `ResultAuditLog` secara atomik dan menginvalidasi cache klasemen.

---

## 6. Pengujian & Validasi
- `tests/publicationAndRules.test.ts`: Menguji aturan kuorum dinamis (`quorum_enabled`, `min_participants`, `include_dq_in_quorum`), sanitasi UUID publik, isolasi role `SUPER_ADMIN` (`401`/`403` untuk `ADMIN`/`MANAGER`/`REFEREE`), penulisan `ResultAuditLog`, larangan publikasi langsung dari `DRAFT` (`409`), larangan kebocoran `DRAFT`/`IN_REVIEW` (`404`), imutabilitas snapshot `v1` setelah aturan berubah, transisi `v1 -> SUPERSEDED` saat `v2 -> PUBLISHED`, dan penolakan mutasi versi terbit (`409`).
- Seluruh suite regresi (`tests/*.test.ts`), `npx tsc --noEmit`, ESLint, `npx playwright test`, dan `npm run build` dijalankan setelah edit terakhir.
