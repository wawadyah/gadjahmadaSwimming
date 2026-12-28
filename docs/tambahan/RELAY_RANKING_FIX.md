# Perbaikan Input Hasil Estafet & Mesin Ranking GSC 2026

## 1. Akar Masalah (Root Cause)

Anomali pada halaman `wasit/input-data` untuk nomor `50m 4 x 50 M Gaya Bebas Estafet (Campuran)` Heat 2 dari 3 (lompatan `Rank Heat` dari `2` langsung ke `22`, `23`, `24` dan ketidakkonsistenan label ranking) berasal dari enam bug yang saling berkaitan di lapisan frontend, API, dan mesin ranking:

1. **Baris estafet legacy tidak dideduplikasi sebelum ranking live (`app/wasit/input-data/page.tsx`)**
   Endpoint `/api/referee/heats` mengembalikan seluruh baris `RaceResult` mentah. Pada data estafet legacy, satu lintasan berisi empat baris (satu per perenang). Tabel UI memang hanya merender satu baris perwakilan per lintasan, tetapi `liveRanksByRegId` memasukkan keempat baris mentah ke `computeRaceRankings` tanpa deduplikasi. Akibatnya, satu tim dihitung sebagai empat peserta identik dan mendorong indeks `pos + 1` melompat jauh melampaui jumlah lintasan.
2. **Tabrakan kunci heat saat dua kategori saudara memakai `heat_number` sama (`lib/ranking.ts`)**
   Fungsi `computeRaceRankings` sebelumnya mengelompokkan `rank_heat` hanya dengan `${event_id}::HEAT::${heat_number}`. Ketika dua kategori saudara (misalnya SMA dan Perguruan Tinggi pada nomor lomba yang sama) sama-sama memiliki `heat_number = 2`, seluruh baris dari dua heat berbeda tergabung menjadi satu grup `rank_heat`.
3. **Desinkronisasi state saat wasit mengubah waktu pada lintasan estafet legacy (`app/wasit/input-data/page.tsx`)**
   Fungsi `selectHeat` mengisi `times` untuk seluruh baris mentah, sedangkan input hanya memperbarui kunci baris perwakilan. Tiga baris saudara di lintasan yang sama tetap membawa waktu lama saat ranking live dihitung.
4. **Cakupan `Rank Overall` belum dipisahkan dari `Rank Heat` dan `Rank Jenjang`**
   Mesin ranking hanya menghitung `rank_heat` dan `rank_jenjang`, sehingga perbandingan lintas heat tanpa memandang jenjang tidak terlihat di UI maupun respons API.
5. **Pengurutan berbasis string dan fallback ranking palsu di API Hasil Acara (`app/api/admin/hasil-acara/category/[id]/route.ts`, `app/api/manager/hasil-acara/category/[id]/route.ts`)**
   Keduanya masih memakai `localeCompare` untuk mengurutkan waktu pada tab Final serta fallback `r.rank_jenjang ?? idx + 1` (atau `idx + 1`), yang memberi angka peringkat palsu pada peserta berstatus `DQ`, `DNS`, atau `SP` dan mengabaikan seri waktu (tie).
6. **Bug lintas-heat pada revisi Admin dan ketidaksinkronan baris saudara (`app/admin/hasil-acara/page.tsx`, `app/api/admin/hasil-acara/result/[id]/route.ts`)**
   Fungsi `handleSaveEdits` di halaman Admin memetakan perwakilan estafet hanya berdasarkan `r.lintasan` tanpa `heat_number`, sehingga revisi pada Heat 1 Lintasan 1 menimpa Heat 2 Lintasan 1 dan Heat 3 Lintasan 1. Selain itu, `PATCH /api/admin/hasil-acara/result/[id]` hanya memperbarui satu baris `RaceResult` tanpa menyinkronkan tiga baris saudara pada `(heat_id, lane_number)` yang sama. Sementara itu, `PATCH /api/referee/heats/[id]/finish` belum mengecualikan status `DNS` dari validasi waktu wajib.

## 2. Perbandingan Algoritma Sebelum vs Sesudah

