# Phase 4.12 — Admin UX Deep Audit, Workflow Optimization & Information Architecture (READ-ONLY)

## 1. Executive Summary
Audit read-only terhadap 9 halaman Admin, `app/admin/layout.tsx`, `components/SidebarAdmin.tsx`, dan `components/admin/ui/*` menunjukkan bahwa fondasi visual Phase 4.10–4.11 sudah konsisten (`0` error TypeScript, `0` horizontal overflow pada 72 pengecekan viewport), namun masih terdapat celah alur kerja dan arsitektur informasi yang menghambat efisiensi panitia:
1. **Navigasi terputus**: Route `/admin/pengaturan` tidak terdaftar di `ADMIN_MENUS` (`components/SidebarAdmin.tsx`).
2. **Blind spot Dashboard**: Panel `Perlu Tindakan` hanya menampilkan antrean dokumen (`verif-docs`), belum menampilkan antrean pembayaran individu (`verif-payment`), tim/bayar estafet (`verif-estafet`), maupun kurasi hasil (`hasil-acara`).
3. **Akses baca pasca-approval Buku Acara tertutup**: Pada `app/admin/buku-acara/page.tsx`, tombol baris dikunci (`disabled={lomba.is_curated}`) sehingga panitia tidak dapat meninjau ulang daftar heat/lintasan setelah kategori disetujui.
4. **Label waktu menyesatkan di Buku Acara**: Saat status `generated`, kolom `Terakhir dilihat` menampilkan `displayDeadline` (tanggal tutup pendaftaran).
5. **63 temuan ESLint pre-existing**: Terdiri dari 47 error dan 16 warning; mayoritas aman ditunda (`39` `no-explicit-any` pada helper ekspor PDF/Excel dan `7` `set-state-in-effect` pola fetch-on-mount), sedangkan `14` `no-unused-vars` dan `1` `prefer-const` aman dibersihkan tanpa risiko runtime.

---

## 2. Repository Baseline
- **Branch**: `daffa` (`HEAD` baseline: `f64142c`)
- **TypeScript**: `npx tsc --noEmit` -> `0` error.
- **ESLint (10 file target Admin)**: `63` temuan (`47` errors, `16` warnings) terverifikasi melalui output JSON ESLint aktual.
- **Status Audit**: STRICT READ-ONLY (tidak ada file aplikasi, schema, API, atau konfigurasi yang diubah).

---

## 3. Workflow Mapping & Mermaid Diagram

```mermaid
flowchart LR
  D["Dashboard Admin"] -->|"Hanya link Dokumen"| VD["Verifikasi Dokumen"]
  D -.->|"Tidak ada pintasan Perlu Tindakan"| VP["Verifikasi Pembayaran"]
  D -.->|"Tidak ada pintasan Perlu Tindakan"| VE["Verifikasi Estafet"]
  D -->|"Menu Sidebar"| NL["Nomor Lomba"]
  NL --> BA["Buku Acara (Generate & Approve)"]
  BA -->|"Terkunci pasca-Approve (tidak bisa lihat ulang)"| BA_LOCK["Heat & Lintasan"]
  KW["Kelola Wasit"] --> W["Input Hasil Wasit"]
  W --> HA["Hasil Acara (Kurasi -> Revisi 30m -> Final)"]
  SET["Pengaturan Event (/admin/pengaturan)"] -.->|"Tidak ada di SidebarAdmin"| D
```

### Pemetaan Alur Operasional Utama
1. **Dashboard → Verifikasi Dokumen / Pembayaran / Estafet**: Admin memulai dari `Dashboard`, tetapi `Perlu Tindakan` hanya menautkan ke `/admin/verif-docs`. Admin harus membuka sidebar secara manual untuk mengecek apakah ada invoice menunggu di `/admin/verif-payment` atau tim estafet menunggu di `/admin/verif-estafet`.
2. **Nomor Lomba → Buku Acara → Peninjauan Heat**: Setelah pendaftaran ditutup di `/admin/pengaturan` (yang belum ada di sidebar), Admin men-generate buku acara di `/admin/buku-acara`, menyetujui per kategori via `ModalApprovalBukuAcara`, lalu menekan `Tampilkan Publik`. Hambatan: kategori yang sudah `Disetujui` tidak bisa dibuka kembali untuk sekadar melihat susunan lintasan.
3. **Kelola Wasit → Hasil Acara (Kurasi → Revisi → Final)**: Admin memantau hasil masuk di `/admin/hasil-acara`. Saat melakukan revisi waktu (`isEditing = true`), belum ada penjaga perubahan belum tersimpan jika Admin berpindah nomor lomba di panel kiri.

