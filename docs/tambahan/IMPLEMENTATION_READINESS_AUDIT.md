# Implementation Readiness Audit — Validasi Blueprint vs Codebase Aktual GSC 2026

Dokumen ini memvalidasi 10 cetak biru di `docs/tambahan/` terhadap kondisi aktual repository `gadjahmadaSwimming` (branch `daffa`, Next.js 16.2.6, React 19.2.4, TypeScript 5.9, Prisma 7, PostgreSQL). Audit ini bersifat **read-only** tanpa mengubah kode sumber maupun skema database.

---

## 1. Existing Architecture Assessment

Codebase GSC 2026 sudah memiliki fondasi domain yang cukup matang dan teruji (72 unit/integration test + 3 Playwright E2E), sehingga sebagian besar algoritma inti dari script Python **tidak perlu ditulis ulang dari nol**:

- **Pure Domain Libraries (`lib/`)**: Proyek telah memisahkan logika murni ke `lib/ranking.ts`, `lib/medalTally.ts`, `lib/formatInstitution.ts`, `lib/heatSeeding.ts`, `lib/raceResultMapper.ts`, `lib/eventStatus.ts`, dan `lib/relayTeam.ts`.
- **Authentication & Authorization**: Seluruh endpoint sensitif memakai JWT (`lib/jwt.ts` + `lib/athleteAuth.ts:resolveRequestUser`) dengan 4 role (`SUPER_ADMIN`, `ADMIN`, `MANAGER`, `REFEREE`) di `prisma/schema.prisma:57-62`, ditambah `proxy.ts` sebagai gerbang autentikasi tingkat routing.
- **Database Integrity**: Relasi individu (`Registration`), estafet (`RelayTeam`, `RelayTeamMember`, `RelayPayment`), buku acara/hasil (`EventBook`), dan hasil lomba (`RaceResult` dengan CHECK constraint `registration_id` XOR `relay_team_id`) sudah tersedia melalui 17 migrasi Prisma.
- **Frontend UI Foundation**: Komponen reusable Admin (`components/admin/ui/*`), overlay accessible (`AppDialog`, `ConfirmDialog`, `BottomSheet`), dan sidebar per role (`SidebarSuperadmin.tsx`, `SidebarAdmin.tsx`, `Sidebar.tsx`, `SidebarWasit.tsx`) sudah beroperasi.

**Kelemahan utama yang ditemukan**: terdapat duplikasi logika pengurutan waktu berbasis string (`localeCompare`) di beberapa endpoint `hasil-acara`, ketidaksinkronan filter `EventBook.is_final` pada ekspor medali, aturan kuorum yang masih *hardcoded*, tidak adanya `ResultAuditLog`, serta belum tersedianya modul Analytics `SUPER_ADMIN` dan sistem Publication Snapshot.

---

## 2. Blueprint vs Codebase Comparison