| Aspek | Sebelum | Sesudah |
| --- | --- | --- |
| Unit peserta estafet | 4 baris per lintasan legacy ikut dihitung di `wasit/input-data` | Deduplikasi wajib lewat `deduplicateRelayRows` (1 tim = 1 baris unik berdasarkan `relay_team_id` atau `legacy:<heat_id>:L<lane_number>`) |
| Identitas 2 tim dari institusi sama | Kolom `Atlet` disembunyikan di desktop sehingga dua tim dari institusi sama tampil identik | Kunci unik pakai `relay_team_id` / `heat_id + lane_number`, label memakai `team_name` atau penomoran deterministik `INSTITUSI TIM-1`, `TIM-2` |
| Cakupan `Rank Heat` | `${event_id}::HEAT::${heat_number}` (rentan tabrakan antar kategori saudara, bisa > 8) | `${event_id}::HEAT_ID::${heat_id}` (ketat per heat, selalu `1..jumlah_lintasan`) |
| Cakupan `Rank Overall` | Tidak tersedia | `${event_id}::OVERALL` (lintas seluruh heat pada nomor lomba yang sama) |
| Cakupan `Rank Jenjang` | `${event_id}::${jenjang}::${gender}` (kadang tertimpa fallback `idx + 1`) | `${event_id}::${jenjang}::${gender}` tanpa fallback palsu; `DQ`/`DNS`/`SP`/kosong selalu `null` |
| Metode pengurutan & tie | Campuran centiseconds dan `localeCompare` string | Seragam memakai integer centiseconds (`parseSwimTimeToCentiseconds`) dan standard competition ranking (`1, 2, 2, 4`) |
| Validasi waktu & anomali | Regex tidak memeriksa `ss < 60`, tanpa deteksi anomali | `isValidSwimTimeFormat` memeriksa `00 <= mm < 60`, `00 <= ss < 60`, total > 0; `detectAnomalousSwimTime` memberi peringatan non-destruktif untuk waktu janggal seperti `23:42.24` |

## 3. Ringkasan Perubahan Kode

### Mesin Ranking & Deduplikasi
- `lib/ranking.ts`: menambahkan `heat_id` dan `rank_overall` pada `computeRaceRankings`, memperketat validasi detik/menit pada `parseSwimTimeToCentiseconds`, serta menambahkan helper bersama `isRelayCategoryName`, `isValidSwimTimeFormat`, `normalizeSwimTimeInput`, `detectAnomalousSwimTime`, `getRelayTeamIdentityKey`, `deduplicateRelayRows`, dan `buildRelayTeamDisplayLabels`.
- `lib/medalTally.ts`: menyempurnakan `deduplicateParticipantResults` agar saat ada baris saudara legacy pada `(heat_id, lane_number)` yang sama, sistem memilih baris yang sudah memiliki `finish_time` valid atau status eksplisit.
- `lib/publicationService.ts`: meneruskan `heat_id` dan `heat_number` aktual saat menyusun snapshot publikasi.

### API Backend
- `app/api/referee/results/route.ts`: validasi waktu ketat memakai `isValidSwimTimeFormat` + normalisasi `mm:ss:cc` ke `mm:ss.cc`, serta invalidasi cache klasemen setelah simpan.
- `app/api/referee/heats/[id]/finish/route.ts`: mengizinkan lintasan berstatus `DNS` menyelesaikan heat tanpa `finish_time`.
- `app/api/admin/hasil-acara/result/[id]/route.ts`: validasi format waktu revisi dan sinkronisasi atomik ke seluruh baris saudara estafet legacy pada `(heat_id, lane_number)` yang sama di dalam transaksi Prisma.
- `app/api/admin/hasil-acara/category/[id]/route.ts` dan `app/api/manager/hasil-acara/category/[id]/route.ts`: menghapus `localeCompare` dan fallback `idx + 1`, memakai `deduplicateRelayRows` + `buildRelayTeamDisplayLabels` + `computeRaceRankings`, serta mengembalikan `rank_heat`, `rank_overall`, dan `rank_jenjang` secara konsisten.
- `app/api/admin/hasil-acara/export/route.ts`: meneruskan `heat_id` dan `heat_number` aktual ke `computeRaceRankings`.

## 4. Perubahan Tampilan (UI)

