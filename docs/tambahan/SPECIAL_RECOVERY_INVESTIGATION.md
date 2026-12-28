# Special Recovery Investigation — PostgreSQL Result Data (GSC 2026)

Tanggal Investigasi: 27 Desember 2026  
Mode: **100% READ-ONLY** (tidak ada perubahan database, `REVERT`, penghapusan/pembuatan ulang `RaceHeat` atau `RaceResult`, migrasi, maupun generate Buku Acara)  
Target Database Aktif: `gsc-postgres` (`postgres:15-alpine`, container aktif, tidak disentuh)

---

## Ringkasan Temuan Utama

1. **Tidak ditemukan backup PostgreSQL eksternal dari tanggal 25–26 Desember 2026** di mesin lokal maupun repository, dan **Point-in-Time Recovery (PITR) tidak memungkinkan** karena `archive_mode = off`, `archive_command = (disabled)`, dan tidak ada `pg_basebackup`.
2. **Pembuktian Kriptografis Asal Data**: Keempat `EventBook` (`is_final = true`, `curated_at = 2026-12-25T10:00:00Z`), keempat `SwimmingCategory.id`, dan `curated_by` (`5b76dd0e-dcaa-4ed3-8710-9b75fb5c1c7f`) **cocok 100% secara kriptografis (SHA-256)** dengan fungsi `deterministicUuid(...)` pada script seeding development `prisma/seed.ts` (baris 708–713 `finishedFinalKeys` dan baris 955–959 `daysFromNow(-1, 17, 0)` WIB = `10:00:00Z`).
3. Artinya, keempat record tersebut bukan hasil perlombaan resmi lapangan dari peserta nyata, melainkan data seed development yang heat-nya kemudian ter-timpa menjadi `SCHEDULED` (0 catatan waktu) saat `POST /api/admin/buku-acara/generate` dijalankan sebelum guard Work Package C diterapkan.

---

## 1. Backup yang Ditemukan

Seluruh direktori proyek (`/mnt/shared/Hub/Workspace/Events/GSC 2026`), `/tmp`, `/home/haidardr/backups`, `/home/haidardr/Downloads`, `/home/haidardr/Documents`, `/home/haidardr/Desktop`, dan direktori kerja agen dipindai secara read-only:

| File / Lokasi | Ukuran | Waktu Modifikasi | Isi / Hasil Pemeriksaan |
| --- | --- | --- | --- |
| `./prod_dump.dump` | 149 KB | 30 Agustus (PG 15.18 dump) | 52 `SwimmingCategory`, 0 `EventBook`, 16 `RaceHeat`, 28 `RaceResult` (seluruhnya `finish_time = NULL`, `recorded_at = 2026-07-31`). **0 kecocokan** terhadap 4 UUID kategori target. |
| `./database.sql` | 11 KB | 19 Desember | Hanya DDL skema tabel (`CREATE TYPE` / `CREATE TABLE`), tidak berisi data. |
| `./local_categories.sql` | 15 KB | 22 Agustus | Data kategori lokal lama, tidak berisi `RaceResult` atau `EventBook`. |
| `./select.sql`, `./update.sql` | 285 B / 841 B | 19 Desember | Query utilitas kecil, bukan dump database. |
| `./backups/` (target `scripts/backup.sh`) | Tidak ada | — | Direktori belum terbentuk; `scripts/backup.sh` belum pernah dijalankan di mesin ini. |
| `/home/haidardr/Downloads/migration_configs/pg_dumpall_haidardr.sql` | 3,7 KB | 7 Oktober | Dump kecil unrelated; **0 kecocokan** untuk `gsc_database`, `EventBook`, maupun `RaceResult`. |
| `/home/haidardr/backups/` | 12 KB | 16–18 Desember | Hanya berisi backup konfigurasi OBS Studio (bukan PostgreSQL). |

---

## 2. Rentang Waktu Backup

- Dump PostgreSQL terdekat di mesin ini (`./prod_dump.dump`) berisi data bertanggal **31 Juli 2026** (dimodifikasi 30 Agustus).
- Berkas SQL lainnya (`./database.sql`, `./pg_dumpall_haidardr.sql`) bertanggal **Oktober–19 Desember**.
- **Celah waktu (gap)**: Tidak ada backup database apa pun pada rentang **25 Desember 2026 – 27 Desember 2026** di penyimpanan lokal mesin ini.

