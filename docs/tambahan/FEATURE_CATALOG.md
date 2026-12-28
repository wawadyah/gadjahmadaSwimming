# Feature Catalog — Ekstraksi Fitur Website dari Logika Referensi

Katalog ini menerjemahkan seluruh kemampuan yang ditemukan pada 24 script Python ke dalam spesifikasi fitur aplikasi web yang terstruktur, lengkap dengan kebutuhan backend, frontend, database, kompleksitas, dan prioritas pengembangan.

---

## 1. Core Features

| Fitur | Deskripsi & Business Logic | Backend / DB / Frontend | Kompleksitas | Prioritas |
| :--- | :--- | :--- | :---: | :---: |
| **Manajemen Registrasi & Tim Estafet** | Pendaftaran individu dan estafet (4 atlet: 2 Putra + 2 Putri) dengan penentuan otomatis `OFFICIAL` vs `SPARING` dari kesamaan instansi ternormalisasi. | **BE**: API transaksi + validasi komposisi. **DB**: Constraint unik `(athlete_id, category_id)` & partial unique index estafet. **FE**: Form pilih nomor, modal buat/gabung tim via kode. | Tinggi | P0 (Sudah Ada / Inti) |
| **Seeding Heat & Lintasan Otomatis** | Membagi peserta ke seri dan lintasan tengah-ke-luar (`4, 5, 3, 6, 2, 7, 1, 8`), menempatkan tercepat di heat terakhir, dan menjamin minimal 3 peserta pada heat awal. | **BE**: `SeedingService` idempoten dalam transaksi. **DB**: `RaceHeat`, `RaceResult`. **FE**: Pratinjau heat/lintasan + mode baca pasca-approve. | Sedang | P0 (Sudah Ada / Inti) |
| **Input & Kurasi Hasil Pertandingan** | Wasit mencatat waktu (`mm:ss.cc`) dan status (`NO`, `DQ`, `DNS`, `SP`); Admin melakukan kurasi, masa revisi 30 menit, dan finalisasi resmi. | **BE**: Endpoint wasit + kurasi + finalisasi + audit log. **DB**: `RaceResult`, `EventBook`, `ResultAuditLog`. **FE**: Antarmuka input cepat + guard perubahan belum disimpan. | Tinggi | P0 (Sudah Ada / Inti) |

---

## 2. Data Management

| Fitur | Deskripsi & Business Logic | Backend / DB / Frontend | Kompleksitas | Prioritas |
| :--- | :--- | :--- | :---: | :---: |
| **Direktori Instansi & Alias Manager** | Mengelola daftar instansi kanonik beserta alias/singkatan dan klasifikasi jenjang (`SMA` vs `PERGURUAN TINGGI`), menggantikan kamus statis `INSTITUTION_MAP` di `pendaftar (2).py` dan `byins.py`. | **BE**: CRUD kamus alias + normalisasi otomatis saat input. **DB**: Tabel `Institution` & `InstitutionAlias` (unique alias). **FE**: Combobox pencarian instansi + panel kelola alias. | Sedang | P1 |
| **Bulk Import Peserta/Hasil dengan Pratinjau** | Mengimpor TSV/CSV/Excel dari sumber eksternal melalui parser tervalidasi sebelum menulis ke database. | **BE**: Parser streaming + *dry-run validation* mengembalikan baris valid/warning/error. **DB**: Batch insert transaksional. **FE**: Upload dropzone + tabel pratinjau error per baris. | Sedang | P2 |

---

## 3. Data Validation & Data Verification

| Fitur | Deskripsi & Business Logic | Backend / DB / Frontend | Kompleksitas | Prioritas |
| :--- | :--- | :--- | :---: | :---: |
| **Deteksi Anomali & Karantina Pendaftar** | Menandai otomatis nama dummy (`TEST`/`DUMMY`), nama mencurigakan (angka/terlalu pendek), instansi identik dengan nama peserta, serta ketidakcocokan jenjang vs nama instansi. | **BE**: `DataQualityService` menghasilkan kode peringatan non-destruktif. **DB**: Kolom/tabel `DataQualityFlag`. **FE**: Lencana peringatan inline & filter "Perlu Dicek" di halaman verifikasi. | Rendah–Sedang | P1 |
| **Antrean Deteksi Duplikat Fuzzy** | Mengidentifikasi potensi peserta atau instansi ganda menggunakan kemiripan string (`>= 0.90`) dan blok kunci terindeks, menggantikan folder `Potensi Data Ganda`. | **BE**: Endpoint pemindaian duplikat + aksi *Gabung* / *Tandai Bukan Duplikat*. **DB**: Ekstensi `pg_trgm` atau indeks trigram + tabel resolusi duplikat. **FE**: Kartu perbandingan sisi-ke-sisi dua kandidat. | Sedang | P2 |
| **Cross-Check Integrity Validator** | Adaptasi `compare.py` untuk memverifikasi kelengkapan pra-publikasi: tidak ada rank ganda yang keliru, tidak ada heat final kosong, dan semua kategori memiliki status jelas. | **BE**: `PublicationValidator` dijalankan sebelum snapshot dibuat. **DB**: Read-only query ke `RaceHeat`/`RaceResult`/`EventBook`. **FE**: Daftar periksa (*checklist*) pra-publikasi dengan status lulus/gagal. | Rendah–Sedang | P1 |

