# FINAL SYSTEM INTEGRITY AUDIT — GSC 2026

Tanggal Audit: 27 Desember 2026  
Mode Audit: **READ-ONLY** (tidak ada perubahan kode, skema database, migrasi, maupun data pertandingan)  
Repository: `/mnt/shared/Hub/Workspace/Events/GSC 2026/gadjahmadaSwimming` (branch `daffa`)

---

## 1. Executive Summary

Status Akhir Audit: **FAILED (Belum Layak Rilis Produksi Sebelum Perbaikan P0/P1)**

Meskipun seluruh pengujian otomatis saat ini lulus (`tsc --noEmit` 0 error, `npm run build` 69/69 halaman statis, 84/84 unit & integration tests PASS, 3/3 Playwright E2E PASS), audit lintas-modul dan inspeksi read-only pada database aktual menemukan **5 temuan FAILED (kritis/tinggi)** dan **6 temuan WARNING** yang dapat menyebabkan hasil pertandingan, kurasi, ekspor Excel, dan keamanan data menyimpang di lapangan.

Ringkasan temuan paling mendesak:
1. **Bug Sibling-Category Curation & Unhandled Runtime Error (`P0 / FAILED`)**: Exact penyebab error yang terjadi di layar Admin (`Tidak semua heat pada kategori ini sudah selesai (FINISHED)` pada `handleApproveHeatFromSementara` -> `ConfirmDialog.handleConfirm`). Di database aktual, seluruh 26 nomor lomba terpecah menjadi 52 `SwimmingCategory` (SMA + PERGURUAN TINGGI), dan **6 nomor lomba** memiliki `RaceHeat` pada kategori kedua sementara `GET /api/admin/hasil-acara` mengirim ID kategori pertama yang punya `0` heat. Selain itu, `ConfirmDialog` tidak menangkap error dari `onConfirm`, dan `handleApproveHeatFromSementara` tidak memblokir klik saat `finished_heats < total_heats`.
2. **Kebocoran Data Non-Final & PII pada Endpoint Legacy Tanpa Autentikasi (`P0 / FAILED`)**: `GET /api/results` dan `GET /api/heats/[id]` sama sekali tidak memanggil verifikasi JWT, sehingga membocorkan hasil mentah yang belum dikurasi/final, UUID internal, alasan diskualifikasi, dan alamat email wasit secara publik. `POST /api/results` juga membuka jalur penulisan `RaceResult` tanpa validasi waktu, tanpa kunci heat selesai, tanpa `ResultAuditLog`, dan tanpa sinkronisasi baris estafet legacy.
3. **Regenerasi Buku Acara Menghapus Heat Tanpa Reset `RESULT_BOOK` (`P0 / FAILED`)**: Terbukti di database aktual bahwa **4 dari 4** kategori dengan `RESULT_BOOK.is_final = true` saat ini memiliki `finished = 0` heat (`SCHEDULED`). `POST /api/admin/buku-acara/generate` menghapus dan membuat ulang `RaceHeat` tanpa memeriksa status `FINISHED`/`is_final` dan tanpa mereset `RESULT_BOOK` atau cache klasemen.
4. **Ekspor Excel Klasemen Admin Mengabaikan Dynamic Competition Rules (`P1 / FAILED`)**: `handleDownloadResultExcel` di `app/admin/hasil-acara/page.tsx` menerima snapshot `standings` dari server lalu mengabaikannya, kemudian menghitung ulang medali di browser tanpa aturan kuorum (`quorum_enabled`, `quorum_min_participants`, `include_dq_in_quorum`). Hasil Excel akan berbeda dengan Website Klasemen, API `/api/standings`, `PublicationSnapshot`, dan Buku Hasil PDF.
5. **Checksum PDF Belum Terikat ke `PublicationArtifact` (`P1 / WARNING`)**: PDF Buku Hasil dari `/klasemen` memang dibaca langsung dari `PublicSnapshotPayload` yang terverifikasi SHA-256, tetapi tabel `PublicationArtifact` masih kosong (0 baris) dan hash SHA-256 snapshot belum dicetak di dokumen PDF maupun disimpan sebagai checksum artefak PDF terpisah.

---

## 2. Arsitektur Aliran Data Aktual

