# Book Result Publication Design — PDF Resmi & Halaman Web Publik

Dokumen ini merancang arsitektur penerbitan **Buku Hasil Resmi GSC 2026** dalam dua format sekaligus: **PDF resmi yang dapat diunduh** dan **halaman web publik tanpa login**, keduanya bersumber dari **Publication Snapshot** yang sama agar isi, urutan, dan angka medali 100% identik.

---

## 1. Alur Kerja Publikasi (*Publication Workflow*)

```mermaid
flowchart LR
  S1["1. Final Results (EventBook is_final=true)"] --> S2["2. Pre-Publication Validation (Cross-Check Engine)"]
  S2 -->|"Lulus / Peringatan Ditinjau"| S3["3. Generate Draft Snapshot (Status: DRAFT)"]
  S3 --> S4["4. Internal Preview & Review (Status: IN_REVIEW)"]
  S4 -->|"Revisi Diperlukan"| S3
  S4 -->|"Approval SUPER_ADMIN"| S5["5. Freeze Snapshot + Version Tag (Status: PUBLISHED)"]
  S5 --> S6A["6A. Deterministic PDF Artifact (Archived + SHA-256)"]
  S5 --> S6B["6B. Public Web Portal (/buku-hasil/[slug])"]
```

### Tanggung Jawab Setiap Tahap
1. **Final Results**: Sistem hanya mengumpulkan kategori yang berstatus `EventBook(type = RESULT_BOOK, is_final = true)`.
2. **Pre-Publication Validation** (adaptasi `compare.py`): Memeriksa secara otomatis apakah ada nomor lomba yang belum final, duplikasi peringkat ilegal, waktu tidak valid, atau selisih jumlah medali antara tabel nomor lomba dan klasemen instansi.
3. **Generate Preview (`DRAFT`)**: Menyusun payload JSON kanonik (*snapshot*) dari hasil final saat itu beserta klasemen instansi, klasemen individu, dan statistik partisipasi.
4. **Review (`IN_REVIEW`)**: `SUPER_ADMIN` meninjau pratinjau tampilan web dan pratinjau PDF di jalur internal terproteksi (tidak dapat diakses publik).
5. **Approval & Publish (`PUBLISHED`)**:
   - Dalam satu transaksi database: menandai versi baru sebagai `PUBLISHED`, mencatat histori persetujuan (`PublicationApproval`), membekukan payload snapshot (*read-only*), dan bila sudah ada versi terbit sebelumnya (`v1`), mengubah status versi lama menjadi `SUPERSEDED` sambil mempertahankan arsipnya.
6. **Dual Output Generation**:
   - **Web Publik** langsung membaca `PublicationSnapshot` versi `PUBLISHED`.
   - **PDF Resmi** di-render dari `PublicationSnapshot` yang sama, disimpan di Object Storage beserta hash `SHA-256`, dan ditautkan di `PublicationArtifact`.

---

## 2. Evaluasi Struktur Konten Buku Hasil (Berbasis Data Aktual)

Hanya konten yang benar-benar didukung oleh skema database GSC 2026 yang dimasukkan:

| Bagian Buku Hasil | Sumber Data Aktual | Catatan Integritas |
| :--- | :--- | :--- |
| 1. Sampul & Identitas Kejuaraan | `EventConfig` (`event_name`, `location`, `event_date`) + metadata versi (`v1`, tanggal terbit) | Tersedia penuh di DB |
| 2. Ringkasan Hasil Kejuaraan | Agregasi snapshot (total nomor final, total atlet/tim, total instansi, total medali terbit) | Dihitung dari snapshot |
| 3. Rekapitulasi & Ranking Instansi | `computeMedalTally` (Individu + Estafet, urut Emas → Perak → Perunggu, per jenjang) | Identik dengan aturan Analytics |
| 4. Ranking Individu Terbaik | `computeMedalTally` (Individu saja, per jenjang & gender, urut Emas → Perak → Perunggu) | Estafet dikecualikan |
| 5. Statistik Partisipasi Atlet | Jumlah atlet per jenjang, gender, dan gaya dari hasil final | Tersedia penuh di DB |
| 6. Hasil Setiap Nomor Perlombaan | Urutan nomor resmi (`event_number ASC`), dipisah jenjang (`SMA` / `PT`), menampilkan Rank, Nama/Tim, Instansi, Waktu, Status | Untuk estafet, menampilkan nama tim + 4 anggota |
| 7. Rekapitulasi Estafet | Ringkasan khusus nomor estafet (`125`, `126`, dst.) beserta komposisi 4 anggota | Tersedia lewat `RelayTeam` + legacy mapper |
| 8. Catatan DQ / DNS / SP | Daftar/ringkasan peserta `is_disqualified`, `is_dns`, `is_sparing` (termasuk `disqualification_reason` jika diisi) | Tidak diberi peringkat kompetitif |
| 9. Statistik Waktu (Tercepat per Nomor) | `min(finish_time_cs)` per nomor & jenjang dari hasil sah | **Tidak memasukkan rekor nasional/tahun sebelumnya** karena tabel rekor historis tidak ada di DB |

---

## 3. Publication Snapshot, Versioning & Immutability

