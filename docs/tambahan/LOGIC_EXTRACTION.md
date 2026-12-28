# Logic Extraction Report — Reverse Engineering Direktori Referensi

Dokumen ini merangkum logika pemrograman, algoritma, struktur data, dan alur pemrosesan dari 24 script Python dan `README.txt` di direktori referensi. Seluruh contoh menggunakan data sintetis. Temuan dibagi secara tegas antara fakta yang ada di kode sumber dan implikasi desain.

---

## 1. Inventaris Script & Pengelompokan Keluarga Logika

Script di direktori referensi berevolusi secara iteratif melalui lima keluarga fungsional (ditambah 3 file stub `tempCodeRunnerFile*.py` berukuran 5–14 byte yang tidak memuat logika):

| Keluarga | Script Sumber | Peran Utama | Input → Output |
| :--- | :--- | :--- | :--- |
| **1. Pembersihan Pendaftar & Kualitas Data** | `pendaftar.py` → `pendaftar (2).py` (3.906 baris) | Parsing teks pendaftar mentah, normalisasi instansi/typo, pemisahan dummy/anomali, deteksi duplikat fuzzy, dan generasi 12+ file statistik + breakdown | Teks mentah pendaftar → Folder `Data Bersih Final`, `Breakdown`, `Pemeriksaan`, `Statistik` |
| **2. Direktori Manajer & Instansi** | `allmanager.py`, `listmanager.py`, `byins.py` | Ekstraksi daftar manajer unik, pengelompokan instansi berdasarkan jenjang/jenis (`institution_group`), dan deduplikasi | Teks daftar pendaftar/manajer → Daftar terstruktur `.txt` |
| **3. Parsing Buku Acara, Seeding & Spreadsheet** | `v1.py` → `v2.py` → `v3.py` → `v4.py` → `v5.py` → `v6.py` → `v7.py` → `v1000.py` | Parsing jadwal lomba mentah ke TSV, pengelompokan tim estafet (4 atlet/tim), algoritma *heat & lane seeding*, kalkulasi ranking/poin, dan pembuatan workbook Excel/Google Sheets dengan dropdown status + rumus dinamis | Teks/TSV acara → TSV bersih, tabel teks terformat, dan `.xlsx` (sheet acara + sheet penghargaan) |
| **4. Statistik Lomba & Rekap Medali** | `pendaftar (3).py`, `statistik.py`, `statbaru.py`, `baru.py` | Parsing hasil akhir, agregasi statistik per atlet/instansi/gaya/gender/DQ/waktu, perhitungan kuorum, dan klasemen medali V1 (individu saja) vs V2 (individu + estafet) | Teks hasil lomba → Laporan `.txt` per dimensi + Excel klasemen medali |
| **5. Audit Silang & Generasi PDF Buku Hasil** | `compare.py`, `v1 (2).py`, `v2 (2).py`, `v3 (2).py` | Membandingkan dua dataset hasil lomba (acuan vs target) untuk menemukan rank ganda, atlet hilang, atau waktu meleset; serta menyusun `Buku_Hasil.pdf` multi-acara + tabel penghargaan via `ReportLab` | TSV hasil + teks rekap penghargaan → Laporan audit `.txt` dan PDF resmi A4 |

---

## 2. Alur Pemrosesan Antarscript (Data Pipeline Historis)

```mermaid
flowchart LR
  RAW_REG["Data Pendaftar Mentah"] --> P2["pendaftar (2).py (Clean, Fuzzy Dedupe, Breakdown)"]
  RAW_REG --> MGR["allmanager.py / byins.py (Direktori & Grup Instansi)"]
  RAW_EV["Draft Jadwal Acara"] --> V1V3["v1.py -> v2.py -> v3.py (Parse ke TSV & Isi Lintasan)"]
  V1V3 --> V4V7["v4.py..v7.py / v1000.py (Seeding Heat, Formula Excel/GSheets, Award Sheet)"]
  V4V7 --> RES["Hasil Pertandingan (TSV/TXT)"]
  RES --> COMP["compare.py (Audit Silang Acuan vs Target)"]
  RES --> STAT["statbaru.py / baru.py (Statistik & Rekap Medali)"]
  RES --> PDF["v3 (2).py (ReportLab Buku Hasil PDF)"]
  STAT --> PDF
```

