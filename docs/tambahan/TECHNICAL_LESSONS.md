# Technical Lessons — Pelajaran Rekayasa Perangkat Lunak dari Audit Script Referensi

Dokumen ini merangkum pelajaran teknis, pola *anti-pattern*, dan prinsip modernisasi yang diperoleh dari membedah 24 script Python (`v1.py`–`v1000.py`, `pendaftar.py`–`pendaftar (3).py`, `statistik.py`, `statbaru.py`, `baru.py`, `compare.py`, `v1 (2).py`–`v3 (2).py`) tanpa mengubah script asli.

---

## 1. Pelajaran Arsitektur & Kode yang Paling Berharga

### 1.1 Bahaya Duplikasi Logika Bisnis ("Copy-Paste Evolution")
- **Fakta di kode**: Fungsi `normalize_institution`, `clean_spaces`, dan `time_to_centiseconds` disalin ulang di lebih dari 8 script berbeda. Akibatnya, aturan bisnis mulai menyimpang secara diam-diam:
  - `statbaru.py` mengurutkan klasemen berdasarkan total medali dulu, sedangkan `baru.py` mengurutkan Emas → Perak → Perunggu.
  - `statbaru.py` memakai *float* detik, sedangkan `v5.py` memakai integer *centiseconds*.
- **Pelajaran modernisasi**: Terapkan prinsip *Single Source of Truth* (DRY di level domain). Setiap aturan inti (parsing waktu, normalisasi instansi, perhitungan ranking, kuorum medali) harus hidup di satu modul murni (*pure domain module*) yang diimpor oleh API, Analytics, Ekspor Excel, dan Generator PDF.

### 1.2 Prinsip Karantina Non-Destruktif (*Non-Destructive Quarantine*)
- **Fakta di kode**: `pendaftar (2).py` dan `README.txt` tidak pernah langsung menghapus data yang tampak aneh (nama dummy, instansi mencurigakan, baris gagal parse). Semuanya dipisahkan ke folder `Pemeriksaan` dan `Data Dikecualikan` agar bisa diaudit ulang.
- **Pelajaran modernisasi**: Di aplikasi web, terapkan pola *soft flag* dan status karantina (`FLAGGED`, `NEEDS_REVIEW`, `EXCLUDED`) disertai alasan. Jangan pernah melakukan *hard delete* otomatis pada data pendaftar saat validasi menemukan anomali.

### 1.3 Jangan Menggantungkan Relasi pada Parsing Teks & Posisi Baris
- **Fakta di kode**: Script `v1.py`–`v7.py` menghabiskan ratusan baris regex untuk menebak batas nama vs sekolah dan mengelompokkan 4 baris estafet berurutan (`relay_without_team`). Satu spasi ekstra atau baris terpotong langsung mengacaukan tim.
- **Pelajaran modernisasi**: Relasi entitas harus ditegakkan oleh skema relasional database (`Foreign Key`, `CHECK`, dan `UNIQUE` constraint), bukan heuristik teks.

### 1.4 Integer Centiseconds Mengalahkan Float untuk Catatan Waktu
- **Fakta di kode**: Evolusi dari `time_to_seconds` (`float` di `v6.py` & `statbaru.py`) ke `time_to_centiseconds` (`int` di `v4.py`, `v5.py`, `v7.py`) menghilangkan anomali pembulatan saat membandingkan seri waktu `00:54.21` vs `00:54.21`.
- **Pelajaran modernisasi**: Seluruh perbandingan waktu dan *tie-breaking* di backend wajib menggunakan integer centiseconds.

### 1.5 Pemisahan Parsing, Kalkulasi, dan Presentasi (SOLID)
- **Fakta di kode**: `pendaftar (2).py` (3.906 baris) dan `v4.py` (4.147 baris) mencampurkan konfigurasi path Windows (`D:\Hub\...`), parsing input, aturan bisnis, dan formatting teks/Excel dalam satu file.
- **Pelajaran modernisasi**:
  - **Single Responsibility**: Pisahkan `Parser/Repository` (I/O), `DomainEngine` (logika murni), dan `Renderer` (JSON API / React UI / PDF / Excel).
  - **Dependency Inversion**: Modul `DomainEngine` menerima data terstruktur (*interfaces*) sehingga bisa diuji secara unit tanpa database, file sistem, maupun browser.
  - **Configuration Externalization**: Pindahkan path file, daftar alias instansi, dan ambang batas (*threshold* kemiripan, nilai kuorum) keluar dari kode sumber ke environment variable atau tabel konfigurasi.

---

## 2. Praktik Pengujian, Logging & Keamanan untuk Sistem Modern

1. **Automated Testing Berbasis Invarian**:
   - Script `compare.py` membuktikan bahwa panitia membutuhkan jaring pengaman otomatis sebelum publikasi. Di aplikasi web, ubah logika audit silang tersebut menjadi **unit test** (tie `1, 1, 3`, deduplikasi estafet, eksklusi `DQ`/`DNS`/`SP`, kuorum) dan **integration test** (otorisasi role, konsistensi snapshot vs web vs PDF).
2. **Audit Logging Terstruktur**:
   - Menggantikan file teks `laporan_audit.txt` yang tertimpa setiap kali dijalankan dengan tabel audit *append-only* (`ResultAuditLog`, `PublicationApproval`) dan structured logging JSON (tanpa mencetak token/password/PII).
3. **Skalabilitas Algoritma**:
   - Hindari loop `O(n²)` seperti `SequenceMatcher` tanpa *blocking* di dalam request HTTP sinkron. Pindahkan komputasi berat (pemindaian duplikat massal dan generasi PDF ratusan halaman) ke query terindeks atau *background job* dengan arsip di Object Storage.
4. **Kemandirian Output Publikasi**:
   - Script `v3 (2).py` membaca dua file teks terpisah (`rawacara.txt` dan `rekap_penghargaan.txt`), yang berisiko tidak sinkron jika salah satu file lupa diperbarui. Arsitektur web menyelesaikan risiko ini lewat satu **Publication Snapshot** tunggal yang melayani halaman web publik sekaligus generator PDF.