---

## 3. Hasil Pemeriksaan WAL & Kelayakan Point-in-Time Recovery (PITR)

Pemeriksaan read-only langsung terhadap katalog sistem PostgreSQL (`pg_settings`, `pg_stat_archiver`, `pg_ls_waldir()`):

| Parameter / Metrik | Nilai Aktual | Implikasi PITR |
| --- | --- | --- |
| `wal_level` | `replica` | Mencatat cukup informasi untuk replikasi, tetapi tidak cukup tanpa arsip. |
| `archive_mode` | **`off`** | Pengarsipan WAL mati; segmen WAL lama didaur ulang otomatis. |
| `archive_command` | **`(disabled)`** | Tidak ada tujuan penyimpanan arsip WAL eksternal. |
| `wal_keep_size` | `0` | Tidak ada retensi WAL tambahan. |
| `max_wal_size` | `1024` (MB) | Default container. |
| `pg_stat_archiver.archived_count` | **`0`** (`last_archived_wal = null`) | Belum pernah ada satu pun segmen WAL yang diarsipkan. |
| `pg_postmaster_start_time()` | `2026-12-27T03:04:54.447Z` | Container `gsc-postgres` berjalan normal. |
| Segmen di `pg_wal` | **2 file**: `000000010000000000000003` (`2026-12-25T16:15:15Z`) & `000000010000000000000002` (`2026-12-27T16:35:57Z`) | Tanpa base backup fisik (`pg_basebackup`) sebelum 25 Desember + rantai WAL utuh, PITR tidak dapat dijalankan. |

**Kesimpulan WAL / PITR**: Point-in-Time Recovery ke tanggal 25 Desember 2026 **tidak dapat dilakukan** pada instance PostgreSQL lokal ini.

---

## 4. Record yang Berpotensi Dipulihkan & Bukti Asal Data (`prisma/seed.ts`)

Pencocokan SHA-256 dengan `deterministicUuid(key)` di `prisma/seed/utils.ts`:

| Kunci Seed (`prisma/seed.ts:708-713`) | `EventBook.id` (DB Aktif vs Seed) | `SwimmingCategory.id` (DB Aktif vs Seed) | `curated_by` (`user:admin-1`) |
| --- | --- | --- | --- |
| `SMA:MALE:Gaya Bebas:50` | `2cdb6f2e-5d49-4ca5-81b4-31045270caf0` (**100% COCOK**) | `917bd207-da3b-47f4-b3d8-4a26badfe47e` (**100% COCOK**) | `5b76dd0e-dcaa-4ed3-8710-9b75fb5c1c7f` (**100% COCOK**) |
| `SMA:FEMALE:Gaya Bebas:50` | `9d8549f9-e476-45e0-bd10-c2cfca3f7350` (**100% COCOK**) | `eee0dced-7dac-49eb-8b17-c08f4665bd4d` (**100% COCOK**) | `5b76dd0e-dcaa-4ed3-8710-9b75fb5c1c7f` (**100% COCOK**) |
| `SMA:MALE:Gaya Dada:50` | `a9cf9160-217e-4062-8841-935be18960b8` (**100% COCOK**) | `67bfb11e-f3db-47a6-86ba-eb6756cb7f6f` (**100% COCOK**) | `5b76dd0e-dcaa-4ed3-8710-9b75fb5c1c7f` (**100% COCOK**) |
| `SMA:FEMALE:Gaya Dada:50` | `679b2654-661d-414a-8b96-9458e44aedcc` (**100% COCOK**) | `3fd2ea77-5b50-44af-ad61-7f135ca8451e` (**100% COCOK**) | `5b76dd0e-dcaa-4ed3-8710-9b75fb5c1c7f` (**100% COCOK**) |

Tambahan bukti pendukung:
- Log `RefereeLog` bertanggal `2026-12-25T05:10:00Z` (`Menyimpan & menyelesaikan hasil Heat 4 - Gaya Dada 50m Putri (SMA)`) cocok persis dengan template baris 925 `prisma/seed.ts`: ``Menyimpan & menyelesaikan hasil Heat ${h} - ${catEntry.spec.name}``.
- `curated_at: 2026-12-25T10:00:00Z` identik dengan `daysFromNow(-1, 17, 0)` pada zona waktu WIB (+07:00) saat seed dijalankan pada 26 Desember 2026.

