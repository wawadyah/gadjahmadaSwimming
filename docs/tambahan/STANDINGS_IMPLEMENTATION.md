# Standings & Medal Classification Implementation — GSC 2026

Dokumen ini menjelaskan implementasi fitur **Klasemen Medali GSC 2026** (Instansi, Individu, Estafet), **Side Drawer Detail Kontingen**, sinkronisasi hasil final, invalidasi cache, serta integrasi ke **Buku Hasil PDF** menggunakan satu sumber logika perhitungan.

---

## 1. Arsitektur Klasemen (Single Source of Truth)

```mermaid
flowchart LR
  DB[("PostgreSQL (EventBook is_final=true + RaceResult)")]
  MT["lib/medalTally.ts (computeDetailedStandings + lib/ranking.ts)"]
  SVC["lib/standingsService.ts (30s Cache + invalidateStandingsCache)"]
  API_S["GET /api/standings"]
  API_E["GET /api/admin/hasil-acara/export"]
  UI["KlasemenPanel + ContingentDetailDrawer"]
  PDF["lib/pdfStandings.ts (Buku Hasil PDF)"]

  DB --> SVC --> MT
  SVC --> API_S --> UI
  DB --> API_E --> MT
  API_E --> PDF
```

Seluruh kalkulasi ranking dan medali dipusatkan pada `lib/medalTally.ts` (`computeDetailedStandings`, `compareMedalEntries`, `assignStandingsRanks`) dan `lib/ranking.ts` (`parseSwimTimeToCentiseconds`, `computeRaceRankings`). Tidak ada perhitungan ulang di komponen frontend maupun generator PDF.

---

## 2. Sumber Data & Pemisahan Lapisan

- **Sumber Data Operasional Klasemen**: Hanya mengambil `SwimmingCategory` yang memiliki `EventBook(type = 'RESULT_BOOK', is_final = true)`. Hasil draft, hasil sementara (`is_final = false`), dan heat yang belum difinalisasi tidak pernah dihitung.
- **Database Migration**: **Tidak diperlukan migrasi baru**. Struktur tabel eksisting (`EventBook`, `RaceHeat`, `RaceResult`, `Registration`, `RelayTeam`, `RelayTeamMember`, `Athlete`) sudah memadai untuk seluruh kebutuhan klasemen, deduplikasi estafet 4 anggota, dan rincian kontingen.
- **Snapshot Publikasi PDF**: Endpoint `GET /api/admin/hasil-acara/export` menghasilkan `data` (hasil per nomor lomba memakai centiseconds `lib/ranking.ts`) dan `standings` (snapshot `computeDetailedStandings` pada saat yang sama) + `generated_at`. Generator PDF hanya merender objek `standings` tersebut sehingga angka hasil nomor lomba dan halaman Klasemen selalu sinkron.

---

## 3. Aturan Ranking & Perhitungan Medali

1. **Prioritas Ranking Resmi**: `emas DESC` → `silver DESC` → `perunggu DESC` → `name ASC` (tidak pernah mendahulukan total medali). Nilai medali identik memperoleh peringkat bersama (*standard competition* `1, 1, 3`).
2. **Klasemen Individu**: Hanya menghitung nomor individu (`!isEstafetCategory`). Medali estafet dikecualikan secara ketat; akumulasi per atlet menggunakan `athlete_id` sehingga keikutsertaan multi-nomor terakumulasi sebagai satu entitas atlet.
3. **Klasemen Estafet**: Satu tim estafet (`relay:<relay_team_id>` atau legacy `legacy:<heat_id>:<lane_number>`) dideduplikasi sebelum ranking dan dihitung sebagai **1 medali untuk kontingen**, sambil tetap menyimpan daftar keempat nama anggota tim (`members: string[]`).
4. **Klasemen Instansi**: Menggabungkan medali individu dan estafet per nama instansi ternormalisasi (`normalizeInstitutionName`), menyediakan tampilan keseluruhan maupun per jenjang (`SMA` dan `PERGURUAN TINGGI`), serta memisahkan rincian `individualMedals` dan `relayMedals` tanpa double counting.
5. **Eksklusi Non-Kompetitif**: Status `DQ`, `DNS`, dan `SP` (*Sparing Partner*) dikecualikan dari perolehan medali kompetitif.

---

## 4. Interaksi UI & Side Drawer Kontingen