| Area / Fitur Blueprint | Status | Bukti di Codebase Aktual | Ringkasan Celah |
| :--- | :---: | :--- | :--- |
| **Normalisasi Instansi (`INSTITUTION_MAP`, `TYPO_MAP`, `SCHOOL_PREFIXES`)** | `IMPLEMENTED` | `lib/formatInstitution.ts`, `tests/formatInstitution.test.ts` | Sudah murni, deterministik, berbatas kata (`\b`), dan teruji. Opsi tabel alias DB opsional di fase lanjut. |
| **Heat & Lane Seeding (Aturan Renang Resmi)** | `IMPLEMENTED` | `lib/heatSeeding.ts` (`assignOfficialHeatsAndLanes`), `tests/heatSeeding.test.ts` | Sudah menempatkan tercepat di heat terakhir, lintasan tengah-ke-luar (`4,5,3,6,2,7,1,8`), dan minimal 3 perenang di Heat 1. |
| **Parsing Waktu Renang (Integer Centiseconds) & Ranking (`1, 1, 3`)** | `PARTIALLY IMPLEMENTED` / `CONFLICT DETECTED` | Benar di `lib/ranking.ts`; **Konflik** di `app/api/admin/hasil-acara/export/route.ts:95-110` & `category/[id]/route.ts:28,214` | Mesin murni `lib/ranking.ts` sudah benar, tetapi dua endpoint `hasil-acara` masih memakai `localeCompare` string dan `idx + 1` tanpa shared ranking. |
| **Perhitungan Medali (`Best Institution` & `Best Swimmer`)** | `PARTIALLY IMPLEMENTED` / `CONFLICT DETECTED` | `lib/medalTally.ts` (`computeMedalTally`), `app/api/export/medals/route.ts`, `tests/medalDeduplication.test.ts` | Logika deduplikasi estafet & prioritas Emas→Perak→Perunggu sudah ada, namun kuorum masih hardcoded `<= 3` (`>= 4`) dan `export/medals/route.ts` belum memfilter `EventBook.is_final = true`. |
| **Aturan Kompetisi Dinamis per Tahun (Kuorum Aktif/Nonaktif, Minimal Peserta, Aturan Lomba)** | `NOT IMPLEMENTED` | `prisma/schema.prisma:321-333` (`EventConfig`), `app/api/event-config/route.ts` | `EventConfig` belum menyimpan pengaturan kuorum/aturan lomba, dan masih ada `HACK` override `registration_close` di `event-config/route.ts:36`. |
| **`EventBook` (`RESULT_BOOK`) & Status `is_final`** | `PARTIALLY IMPLEMENTED` / `CONFLICT DETECTED` | `prisma/schema.prisma:335-350`, `app/api/admin/hasil-acara/category/[id]/curate/route.ts` | Model & aksi `CURATE`/`FINALIZE`/`REVERT` sudah ada, tetapi `curate/route.ts` hanya memperbarui 1 `categoryId` tanpa menyinkronkan kategori saudara (`SMA`/`PT`) pada `event_number_id` yang sama. |
| **`ResultAuditLog` & Histori Revisi Hasil** | `NOT IMPLEMENTED` | `app/api/admin/hasil-acara/result/[id]/route.ts` (hanya kolom `original_time`) | Tidak ada tabel audit *append-only*, tidak mencatat aktor/alasan revisi, dan tidak ada penjaga revisi pasca-`is_final`. |
| **Role `SUPER_ADMIN` & Authorization** | `PARTIALLY IMPLEMENTED` | `prisma/schema.prisma:57-62`, `proxy.ts:60`, `components/SidebarSuperadmin.tsx` | Role dan middleware UI sudah ada; belum ada route `/superadmin/analytics` maupun `/api/superadmin/analytics/*`. |
| **API & UI GSC Analytics (`SUPER_ADMIN` Only)** | `NOT IMPLEMENTED` | Tidak ada route di `app/api/superadmin/` maupun `app/superadmin/` | Modul baru penuh; dapat langsung memanggil ulang `lib/medalTally.ts` & `lib/ranking.ts`. |
| **Cache Strategy & Invalidation** | `NOT IMPLEMENTED` | Seluruh endpoint memakai query Prisma langsung (`force-dynamic`) | Perlu strategi hybrid: agregasi *on-demand* + cache tag `gsc-analytics` dengan invalidasi saat `finalize`/`revise`/`annul`. |
| **`Publication`, `PublicationVersion`, `PublicationSnapshot`, `PublicationApproval`, `PublicationArtifact`** | `NOT IMPLEMENTED` | Belum ada di `prisma/schema.prisma` | Memerlukan migrasi skema baru sesuai `PUBLICATION_DATA_MODEL.md`. |
| **PDF Generation Buku Hasil** | `NEEDS REFACTORING` | `jsPDF` + `jspdf-autotable` client-side di `app/admin/hasil-acara/page.tsx` & `buku-acara/page.tsx` | Saat ini PDF di-render di browser dari state UI, belum deterministik dari `PublicationSnapshot` server-side. |
| **Public Publication Endpoints & Web Portal (Tanpa Login)** | `NOT IMPLEMENTED` | `proxy.ts:3` (`PUBLIC_ROUTES` belum memuat `/buku-hasil` atau `/api/public/*`); `app/api/event-book/route.ts` & `app/api/results/route.ts` untuk internal | Perlu endpoint publik read-only yang hanya meloloskan status `PUBLISHED`/`SUPERSEDED` tanpa data sensitif. |
| **Frontend Reusable Components** | `IMPLEMENTED` | `components/admin/ui/*`, `components/ui/overlays/*`, `components/ui/loading/*` | Dapat langsung digunakan ulang untuk UI Analytics, Pengaturan Aturan Superadmin, dan Manajemen Publikasi. |

