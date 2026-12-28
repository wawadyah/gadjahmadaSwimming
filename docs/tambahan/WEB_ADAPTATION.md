# Python to Web Application Adaptation Blueprint

Dokumen ini memetakan setiap logika dari script Python referensi ke lapisan aplikasi web yang tepat: **Database**, **Backend Service**, **Background Job**, atau **Frontend**. Prinsip dasarnya sederhana: jangan memindahkan seluruh proses berat Python ke JavaScript browser, dan jangan menaruh aturan integritas bisnis hanya di UI.

---

## 1. Matriks Pemetaan Lapisan (Backend vs Database vs Frontend)

| Logika Python Asli | Lapisan Utama Web | Mengapa di Lapisan Ini? | Peran Lapisan Pendukung |
| :--- | :--- | :--- | :--- |
| Normalisasi teks & instansi (`normalize_institution`) | **Backend Service** + **Database** | Menjamin satu sumber kebenaran saat create/update dan import; tidak bisa diakali client | Frontend hanya menampilkan saran *autocomplete* dari API |
| Deteksi dummy & anomali (`is_dummy_name`, `is_bad_institution`) | **Backend Validation Service** | Validasi server mencegah data sampah masuk tabel utama; anomali diberi flag status tinjauan | Frontend memberi umpan balik inline saat input atau pratinjau import |
| Fuzzy duplicate detection (`SequenceMatcher`) | **Database (`pg_trgm` / indeks)** + **Backend/Worker** | Pencarian `O(n²)` di memori browser akan membekukan UI; database lebih cepat dan terindeks | Frontend menampilkan antrean "Potensi Data Ganda" dengan tombol *Gabung* / *Abaikan* |
| Normalisasi & konversi waktu ke centiseconds (`time_to_centiseconds`) | **Shared Pure Domain Module** (Backend otoritatif, Frontend untuk preview) | Backend wajib memvalidasi & menyimpan format kanonik; frontend memakai fungsi murni yang sama untuk format input instan | Database menyimpan string terformat dan/atau integer centiseconds terindeks |
| Pengelompokan estafet (`group_records`) | **Database Relational Schema** + **Backend Transaction** | Menghilangkan heuristik chunking 4-baris yang rapuh; foreign key & constraint menjamin integritas 2 Putra + 2 Putri | Frontend menyediakan alur pembuatan tim, kode undangan, dan konfirmasi anggota |
| Heat & Lane Seeding (`seed_event`) | **Backend Service** (dalam transaksi DB) | Menjamin hasil deterministik dan idempoten saat banyak admin mengakses bersamaan | Frontend menampilkan visualisasi heat/lintasan dan dialog konfirmasi *Generate Ulang* |
| Perhitungan ranking, kuorum & medali (`process_medals`, `calculate_ranks`) | **Backend Domain Engine** (Pure Function) | Aturan kuorum, deduplikasi estafet, dan tie-breaking (1, 1, 3) wajib konsisten antara API, Analytics, dan Buku Hasil | Database menyimpan sumber kebenaran hasil final (`RaceResult` + status final) |
| Audit silang dataset (`compare.py`) | **Backend Verification Service** | Memvalidasi konsistensi antara hasil operasional dan snapshot publikasi sebelum rilis | Frontend menampilkan ringkasan *diff* atau status "Siap Publikasi" |
| Generasi PDF Buku Hasil (`v3 (2).py` / ReportLab) | **Backend / Async Worker** + **Object Storage** | Generasi dokumen multi-halaman di browser rentan gagal memori di perangkat mobile dan tidak deterministik antar-OS | Frontend hanya memicu proses, memantau status, dan mengunduh URL arsip PDF |
| Breakdown per instansi & status (`save_breakdown`) | **Database Query (Indexed Filter)** + **Backend API** | Tidak perlu menghasilkan ratusan file `.txt` statis; cukup query terindeks dengan filter dan paginasi | Frontend menampilkan tab status, dropdown instansi, pencarian, dan tabel terpaginasi |

---

## 2. Adaptasi Detail per Lapisan

