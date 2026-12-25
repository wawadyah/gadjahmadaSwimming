# Panduan Seeding Database Development — Gadjah Mada Swimming (GSC)

Dokumen ini menjelaskan cara kerja, struktur data, dan prosedur menjalankan seeder dummy untuk environment **development** aplikasi Gadjah Mada Swimming Championship (GSC).

## 1. Cara Menjalankan Seeder

Pastikan database PostgreSQL development sudah aktif dan skema Prisma sudah diterapkan (`npx prisma migrate deploy` atau `npx prisma db push`).

Jalankan perintah berikut dari root project:

```bash
# Menjalankan seeder secara idempoten (aman dijalankan berulang kali)
npm run db:seed

# Atau melalui Prisma CLI
npx prisma db seed
```

Jika ingin membersihkan seluruh data development lalu mengisi ulang dari nol:

```bash
npm run db:seed:clean
```

## 2. Akun Login Development

Semua akun dummy menggunakan password `password123` kecuali akun Superadmin dan Admin utama yang mengikuti kredensial bawaan project.

| Role | Email | Username | Password | Status |
| :--- | :--- | :--- | :--- | :--- |
| `SUPER_ADMIN` | `azwanarindra@gmail.com` | `superadmin` | `azwatambahtingg1` | Aktif |
| `ADMIN` | `gadjahmadasc@gmail.com` | `Admin` | `gsc1000nomer` | Aktif |
| `ADMIN` | `admin2@gsc-dev.local` | `admingsc002` | `password123` | Aktif |
| `REFEREE` | `wasit@gsc.com` | `wasitgsc001` | `password123` | Aktif |
| `REFEREE` | `wasit2@gsc-dev.local` | `wasitgsc002` | `password123` | Aktif |
| `REFEREE` | `wasit3@gsc-dev.local` | `wasitgsc003` | `password123` | Aktif |
| `REFEREE` | `wasit4@gsc-dev.local` | `wasitgsc004` | `password123` | Nonaktif |
| `MANAGER` | `manager@gsc.com` | `managergsc` | `password123` | Aktif (SMA N 1 Yogyakarta) |
| `MANAGER` | `manager.ugm@gsc-dev.local` | `manager_ugm` | `password123` | Aktif (UGM) |
| `MANAGER` | `manager.unair@gsc-dev.local` | `manager_unair` | `password123` | Nonaktif (UNAIR) |

Total terdapat 9 manajer kontingen (5 Perguruan Tinggi dan 4 SMA).

## 3. Jumlah Data per Model

| Model | Estimasi Jumlah | Keterangan |
| :--- | :--- | :--- |
| `EventConfig` | 1 | Konfigurasi event GSC 2026 (`is_registration_open: true`). |
| `User` | 16 | 1 Superadmin, 2 Admin, 4 Wasit (1 nonaktif), 9 Manajer (1 nonaktif). |
| `SwimmingCategory` | 52 | Matriks lengkap SMA & Perguruan Tinggi (Putra, Putri, Estafet Mix). |
| `Athlete` | 96 | 48 SMA & 48 Perguruan Tinggi; 72 `VERIFIED`, 14 `PENDING`, 10 `REJECTED`. |
| `AthleteDocument` | ~240 | 2–3 dokumen per atlet (`IDENTITY_CARD`, `STUDENT_CARD`, `HEALTH_CERT`, `PHOTO`, `CERTIFICATE`). |
| `Registration` | ~190 | Variasi `APPROVED` (dengan `bib_number`), `PENDING`, `REJECTED`, `CANCELLED`. |
| `Payment` | ~180 | Variasi `SUCCESS`, `PENDING`, `REJECTED`, `FAILED` dalam invoice kolektif. |
| `RaceHeat` | ~20–25 | Seri perlombaan (`FINISHED`, `ON_GOING`, `SCHEDULED`) dengan pembagian lintasan 4-5-3-6-2-7-1-8. |
| `RaceResult` | ~120+ | Catatan waktu, peringkat, DQ, DNS, Sparing, dan `original_time`. |
| `EventBook` | ~23 | `PROGRAM_BOOK` dan `RESULT_BOOK` (Hasil Sementara & Hasil Final). |
| `RefereeLog` | ~10–15 | Log aktivitas wasit untuk widget dashboard admin. |
| `Notification` | 30 | Notifikasi terbaca & belum terbaca untuk manajer dan wasit. |

