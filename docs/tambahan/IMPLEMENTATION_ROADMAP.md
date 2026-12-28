# Implementation Roadmap — Tahapan Implementasi Bertahap

Roadmap ini menyusun urutan pengembangan yang paling rasional berdasarkan ketergantungan teknis, dampak operasional, dan profil risiko. Pendekatan yang dipakai adalah *smallest safe change* tanpa mengganggu modul yang sudah berjalan stabil.

---

## Fase A — Fondasi Data & Konsistensi Aturan (Risiko Rendah, Dampak Tinggi)
**Prasyarat sebelum Analytics dan Buku Hasil dibangun.**
1. **Rekonsiliasi Konstanta Aturan Kompetisi**:
   - Kunci aturan kuorum medali (`>= 3` seperti `baru.py` vs `> 3` seperti `lib/medalTally.ts` saat ini) dalam satu konfigurasi domain.
   - Verifikasi konsistensi urutan ranking **Emas → Perak → Perunggu** pada seluruh helper medali yang ada.
2. **Audit Trail Perubahan Hasil (`ResultAuditLog`)**:
   - Tambahkan pencatatan perubahan waktu/status (`NO`/`DQ`/`DNS`/`SP`), pembatalan hasil final, aktor, timestamp, dan alasan di dalam transaksi penyimpanan hasil.
3. **Kualitas Data & Normalisasi Terpusat**:
   - Perkuat `lib/formatInstitution.ts` (yang sudah mengadaptasi sebagian logika `pendaftar (2).py`) dengan opsi tabel alias database agar penambahan singkatan instansi tidak memerlukan *redeploy* kode.

**Kriteria Selesai**: Unit test kuorum, tie-breaking, deduplikasi estafet, dan pencatatan audit trail lulus 100%.

---

## Fase B — Modul GSC Analytics (Khusus `SUPER_ADMIN`)
**Bergantung pada Fase A.**
1. **Service & API Layer**:
   - Bangun `AnalyticsService` yang membaca langsung `RaceResult` pada `EventBook(type = RESULT_BOOK, is_final = true)`.
   - Sediakan endpoint di bawah `/api/superadmin/analytics/*` dengan penegakan RBAC ketat (`user.role === 'SUPER_ADMIN'`; role lain ditolak `403`, anonim ditolak `401`).
   - Terapkan strategi agregasi dinamis + cache pendek dengan invalidasi otomatis setiap kali hasil disahkan, direvisi, atau dibatalkan.
2. **UI Dashboard Analytics**:
   - Tambahkan menu Analytics pada sidebar khusus `SUPER_ADMIN` (tersembunyi bagi role lain + proteksi route).
   - Tampilkan Klasemen Instansi Terbaik (gabungan individu + estafet), Klasemen Individu Terbaik (khusus individu), statistik partisipasi, DQ/DNS/SP, dan ringkasan waktu tercepat.
   - Sediakan tombol ekspor Excel multi-sheet.

**Kriteria Selesai**: Tes otorisasi membuktikan `ADMIN`, `MANAGER`, `REFEREE`, dan guest mendapat `401/403`; revisi hasil final langsung memperbarui angka Analytics; revisi non-final tidak mengubah angka.

---

## Fase C — Data Model & Workflow Publication Snapshot
**Bergantung pada Fase A & B.**
1. **Skema Publikasi Berversi**:
   - Terapkan model `Publication`, `PublicationVersion`, `PublicationSnapshot`, `PublicationApproval`, dan `PublicationArtifact`.
2. **Alur Kerja Persetujuan**:
   - `Final Results` → `Pre-Publication Validation` (adaptasi `compare.py`) → `Generate Draft Snapshot` → `Review` → `Approve & Publish`.
   - Mekanisme revisi: jika ada revisi hasil setelah rilis `v1`, Superadmin membuat `v2`; saat `v2` dipublikasikan, `v1` otomatis berubah menjadi `SUPERSEDED` dan tetap tersimpan di arsip.

**Kriteria Selesai**: Snapshot `v1` terbukti tidak berubah meskipun data operasional diubah pasca-publikasi; `v2` mencerminkan revisi baru secara akurat.

---

## Fase D — Portal Publik Buku Hasil & Generator PDF Deterministik
**Bergantung pada Fase C.**
1. **Public Web Buku Hasil**:
   - Sediakan endpoint publik `GET /api/public/publications/[slug]` yang hanya melayani status `PUBLISHED` dan hanya membaca dari `PublicationSnapshot`.
   - Bangun halaman publik responsif tanpa login dengan filter nomor lomba, pencarian atlet/instansi, klasemen medali, dan metadata SEO.
2. **PDF Buku Hasil Resmi**:
   - Bangun generator PDF dari `PublicationSnapshot` yang sama (menjamin 100% kesamaan angka antara web dan PDF), simpan artefak ke storage dengan checksum SHA-256, dan tampilkan tautan unduh resmi per versi.

**Kriteria Selesai**: Automated test memverifikasi angka medali dan urutan ranking pada respons web publik identik dengan konten snapshot sumber PDF; status `DRAFT`/`IN_REVIEW` mengembalikan `404` pada endpoint publik.

---

## Fase E — Penguatan Lanjutan (Opsional / Pasca-Rilis Inti)
1. **Antrean Deteksi Duplikat Fuzzy**: Implementasikan pencarian trigram PostgreSQL (`pg_trgm`) dan antarmuka resolusi duplikat sisi-ke-sisi untuk pendaftar dan instansi.
2. **Bulk Import Wizard**: Tambahkan fitur unggah TSV/Excel dengan pratinjau validasi non-destruktif untuk kebutuhan migrasi/impor data eksternal.