---

## 3. Existing Feature Inventory (Wajib Digunakan Kembali)

Agar tidak terjadi duplikasi business logic, implementasi nanti **wajib menggunakan kembali** modul berikut:
1. **`lib/ranking.ts`**: `parseSwimTimeToCentiseconds`, `resolveRaceStatus`, `normalizeJenjangGroup`, `computeRaceRankings` — satu-satunya mesin kalkulasi waktu renang (integer centiseconds) dan peringkat kompetitif `1, 1, 3`.
2. **`lib/medalTally.ts`**: `computeMedalTally`, `deduplicateParticipantResults`, `isEstafetCategory`, `getParticipantDedupeKey` — satu-satunya mesin klasemen medali (hanya perlu diparameterisasi opsi aturan kuorum dari database).
3. **`lib/raceResultMapper.ts`**: `RACE_RESULT_PARTICIPANT_INCLUDE`, `mapRaceResultParticipant` — pembaca seragam hasil individu dan tim estafet 4 anggota.
4. **`lib/formatInstitution.ts`**: `normalizeInstitutionName` — normalisasi nama instansi kanonik.
5. **`lib/athleteAuth.ts` & `lib/jwt.ts`**: `resolveRequestUser` — otentikasi JWT server-side yang sudah bebas *header spoofing*.

---

## 4. Missing Components

1. **Superadmin Competition Rules Config**: Pengaturan aturan lomba per edisi/tahun yang hanya bisa diubah `SUPER_ADMIN` (`quorum_enabled`, `quorum_min_participants`, `include_dq_in_quorum`, `ranking_mode`).
2. **Audit Trail Tabel & Service (`ResultAuditLog`)**: Pencatatan wajib setiap perubahan `finish_time`, status `DQ`/`DNS`/`SP`, finalisasi, atau pembatalan hasil final.
3. **Modul GSC Analytics (`SUPER_ADMIN`)**:
   - Service agregasi dinamis berbasis `EventBook(RESULT_BOOK, is_final = true)` + cache invalidation.
   - API `/api/superadmin/analytics/{overview,institutions,athletes,events,audit-log}`.
   - Halaman UI `/superadmin/analytics` dan menu di `components/SidebarSuperadmin.tsx`.
4. **Sistem Publication Snapshot & Versioning**:
   - 5 model baru (`Publication`, `PublicationVersion`, `PublicationSnapshot`, `PublicationApproval`, `PublicationArtifact`) + *partial unique index* satu versi `PUBLISHED`.
   - Validator pra-publikasi (`lib/publicationValidator.ts`, adaptasi `compare.py`).
   - Generator PDF server-side dari `PublicationSnapshot` + penyimpanan arsip & SHA-256.
   - Portal web publik `/buku-hasil/[slug]` (dan `/buku-hasil/[slug]/v[n]`) + `/api/public/publications/[slug]`.

---

## 5. Logic Conflicts (Wajib Diselesaikan Sebelum Pengembangan)