- `app/wasit/input-data/page.tsx`:
  - Deduplikasi seluruh heat sebelum menghitung `liveRanksByRegId` dan menampilkan tiga kolom ranking terpisah: `Rank Heat`, `Rank Overall`, dan `Rank Jenjang`.
  - Menampilkan kolom `Tim / Asal Institusi` agar nama tim (`team_name`) atau pembeda `TIM-1` / `TIM-2` terlihat jelas di desktop maupun mobile.
  - Menampilkan ikon peringatan kuning dan ringkasan peringatan non-destruktif saat ada waktu anomali (misalnya `23:42.24`) tanpa menghapus atau mengubah input wasit.
- `app/wasit/lihat-data/page.tsx`:
  - Deduplikasi baris estafet legacy, perbaikan React `key` menggunakan `result.id`, tampilan nama tim, status `DNS`, serta kolom `Rank Heat`, `Rank Overall`, dan `Rank Jenjang`.
- `app/admin/hasil-acara/page.tsx`:
  - Menambahkan kolom `Rank Overall` di Hasil Sementara, indikator peringatan waktu anomali, tampilan nama tim estafet yang jelas, perbaikan `handleSaveEdits` agar tidak menimpa lintasan lintas-heat, serta pengamanan cetak PDF untuk `rank === null` dan status `DNS`.
- `app/(manager)/hasil-acara/page.tsx` dan `components/hasil-acara/ModalUnduhHasil.tsx`:
  - Menambahkan kolom `Rank Overall` pada tabel Hasil Sementara dan ekspor PDF sementara, menampilkan nama tim estafet, serta mengamankan render `rank === null` dan lencana `DNS`.

## 5. Daftar Skenario Uji Sintetis (`tests/relayRankingFix.test.ts`)

Seluruh pengujian menggunakan data sintetis tanpa menyentuh data peserta asli:

1. **Reproduksi anomali Heat 2 (3 heat, 60 baris legacy = 15 tim)**: memastikan `02:35.11` mendapat `Rank Heat 1`, tiga tim `02:35.20` berbagi `Rank Heat 2`, `02:35.24` mendapat `Rank Heat 5` (bukan 22), `02:35.25` mendapat `Rank Heat 6` (bukan 23), `23:42.24` mendapat `Rank Heat 7` (bukan 24); memverifikasi `Rank Overall` lintas 3 heat dan `Rank Jenjang` terpisah antara SMA dan Perguruan Tinggi; memastikan `DQ`, `DNS`, dan `SP` semuanya bernilai `null`.
2. **Isolasi `heat_id` saat `heat_number` sama**: dua heat berbeda dengan `heat_number = 2` pada nomor lomba sama tidak saling mencampuri `rank_heat`.
3. **Dua tim dari institusi yang sama**: dua `RelayTeam` (`UGM SINTETIS ALPHA` & `BETA`) dan dua tim estafet legacy dari institusi sama tetap terpisah di ranking, label tampilan, dan perhitungan medali (1 tim = 1 medali, bukan 4 medali per tim).
4. **Validasi format waktu dan deteksi anomali non-destruktif**: menolak `00:00.00`, `01:75.00`, `65:10.00`, `99:99.99`, `NT`; memberi peringatan untuk `23:42.24` (terlalu lambat) dan `00:35.00` (terlalu cepat pada 4x50m) tanpa mengubah string waktu.
5. **Siklus revisi pasca-kurasi, finalisasi, dan pembatalan final di database**: revisi waktu tim estafet legacy di Heat 1 Lane 1 memperbarui 4 baris saudara secara atomik tanpa menyentuh Heat 2 Lane 1, memperbarui seluruh ranking seketika, masuk klasemen saat final, lalu hilang dari klasemen saat finalisasi dibatalkan.

## 6. Hasil Pengujian & Verifikasi

Verifikasi akhir dijalankan setelah seluruh perubahan kode selesai:
- `npx tsc --noEmit`: 0 error.
- `npx eslint` (file mesin ranking, API, modal, dan test baru): 0 error, 0 warning.
- `tests/relayRankingFix.test.ts`: 5/5 PASS.
- Regresi penuh seluruh suite (`tests/*.test.ts`): dijalankan dengan `--test-concurrency=1` (seluruh suite lulus).
- Production build (`npm run build`) dan Playwright E2E (`npx playwright test`): lulus tanpa regresi.