---

## 4. Analytics (Khusus `SUPER_ADMIN`)

| Fitur | Deskripsi & Business Logic | Backend / DB / Frontend | Kompleksitas | Prioritas |
| :--- | :--- | :--- | :---: | :---: |
| **Klasemen Instansi Terbaik Dinamis** | Menggabungkan medali individu + estafet (1 tim = 1 medali) hanya dari hasil final sah, diurutkan **Emas → Perak → Perunggu**, otomatis mengikuti revisi hasil terbaru. | **BE**: Endpoint `GET /api/superadmin/analytics/institutions` (guard `SUPER_ADMIN`). **DB**: Query hasil final + invalidasi cache. **FE**: Tabel klasemen dengan filter jenjang dan rincian individu vs estafet. | Sedang | P1 |
| **Klasemen Individu Terbaik Dinamis** | Menghitung akumulasi medali **hanya nomor individu** (estafet dikecualikan) per atlet ternormalisasi, dipisah jenjang & gender, urut **Emas → Perak → Perunggu**. | **BE**: Endpoint `GET /api/superadmin/analytics/athletes` (guard `SUPER_ADMIN`). **DB**: Relasi `Athlete` → `Registration` → `RaceResult`. **FE**: Leaderboard perenang terbaik + drill-down riwayat nomor lomba. | Sedang | P1 |
| **Dashboard Statistik Kompetisi Multi-Dimensi** | Adaptasi `statbaru.py`: distribusi peserta per gaya, gender, jenjang, tingkat DQ/DNS/SP, statistik waktu tercepat/rata-rata per nomor, dan indikator kualitas data. | **BE**: Aggregator terukur dengan cache pendek. **DB**: Indeks komposit pada `RaceResult` & `SwimmingCategory`. **FE**: Kartu KPI, grafik batang/distribusi, dan filter lintas dimensi. | Sedang | P2 |

---

## 5. Reporting & Publication

| Fitur | Deskripsi & Business Logic | Backend / DB / Frontend | Kompleksitas | Prioritas |
| :--- | :--- | :--- | :---: | :---: |
| **Publication Snapshot & Versioning** | Membekukan hasil final, ranking, dan statistik ke versi publikasi tetap (`v1`, `v2`, ...) dengan siklus hidup `DRAFT` → `IN_REVIEW` → `PUBLISHED` → `SUPERSEDED`. | **BE**: `PublicationService` + audit persetujuan. **DB**: `Publication`, `PublicationVersion`, `PublicationSnapshot`, `PublicationApproval`. **FE**: Panel manajemen versi Buku Hasil. | Tinggi | P1 |
| **Buku Hasil Web Publik (Tanpa Login)** | Halaman publik membaca langsung dari `PublicationSnapshot` berstatus `PUBLISHED`, menampilkan ringkasan, klasemen medali, dan hasil tiap nomor lomba. | **BE**: Public read-only API tanpa data sensitif. **DB**: Query by `public_slug` & `status = PUBLISHED`. **FE**: Halaman SSR/ISR responsif dengan pencarian & filter nomor lomba. | Sedang | P1 |
| **Generator PDF Buku Hasil Resmi** | Menghasilkan arsip PDF deterministik dari `PublicationSnapshot` yang sama dengan web publik, lengkap dengan sampul, nomor halaman, header tabel berulang, dan tata letak estafet. | **BE**: Worker/route PDF server-side + penyimpanan arsip + hash SHA-256. **DB**: `PublicationArtifact`. **FE**: Tombol unduh PDF di portal publik dan arsip versi. | Tinggi | P1 |

---

## 6. Administration & Automation

| Fitur | Deskripsi & Business Logic | Backend / DB / Frontend | Kompleksitas | Prioritas |
| :--- | :--- | :--- | :---: | :---: |
| **Audit Trail Perubahan Hasil & Publikasi** | Mencatat setiap revisi waktu, perubahan status DQ/DNS/SP, pembatalan hasil final, dan persetujuan publikasi beserta aktor dan alasan. | **BE**: Pencatatan wajib di dalam transaksi mutasi. **DB**: `ResultAuditLog` (append-only). **FE**: Panel histori perubahan di detail hasil & manajemen versi. | Rendah–Sedang | P1 |
| **Rekonsiliasi Ekspor Excel/CSV Multi-Sheet** | Adaptasi `baru.py` & `v5.py`: ekspor buku kerja multi-sheet (Ringkasan, Klasemen Instansi, Perenang Terbaik, Detail Hasil) untuk kebutuhan arsip panitia. | **BE**: Streaming generator `xlsx` dari domain engine yang sama. **DB**: Read-only snapshot/final query. **FE**: Tombol *Unduh Excel* di modul Analytics/Publikasi. | Rendah | P2 |
