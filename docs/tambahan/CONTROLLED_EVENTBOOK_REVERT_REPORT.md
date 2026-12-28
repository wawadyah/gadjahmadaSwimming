# Controlled EventBook Revert Report — GSC 2026

Tanggal Eksekusi: 27 Desember 2026  
Referensi Forensik: `docs/tambahan/SPECIAL_RECOVERY_INVESTIGATION.md`  
Ruang Lingkup: REVERT terkontrol tepat 4 record `EventBook` (`RESULT_BOOK`) yang terverifikasi secara kriptografis sebagai data seeding development (`prisma/seed.ts`). Tidak ada migrasi, seeding, penghapusan heat, ataupun perubahan kategori lain.

---

## 1. Identitas Backup Wajib & Checksum SHA-256

Backup penuh PostgreSQL (`pg_dump --format=plain --no-owner --no-privileges | gzip -9`) dibuat dan diverifikasi **sebelum** transaksi dijalankan:

| Properti | Nilai Terverifikasi |
| --- | --- |
| Lokasi File | `/mnt/shared/Hub/Workspace/Events/GSC 2026/gadjahmadaSwimming/backups/pre_revert_gsc_database_20261227_165737Z.sql.gz` |
| Timestamp (UTC) | `2026-12-27T16:57:37Z` |
| Ukuran File | `120.878 bytes` (`120 KB`) |
| SHA-256 | `fc414a36a3416bca58226df60688978db6cc65d365bb383255b5f8e954d1ce59` |
| Uji Integritas Arsip | `gzip -t` **PASS** (exit code 0) |
| Jumlah Tabel `COPY public.*` | `25` tabel |
| Keberadaan 4 UUID Target | **4 / 4** UUID `EventBook` target ditemukan dalam file backup |

---

## 2. Empat `EventBook` yang Diperbarui

Operasi menargetkan tepat 4 UUID `EventBook` terverifikasi (bukan pencarian berdasarkan nama kategori):

| # | EventBook ID | Category ID | Nama Kategori |
| --- | --- | --- | --- |
| 1 | `2cdb6f2e-5d49-4ca5-81b4-31045270caf0` | `917bd207-da3b-47f4-b3d8-4a26badfe47e` | Gaya Bebas 50m Putra (SMA) |
| 2 | `9d8549f9-e476-45e0-bd10-c2cfca3f7350` | `eee0dced-7dac-49eb-8b17-c08f4665bd4d` | Gaya Bebas 50m Putri (SMA) |
| 3 | `a9cf9160-217e-4062-8841-935be18960b8` | `67bfb11e-f3db-47a6-86ba-eb6756cb7f6f` | Gaya Dada 50m Putra (SMA) |
| 4 | `679b2654-661d-414a-8b96-9458e44aedcc` | `3fd2ea77-5b50-44af-ad61-7f135ca8451e` | Gaya Dada 50m Putri (SMA) |

---

## 3. Nilai Sebelum dan Sesudah

| EventBook ID | Kategori | Sebelum (`is_final` / `is_curated` / `is_visible_to_manager`) | Sesudah (`is_final` / `is_curated` / `is_visible_to_manager`) | `curated_at` (Historis Dipertahankan) |
| --- | --- | --- | --- | --- |
| `2cdb6f2e-5d49-4ca5-81b4-31045270caf0` | Gaya Bebas 50m Putra (SMA) | `true` / `true` / `true` | **`false` / `false` / `false`** | `2026-12-25T10:00:00.000Z` |
| `9d8549f9-e476-45e0-bd10-c2cfca3f7350` | Gaya Bebas 50m Putri (SMA) | `true` / `true` / `true` | **`false` / `false` / `false`** | `2026-12-25T10:00:00.000Z` |
| `a9cf9160-217e-4062-8841-935be18960b8` | Gaya Dada 50m Putra (SMA) | `true` / `true` / `true` | **`false` / `false` / `false`** | `2026-12-25T10:00:00.000Z` |
| `679b2654-661d-414a-8b96-9458e44aedcc` | Gaya Dada 50m Putri (SMA) | `true` / `true` / `true` | **`false` / `false` / `false`** | `2026-12-25T10:00:00.000Z` |

---

## 4. Bukti Transaksi Atomik & Guard Prekondisi

Seluruh perubahan dieksekusi dalam **satu `prisma.$transaction`** dengan guard prekondisi ketat sebelum mutasi:
- Verifikasi tepat `4` record ditemukan dengan `type === 'RESULT_BOOK'` dan `is_final === true`.
- Verifikasi ulang `0` heat `FINISHED` dan `0` baris `RaceResult` berwaktu/DQ/DNS pada seluruh 4 kategori (`17` heat, `117` baris kosong).
- Pembaruan tepat `4` `EventBook` + pembuatan tepat `4` `ResultAuditLog` dalam transaksi yang sama (timestamp commit `2026-12-27T16:58:04.572Z` – `16:58:04.578Z`), dilanjutkan pemanggilan `invalidateStandingsCache()`.