**Mengapa arsitektur ini terpecah menjadi banyak script?**
Setiap script awalnya dibuat untuk menyelamatkan satu tahap operasional panitia secara cepat menggunakan file perantara (`.txt`, `.tsv`, `.xlsx`). Akibatnya, fungsi normalisasi waktu (`time_to_centiseconds`), normalisasi instansi (`normalize_institution`), dan parser teks diulang di hampir semua script dengan sedikit variasi aturan.

---

## 3. Ekstraksi Logika Bisnis Reusable

### 3.1 Normalisasi Teks & Institusi (`pendaftar (2).py`, `byins.py`, `allmanager.py`)
- **Masalah**: Peserta dan manajer mengetik nama instansi secara tidak seragam (contoh sintetis: `"SMAN 1 Harapan"`, `"SMA N 1 Harapan"`, `"SMA Negri 1 Harapan"`, `"UNUS"` vs `"Universitas Nusantara"`).
- **Algoritma**: Pipeline deterministik 4 tahap: (1) pembersihan whitespace & non-breaking space `\u00a0` + uppercase, (2) koreksi kamus typo (`TYPO_MAP`), (3) ekspansi kamus singkatan (`INSTITUTION_MAP`), (4) penyeragaman prefix sekolah (`SCHOOL_PREFIXES`, misal `SMAN` → `SMA NEGERI`).
- **Kelebihan & Kekurangan**: Sangat cepat (`O(k)` per string) dan deterministik, tetapi bergantung pada kamus statis yang tertanam di kode.
- **Risiko tanpa modifikasi**: Penggantian substring tanpa batas kata (*word boundary*) dapat merusak nama sekolah swasta atau yayasan; kode di web wajib memakai regex `\b` dan tabel alias di database.

### 3.2 Deteksi Dummy, Anomali & Karantina Data (`pendaftar (2).py`, `README.txt`)
- **Masalah**: Data uji coba (`TEST`, `DUMMY`, `CONTOH`), input rusak, atau instansi yang identik dengan nama peserta mencemari daftar resmi.
- **Algoritma**: Klasifikasi berbasis aturan (`is_dummy_name`, `is_suspicious_name`, `is_self_institution`, `is_bad_institution`) yang memisahkan baris bermasalah ke folder *karantina* (`Data Dikecualikan`, `Perlu Dicek`, `Data Tidak Terbaca`) tanpa menghapusnya.
- **Mengapa penting**: Memisahkan data meragukan ke antrean tinjauan mencegah kehilangan data valid akibat salah format (prinsip *non-destructive quarantine*).

### 3.3 Deteksi Duplikat & Fuzzy Matching (`pendaftar (2).py`)
- **Masalah**: Satu peserta atau instansi terdaftar dua kali dengan salah ketik minor (contoh sintetis: `"Rina Pratama"` vs `"Rina Pratami"`).
- **Algoritma**: Perbandingan berpasangan (*pairwise*) menggunakan `difflib.SequenceMatcher(None, a, b).ratio()`. Nama dengan kemiripan `>= 0.90` (dan tidak identik) masuk kelompok *Nama Mirip*, sedangkan nama identik dikelompokkan sebagai *Duplikat Nama*.
- **Kelemahan**: Kompleksitas `O(n²)` tidak cocok untuk eksekusi sinkron pada tabel besar di web; perlu *blocking key* (misal 3 huruf awal + jenjang atau trigram PostgreSQL `pg_trgm`).