## 4. Relasi Data

```
User (SUPER_ADMIN / ADMIN)
  ├── membuat User (ADMIN / REFEREE) via created_by
  ├── memverifikasi Athlete, AthleteDocument, Payment
  └── mengkurasi EventBook

User (MANAGER)
  ├── memiliki Athlete (96 atlet lintas 9 institusi)
  │     └── memiliki AthleteDocument (2-3 dokumen/atlet)
  ├── mendaftarkan Registration ──▶ SwimmingCategory (52 kategori)
  └── membayar Payment (1-to-1 ke Registration, dikelompokkan via invoice_number)

SwimmingCategory
  ├── memiliki RaceHeat (di-assign ke User REFEREE)
  │     └── memiliki RaceResult ──▶ Registration (recorded_by REFEREE)
  └── memiliki EventBook (PROGRAM_BOOK & RESULT_BOOK)
```

## 5. Skenario & Edge Cases yang Dicakup

1. **Pagination, Search, Filtering, Sorting**: 96 atlet dan ~190 registrasi cukup untuk menguji pagination 10 baris/halaman, pencarian nama/institusi, serta filter status (`PENDING`, `VERIFIED`, `REJECTED`).
2. **Invoice Kolektif & Mixed Status**: Pembayaran dikelompokkan dengan `invoice_number` (`INV-2026-xxxx`), mencakup invoice murni `SUCCESS`/`PENDING`/`REJECTED`, invoice status campuran (`MIXED`), serta 1 batch legacy dengan `invoice_number = null`.
3. **Alur Lomba Multi-Tahap**:
   - Kategori dengan `RESULT_BOOK` final (`is_final: true`) dan perhitungan medali (minimal >3 peserta non-sparing/non-DNS agar lolos filter `export/medals`).
   - Kategori dengan hasil sementara (`is_curated: true, is_final: false`).
   - Kategori `ON_GOING` dan `SCHEDULED` untuk pengujian input nilai wasit (`/wasit/input-data`) dan tampilan Buku Acara (`/buku-acara`).
   - Kategori kosong tanpa peserta untuk menguji empty state.
4. **Edge Cases Atlet & Hasil**: `seed_time = "00:00:00:00"` (tanpa catatan waktu), diskualifikasi (`is_disqualified`), `is_dns`, `is_sparing`, serta penyesuaian waktu kurasi (`original_time` vs `finish_time`).

## 6. Idempotency (Cara Mengulang Seed)

Seeder menggunakan `deterministicUuid(key)` berbasis SHA-256 dan `createRng(20260817)` sehingga seluruh UUID dan data bersifat deterministik. Setiap record ditulis dengan `upsert`, sehingga menjalankan `npm run db:seed` berulang kali tidak akan menggandakan baris data maupun merusak relasi.

## 7. Pengamanan Database Production

`prisma/seed/utils.ts` menjalankan `assertDevelopmentDatabase()` sebelum koneksi dibuat:
- Menolak berjalan jika `NODE_ENV === 'production'`.
- Menolak berjalan jika host `DATABASE_URL` bukan `localhost`, `127.0.0.1`, `::1`, atau `db` (kecuali `ALLOW_REMOTE_DEV_SEED=true` diset secara sadar).
- Menolak berjalan jika nama database mengandung kata `prod`.
- Jangan pernah menjalankan `npm run db:seed:clean` pada database yang berisi data nyata.