---

## 4. Audit 9 Halaman Admin & Komponen Bersama

| Halaman / Modul | Kekuatan | Temuan Utama (UX, IA & Fungsional) |
| :--- | :--- | :--- |
| `app/admin/dashboard/page.tsx` | Kartu statistik ringkas dengan `NumberFlow` dan paginasi `Aktivitas Wasit`. | `Perlu Tindakan` hanya mencakup dokumen; `fetch('/api/admin/dashboard')` tidak memakai `fetchWithAuth` (tidak auto-redirect saat sesi habis). |
| `app/admin/verif-docs/page.tsx` | Filter jenjang + indikator mismatch institusi sangat membantu. | Memuat `limit=1000` di client; PDF export (`downloadVerifDocsPdf`) masih mencetak `a.id.substring(0, 8)` di kolom `ID` alih-alih `student_id`. |
| `app/admin/verif-payment/page.tsx` | Summary diambil dari server sehingga angka kartu stabil antar tab. | Memuat `limit=9999` di client; verifikasi cepat invoice melakukan loop `PATCH` per item secara sekuensial tanpa transaksi atomik UI jika gagal di tengah. |
| `app/admin/verif-estafet/page.tsx` | Pemisahan tab `Verifikasi Tim` dan `Verifikasi Bayar` jelas. | Tidak ada pagination pada daftar tim maupun pembayaran; tab `Verifikasi Bayar` tidak memiliki `AdminStatCard` sehingga tata letak melompat saat ganti tab. |
| `app/admin/nomor-lomba/page.tsx` | Tab jenjang + filter kategori/gender + tabel `.gsc-table-card` rapi. | `Tarif Pendaftaran` menampilkan teks statis `"Rp100k – 250k"` (hardcoded) alih-alih rentang aktual dari `nomorLombaList`. |
| `app/admin/buku-acara/page.tsx` | Pagination server-side + `ConfirmDialog` untuk regenerate & publish. | Baris `Disetujui` menonaktifkan klik sehingga tidak bisa melihat detail heat; label `Terakhir dilihat` menampilkan `displayDeadline`. |
| `app/admin/kelola-wasit/page.tsx` | Tabel bersih setelah kolom password palsu dihapus; aksi CRUD lengkap. | Tidak ada pengelompokan/tautan ke nomor lomba yang ditangani wasit pada saat klik badge `X Nomor Lomba`. |
| `app/admin/hasil-acara/page.tsx` | Countdown revisi 30 menit + kurasi per kategori berjalan baik. | Paginasi tabel `Hasil Sementara` memakai panah kecil tanpa indikator halaman (`AdminPagination`); berpindah nomor lomba saat `isEditing` tidak memberi peringatan unsaved changes. |
| `app/admin/pengaturan/page.tsx` | Form bersih dengan `AdminPageLayout` dan `CardSkeleton`. | Tidak terdaftar di `SidebarAdmin.tsx` (`ADMIN_MENUS`), sehingga Admin hanya bisa mengaksesnya lewat URL langsung. |
| `components/admin/ui/*` | Konsisten di seluruh halaman Admin; `AdminDataTable` tersedia. | Sebagian halaman masih merender `<table>` manual di dalam `.gsc-table-card` daripada memakai `AdminDataTable` (wajar untuk tabel dengan custom row/sub-header, tidak perlu dipaksakan). |

---

## 5. Information Architecture Findings
- **Keterjangkauan Route**: `/admin/pengaturan` terisolasi dari menu navigasi Admin.
- **Prioritas Tindakan di Dashboard**: Panitia membutuhkan ringkasan lintas modul (Dokumen + Pembayaran + Estafet + Hasil Acara) di `Perlu Tindakan`, bukan hanya dokumen.
- **Konsistensi Tab**: Tab `Verifikasi Bayar` di `verif-estafet` kehilangan baris stat card yang ada di tab `Verifikasi Tim`, menyebabkan pergeseran posisi daftar ke atas.
- **Akurasi Label**: `Terakhir dilihat` pada `buku-acara` menampilkan tanggal tutup pendaftaran.

---

## 6. Table & Interaction Audit
- **Search & Filter**: Halaman `verif-docs`, `verif-payment`, `nomor-lomba`, dan `kelola-wasit` responsif dengan reset halaman ke-1 saat filter berubah.
- **Pagination**: `hasil-acara` (tabel sementara) belum menampilkan nomor halaman/total halaman; `verif-estafet` belum memiliki pagination.
- **Edit Guard**: `hasil-acara` membolehkan klik kategori lain saat `isEditing === true` tanpa konfirmasi, berisiko menghilangkan suntingan waktu yang belum disimpan.
- **Read-only View**: `buku-acara` tidak membedakan aksi `Lihat Detail` vs `Approve` untuk kategori yang sudah `Disetujui`.