```
[Registrasi Atlet / RelayTeam]
   ├── Individu & Legacy Estafet -> Registration (545 baris, unique athlete_id+category_id)
   └── Estafet Baru              -> RelayTeam (APPROVED_LOCKED + PAID) + RelayPayment terpisah
                │
                ▼
[Generate Buku Acara: POST /api/admin/buku-acara/generate]
   ├── Menggabungkan 2 SwimmingCategory saudara (SMA & PT) per (distance, stroke, gender)
   ├── Menempatkan SEMUA RaceHeat pada SATU `primaryCategoryId` (urutan findMany acak)
   └── GAP: Tidak mereset RESULT_BOOK / tidak menolak jika heat sudah FINISHED atau FINAL
                │
                ▼
[Input Hasil Wasit: app/wasit/input-data -> POST /api/referee/results + PATCH .../finish]
   ├── Deduplikasi estafet legacy 4 baris/lane -> 1 tim/lane sebelum ranking live
   ├── Menghitung 3 cakupan: rank_heat (per heat_id), rank_overall, rank_jenjang
   └── GAP: Jalur legacy POST /api/results masih aktif tanpa validasi & audit log
                │
                ▼
[Kurasi, Revisi & Finalisasi Admin: app/admin/hasil-acara]
   ├── GET /api/admin/hasil-acara            -> menggabungkan 2 sibling category, ambil ID pertama
   ├── GET /api/admin/hasil-acara/category/[id] -> baca semua heat dari 2 sibling category
   ├── PATCH .../result/[id]                 -> revisi + sinkron legacy lane + ResultAuditLog
   └── GAP: PATCH .../curate HANYA membaca & menulis EventBook pada 1 categoryId (bukan sibling!)
                │
                ▼
[Mesin Standings & Aturan Kompetisi]
   ├── lib/competitionRules.ts (EventConfig: quorum_enabled, quorum_min_participants, include_dq)
   ├── lib/medalTally.ts       (computeDetailedStandings / computeMedalTally, 1 tim = 1 medali)
   ├── lib/standingsService.ts (cache 30 dtk, hanya baca EventBook RESULT_BOOK is_final=true)
   └── GAP: Admin Excel export menghitung ulang di client tanpa kuorum
                │
                ▼
[Publikasi Snapshot & Portal Publik]
   ├── lib/publicationService.ts -> DRAFT -> IN_REVIEW -> PUBLISHED -> SUPERSEDED (immutable)
   ├── GET /api/public/publications/[slug] -> ketat baca PUBLISHED/SUPERSEDED + verifikasi SHA-256
   ├── app/klasemen/page.tsx -> KlasemenPanel + Unduh Buku Hasil PDF (client-side jsPDF)
   └── GAP: PublicationArtifact belum terisi; GSC Analytics belum diimplementasikan
```

---

## 3. Matriks Konsistensi Seluruh Modul

### A. Cakupan Modul Sistem

| # | Modul / Domain | Status | Referensi Utama | Ringkasan Evaluasi |
| --- | --- | --- | --- | --- |
| 1 | Registrasi atlet & kontingen | **PASS** | `app/api/registrations/route.ts`, `prisma/schema.prisma` | Unique constraint `(athlete_id, category_id)` aktif; 545 registrasi dan 538 payment individu utuh; `RelayTeam` terpisah. |
| 2 | Event & kategori pertandingan | **WARNING** | `app/api/admin/hasil-acara/route.ts`, `app/api/admin/buku-acara/generate/route.ts` | 52 kategori (26 pasang SMA+PT) digabung secara inkonsisten antara `generate`, `hasil-acara`, dan `curate`. |
| 3 | Heat & lane assignment | **FAILED** | `app/api/admin/buku-acara/generate/route.ts:232-255` | Circle seeding dan 4-swimmer grouping bekerja, tetapi regenerasi menghapus heat tanpa guard `FINISHED`/`is_final` dan tanpa reset `RESULT_BOOK`. |
| 4 | Input hasil wasit | **PASS** (dengan catatan legacy API) | `app/wasit/input-data/page.tsx`, `app/api/referee/results/route.ts`, `app/api/referee/heats/[id]/finish/route.ts` | Validasi ketat `mm:ss.cc`, peringatan anomali non-destruktif, `DNS` diizinkan finish, deduplikasi 4 baris/lane berjalan benar. Catatan: endpoint legacy `POST /api/results` harus dinonaktifkan/diamankan. |
| 5 | Hasil individu & estafet | **PASS** | `lib/raceResultMapper.ts`, `lib/ranking.ts`, `prisma/schema.prisma` | CHECK constraint `RaceResult` aktif (`bothNull=0`, `bothSet=0`); dua tim dari institusi sama dibedakan lewat `relay_team_id` / `heat_id + lane_number`. |
| 6 | Kurasi & finalisasi admin | **FAILED** | `app/api/admin/hasil-acara/category/[id]/curate/route.ts:52-97`, `app/admin/hasil-acara/page.tsx:565-617`, `components/ui/overlays/ConfirmDialog.tsx:42-53` | Hanya memeriksa & menulis 1 `categoryId` (gagal pada 6 nomor lomba sibling-mismatch); tombol kurasi aktif sebelum semua heat selesai; error meledak jadi unhandled Runtime Error di `ConfirmDialog`. |
| 7 | Ranking Heat, Overall, Jenjang | **PASS** | `lib/ranking.ts`, `app/api/admin/hasil-acara/category/[id]/route.ts`, `app/api/manager/hasil-acara/category/[id]/route.ts` | Ketiga cakupan terpisah tegas (`HEAT_ID`, `OVERALL`, `JENJANG+GENDER`), integer centiseconds, tie `1, 2, 2, 4`, tanpa fallback `idx + 1`. |
| 8 | Klasemen Individu, Estafet, Instansi | **FAILED** (Excel mismatch) | `lib/medalTally.ts`, `lib/standingsService.ts`, `app/admin/hasil-acara/page.tsx:280-385` | Engine `lib/medalTally.ts` dan UI `KlasemenPanel` konsisten, tetapi `handleDownloadResultExcel` di Admin mengabaikan `standings` & kuorum. |
| 9 | GSC Analytics | **NOT TESTED** (Belum Diimplementasikan) | Pencarian `analytics` pada `app/`, `components/`, `lib/` | Tidak ada route/halaman GSC Analytics tersendiri; baru tersedia ringkasan operasional `/api/admin/dashboard`. |
| 10 | Dynamic Competition Rules | **PASS** (dengan catatan `GET /api/event-config`) | `lib/competitionRules.ts`, `app/api/superadmin/competition-rules/route.ts` | Satu sumber konfigurasi (`EventConfig`) dipakai seragam di `standingsService`, `publicationService`, `export/medals`, dan `hasil-acara/export`. Catatan: `GET /api/event-config` masih punya hack `registration_close = 2024-01-01`. |
| 11 | ResultAuditLog | **WARNING** | `lib/auditLog.ts`, `app/api/admin/hasil-acara/result/[id]/route.ts`, `app/api/admin/hasil-acara/category/[id]/curate/route.ts` | Tercatat saat revisi (`PATCH result/[id]`), kurasi/finalisasi/pembatalan (`PATCH curate`), dan ubah aturan kompetisi. Namun tidak tercatat di jalur legacy `POST /api/results`, `PATCH /api/event-book`, dan `POST /api/admin/hasil-acara/heat/[id]/approve`. |
| 12 | PublicationSnapshot | **PASS** | `lib/publicationService.ts`, `app/api/superadmin/publications/**` | Immutability v1->v2 (`SUPERSEDED`), SHA-256 deterministic `stableStringify`, salinan aturan kuorum, dan drift detection bekerja sesuai desain. |
| 13 | Portal Klasemen Publik | **PASS** (untuk `/klasemen`) / **FAILED** (untuk endpoint legacy) | `app/klasemen/page.tsx`, `app/api/public/publications/[slug]/route.ts` vs `app/api/results/route.ts`, `app/api/heats/[id]/route.ts` | `/klasemen` dan `/api/public/publications/[slug]` aman, hanya baca snapshot `PUBLISHED`/`SUPERSEDED`, dan tidak membocorkan UUID/PII. Namun endpoint legacy `/api/results` dan `/api/heats/[id]` terbuka tanpa autentikasi. |
| 14 | Buku Hasil PDF | **WARNING** | `lib/pdfStandings.ts`, `app/admin/hasil-acara/page.tsx:456-560`, `prisma/schema.prisma` (`PublicationArtifact`) | PDF publik (`generateBukuHasilPdfFromSnapshot`) 100% sinkron dengan snapshot, tetapi `PublicationArtifact` belum terpakai, checksum snapshot belum dicetak/diverifikasi terhadap file PDF, dan PDF Admin `handleDownloadAllPdf` menyembunyikan baris DQ/DNS/SP (berbeda dengan PDF publik). |