- **Lokasi Integrasi**:
  - Admin: Tab **`Klasemen`** ditambahkan di `app/admin/hasil-acara/page.tsx` berdampingan dengan `Hasil Sementara` dan `Hasil Final`.
  - Manager: Mode tampilan **`Klasemen`** ditambahkan di `app/(manager)/hasil-acara/page.tsx` berdampingan dengan `Hasil Lomba`.
- **Desain & Adaptasi Referensi**: Mengadaptasi karakter visual dari referensi `klasemen.html` dan `kontingen.html` (garis aksen kiri Emas/Perak/Perunggu pada peringkat 1–3, nomor peringkat dua digit `01`/`02`/`03`, kolom Emas/Perak/Perunggu/Total yang mudah dipindai, filter pencarian/jenjang/gender, dan stempel waktu pembaruan) ke palet light-only GSC (`#198182`, `#124747`, `#F4F9F9`, `.gsc-card`).
- **Side Drawer (`components/standings/ContingentDetailDrawer.tsx`)**:
  - Dibangun di atas `AppDrawer` (`side="right"`, `size="lg"`, focus trap, Escape dismissal, backdrop dismiss, scroll lock).
  - Klik baris mana pun pada subtab **Instansi**, **Individu**, atau **Estafet** langsung membuka rincian kontingen tanpa berpindah halaman.
  - Menampilkan header ringkasan (Rank, Total, Emas/Perak/Perunggu), bagian **Prestasi Individu** terkelompok menurut **EMAS / PERAK / PERUNGGU**, dan bagian **Prestasi Estafet** beserta daftar 4 anggota tim.

---

## 5. Cache Invalidation & Audit Trail

- `lib/standingsService.ts` menyimpan cache pendek (`30s`) untuk `GET /api/standings` dan menyediakan `invalidateStandingsCache()` (membersihkan cache memori + memanggil `revalidateTag('gsc-standings', 'max')`).
- Invalidasi dipicu otomatis pada:
  - `PATCH /api/admin/hasil-acara/category/[id]/curate` (`CURATE`, `FINALIZE`, `REVERT`).
  - `PATCH /api/admin/hasil-acara/result/[id]` (revisi waktu atau status `DQ`/`DNS`/`SP`), sekaligus menulis log audit terstruktur (`RACE_RESULT_REVISED` berisi aktor, nilai lama, nilai baru, timestamp).
- Admin/Superadmin juga dapat memaksa pembacaan segar lewat `?refresh=1` (tombol **Muat Ulang**).

---

## 6. Integrasi Buku Hasil PDF

- `lib/pdfStandings.ts` (`appendStandingsPagesToPdf`) dipanggil pada akhir `handleDownloadAllPdf` di `app/admin/hasil-acara/page.tsx` setelah seluruh halaman hasil nomor lomba selesai dirender.
- Susunan PDF Buku Hasil:
  1. Sampul Buku Hasil (`prependCoverPage`).
  2. Hasil setiap nomor pertandingan secara berurutan.
  3. Halaman **Klasemen Instansi** (Umum, SMA Sederajat, Perguruan Tinggi).
  4. Halaman **Klasemen Individu**.
  5. Halaman **Klasemen Estafet** (dilengkapi nama nomor dan anggota tim).
- Menggunakan `autoTable` dengan `showHead: 'everyPage'` agar header tabel otomatis berulang saat melampaui satu halaman dan urutan peringkat terjaga.

---

## 7. Test Coverage

- **Unit & Integration (`tests/standings.test.ts`)**: Menguji prioritas Emas → Perak → Perunggu, eksklusi estafet dari klasemen individu, deduplikasi 1 tim estafet = 1 medali + 4 anggota tim, anti double counting pada detail side drawer, eksklusi `DQ`/`DNS`/`SP`, pembaruan klasemen pasca-revisi & pembatalan hasil final, serta autentikasi `GET /api/standings` (`401`/`200`).
- **Regression Suite**: `tests/medalDeduplication.test.ts` (4/4), `tests/ranking.test.ts` (9/9), serta seluruh suite proyek.
- **Playwright E2E (`tests/e2e/ux-validation.spec.ts`)**: Menguji tab `Klasemen`, perpindahan subtab `Instansi` / `Individu` / `Estafet`, pembukaan `ContingentDetailDrawer`, verifikasi bagian `Prestasi Individu` & `Prestasi Estafet`, dan penutupan via `Escape`.
