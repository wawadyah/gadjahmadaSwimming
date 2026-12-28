# P0 + P1 System Integrity Remediation Report — GSC 2026

Tanggal: 27 Desember 2026  
Referensi Audit: `docs/tambahan/FINAL_SYSTEM_INTEGRITY_AUDIT.md`  
Repository: `/mnt/shared/Hub/Workspace/Events/GSC 2026/gadjahmadaSwimming` (branch `daffa`)

---

## 1. Ringkasan Eksekutif & Status Audit Ulang

Seluruh temuan **P0 dan P1** di level kode telah diperbaiki dan diverifikasi melalui 87 unit/integration tests, 3 Playwright E2E, TypeScript (`0` error), ESLint (`0` error/`0` warning pada seluruh file target), serta production build (`69/69` halaman statis).

**Status Kesiapan Rilis: CONDITIONAL (Menunggu Persetujuan Recovery 4 Record `RESULT_BOOK` Lama)**  
Seluruh perbaikan kode P0 dan P1 sudah berstatus **RESOLVED**, tetapi 4 record `EventBook (RESULT_BOOK, is_final = true)` di database lokal yang seluruh heat-nya masih `SCHEDULED` (0 hasil waktu) sengaja **belum diubah** sesuai kebijakan eksekusi hingga keputusan pemulihan disetujui.

### Matriks Audit Ulang Temuan P0 & P1

| ID Audit | Prioritas | Temuan Awal | Status Setelah Remediasi |
| --- | --- | --- | --- |
| #1 | P0 | Sibling-category curation mismatch & unhandled Runtime Error di `ConfirmDialog` | **RESOLVED (PASS)** |
| #2 | P0 | Endpoint legacy `/api/results`, `/api/heats/[id]`, `/api/event-book` tanpa auth/RBAC, bocor PII & bypass audit | **RESOLVED (PASS)** |
| #3 | P0 | `POST /api/admin/buku-acara/generate` menghapus heat `FINISHED`/`FINAL` tanpa proteksi | **RESOLVED (PASS)** (kode terlindungi; 4 data lama menunggu persetujuan recovery) |
| #4 | P1 | Excel Klasemen Admin (`handleDownloadResultExcel`) menghitung ulang medali di client tanpa kuorum | **RESOLVED (PASS)** |
| #5 | P1 | Checksum snapshot belum dicetak di Buku Hasil PDF & ketidaksamaan DQ/DNS/SP antara PDF Admin vs Publik | **RESOLVED (PASS)** (checksum `payload_sha256` tercetak di PDF & baris DQ/DNS/SP seragam; `PublicationArtifact` opsional dicatat di Residual Risks) |
| #6 | P1 | Hardcode `registration_close = 2024-01-01` di `GET /api/event-config` | **RESOLVED (PASS)** |

---

## 2. Perubahan Kode per Work Package

### Work Package A — Category Sibling & Finalization
- **Ditambahkan `lib/eventSiblings.ts`**:
  - `getEventGroupKey`, `resolveSiblingCategories`, dan `mergeSiblingCategoriesWithHeats` untuk menyatukan pasangan kategori saudara `SMA` dan `PERGURUAN TINGGI` pada nomor lomba yang sama.
- **Diubah `app/api/admin/hasil-acara/category/[id]/curate/route.ts`**:
  - Memeriksa status `FINISHED` terhadap gabungan heat seluruh kategori saudara (`resolveSiblingCategories`).
  - Menyinkronkan `EventBook (RESULT_BOOK)` secara atomik ke seluruh kategori saudara dalam satu transaksi Prisma + mencatat `ResultAuditLog` (`CATEGORY_CURATED`, `CATEGORY_FINALIZED`, atau `FINAL_ANNULLED`) + memanggil `invalidateStandingsCache()`.
- **Diubah `app/api/admin/hasil-acara/route.ts` & `app/api/manager/hasil-acara/route.ts`**:
  - Memilih ID kategori utama yang benar-benar memiliki `RaceHeat` agar tidak mengarah ke kategori saudara kosong.
- **Diubah `app/api/admin/hasil-acara/category/[id]/route.ts` & `app/api/manager/hasil-acara/category/[id]/route.ts`**:
  - Membaca status `is_curated` / `is_final` lintas kategori saudara.