### B. Matriks 10 Pemeriksaan Kritis

| # | Pemeriksaan Kritis | Status | Bukti |
| --- | --- | --- | --- |
| 1 | Tidak ada hasil yang dihitung dua kali | **PASS** | `deduplicateRelayRows` & `deduplicateParticipantResults` teruji pada 4-row legacy dan `RelayTeam` (`tests/medalDeduplication.test.ts`, `tests/relayRankingFix.test.ts`). |
| 2 | Tidak ada medali estafet dihitung per anggota tim | **PASS** | `lib/medalTally.ts` mengagregasi 1 tim = 1 medali dan mengecualikan estafet dari klasemen individu (`tests/standings.test.ts`). |
| 3 | Revisi satu heat tidak mengubah heat lain | **PASS** | `app/admin/hasil-acara/page.tsx:handleSaveEdits` dan `PATCH /api/admin/hasil-acara/result/[id]` hanya menyinkronkan `(heat_id, lane_number)` yang sama (`tests/relayRankingFix.test.ts` #5). |
| 4 | Hasil non-final tidak masuk klasemen resmi | **FAILED** (data aktual inkonsisten) | Kode query sudah memfilter `is_final: true`, tetapi karena `POST /api/admin/buku-acara/generate` tidak mereset `RESULT_BOOK`, 4 kategori dengan 0 heat selesai di DB aktual tetap bertanda `is_final: true`. |
| 5 | Hasil DQ/DNS/SP tidak mendapat ranking numerik | **PASS** | `computeRaceRankings` mengembalikan `null` untuk DQ/DNS/SP; fallback `idx + 1` di Admin & Manager API sudah dihapus. |
| 6 | Ranking konsisten antara UI, API, Analytics, dan PDF | **FAILED** | Admin Excel export (`handleDownloadResultExcel`) menghitung ulang medali tanpa kuorum; Admin `handleDownloadAllPdf` mengecualikan DQ/DNS/SP sementara PDF publik menyertakannya; GSC Analytics belum tersedia. |
| 7 | Snapshot publikasi tidak berubah setelah diterbitkan | **PASS** | `transitionPublicationVersion` menolak mutasi status `PUBLISHED`/`SUPERSEDED` dengan error `IMMUTABLE` dan memverifikasi SHA-256 (`tests/publicationAndRules.test.ts` #3). |
| 8 | Revisi hasil tercatat dalam audit trail | **WARNING** | Jalur utama (`PATCH result/[id]`, `PATCH curate`, `PUT competition-rules`) tercatat; jalur legacy (`POST /api/results`, `PATCH /api/event-book`, `POST heat/[id]/approve`) tidak menulis `ResultAuditLog`. |
| 9 | Endpoint publik tidak membocorkan informasi internal | **FAILED** | `/api/public/publications/[slug]` aman, tetapi `GET /api/results` dan `GET /api/heats/[id]` tanpa autentikasi membocorkan data non-final, UUID internal, dan email wasit. |
| 10 | Hak akses setiap role diverifikasi | **WARNING** | Mayoritas 77 API route memakai JWT-only RBAC, tetapi ditemukan celah pada `GET /api/results`, `GET /api/heats/[id]`, `GET /api/event-book`, serta inkonsistensi `SUPER_ADMIN` yang diblokir oleh `proxy.ts:78` (`/admin/*`), `/api/categories`, `/api/heats`, dan `/api/event-book`. |

---

## 4. Temuan Bug dan Potensi Risiko

### Temuan #1 — Sibling-Category Curation Mismatch & Unhandled Runtime Error (`P0 — FAILED`)
- **Lokasi Kode**:
  - `app/api/admin/hasil-acara/category/[id]/curate/route.ts:52-97`
  - `app/api/admin/hasil-acara/route.ts:54-92`
  - `app/admin/hasil-acara/page.tsx:565-617` dan `:1188-1197`
  - `components/ui/overlays/ConfirmDialog.tsx:42-53`
- **Detail Masalah**:
  1. `GET /api/admin/hasil-acara` mengelompokkan dua `SwimmingCategory` saudara (SMA & PERGURUAN TINGGI) dan menetapkan `id` dari kategori pertama hasil query. Sementara `POST /api/admin/buku-acara/generate` menempatkan seluruh `RaceHeat` pada `primaryCategoryId` (yang bisa berupa kategori kedua). Di database aktual saat ini, **6 dari 26 nomor lomba** mengalami kondisi `cats[0].race_heats.length === 0` sementara seluruh heat berada di `cats[1]`.
  2. Ketika Admin menekan **Setujui Hasil Heat** atau **Finalisasi Hasil**, `PATCH /api/admin/hasil-acara/category/[id]/curate` hanya membaca `category.race_heats` untuk satu `categoryId` tersebut (tanpa mencari `siblingCategories`). Akibatnya `allFinished` bernilai `false` (`race_heats.length === 0`) dan server selalu mengembalikan HTTP 400: `"Tidak semua heat pada kategori ini sudah selesai (FINISHED)"`.
  3. Di UI `app/admin/hasil-acara/page.tsx:1189`, tombol **Setujui Hasil Heat** tetap tampil aktif meskipun `selectedCategoryMeta.finished_heats < selectedCategoryMeta.total_heats`.
  4. Ketika server mengembalikan HTTP 400, `handleApproveHeatFromSementara` (baris 581) dan `handleManualFinalize` (baris 609) melakukan `throw new Error(msg)` agar dialog tetap terbuka, tetapi `ConfirmDialog.tsx:48` tidak memiliki blok `catch`, sehingga Promise reject tidak tertangani dan memunculkan **Next.js Runtime Error overlay** persis seperti yang dilaporkan pengguna.
  5. Meskipun semua heat berada di kategori pertama, `curate/route.ts` hanya melakukan `upsert` `EventBook` untuk satu `categoryId`, bukan seluruh kategori saudara.
- **Dampak**: Admin tidak dapat mengkurasi/memfinalisasi 6 nomor lomba secara permanen; UI memunculkan crash overlay saat validasi gagal; finalisasi bisa jatuh ke kategori saudara yang kosong sehingga nomor lomba hilang dari Klasemen dan Buku Hasil.
- **Rekomendasi**:
  1. Di `PATCH /api/admin/hasil-acara/category/[id]/curate`: resolusi semua `siblingCategories` (sama persis seperti `GET category/[id]`), periksa `allFinished` dari gabungan heat seluruh saudara, lalu `upsert` `EventBook (RESULT_BOOK)` secara atomik untuk kategori yang memiliki heat (atau seluruh saudara dalam satu transaksi).
  2. Di `GET /api/admin/hasil-acara`: pilih `id` utama dari kategori saudara yang benar-benar memiliki `race_heats.length > 0` (bukan acak kategori pertama).
  3. Di `app/admin/hasil-acara/page.tsx`: nonaktifkan tombol **Setujui Hasil Heat** dan tampilkan info jelas jika `finished_heats < total_heats` (atau `total_heats === 0`).
  4. Di `components/ui/overlays/ConfirmDialog.tsx`: tambahkan `catch` terkontrol pada `handleConfirm` agar kegagalan async yang sudah menampilkan `notify.error` tidak meledak sebagai unhandled rejection sambil tetap mempertahankan dialog terbuka.

### Temuan #2 — Endpoint Legacy Tanpa Autentikasi Membocorkan Data Non-Final & PII (`P0 — FAILED`)
- **Lokasi Kode**:
  - `app/api/results/route.ts:6-36` (`GET`) dan `:39-111` (`POST`)
  - `app/api/heats/[id]/route.ts:6-29` (`GET`) dan `:32-75` (`PATCH`)
  - `app/api/event-book/route.ts:8-33` (`GET`) dan `:68-102` (`PATCH`)
- **Detail Masalah**:
  - `GET /api/results` tidak memverifikasi JWT sama sekali di handler (meski `proxy.ts` mencegat request tanpa cookie/header, setiap user login dengan role apa pun termasuk `MANAGER` dapat memanggil `GET /api/results` dan melihat seluruh hasil mentah yang belum dikurasi/final, alasan DQ, dan UUID internal).
  - `GET /api/heats/[id]` tidak memverifikasi JWT maupun role di handler dan menyertakan `assigned_referee: { select: { id, name, email } }` (kebocoran email wasit) serta hasil mentah non-final.
  - `POST /api/results` mengizinkan penulisan `RaceResult` tanpa memeriksa `heat.status === 'FINISHED'`, tanpa `isValidSwimTimeFormat`, tanpa `ResultAuditLog`, tanpa `invalidateStandingsCache()`, dan tanpa sinkronisasi 4 baris estafet legacy.
  - `PATCH /api/heats/[id]` memeriksa string `'ONGOING'` padahal enum Prisma adalah `'ON_GOING'`.
- **Dampak**: Kebocoran hasil non-final dan email wasit ke role tidak berhak; potensi bypass audit trail dan perusakan integritas data estafet lewat `POST /api/results`.
- **Rekomendasi**: Wajibkan `resolveRequestUser` + pembatasan role ketat (`ADMIN`/`SUPER_ADMIN`, atau `REFEREE` khusus heat miliknya) pada `/api/results`, `/api/heats/[id]`, dan `/api/event-book`; atau nonaktifkan `POST /api/results` / arahkan ke validasi + audit trail yang sama dengan `/api/referee/results` dan `/api/admin/hasil-acara/result/[id]`.

### Temuan #3 — Regenerasi Buku Acara Menghapus Heat Tanpa Reset `RESULT_BOOK` & Tanpa Guard (`P0 — FAILED`)
- **Lokasi Kode**: `app/api/admin/buku-acara/generate/route.ts:232-255`
- **Detail Masalah**: Saat `POST /api/admin/buku-acara/generate` dijalankan, seluruh `RaceResult` dan `RaceHeat` lama dihapus dan dibuat ulang berstatus `SCHEDULED`, sementara `EventBook` bertipe `RESULT_BOOK` tidak di-reset dan tidak dicek apakah kategori sudah memiliki heat `FINISHED` atau berstatus `is_final: true`.
- **Bukti di Database Aktual**: 4 kategori di database lokal (`Gaya Bebas 50m Putra/Putri (SMA)`, `Gaya Dada 50m Putra/Putri (SMA)`) saat ini memiliki `RESULT_BOOK.is_final = true` sekaligus `finished = 0` heat (`SCHEDULED`).
- **Dampak**: Hasil final bisa terhapus diam-diam tanpa audit log, meninggalkan status `Final` palsu pada nomor lomba yang seluruh heat-nya masih `SCHEDULED`.
- **Rekomendasi**: Tolak `generate` dengan HTTP 409 jika kategori target sudah memiliki heat `FINISHED` atau `RESULT_BOOK.is_final = true` (kecuali ada flag konfirmasi eksplisit oleh `SUPER_ADMIN` yang sekaligus mereset `RESULT_BOOK`, mencatat `ResultAuditLog`, dan memanggil `invalidateStandingsCache()`).

### Temuan #4 — Ekspor Excel Klasemen Admin Mengabaikan Dynamic Competition Rules (`P1 — FAILED`)
- **Lokasi Kode**: `app/admin/hasil-acara/page.tsx:280-385` (`handleDownloadResultExcel`)
- **Detail Masalah**: Fungsi ini menerima `{ data, standings }` dari `GET /api/admin/hasil-acara/export`, tetapi mengabaikan `standings` dan mengagregasi ulang medali dari `data` tanpa memeriksa aturan kuorum (`quorum_enabled`, `quorum_min_participants`, `include_dq_in_quorum`).
- **Dampak**: Nomor lomba dengan peserta di bawah kuorum tetap diberi medali di file Excel Admin, sehingga angka Excel bertentangan dengan tab Klasemen, `/api/standings`, `/api/export/medals`, `PublicationSnapshot`, dan Buku Hasil PDF.
- **Rekomendasi**: Bangun sheet Excel langsung dari `standings` (`standings.individuals`, `standings.institutionsByJenjang`, `standings.relays`) yang dikembalikan oleh `GET /api/admin/hasil-acara/export`, atau gunakan endpoint `/api/export/medals` sebagai satu-satunya generator Excel medali.

### Temuan #5 — `PublicationArtifact` Belum Digunakan & Checksum PDF Belum Diverifikasi (`P1 — WARNING`)
- **Lokasi Kode**: `lib/publicationService.ts`, `lib/pdfStandings.ts:201-297`, `app/klasemen/page.tsx:96-107`, `prisma/schema.prisma` (`PublicationArtifact`)
- **Detail Masalah**: Tabel `PublicationArtifact` memiliki 0 baris; PDF Buku Hasil digenerate di sisi client (`jsPDF`) tanpa mencetak `payload_sha256` di halaman PDF dan tanpa menyimpan SHA-256 biner PDF ke `PublicationArtifact`. Selain itu, PDF Admin (`app/admin/hasil-acara/page.tsx:handleDownloadAllPdf`) memakai `/api/admin/hasil-acara/export` yang menyaring `r.rank_jenjang !== null` (menghilangkan DQ/DNS/SP), berbeda dengan PDF publik yang tetap menampilkan DQ/DNS/SP dengan `rank: -`.
- **Dampak**: Tidak ada perbandingan checksum langsung antara file PDF yang diunduh dengan `PublicationSnapshot`; format daftar hasil pada PDF Admin sedikit berbeda dari PDF publik.
- **Rekomendasi**: Cantumkan `publication_code`, `payload_sha256` (ringkas + penuh), dan timestamp snapshot di footer/cover Buku Hasil PDF; pertimbangkan endpoint server-side untuk menghasilkan/mencatat SHA-256 PDF pada `PublicationArtifact`, serta samakan perilaku tampilan DQ/DNS/SP antara PDF Admin dan PDF Publik.

### Temuan #6 — Hack Hardcode `registration_close = 2024-01-01` di `GET /api/event-config` (`P1 — WARNING`)
- **Lokasi Kode**: `app/api/event-config/route.ts:35-38`
- **Detail Masalah**: Baris `config.registration_close = new Date('2024-01-01')` selalu menimpa nilai `registration_close` yang tersimpan di database saat `GET /api/event-config` dipanggil.
- **Dampak**: Pengaturan jadwal pendaftaran yang diubah `SUPER_ADMIN` di `/superadmin/waktu-pertandingan` tidak pernah tercermin saat dibaca kembali lewat `GET /api/event-config`.
- **Rekomendasi**: Hapus override hardcode tersebut agar nilai dari `EventConfig` menjadi satu-satunya sumber kebenaran.

### Temuan #7 — Revisi Langsung Kategori `is_final = true` & Celah Audit Trail di Jalur Sekunder (`P2 — WARNING`)
- **Lokasi Kode**: `app/api/admin/hasil-acara/result/[id]/route.ts`, `app/api/admin/hasil-acara/heat/[id]/approve/route.ts:55-86`, `app/api/event-book/route.ts:81-96`
- **Detail Masalah**:
  - `PATCH /api/admin/hasil-acara/result/[id]` mengizinkan revisi meskipun kategori sudah `is_final = true` tanpa mewajibkan pembatalan final (`REVERT`) atau `reason` wajib (audit log dan invalidasi cache sudah berjalan, tetapi kontrol proseduralnya longgar).
  - `POST /api/admin/hasil-acara/heat/[id]/approve` dan `PATCH /api/event-book` mengubah `EventBook.is_curated` tanpa menulis `ResultAuditLog` dan tanpa memanggil `invalidateStandingsCache()`.
- **Rekomendasi**: Wajibkan `reason` (atau blokir hingga `REVERT`) saat merevisi hasil kategori `is_final = true`, serta tambahkan `recordResultAudit` dan `invalidateStandingsCache()` pada seluruh mutasi `EventBook`.

### Temuan #8 — Inkonsistensi RBAC `SUPER_ADMIN` pada Middleware & Beberapa Route Lama (`P2 — WARNING`)
- **Lokasi Kode**: `proxy.ts:75-86`, `app/api/categories/route.ts`, `app/api/categories/[id]/route.ts`, `app/api/heats/route.ts`, `app/api/event-book/route.ts`, `app/api/manager/hasil-acara/**`
- **Detail Masalah**:
  - `proxy.ts` membaca role dari cookie plain `role` (bukan payload JWT) dan memblokir `SUPER_ADMIN` mengakses halaman `/admin/*` (`role !== 'ADMIN'`), padahal seluruh API `/api/admin/*` mengizinkan `ADMIN` dan `SUPER_ADMIN`.
  - Route lama `/api/categories`, `/api/heats`, dan `/api/event-book` hanya memeriksa `user.role !== 'ADMIN'` sehingga menolak `SUPER_ADMIN`.
  - `/api/manager/hasil-acara` dan `/api/manager/hasil-acara/category/[id]` memverifikasi JWT tetapi tidak membatasi daftar role secara eksplisit.
- **Rekomendasi**: Selaraskan kebijakan role di `proxy.ts` dan seluruh API route lama agar `SUPER_ADMIN` konsisten dan role tidak bergantung pada cookie non-terverifikasi.

### Temuan #9 — Modul GSC Analytics Belum Tersedia (`P3 — NOT TESTED`)
- **Lokasi Kode**: Seluruh `app/`, `components/`, `lib/` (tidak ditemukan implementasi modul Analytics)
- **Detail Masalah**: Blueprint `docs/tambahan/` merancang GSC Analytics, tetapi di codebase aktual belum ada halaman maupun endpoint `/api/analytics/*` selain ringkasan dashboard admin (`/api/admin/dashboard`) dan klasemen (`/api/standings`).
- **Rekomendasi**: Putuskan apakah modul Analytics terpisah memang dibutuhkan untuk rilis 2026 atau dicukupkan dengan Dashboard Admin + Klasemen + Contingent Drawer.

---

## 5. Pemeriksaan Keamanan dan Otorisasi (77 API Routes)

Hasil pemindaian statis seluruh **77 file `app/api/**/route.ts`**:
- **65 route** memiliki verifikasi autentikasi JWT di dalam handler (`resolveRequestUser` / `getDecoded` / `verifyJwt`).
- **12 route** tidak memanggil helper autentikasi di handler:
  - **9 route publik yang sah**: 8 endpoint `/api/auth/*`, `/api/public/publications/[slug]`.
  - **2 route referensi publik**: `/api/institusi`, `/api/wilayah` (tetap di belakang `proxy.ts` kecuali rute publik).
  - **1 route false-positive pemindaian**: `/api/upload` (terverifikasi aman memakai `verifyJwt` + rate limit + validasi file).
- **3 route dengan celah handler-level auth/RBAC** (memiliki `resolveRequestUser` pada method write, tetapi method `GET` terbuka atau tanpa pembatasan role):
  - `app/api/results/route.ts` (`GET` tanpa auth, membocorkan hasil mentah non-final & UUID).
  - `app/api/heats/[id]/route.ts` (`GET` tanpa auth, membocorkan email wasit & hasil mentah non-final).
  - `app/api/event-book/route.ts` (`GET` mengizinkan tanpa auth untuk `is_visible_to_manager = true`, mengekspos `curated_by` UUID).
- **Portal Publik `/klasemen` & `/api/public/publications/[slug]`**: **PASS**. Hanya melayani snapshot `PUBLISHED` atau arsip `SUPERSEDED`, memverifikasi `payload_sha256`, tidak mengekspos `DRAFT`/`IN_REVIEW`, dan `sanitizeStandingsForPublic` mengganti seluruh UUID atlet/kategori dengan key opak (`ath-1`, `ev-1`).

---

## 6. Hasil Regression Testing & Integritas Database (Read-Only)

### A. Pengujian Otomatis Terbaru (Baseline Sebelum Audit)
| Pemeriksaan | Hasil | Detail |
| --- | --- | --- |
| `npx tsc --noEmit` | **PASS** | 0 error |
| `npm run build` | **PASS** | 69/69 halaman statis ter-generate |
| Unit & Integration (`tests/*.test.ts`, `--test-concurrency=1`) | **PASS (84/84)** | 24 suite lulus termasuk `ranking.test.ts`, `medalDeduplication.test.ts`, `standings.test.ts`, `publicationAndRules.test.ts`, `relayRankingFix.test.ts`, `securityRemediation.test.ts` |
| Playwright E2E (`npx playwright test`) | **PASS (3/3)** | Admin, Manager, Wasit, 0 hydration error |

### B. Cakupan 10 Skenario Sintetis Wajib

| Skenario Sintetis | Status | Cakupan Pengujian |
| --- | --- | --- |
| Hasil seri (tie `1, 2, 2, 4` & `1, 1, 3`) | **PASS** | `tests/ranking.test.ts`, `tests/medalDeduplication.test.ts`, `tests/relayRankingFix.test.ts` |
| Banyak heat (3 heat, 60 baris legacy = 15 tim) | **PASS** | `tests/relayRankingFix.test.ts` #1, #2 |
| Banyak jenjang (SMA vs Perguruan Tinggi) | **PASS** | `tests/ranking.test.ts`, `tests/relayRankingFix.test.ts` #1 |
| Estafet dengan beberapa tim dari instansi sama | **PASS** | `tests/relayRankingFix.test.ts` #3 |
| DQ, DNS, SP | **PASS** | `tests/ranking.test.ts`, `tests/relayRankingFix.test.ts` #1, #4 |
| Revisi hasil final | **WARNING** | Revisi teruji di `tests/relayRankingFix.test.ts` #5 & `tests/standings.test.ts` #3, tetapi API `PATCH result/[id]` belum memaksa `REVERT` atau `reason` wajib saat `is_final=true` |
| Pembatalan hasil (`FINAL_ANNULLED`) | **PASS** | `tests/relayRankingFix.test.ts` #5, `tests/standings.test.ts` #3 |
| Perubahan aturan kuorum | **PASS** (API/UI) / **FAILED** (Admin Excel) | Lulus di `tests/publicationAndRules.test.ts` #1 & #3; gagal di `handleDownloadResultExcel` Admin |
| Penerbitan ulang Buku Hasil (`v1 -> v2 SUPERSEDED`) | **PASS** | `tests/publicationAndRules.test.ts` #3 |
| Perbandingan checksum snapshot dan PDF | **WARNING / PARTIAL** | Checksum `PublicationSnapshot` (`payload_sha256`) teruji di `tests/publicationAndRules.test.ts` #3; checksum artefak PDF (`PublicationArtifact`) belum diimplementasikan |

### C. Snapshot Kondisi Database Aktual (Read-Only)
- `athletes`: 96 | `registrations`: 545 | `payments`: 538 | `relayTeams`: 1 | `relayPayments`: 1
- `swimmingCategories`: 52 (26 grup nomor lomba, seluruhnya punya 2 kategori saudara SMA + PT)
- `raceHeats`: 61 (`FINISHED`: 3, `SCHEDULED`: 58) | `raceResults`: 487 (`bothNull`: 0, `bothSet`: 0, `relayResults`: 1)
- `eventBooks`: 18 | `resultAuditLogs`: 0 | `publications`: 0 | `publicationArtifacts`: 0
- **Anomali terdeteksi di data aktual**:
  - `mismatchFirstCatHasNoHeats`: **6 grup nomor lomba** memiliki `0` heat di kategori pertama dan seluruh heat di kategori kedua.
  - `finalBooks`: **4 dari 4** `RESULT_BOOK` berstatus `is_final = true` memiliki `finished = 0` heat (`SCHEDULED`).

---

## 7. Rekomendasi Perbaikan Berdasarkan Prioritas

### Prioritas P0 — Wajib Segera (Blocker Operasional & Keamanan)
1. **Perbaiki Sibling-Category Curation & `ConfirmDialog` Runtime Error**:
   - Samakan resolusi `siblingCategories` di `PATCH /api/admin/hasil-acara/category/[id]/curate` dan pilih kategori yang memiliki heat sebagai primary ID di `GET /api/admin/hasil-acara`.
   - Nonaktifkan tombol **Setujui Hasil Heat** di `app/admin/hasil-acara/page.tsx` jika `finished_heats < total_heats`, dan tangani rejection secara aman di `components/ui/overlays/ConfirmDialog.tsx`.
2. **Tutup Celah Autentikasi & Bypass Audit pada Endpoint Legacy**:
   - Tambahkan JWT + RBAC ketat pada `GET/POST /api/results`, `GET/PATCH /api/heats/[id]` (hapus field `email` wasit dan perbaiki enum `'ON_GOING'`), serta `GET/PATCH /api/event-book`.
3. **Lindungi `POST /api/admin/buku-acara/generate` dari Penghapusan Hasil Final**:
   - Tolak regenerasi pada kategori yang sudah memiliki heat `FINISHED` atau `RESULT_BOOK.is_final = true` tanpa prosedur reset eksplisit yang membersihkan `RESULT_BOOK`, menulis `ResultAuditLog`, dan menginvalidasi cache klasemen.

### Prioritas P1 — Konsistensi Data & Publikasi
4. **Satukan Sumber Data Excel Klasemen Admin (`handleDownloadResultExcel`)**:
   - Hapus perhitungan ulang medali di client (`app/admin/hasil-acara/page.tsx:280-385`) dan gunakan langsung objek `standings` dari server (atau arahkan ke `/api/export/medals`) agar 100% patuh terhadap Dynamic Competition Rules.
5. **Sinkronisasi Checksum Snapshot ke PDF & `PublicationArtifact`**:
   - Cetak `publication_code` + `payload_sha256` pada PDF Buku Hasil, samakan tampilan DQ/DNS/SP antara PDF Admin dan PDF Publik, serta siapkan pencatatan `PublicationArtifact` bila verifikasi checksum biner PDF dibutuhkan.
6. **Hapus Hack `registration_close = 2024-01-01`** di `app/api/event-config/route.ts:36`.

### Prioritas P2 — Tata Kelola Audit & RBAC
7. **Perketat Revisi Pasca-Final & Lengkapi Audit Trail**:
   - Wajibkan `reason` atau `REVERT` sebelum revisi kategori `is_final = true` di `PATCH /api/admin/hasil-acara/result/[id]`; tambahkan `recordResultAudit` + `invalidateStandingsCache()` pada `POST /api/admin/hasil-acara/heat/[id]/approve` dan `PATCH /api/event-book`.
8. **Harmonisasi RBAC `SUPER_ADMIN`**:
   - Perbarui `proxy.ts`, `/api/categories`, `/api/heats`, `/api/event-book`, dan `/api/manager/hasil-acara/**` agar seluruh kebijakan role konsisten dan tidak bergantung pada cookie plain `role`.

### Prioritas P3 — Keputusan Produk
9. **Keputusan Ruang Lingkup GSC Analytics**: Tentukan apakah modul Analytics terpisah akan dibangun setelah penutupan P0–P2 atau dicukupkan dengan Dashboard Admin dan portal Klasemen saat ini.

---

*Audit selesai dalam mode READ-ONLY. Menunggu persetujuan sebelum melakukan perubahan kode atau data.*