---

## 7. Responsive UX Findings
- Hasil QA otomatis Phase 4.11 (`320px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1280px`, `1440px`) mencatat **0 horizontal overflow** pada 72 pengecekan.
- Penyesuaian `pt-5` pada `AdminPageLayout.tsx` mengatasi double padding mobile.
- Area yang masih padat di layar `375px`: bar aksi `Tampilkan Publik` / `Unduh PDF` / `Generate Ulang` di `buku-acara` sebaiknya memakai `flex-wrap` agar label tombol tidak terhimpit di viewport `320px`.

---

## 8. ESLint Technical Debt Ledger (63 Temuan Aktual)

| File | Rule | Jumlah | Penyebab | Risiko Aktual | Rekomendasi |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `buku-acara/page.tsx`, `hasil-acara/page.tsx` | `@typescript-eslint/no-explicit-any` | 39 | Objek JSON mentah pada generator PDF/Excel & list item | **LOW** — Tidak memengaruhi runtime | **SAFE TO DEFER** (atau ketik interface bertahap di helper PDF) |
| `buku-acara`, `hasil-acara`, `kelola-wasit`, `nomor-lomba`, `verif-docs`, `verif-payment` | `@typescript-eslint/no-unused-vars` | 14 | Import `Image` sisa migrasi header + variabel/helper tak terpakai di `hasil-acara` | **LOW** — Dead code / warning ringan | **AMAN DIPERBAIKI** (hapus import & var tak terpakai) |
| `buku-acara`, `hasil-acara`, `kelola-wasit`, `nomor-lomba`, `verif-docs`, `verif-payment` | `react-hooks/set-state-in-effect` | 7 | Pemanggilan `fetch*()` async di dalam `useEffect` mount & `setMounted(true)` | **SAFE TO DEFER** — Pola mount standar; ubah massal berisiko regresi | **DEFER** (pertahankan stabilitas lifecycle) |
| `hasil-acara/page.tsx:232`, `kelola-wasit/page.tsx:79` | `react-hooks/exhaustive-deps` | 2 | `useEffect` tidak menyertakan `fetchCategories` / `fetchWasit` | **MEDIUM** — Potensi stale closure jika filter berubah | **EVALUASI HATI-HATI** (bungkus `useCallback` hanya jika diperlukan) |
| `hasil-acara/page.tsx:1243` | `prefer-const` | 1 | `let displayRows = group.rows` tidak pernah di-reassign | **LOW** — Gaya penulisan | **AMAN DIPERBAIKI** (`const displayRows`) |

---

## 9. Business Logic & Security Integrity Review
- **Auth & Role**: Seluruh endpoint Admin tetap dilindungi JWT (`resolveRequestUser`) dan pemeriksaan role `ADMIN`/`SUPER_ADMIN`. Namun `app/admin/dashboard/page.tsx` masih memakai `fetch` biasa tanpa `fetchWithAuth`, sehingga sesi kedaluwarsa hanya memunculkan pesan error generik alih-alih mengarahkan ke `/login`.
- **Integritas Data**: Tidak ditemukan celah P0 pada alur verifikasi dokumen, pembayaran, estafet, buku acara, atau hasil lomba; `ConfirmDialog` aktif pada seluruh aksi destruktif/finalisasi.

---

## 10. Prioritized Recommendations (P0–P3)