- **Diubah `lib/standingsService.ts`, `lib/publicationService.ts`, `app/api/export/medals/route.ts`, `app/api/admin/hasil-acara/export/route.ts`**:
  - Memakai `mergeSiblingCategoriesWithHeats` sehingga kategori saudara yang sama-sama berstatus `is_final = true` digabung menjadi satu event logis tanpa duplikasi medali ataupun hitungan `finalizedCategoriesCount` ganda.
- **Diubah `app/admin/hasil-acara/page.tsx` & `components/ui/overlays/ConfirmDialog.tsx`**:
  - Menonaktifkan tombol **Setujui Hasil Heat** dan **Finalisasi Hasil** selama `finished_heats < total_heats` (atau `total_heats === 0`) dengan keterangan progres heat.
  - Menangkap penolakan Promise secara aman pada `ConfirmDialog.handleConfirm` serta mengembalikan `false` pada kegagalan API agar pesan `notify.error` tampil bersih tanpa Next.js Runtime Error overlay.

### Work Package B — Legacy API Security
- **Diubah `app/api/results/route.ts`**:
  - `GET`: wajib JWT (`resolveRequestUser`), ketat untuk `ADMIN`/`SUPER_ADMIN` atau `REFEREE` (hanya heat miliknya); `MANAGER` dan publik ditolak (`403`/`401`).
  - `POST`: wajib JWT + role check, validasi format waktu ketat (`isValidSwimTimeFormat`), menolak mutasi wasit pada heat `FINISHED` (`409`), menolak mutasi apa pun jika nomor lomba/saudara sudah `FINAL` (`409`), menyinkronkan 4 baris estafet legacy secara atomik dalam transaksi Prisma, mencatat `ResultAuditLog`, dan memanggil `invalidateStandingsCache()`.
- **Diubah `app/api/heats/[id]/route.ts`**:
  - `GET`: wajib JWT + RBAC (`ADMIN`/`SUPER_ADMIN` atau `REFEREE` yang ditugaskan); menghapus field `email` wasit dari payload untuk mencegah kebocoran PII.
  - `PATCH`: memperbaiki enum `'ONGOING'` -> `'ON_GOING'`, memvalidasi daftar status sah, mengizinkan `SUPER_ADMIN`, memblokir perubahan pada nomor lomba `FINAL` (`409`), dan menulis `ResultAuditLog`.
- **Diubah `app/api/event-book/route.ts`**:
  - `GET`: wajib JWT; `MANAGER`/`REFEREE` hanya melihat buku `is_visible_to_manager = true` tanpa `curated_by` UUID maupun `exported_pdf_path`.
  - `POST`/`PATCH`: mengizinkan `ADMIN` & `SUPER_ADMIN`, memblokir mutasi `RESULT_BOOK` final (`409`), mencatat `ResultAuditLog`, dan memanggil `invalidateStandingsCache()`.

### Work Package C — Buku Acara Regeneration Safety
- **Diubah `app/api/admin/buku-acara/generate/route.ts`**:
  - Memeriksa seluruh kategori saudara (`group.allCategoryIds`) sebelum menghapus `RaceHeat` dan `RaceResult`.
  - Memblokir keras (HTTP `409`) jika nomor lomba memiliki `RESULT_BOOK.is_final = true` (tidak pernah menghapus hasil final atau membatalkan publikasi secara otomatis).
  - Memblokir HTTP `409` jika terdapat heat `FINISHED` atau hasil lomba tercatat, kecuali regenerasi paksa eksplisit oleh `SUPER_ADMIN` dengan `force_regenerate_finished: true` dan `reason` minimal 5 karakter (tetap dilarang untuk kategori `FINAL`) yang tercatat ke `ResultAuditLog`.
  - Pada mode generate global (tanpa `categoryId`), kategori yang dilindungi dilewati tanpa menyentuh heat/hasilnya dan dilaporkan pada `protected_groups`.

### Work Package D — Excel Standings Consistency, PDF Checksum & Event Config
- **Ditambahkan `lib/excelStandings.ts`**:
  - Fungsi murni `buildStandingsExcelRows(standings, { rules, generatedAt })` yang menyusun sheet Excel langsung dari objek `DetailedStandingsResult` server tanpa logika kuorum alternatif.