- **Identitas Publikasi**: Setiap buku hasil memiliki `public_slug` stabil (contoh sintetis: `gsc-2026-buku-hasil`) dan nomor versi berurutan (`v1`, `v2`, `v3`) serta `publication_code` (misal `PUB-2026-V1`).
- **Immutability**: Setelah berstatus `PUBLISHED`, baris `PublicationSnapshot` dan file PDF-nya **dilarang diubah** oleh proses operasional.
- **Penanganan Revisi Pasca-Publikasi**:
  1. Jika hasil operasional direvisi setelah `v1` terbit, **Analytics** langsung berubah secara dinamis, tetapi **Buku Hasil `v1` tetap utuh**.
  2. `SUPER_ADMIN` melihat indikator *"Ada pembaruan hasil final sejak publikasi v1"* lalu membuat **Draft `v2`**.
  3. Setelah `v2` disetujui dan diterbitkan, `v2` menjadi versi aktif di `/buku-hasil/gsc-2026-buku-hasil`, sedangkan `v1` berstatus `SUPERSEDED` dan tetap dapat diakses di arsip (`/buku-hasil/gsc-2026-buku-hasil/v1`) lengkap dengan spanduk penanda versi arsip dan tautan ke versi terbaru.

---

## 4. Public Web Security, SEO & Performa

- **Strict Visibility Filter**: Endpoint publik (`GET /api/public/publications/[slug]`) wajib menambahkan filter `status IN ('PUBLISHED', 'SUPERSEDED')` (hanya versi `PUBLISHED` untuk root slug, dan `SUPERSEDED` hanya jika diminta eksplisit melalui nomor versi arsip). Versi `DRAFT` dan `IN_REVIEW` mengembalikan `404 Not Found` (bukan `403`, agar tidak membocorkan keberadaan draft).
- **Sanitasi Data Publik**: Payload snapshot tidak boleh menyimpan email/telepon manajer, `student_id`/NIS/NIM sensitif (opsional: cukup nama atlet, instansi, jenjang, BIB), alamat rumah, atau internal UUID user.
- **URL Stabil**: Gunakan slug human-readable (`/buku-hasil/gsc-2026` dan `/buku-hasil/gsc-2026/v1`), bukan UUID database.
- **Caching & SEO**: Karena snapshot bersifat *immutable*, halaman web publik dan file PDF dapat menggunakan header cache agresif (`Cache-Control: public, max-age=3600, stale-while-revalidate=86400` untuk slug aktif; `immutable` untuk URL versi spesifik `v1`) serta OpenGraph metadata resmi kejuaraan.

---

## 5. Perbandingan Pendekatan PDF Generation (Sesuai Stack Aktual GSC 2026)

Stack aktual di `package.json`: `Next.js 16.2.6`, `React 19.2.4`, `jsPDF 4.2.1`, `jspdf-autotable 5.0.8`, dan `@playwright/test` (devDependency).

| Pendekatan | Kelebihan | Kekurangan | Penilaian untuk Buku Hasil Resmi |
| :--- | :--- | :--- | :--- |
| **1. Playwright / Headless Chromium (HTML → PDF dari Template React/HTML Snapshot)** | Layout 100% identik dengan halaman web, dukungan penuh font Unicode/Bahasa Indonesia (`Instrument Sans`), CSS `@page` header/footer & nomor halaman (`counter(page)`), kontrol tabel lintas halaman (`thead { display: table-header-group }`), deterministik di server Linux | Butuh binary Chromium di lingkungan server/worker (~150–300 MB) dan memori lebih tinggi saat render | **Rekomendasi Utama (Best Quality)** jika dijalankan di server/worker yang mendukung headless browser (render sekali saat `Publish`, lalu simpan PDF di Object Storage) |
| **2. Server-Side `jsPDF` + `jspdf-autotable` (Sudah Terpasang)** | Nol dependency baru, ringan di CPU/RAM, berjalan di semua runtime Node.js/serverless, sudah dipakai di proyek GSC 2026 | Styling manual via koordinat, dukungan font custom perlu embed base64 TTF agar aksara rapi, perawatan tata letak kompleks lebih berat dibanding HTML/CSS | **Rekomendasi Pragmatis (Zero-Infra Fallback)** jika deployment berjalan di environment serverless terbatas tanpa Chromium |
| **3. `@react-pdf/renderer`** | Deklaratif ala React, berjalan di Node.js tanpa Chromium, output deterministik | Menambah dependency baru + perbedaan perilaku dengan React 19 perlu uji kompatibilitas, tata letak tabel panjang lintas halaman kadang kaku | Alternatif menengah jika ingin deklaratif tanpa Chromium |

**Keputusan Arsitektur**: Apa pun renderer yang dipilih (Opsi 1 atau Opsi 2), proses generasi PDF **wajib dijalankan di server saat tahap Approval/Publish** menggunakan `PublicationSnapshot` JSON yang sama, lalu disimpan sebagai artefak statis di storage (bukan di-generate di browser pengunjung setiap kali tombol Unduh ditekan). Hal ini menjamin ukuran file konsisten, waktu unduh cepat, dan checksum `SHA-256` yang dapat diaudit.