| ID | Halaman | Temuan | Dampak | Prioritas | Rekomendasi | Risiko Perubahan |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| R1 | `SidebarAdmin.tsx` | `/admin/pengaturan` tidak ada di menu sidebar | Admin tidak bisa membuka Pengaturan Event dari navigasi | **P1** | Tambahkan item `Pengaturan` (`/admin/pengaturan`) ke `ADMIN_MENUS` | Sangat rendah |
| R2 | `admin/buku-acara` | Kategori `Disetujui` terkunci (`disabled`) dan label `Terakhir dilihat` menampilkan deadline | Admin tidak bisa melihat ulang heat pasca-approve; informasi tanggal keliru | **P1** | Izinkan buka modal mode lihat (`read-only`) saat `is_curated`, dan perbaiki label `Deadline Pendaftaran` | Rendah |
| R3 | `admin/dashboard` | `Perlu Tindakan` hanya menampilkan dokumen; `fetch` biasa tanpa `fetchWithAuth` | Panitia melewatkan antrean bayar/estafet/kurasi; sesi habis tidak redirect | **P2** | Pertimbangkan ringkasan antrean bayar/estafet (jika API sudah/ringan) dan ganti ke `fetchWithAuth` | Rendah |
| R4 | `admin/hasil-acara` | Tidak ada guard saat pindah kategori di tengah `isEditing`; paginasi sementara tanpa indikator halaman | Perubahan waktu belum disimpan bisa hilang; posisi halaman tidak jelas | **P2** | Tambahkan konfirmasi/blokir ringan saat `isEditing` dan tampilkan indikator `Hal X / Y` | Rendah |
| R5 | `admin/verif-estafet` | Tidak ada pagination & tab `Verifikasi Bayar` tanpa stat cards | Daftar panjang memperlambat scroll; layout melompat antar tab | **P2** | Tambahkan `AdminStatCard` di tab `PAYMENTS` dan `AdminPagination` client-side | Rendah |
| R6 | `admin/verif-docs` | PDF export masih mencetak potongan UUID pada kolom `ID` | Bocoran ID internal di dokumen cetak | **P2** | Ganti kolom `ID` PDF dengan `a.student_id || '-'` | Sangat rendah |
| R7 | `admin/buku-acara` | Bar tombol `Tampilkan Publik`/`Unduh PDF`/`Generate Ulang` tidak `flex-wrap` | Tombol berpotensi sempit di viewport `320px` | **P3** | Tambahkan `flex-wrap` pada container tombol | Sangat rendah |
| R8 | Multi-file Admin | 14 `no-unused-vars` (import `Image`) + 1 `prefer-const` | Kebersihan kode tanpa risiko runtime | **P3** | Bersihkan import `Image` tak terpakai dan ubah `let` -> `const` | Sangat rendah |

---

## 11. Independent Review & Disagreements
*(Catatan jujur: dilakukan melalui tinjauan multi-peran oleh satu agent — UX/Product, Frontend Architect, QA/Business Logic, dan Security Reviewer).*
- **UX vs. Frontend Architect**: UX mengusulkan penambahan counter pembayaran/estafet di `Perlu Tindakan` Dashboard (`R3`); Frontend Architect mengingatkan agar tidak menambah request API baru di `/api/admin/dashboard` jika belum tersedia—implementasi harus memanfaatkan query ringan di endpoint dashboard yang sama atau dibatasi pada `fetchWithAuth` terlebih dahulu.
- **QA vs. Frontend Architect**: QA menekankan agar 7 temuan `react-hooks/set-state-in-effect` **tidak** di-refactor massal karena fetch-on-mount saat ini sudah stabil dan lolos 66 tes regresi. Sepakat menunda temuan tersebut (`SAFE TO DEFER`).

---

## 12. Proposed Implementation Roadmap
1. **Tahap 1 (Safe Quick Wins — P1 & P3)**: `R1` (tambah `Pengaturan` di `SidebarAdmin`), `R2` (mode lihat ulang Buku Acara + perbaiki label tanggal), `R6` (hapus potongan UUID di PDF Verif Docs), `R7` (`flex-wrap` tombol Buku Acara), `R8` (bersihkan 14 unused vars + 1 `prefer-const`).
2. **Tahap 2 (Workflow & Interaction — P2)**: `R3` (`fetchWithAuth` di Dashboard + evaluasi ringkasan antrean), `R4` (guard `isEditing` + indikator halaman di Hasil Acara), `R5` (`AdminStatCard` & `AdminPagination` di Verif Estafet).

---

## 13. Regression Risks
- Mengubah `ModalApprovalBukuAcara` agar mendukung mode lihat (`is_curated = true`) harus tetap menyembunyikan/menonaktifkan tombol approve agar tidak memicu approval ganda.
- Penambahan pagination di `verif-estafet` harus me-reset `currentPage` ke `1` setiap kali tab, filter status, atau pencarian berubah.

---

## 14. Acceptance Criteria (Untuk Eksekusi Implementasi Nanti)
- Admin dapat mengakses `/admin/pengaturan` langsung dari `SidebarAdmin`.
- Kategori `Disetujui` di `/admin/buku-acara` dapat dibuka dalam mode lihat tanpa mengizinkan approve ulang.
- Tidak ada kebocoran UUID di ekspor PDF `verif-docs`.
- `npx tsc --noEmit` (`0` error), 66/66 test regresi PASS, 3/3 Playwright PASS, `npm run build` PASS, dan `0` horizontal overflow pada `320px`–`1440px`.

---

## 15. Final Verdict
**READ-ONLY AUDIT COMPLETE — READY FOR USER APPROVAL.** Tidak ada kode aplikasi yang diubah selama audit ini; implementasi Phase 4.12 menunggu persetujuan roadmap di atas.