### 3.4 Normalisasi & Konversi Waktu Renang (`v5.py`, `v7.py`, `statbaru.py`, `compare.py`)
- **Masalah**: Catatan waktu datang dalam beragam format (`01:02.34`, `1:02:34`, `62.34`, `62`, `NT`, `DQ`, `DNS`, `SP`).
- **Algoritma**: Parsing regex bertingkat ke satuan integer **centiseconds** (`minutes * 6000 + seconds * 100 + centiseconds`) agar perbandingan dan pengurutan bebas dari galat *floating-point*. Token non-kompetitif (`NT`, `DQ`, `DNS`, `SP`, `-`, `0`) dipetakan ke `null`.

### 3.5 Pengelompokan Estafet & Heat/Lane Seeding (`v4.py`, `v5.py`, `v7.py`)
- **Masalah**: Menyusun seri (heat) dan lintasan (lane) secara adil sesuai aturan renang.
- **Algoritma**:
  1. Memisahkan peserta ber-seed time (*seeded*, urut menaik dari tercepat) dan tanpa seed time (*unseeded*, urut alfabetis).
  2. Membagi total peserta ke `ceil(total / LANE_COUNT)` heat dengan distribusi seimbang pada 2 heat (selang-seling) atau `>= 3` heat (pembagian rata + sisa).
  3. Untuk estafet, 4 baris atlet dikelompokkan berdasarkan nomor tim (`No Tim`) dan memakai `min(valid_seed_times)` sebagai seed time grup.
- **Risiko tanpa modifikasi**: Fallback chunking 4-baris pada `relay_without_team` rawan menggabungkan atlet dari instansi berbeda jika urutan input bergeser. Di web, tim estafet wajib berelasi eksplisit (`RelayTeam` ↔ `RelayTeamMember`).

### 3.6 Perhitungan Medali, Kuorum & Ranking (`v4.py`, `v5.py`, `baru.py`, `statbaru.py`)
- **Fakta penting & inkonsistensi antarscript**:
  - `baru.py` menghitung kuorum per jenjang dengan syarat `jenjang_counts[j] >= 3`, hanya mengesahkan status `"NO"`, dan membedakan `school_v1` (individu saja) vs `school_v2` (individu + estafet, 1 tim = 1 medali).
  - `statbaru.py` mengurutkan klasemen berdasarkan **total medali terbanyak dahulu** (`-(gold + silver + bronze)`), baru kemudian emas. **Peringatan**: ini bertentangan dengan standar kompetisi Olimpiade/akuatik dan keputusan produk GSC 2026 (Emas → Perak → Perunggu).
  - `v4.py`–`v7.py` menanamkan formula spreadsheet (`COUNTIFS`, `RANK`) langsung ke sel Excel/Google Sheets agar panitia bisa merevisi waktu secara langsung saat lomba.

### 3.7 Audit Silang Dataset (`compare.py`)
- **Masalah**: Memastikan hasil yang dipublikasikan identik dengan hasil resmi wasit/panitia.
- **Algoritma**: Memetakan dua dataset berdasarkan judul nomor lomba ternormalisasi dan kategori (`SMA`/`PT`), lalu mendeteksi 7 jenis anomali: `EVENT HILANG`, `KATEGORI HILANG/TAMBAHAN`, `DUPLIKASI RANK`, `ATLET HILANG`, `ATLET TIDAK DIKENAL`, `RANK SALAH`, dan `WAKTU SALAH`.

### 3.8 Penyusunan PDF Buku Hasil (`v1 (2).py` → `v3 (2).py`)
- **Masalah**: Menghasilkan dokumen PDF cetak yang rapi lintas halaman untuk nomor individu, estafet (dengan daftar anggota `•`), dan tabel penghargaan.
- **Algoritma**: Menggunakan `ReportLab` (`SimpleDocTemplate`, `Table`, `Paragraph`, `PageBreak`), palet warna GSC (`#198182`, `#E6F2F2`, `#F5F5F5`), header tabel berulang (`repeatRows=1`), dan pemisahan halaman per acara/penghargaan.