- **Diubah `app/admin/hasil-acara/page.tsx` & `app/api/admin/hasil-acara/export/route.ts`**:
  - Menghapus seluruh agregasi medali duplikat di frontend (`athletesStats`, `instStats`) dan menggantinya dengan `buildStandingsExcelRows(standings, { rules, generatedAt })`.
  - Menyertakan baris DQ/DNS/SP (`rank: null`) pada respons ekspor Admin agar PDF Admin seragam dengan PDF Publik.
- **Diubah `lib/pdfStandings.ts` & `app/klasemen/page.tsx`**:
  - Menambahkan `buildPdfIntegritySummary` untuk mencetak `publication_code`, ringkasan aturan kuorum aktif, dan `SHA-256 Snapshot` (`payload_sha256`) langsung di header Buku Hasil PDF.
- **Diubah `app/api/event-config/route.ts`**:
  - Menghapus hardcode `config.registration_close = new Date('2024-01-01')` agar nilai `EventConfig` dari database menjadi satu-satunya sumber kebenaran.

### Work Package E — Regression Testing
- **Ditambahkan `tests/p0p1IntegrityRemediation.test.ts`**:
  - Menguji secara otomatis seluruh 12 skenario wajib: kategori saudara SMA+PT, penolakan kurasi/finalisasi sebelum seluruh heat `FINISHED`, finalisasi lintas saudara & sinkronisasi `EventBook`, proteksi `ConfirmDialog`, autentikasi & RBAC seluruh endpoint legacy, pencegahan kebocoran PII (`assigned_referee.email`), penolakan mutasi hasil final (`409`), validasi waktu + sinkronisasi 4 baris estafet legacy + `ResultAuditLog`, proteksi regenerasi Buku Acara (`409`), konsistensi kuorum Excel vs `computeDetailedStandings`, checksum SHA-256 pada PDF summary, dan penghapusan hardcode `event-config`.

---

## 3. Perubahan Database

- **Migrasi Prisma**: Tidak ada perubahan schema dan tidak ada migrasi baru yang diperlukan.
- **Data Pertandingan**: **0 baris data produksi/lokal diubah.** Seluruh pengujian memakai data sintetis yang dibersihkan kembali di blok `finally`.

---

## 4. Special Recovery Investigation — 4 Record `RESULT_BOOK (is_final = true)`

Investigasi forensik read-only dilakukan terhadap keempat record `EventBook` (`type = RESULT_BOOK`, `is_final = true`) yang terdeteksi memiliki 0 heat selesai:

| EventBook ID | Kategori | `curated_at` | `updated_at` | Heats Saat Ini | Total Baris Hasil | Baris Berwaktu (`timedResults`) |
| --- | --- | --- | --- | --- | --- | --- |
| `2cdb6f2e-5d49-4ca5-81b4-31045270caf0` | Gaya Bebas 50m Putra (SMA) | `2026-12-25T10:00:00Z` | `2026-12-26T03:50:28Z` | 4 (`SCHEDULED`) | 29 | **0** |
| `9d8549f9-e476-45e0-bd10-c2cfca3f7350` | Gaya Bebas 50m Putri (SMA) | `2026-12-25T10:00:00Z` | `2026-12-26T03:50:28Z` | 4 (`SCHEDULED`) | 27 | **0** |
| `a9cf9160-217e-4062-8841-935be18960b8` | Gaya Dada 50m Putra (SMA) | `2026-12-25T10:00:00Z` | `2026-12-26T03:50:28Z` | 4 (`SCHEDULED`) | 25 | **0** |
| `679b2654-661d-414a-8b96-9458e44aedcc` | Gaya Dada 50m Putri (SMA) | `2026-12-25T10:00:00Z` | `2026-12-26T03:50:28Z` | 5 (`SCHEDULED`) | 36 | **0** |