### 2.1 Backend Layer
1. **Service Layer Terpisah**: Pecah script monolitik 3.900 baris menjadi service kecil yang fokus:
   - `NormalizationService` (institusi, nama, waktu renang).
   - `DataQualityService` (flag dummy, mismatch jenjang-instansi, deteksi duplikat).
   - `SeedingService` (pembagian heat dan penempatan lintasan tengah-ke-luar).
   - `RankingAndMedalService` (perhitungan *pure* peringkat heat, peringkat jenjang, kuorum, medali individu, dan medali instansi).
   - `PublicationService` (validasi pra-publikasi, pembuatan *Publication Snapshot*, dan orkestrasi pembuatan PDF).
2. **Transaksi Database**: Operasi pembuatan heat, perubahan status final, dan pembuatan snapshot publikasi harus berjalan atomik agar tidak terjadi setengah-jadi (*partial write*).
3. **Background Jobs / Queue**:
   - Generasi PDF Buku Hasil versi penuh (ratusan baris lintas puluhan nomor lomba) sebaiknya dijalankan secara asinkron atau *server-side* dengan caching arsip di storage, bukan di-render ulang setiap kali pengunjung publik menekan tombol unduh.
   - Pemindaian duplikat massal (*batch deduplication*) cocok dijalankan sebagai tugas terjadwal atau dipicu pasca-import.

### 2.2 Database Layer
1. **Entitas & Relasi Tegas**: Menggantikan relasi berbasis teks (mencocokkan string nama sekolah/atlet) dengan relasi Foreign Key UUID (`Athlete`, `Institution`/`InstitutionAlias`, `SwimmingCategory`, `Registration`, `RelayTeam`, `RaceHeat`, `RaceResult`).
2. **Unique & Check Constraints**:
   - Cegah pendaftaran ganda `(athlete_id, category_id)`.
   - Cegah atlet masuk dua tim estafet pada nomor yang sama melalui *partial unique index*.
   - Terapkan `CHECK` constraint pada `RaceResult` agar setiap baris hanya memiliki tepat satu sumber peserta (`registration_id` ATAU `relay_team_id`).
3. **Audit History & Status Tracking**: Gantikan folder `Pemeriksaan` dan `Data Dikecualikan` dengan kolom status eksplisit (`PENDING`, `VERIFIED`, `REJECTED`, `FLAGGED`) serta tabel log perubahan hasil (`ResultAuditLog`) yang mencatat siapa mengubah apa, nilai lama, nilai baru, dan alasannya.

### 2.3 Frontend Layer
1. **Tabel Operasional Modern**: Menggantikan ratusan file breakdown `.txt` dengan satu tampilan tabel yang mendukung pencarian, filter status/jenjang/instansi, pengurutan, dan paginasi server-side atau terukur.
2. **Antarmuka Verifikasi & Kualitas Data**:
   - Menampilkan lencana peringatan inline (contoh: ikon peringatan saat jenjang `SMA` tetapi nama instansi mengandung `Universitas`).
   - Panel tinjauan duplikat yang menyandingkan dua kandidat peserta beserta skor kemiripan dan tombol aksi eksplisit.
3. **Pratinjau Import & Publikasi**: Sebelum mengesahkan import massal atau menerbitkan Buku Hasil, tampilkan pratinjau terstruktur dengan hitungan baris valid, peringatan, dan error.
4. **Dashboard & Visualisasi Statistik**: Menggantikan 12 file `.txt` statistik menjadi dashboard interaktif dengan kartu ringkasan, grafik distribusi, dan tabel peringkat yang terhubung langsung ke aksi tindak lanjut.

---

## 3. Batasan Pemindahan Logika (Apa yang TIDAK Boleh Dipindah Mentah)

- **Jangan gunakan rumus Excel sebagai mesin bisnis utama**: Di script `v4.py`–`v7.py`, ranking dihitung oleh formula Excel `COUNTIFS`. Pada aplikasi web, perhitungan ranking wajib berada di *domain engine* backend agar hasil konsisten di semua perangkat dan tahan terhadap manipulasi spreadsheet lokal.
- **Jangan salin `EXCLUDED_IDS` hardcoded**: Pengecualian peserta harus berupa flag/status di database dengan alasan tercatat, bukan daftar ID statis di source code.
- **Jangan lakukan parsing berbasis spasi/tab pada data operasional**: Aplikasi web sudah memiliki form terstruktur; parser teks/TSV hanya dibutuhkan jika ada fitur *bulk import* dari sistem eksternal.