---

## 5. Jumlah Hasil yang Ditemukan per Kategori (dari Backup Eksternal)

| Kategori | Heat Saat Ini di DB Aktif | Baris `RaceResult` Kosong di DB Aktif | Hasil Ditemukan di `prod_dump.dump` | Hasil Ditemukan di Backup Eksternal / WAL |
| --- | --- | --- | --- | --- |
| Gaya Bebas 50m Putra (SMA) | 4 (`SCHEDULED`) | 29 (0 berwaktu) | 0 | **0** |
| Gaya Bebas 50m Putri (SMA) | 4 (`SCHEDULED`) | 27 (0 berwaktu) | 0 | **0** |
| Gaya Dada 50m Putra (SMA) | 4 (`SCHEDULED`) | 25 (0 berwaktu) | 0 | **0** |
| Gaya Dada 50m Putri (SMA) | 5 (`SCHEDULED`) | 36 (0 berwaktu) | 0 | **0** |
| **Total** | **17 (`SCHEDULED`)** | **117 (0 berwaktu)** | **0** | **0** |

---

## 6. Tingkat Kelengkapan Recovery

- **Recovery dari Backup PostgreSQL / WAL Eksternal di Mesin Ini**: **0% (0/117 catatan waktu)**.
- **Klasifikasi Data**: **100% terverifikasi sebagai data seeding development** (`prisma/seed.ts`), bukan data pertandingan lapangan nyata yang hilang. Tidak ada data peserta produksi yang hilang di keempat kategori ini.

---

## 7. Risiko dan Rekomendasi

### Risiko jika Dibiarkan dalam Kondisi Sekarang
1. Keempat kategori tetap muncul sebagai status **Final** di `Hasil Acara` dan `EventBook` meskipun seluruh 17 heat berstatus `SCHEDULED` dengan 0 catatan waktu.
2. `PublicationSnapshot` dan `Standings` menghitung 4 kategori final tersebut sebagai kategori final kosong (0 peraih medali, tetapi menambah `finalizedCategoriesCount` dengan event tanpa waktu).

### Rekomendasi Tindakan (Menunggu Persetujuan Eksplisit Anda)
1. **Bekukan & Ambil Backup Lokal Dulu**: Sebelum tindakan database apa pun, jalankan dump backup database lokal saat ini (disesuaikan ke nama container `gsc-postgres` karena `scripts/backup.sh` merujuk `gsc_db`).
2. **Keputusan Akhir (Pilih Salah Satu)**:
   - **Opsi 1 — Pembatalan Status Final Terkontrol (`REVERT`) [Direkomendasikan]**: Karena keempat record terbukti 100% data seeding development dan tidak ada backup eksternal dari 25 Desember, ubah keempat `EventBook` tersebut menjadi `is_final = false, is_curated = false, is_visible_to_manager = false` dalam transaksi yang mencatat `ResultAuditLog (FINAL_ANNULLED)` dan menginvalidasi cache klasemen. Seluruh 17 heat tetap utuh dan siap menerima input wasit.
   - **Opsi 2 — Cek Backup Cloud / Server Eksternal (Di Luar Mesin Ini)**: Jika ada backup PostgreSQL dari 25–26 Desember yang tersimpan di VPS/server produksi/Google Drive/Supabase, periksa terlebih dahulu sebelum mengeksekusi Opsi 1.
   - **Opsi 3 — Khusus Lingkungan Dev**: Jika memang dibutuhkan untuk simulasi/demo lokal, jalankan pemulihan terkontrol dari seed development; opsi ini **tidak disarankan** untuk data persiapan kompetisi resmi.
3. **Pencegahan Operasional Sebelum Hari-H Lomba**:
   - Aktifkan cron backup harian/per-jam memakai `scripts/backup.sh` (perbaiki `CONTAINER_NAME` agar cocok dengan nama container produksi) serta pertimbangkan `archive_mode = on` + `pg_basebackup` untuk dukungan PITR penuh di server produksi.

---

*Investigasi selesai dalam mode 100% READ-ONLY. Seluruh data dan status database aktif tetap tidak berubah sambil menunggu persetujuan tindakan akhir dari Anda.*