### Temuan Forensik
1. `RefereeLog` mencatat aktivitas pada `2026-12-25T05:10:00Z` (`Menyimpan & menyelesaikan hasil Heat 4 - Gaya Dada 50m Putri (SMA)`), dan keempat `EventBook` memiliki timestamp seragam `curated_at: 2026-12-25T10:00:00Z` (data awal/seed sebelum regenerasi).
2. Setelah tanggal tersebut, `POST /api/admin/buku-acara/generate` dijalankan sebelum guard Work Package C ada, sehingga seluruh `RaceHeat` dan `RaceResult` lama terhapus dan digantikan oleh 17 heat baru berstatus `SCHEDULED` dengan `117` baris `RaceResult` kosong (`finish_time = null`, `timedResults = 0`), sementara 4 baris `EventBook` lama tetap tertinggal dengan `is_final = true`.
3. Kategori saudara `PERGURUAN TINGGI` untuk keempat nomor lomba tersebut memiliki `0` heat dan `0` `EventBook`.
4. Pemeriksaan berkas backup di repository menunjukkan hanya ada `prod_dump.dump` (30 Agustus) dan `database.sql` (19 Desember) yang keduanya lebih tua dari `2026-12-25`. **Tidak ada backup lokal dari tanggal 25–26 Desember yang menyimpan catatan waktu asli keempat nomor lomba tersebut.**

### Rencana Recovery (Menunggu Persetujuan Anda)
Sesuai kebijakan untuk tidak mengarang hasil pertandingan dan tidak mengubah data final tanpa persetujuan:
- **Opsi 1 (Direkomendasikan — Pembatalan Status Final Terkontrol)**: Jika keempat nomor lomba tersebut merupakan data simulasi lokal yang belum memiliki waktu resmi, lakukan `REVERT` pada 4 record `EventBook` tersebut (`is_final = false`, `is_curated = false`, `is_visible_to_manager = false`) melalui transaksi yang mencatat `ResultAuditLog` (`action_type = 'FINAL_ANNULLED'`) dengan alasan eksplisit, lalu invalidasi cache klasemen. Setelah itu nomor lomba siap menerima input wasit dan kurasi ulang secara bersih.
- **Opsi 2 (Pemulihan dari Backup Eksternal)**: Jika panitia menyimpan dump PostgreSQL eksternal dari tanggal 25–26 Desember 2026 yang berisi catatan waktu asli, lakukan restore terarah dari dump tersebut untuk keempat nomor lomba sebelum membuka operasional.

---

## 5. Hasil Verifikasi Menyeluruh

| Pemeriksaan | Hasil | Detail |
| --- | --- | --- |
| `npx tsc --noEmit` | **PASS** | 0 error |
| `npx eslint` (17 file backend, lib, UI overlay, publik, dan test) | **PASS** | 0 error, 0 warning |
| `tests/p0p1IntegrityRemediation.test.ts` | **PASS (3/3)** | Seluruh 12 skenario WP-E lulus |
| Seluruh suite `tests/*.test.ts` (`--test-concurrency=1`) | **PASS (87/87)** | 25 suite, 0 gagal |
| `npm run build` | **PASS** | Compiled in 11.9s, 69/69 halaman statis |
| `npx playwright test` | **PASS (3/3)** | Admin, Manager, Wasit, 0 hydration error |

---

## 6. Residual Risks (Item P2/P3 di Luar Cakupan P0+P1)

1. **4 Record `RESULT_BOOK` Lama Belum Dipulihkan**: Tetap menunggu keputusan Anda antara Opsi 1 atau Opsi 2 di Bagian 4.
2. **Temuan P2 dari Audit Awal**:
   - `PATCH /api/admin/hasil-acara/result/[id]` masih mengizinkan revisi oleh Admin pada kategori `is_final = true` (sudah tercatat di `ResultAuditLog` + invalidasi cache, namun belum memaksa `REVERT` terlebih dahulu).
   - `POST /api/admin/hasil-acara/heat/[id]/approve` belum mencatat `ResultAuditLog` (jalur utama sudah memakai `PATCH category/[id]/curate`).
   - Inkonsistensi RBAC `SUPER_ADMIN` pada `proxy.ts` (`/admin/*`) dan beberapa route lama (`/api/categories`, `/api/heats`).
3. **`PublicationArtifact` Server-Side PDF Storage**: PDF Buku Hasil kini mencantumkan `payload_sha256` snapshot secara eksplisit, tetapi karena PDF dibuat di sisi client (`jsPDF`), tabel `PublicationArtifact` masih kosong hingga generator PDF server-side (jika diperlukan) diaktifkan.
4. **GSC Analytics (P3)**: Modul Analytics terpisah belum dibangun; keputusan produk masih terbuka.