| ID | Lokasi File | Konflik yang Ditemukan | Dampak | Solusi Aman |
| :--- | :--- | :--- | :--- | :--- |
| **C1** | `lib/medalTally.ts:129` | Kuorum di-hardcode `if (validParticipants.length <= 3) continue` (`>= 4`), berbeda dengan `baru.py` (`>= 3`) dan belum bisa dikonfigurasi per tahun. | Medali bisa hilang/berbeda jika tahun tertentu kuorum dinonaktifkan atau diubah menjadi minimal 3 peserta. | Tambahkan parameter `options: { quorumEnabled: boolean; minParticipants: number; countDqInQuorum?: boolean }` pada `computeMedalTally`, membaca nilai aktif dari konfigurasi Superadmin (default menjaga kompatibilitas test eksisting). |
| **C2** | `app/api/export/medals/route.ts:16-28` | Query medali hanya memeriksa `race_heats.status = 'FINISHED'` tanpa memeriksa `EventBook(type = RESULT_BOOK, is_final = true)`. | Hasil sementara yang belum disahkan ikut masuk klasemen medali ekspor. | Wajib filter kategori dengan `event_books: { some: { type: 'RESULT_BOOK', is_final: true } }` (dan dukung flag preview eksplisit jika memang dibutuhkan admin). |
| **C3** | `app/api/admin/hasil-acara/export/route.ts:95-110` & `category/[id]/route.ts:28,214` | Pengurutan waktu memakai `finish_time.localeCompare(...)` (string sort, bukan centiseconds), `export` memakai `rank = idx + 1` tanpa tie `1, 1, 3`, dan `category/[id]` fallback `rank_jenjang ?? idx + 1` memberi angka rank ke peserta `DQ`/`DNS`/`SP`. | Melanggar aturan resmi lomba renang (waktu `"9:59.00"` salah urut terhadap `"10:00.00"`, hasil seri tidak mendapat peringkat bersama, dan peserta DQ berpotensi mendapat angka rank). | Hapus `compareTime`/`localeCompare` lokal; gunakan sepenuhnya `parseSwimTimeToCentiseconds` dan `computeRaceRankings` dari `lib/ranking.ts` sesuai aturan resmi lomba renang (tanpa rumus spreadsheet). |
| **C4** | `app/api/admin/hasil-acara/category/[id]/curate/route.ts:78-94` | `PATCH .../curate` hanya meng-upsert `EventBook` untuk satu `categoryId`, padahal `category/[id]/route.ts:81-93` menggabungkan kategori saudara (`SMA` + `PERGURUAN_TINGGI`) dalam satu nomor lomba. | Kategori saudara bisa tertinggal berstatus `is_final = false` sehingga sebagian hasil menghilang dari Analytics dan Buku Hasil. | Saat `CURATE`/`FINALIZE`/`REVERT`, perbarui `EventBook(RESULT_BOOK)` secara atomik untuk seluruh kategori saudara yang berbagi `event_number_id` dalam satu transaksi Prisma. |
| **C5** | `app/api/event-config/route.ts:36` | Terdapat `// HACK: Force it closed for generation` yang selalu menimpa `registration_close = new Date('2024-01-01')`. | Nilai deadline yang disimpan Superadmin/Admin di database tertimpa setiap kali `GET /api/event-config` dipanggil. | Hapus *hack* override tersebut dan pisahkan endpoint/guard aturan kompetisi agar hanya `SUPER_ADMIN` yang dapat mengubah aturan kuorum dan ranking. |
| **C6** | `app/api/admin/hasil-acara/result/[id]/route.ts` | Tidak memvalidasi status `is_final`, tidak menerima `reason`, dan hanya menyimpan 1 kolom `original_time`. | Revisi hasil pasca-final tidak terlacak di audit trail dan tidak memicu invalidasi cache Analytics. | Wajibkan `reason` saat merevisi hasil final, tulis `ResultAuditLog` dalam transaksi, dan picu invalidasi cache Analytics. |
| **C7** | `proxy.ts:3` & `app/api/results/route.ts:6` | `PUBLIC_ROUTES` belum membuka `/buku-hasil` & `/api/public/*`; sebaliknya `GET /api/results` tidak membatasi status `is_final` atau role pemanggil. | Halaman publik Buku Hasil akan terblokir `401`, sedangkan `GET /api/results` berpotensi membocorkan hasil belum final ke user terautentikasi non-admin. | Daftarkan `/buku-hasil` dan `/api/public/publications` di `PUBLIC_ROUTES` (hanya baca snapshot `PUBLISHED`), dan perketat guard `GET /api/results`. |

---

## 6. Database Readiness

- **Siap Pakai**: `EventBook`, `RaceHeat`, `RaceResult` (dengan CHECK constraint `registration_id` vs `relay_team_id`), `RelayTeam`, `Registration`, `Athlete`, `EventConfig`, `User` (`Role.SUPER_ADMIN`).
- **Perlu Penambahan Migrasi (Tahap Implementasi Nanti)**:
  1. Perluasan `EventConfig` (atau tabel baru `CompetitionRuleConfig`) untuk menyimpan aturan lomba dinamis yang diatur `SUPER_ADMIN`: `quorum_enabled` (`Boolean`, default `true`), `quorum_min_participants` (`Int`, default `3` atau `4` sesuai keputusan), `include_dq_in_quorum` (`Boolean`, default `true`), `updated_by` (`UUID`).
  2. Tabel `ResultAuditLog` (append-only, berindeks `category_id`, `race_result_id`, `created_at`).
  3. 5 tabel publikasi: `Publication`, `PublicationVersion` (dengan partial unique index `uq_one_published_per_publication`), `PublicationSnapshot` (`JSONB` + `payload_sha256` + `source_fingerprint` + menyimpan salinan aturan kuorum yang berlaku saat publikasi), `PublicationApproval`, `PublicationArtifact`.