### Perbandingan Jumlah Record Database (Sebelum vs Sesudah)

| Tabel / Metrik | Sebelum | Sesudah | Perubahan |
| --- | --- | --- | --- |
| `EventBook` (total) | 18 | 18 | 0 (14 record lain tidak tersentuh) |
| `EventBook` (`RESULT_BOOK`, `is_final = true`) | 4 | **0** | **-4** (tepat 4 target) |
| `RaceHeat` (total) | 61 | 61 | **0** |
| `RaceResult` (total) | 487 | 487 | **0** |
| `SwimmingCategory` (total) | 52 | 52 | **0** |
| `Registration` (total) | 545 | 545 | **0** |
| `Payment` (total) | 538 | 538 | **0** |
| `ResultAuditLog` (total) | 0 | **4** | **+4** (`FINAL_ANNULLED`) |

---

## 5. Verifikasi 17 `RaceHeat`

Seluruh **17 `RaceHeat`** pada keempat kategori tetap utuh tanpa satu pun yang dihapus atau diubah:
- Gaya Bebas 50m Putra (SMA): **4 heat** utuh.
- Gaya Bebas 50m Putri (SMA): **4 heat** utuh.
- Gaya Dada 50m Putra (SMA): **4 heat** utuh.
- Gaya Dada 50m Putri (SMA): **5 heat** utuh.
- Total diverifikasi pasca-transaksi: `targetHeatsAfter = 17` (`raceHeats` global tetap `61`).

---

## 6. Verifikasi `RaceResult` & Klasemen

- Total baris `RaceResult` pada keempat kategori tetap **117** (`29 + 27 + 25 + 36`), dan total global `RaceResult` tetap **487** (tidak ada baris terhapus atau berubah).
- Pemeriksaan `getOperationalStandings({ bypassCache: true })` pasca-REVERT:
  - `finalizedCategoriesCount`: **0**
  - `institutions`: **0** | `individuals`: **0** | `relays`: **0**
  - Terkonfirmasi tidak ada satu pun dari keempat `EventBook` tersebut yang masuk ke klasemen resmi.

---

## 7. Bukti `ResultAuditLog`

Aktor: `Azwa Superadmin` (`id: a6e65a7b-6151-40a5-9ea6-8e7e221ecf08`, `role: SUPER_ADMIN`)  
Action: `FINAL_ANNULLED`  
Reason: `Development seed data with empty heats, cryptographically verified against deterministicUuid seed configuration.`

| # | Audit Log ID | Category ID | Timestamp (UTC) | Status |
| --- | --- | --- | --- | --- |
| 1 | `d058c1ea-9dec-4e81-9652-d193373821a1` | `917bd207-da3b-47f4-b3d8-4a26badfe47e` | `2026-12-27T16:58:04.572Z` | Tercatat (`old_value` & `new_value` lengkap) |
| 2 | `2096f3c9-2f5e-4345-827e-f37c08190bc1` | `3fd2ea77-5b50-44af-ad61-7f135ca8451e` | `2026-12-27T16:58:04.575Z` | Tercatat (`old_value` & `new_value` lengkap) |
| 3 | `fa201df0-6e60-48e9-9b15-bb26bb0f6a0f` | `eee0dced-7dac-49eb-8b17-c08f4665bd4d` | `2026-12-27T16:58:04.576Z` | Tercatat (`old_value` & `new_value` lengkap) |
| 4 | `05cfe802-f34e-4dfa-8180-bd442ff56d06` | `67bfb11e-f3db-47a6-86ba-eb6756cb7f6f` | `2026-12-27T16:58:04.578Z` | Tercatat (`old_value` & `new_value` lengkap) |

---

## 8. Hasil Pengujian Regresi

Seluruh suite regresi dijalankan pasca-REVERT (`npx tsx --test --test-concurrency=1 tests/*.test.ts`):
- **Total test**: **87 / 87 PASS** (25 suite, 0 fail, 0 skipped, 0 cancelled) — termasuk `tests/p0p1IntegrityRemediation.test.ts`, `tests/relayRankingFix.test.ts`, `tests/publicationAndRules.test.ts`, `tests/standings.test.ts`, `tests/medalDeduplication.test.ts`, `tests/securityRemediation.test.ts`, dan seluruh suite Fase 1–6.