---

## 7. Security Readiness

- **Yang Sudah Kuat**: `resolveRequestUser(req)` (JWT-only, tanpa fallback secret), `Role.SUPER_ADMIN` sudah ada, `proxy.ts` sudah memeriksa prefix `/superadmin`.
- **Yang Harus Diperketat Sebelum Rilis Modul Baru**:
  1. **API Guard Eksplisit `SUPER_ADMIN`**: Jangan mengandalkan cookie `role` di `proxy.ts`; setiap route di `/api/superadmin/analytics/*`, `/api/superadmin/competition-rules`, dan `/api/superadmin/publications/*` wajib memverifikasi `resolveRequestUser(req)?.role === 'SUPER_ADMIN'` (`401`/`403`).
  2. **Isolasi Portal Publik**: `/api/public/publications/[slug]` hanya boleh mengembalikan `PublicationSnapshot.payload_json` milik versi `PUBLISHED` (atau `SUPERSEDED` jika nomor versi diminta eksplisit), mengembalikan `404` untuk `DRAFT`/`IN_REVIEW`, dan memastikan payload snapshot bebas PII (tanpa email, telepon, alamat, maupun user UUID).
  3. **Audit `GET /api/results`**: Pastikan endpoint lama tidak membocorkan hasil non-final kepada `MANAGER`.

---

## 8. Implementation Dependencies

```mermaid
flowchart TD
  D1["1. Rekonsiliasi Engine Waktu/Ranking & Parameterisasi Kuorum (lib/ranking.ts, lib/medalTally.ts)"]
  D2["2. Perbaikan Sinkronisasi EventBook Sibling + Hapus HACK EventConfig"]
  D3["3. Migrasi DB: Superadmin Competition Rules + ResultAuditLog"]
  D4["4. UI & API Pengaturan Aturan Lomba (SUPER_ADMIN)"]
  D5["5. Modul GSC Analytics API + Cache Invalidation + UI (SUPER_ADMIN)"]
  D6["6. Migrasi DB: Publication Snapshot, Versioning & Approval"]
  D7["7. Pre-Publication Validator + Snapshot Composer + Approval UI"]
  D8["8. Public Web Portal (/buku-hasil) + Server-Side PDF Artifact Generator"]

  D1 --> D2 --> D3 --> D4 --> D5
  D3 --> D6 --> D7 --> D8
  D5 --> D7
```

---

## 9. Risk Assessment

| Risiko | Tingkat | Mitigasi |
| :--- | :---: | :--- |
| Mengubah perilaku `lib/medalTally.ts` merusak 4 test eksisting di `tests/medalDeduplication.test.ts` | Tinggi | Pertahankan default parameter yang backward-compatible, lalu tambahkan test baru untuk skenario `quorumEnabled: false` dan `minParticipants: 3`. |
| Mengubah aturan kuorum di Superadmin mengubah angka Buku Hasil yang sudah terbit | Tinggi | **Analytics** selalu memakai aturan aktif terbaru secara dinamis, sedangkan **Buku Hasil (`PublicationSnapshot`)** membekukan angka medali sekaligus mencatat aturan kuorum yang dipakai saat diterbitkan; versi lama tidak pernah berubah. |
| Inkonsistensi ranking antara tab Hasil Acara, Analytics, dan Buku Hasil | Tinggi | Konsolidasikan seluruh kalkulasi waktu dan peringkat ke satu modul (`lib/ranking.ts` + `lib/medalTally.ts`) dan hapus semua `localeCompare` waktu. |
| Kebocoran draft Buku Hasil atau endpoint Analytics ke `ADMIN`/`MANAGER`/publik | Kritis | Uji otomatis `401`/`403` untuk semua role non-`SUPER_ADMIN` dan `404` untuk publikasi non-`PUBLISHED`. |
| Beban CPU/memori saat generasi PDF Buku Hasil | Sedang | Render PDF sekali di server pada tahap `Publish` (bukan per request pengunjung) dan simpan arsip PDF di storage dengan cache header `immutable`. |

---

## 10. Final Implementation Plan (Urutan Kerja Berdasarkan Dependensi Teknis)

1. **Work Package 1 — Konsolidasi Aturan Renang & Penghapusan Duplikasi Ranking**:
   - Refaktor `app/api/admin/hasil-acara/export/route.ts` dan `app/api/admin/hasil-acara/category/[id]/route.ts` agar memakai `parseSwimTimeToCentiseconds` dan `computeRaceRankings` dari `lib/ranking.ts` (hapus `localeCompare` waktu dan perbaikan fallback rank DQ/DNS/SP).
   - Perbaiki `app/api/export/medals/route.ts` agar memfilter `EventBook(type = RESULT_BOOK, is_final = true)`.
   - Sinkronkan `EventBook` untuk kategori saudara (`event_number_id`) di `app/api/admin/hasil-acara/category/[id]/curate/route.ts`.
   - Bersihkan `HACK` override `registration_close` di `app/api/event-config/route.ts`.
2. **Work Package 2 — Pengaturan Aturan Kompetisi `SUPER_ADMIN` & `ResultAuditLog`**:
   - Migrasi Prisma untuk kolom aturan kompetisi (`quorum_enabled`, `quorum_min_participants`, `include_dq_in_quorum`) dan tabel `ResultAuditLog`.
   - Parameterisasi `computeMedalTally(categories, ruleConfig)` agar membaca konfigurasi aturan dari database.
   - Tambahkan API khusus `SUPER_ADMIN` (`/api/superadmin/competition-rules`) dan UI pengaturan aturan di area Superadmin.
   - Integrasikan penulisan `ResultAuditLog` pada `PATCH /api/admin/hasil-acara/result/[id]` dan `curate/route.ts`.
3. **Work Package 3 — Modul GSC Analytics (Khusus `SUPER_ADMIN`)**:
   - Bangun `lib/analyticsService.ts` (menggunakan `lib/medalTally.ts` + `lib/ranking.ts` + aturan aktif) dengan strategi hybrid cache + invalidasi tag saat `finalize`/`revise`/`annul`.
   - Buat endpoint `/api/superadmin/analytics/{overview,institutions,athletes,events,audit-log}` dengan guard `resolveRequestUser(req)?.role === 'SUPER_ADMIN'`.
   - Buat halaman `/superadmin/analytics` dan tambahkan menu di `components/SidebarSuperadmin.tsx`.
   - Tulis integration test otorisasi (`401`/`403`/`200`) serta tes dinamika ranking saat hasil direvisi atau dibatalkan.
4. **Work Package 4 — Model Publication Snapshot, Validator & Workflow Persetujuan**:
   - Migrasi Prisma untuk `Publication`, `PublicationVersion` (+ partial unique index), `PublicationSnapshot`, `PublicationApproval`, dan `PublicationArtifact`.
   - Bangun `lib/publicationValidator.ts` (cross-check kelengkapan final, anti duplikasi rank, konsistensi total medali) dan `lib/publicationService.ts`.
   - Buat API & UI manajemen versi Buku Hasil (`DRAFT` → `IN_REVIEW` → `PUBLISHED` → `SUPERSEDED`) khusus `SUPER_ADMIN`.
5. **Work Package 5 — Portal Web Publik Buku Hasil & Generator PDF Resmi**:
   - Tambahkan `/buku-hasil` dan `/api/public/publications` ke `PUBLIC_ROUTES` di `proxy.ts`, dan perketat `GET /api/results`.
   - Bangun endpoint publik `GET /api/public/publications/[slug]` dan halaman SSR/responsif `/buku-hasil/[slug]` (+ arsip `/v[n]`) tanpa login.
   - Bangun generator PDF server-side dari `PublicationSnapshot` yang sama, simpan arsip + checksum SHA-256, dan tulis test verifikasi kesamaan 100% angka Web Publik vs Snapshot PDF.
