# GSC Analytics Blueprint (Khusus `SUPER_ADMIN`)

Dokumen ini merupakan cetak biru arsitektur untuk modul **GSC Analytics** pada website GSC 2026. Seluruh aturan produk pada Phase 7.5 dikunci sebagai spesifikasi tetap dan dipetakan terhadap kondisi aktual codebase GSC 2026 (`Next.js 16`, `Prisma 7`, `PostgreSQL`, `lib/medalTally.ts`, `lib/ranking.ts`, `lib/formatInstitution.ts`).

---

## 1. Access Control & Security Boundary (Wajib `SUPER_ADMIN`)

| Lapisan Pengamanan | Mekanisme Wajib | Respons Jika Tidak Berhak |
| :--- | :--- | :--- |
| **Route Middleware (`proxy.ts`)** | Proteksi prefix `/superadmin/analytics/*` hanya untuk token JWT dengan `role === 'SUPER_ADMIN'` | Redirect ke `/login` atau halaman unauthorized |
| **API Guard (`/api/superadmin/analytics/*`)** | Verifikasi JWT server-side via `resolveRequestUser(req)` (tanpa header spoofing) + cek eksplisit `user.role === 'SUPER_ADMIN'` | `401 Unauthorized` (tanpa token valid), `403 Forbidden` (`ADMIN`, `MANAGER`, `REFEREE`) |
| **Sidebar & UI Isolation** | Tautan menu hanya dirender pada navigasi `SUPER_ADMIN`; halaman melakukan cek sesi dan menampilkan state terlarang jika diakses langsung lewat URL | Tidak ada pemanggilan data sebelum validasi role lulus |
| **Data Isolation** | Endpoint Analytics hanya mengembalikan agregasi kompetisi dan entitas yang dibutuhkan; tidak memaparkan password hash, token, atau data kontak pribadi yang tidak relevan | Zero PII leakage |

---

## 2. Pemisahan 3 Lapisan Data

```mermaid
flowchart LR
  OPS["Operational Data (RaceResult, RaceHeat, EventBook, RelayTeam, Registration)"]
  ANA["GSC Analytics (Dinamis, SUPER_ADMIN Only)"]
  PUB["Publication Snapshot (Immutable, Versi v1/v2, Web Publik + PDF)"]

  OPS -->|"Hanya EventBook(RESULT_BOOK, is_final=true)"| ANA
  OPS -->|"Validasi + Approval Eksplisit"| PUB
```

- **Operational Data** adalah satu-satunya sumber kebenaran.
- **Analytics Data** selalu dihitung dari hasil operasional yang berstatus **final & sah** (`EventBook.type = 'RESULT_BOOK'` dan `EventBook.is_final = true`).
- Perubahan hasil operasional yang **belum disahkan** (`is_final = false`, atau masih dalam kurasi/draft) **tidak mengubah** angka Analytics.

---

## 3. Aturan Bisnis Ranking & Integritas Data Medali

### 3.1 Ranking Instansi Terbaik
- **Prioritas Pengurutan**:
  1. `gold DESC` (medali emas terbanyak)
  2. `silver DESC` (medali perak terbanyak)
  3. `bronze DESC` (medali perunggu terbanyak)
  4. Tie-breaker deterministik: `canonicalInstitutionName ASC`
- **Cakupan**: Gabungan medali **nomor individu + nomor estafet**, dipisah per jenjang (`SMA` dan `PERGURUAN TINGGI`).
- **Anti Double Counting**:
  - Estafet baru (`relay_team_id`): kunci deduplikasi `relay:<relay_team_id>` (4 atlet dalam 1 tim = **1 unit peserta** dan **1 medali** untuk instansinya).
  - Estafet legacy (`registration_id` tanpa `relay_team_id`): kunci deduplikasi `legacy:<heat_id>:<lane_number>`.
  - Tim `SPARING` (termasuk tim campuran antar-instansi) dikecualikan dari perhitungan medali kompetitif.
- **Normalisasi Instansi**: Semua nama instansi dilewatkan melalui `normalizeInstitutionName()` agar `"SMAN 1 Harapan"` dan `"SMA Negeri 1 Harapan"` (contoh sintetis) terakumulasi sebagai satu instansi.

### 3.2 Ranking Individu Terbaik
- **Prioritas Pengurutan**: `gold DESC`, lalu `silver DESC`, lalu `bronze DESC`, lalu `athleteName ASC`.
- **Cakupan**: **Hanya nomor individu** (`!isEstafetCategory(stroke, name)`). Medali estafet **dilarang masuk** ke perhitungan perenang terbaik.
- **Pengelompokan**: Dipisah berdasarkan `(jenjang, gender)` yaitu SMA Putra, SMA Putri, Perguruan Tinggi Putra, Perguruan Tinggi Putri.
- **Identitas Atlet Ternormalisasi**: Kunci agregasi wajib menggunakan `athlete_id` (UUID entitas `Athlete`), bukan teks nama semata, sehingga satu atlet yang mengikuti 4 nomor individu terakumulasi menjadi satu entitas atlet dengan total medali yang akurat.

### 3.3 Penanganan Status Non-Kompetitif & Kuorum
| Status Hasil | Masuk Hitungan Kuorum? | Dapat Peringkat/Medali? | Tampil di Statistik Kualitas/Partisipasi? |
| :--- | :---: | :---: | :---: |
| `NO` (Sah, ada waktu valid > 0) | Ya | Ya (Rank 1–3 dengan tie `1, 1, 3`) | Ya |
| `DQ` (Diskualifikasi) | Ya (ikut start resmi, atau sesuai regulasi panitia) | **Tidak** | Ya (Metrik DQ) |
| `DNS` (Tidak Start) | **Tidak** | **Tidak** | Ya (Metrik DNS) |
| `DNF` (Tidak Finis / waktu kosong) | Sesuai regulasi (`finish_time = null`) | **Tidak** | Ya (Metrik DNF) |
| `SP` (Sparing Partner) | **Tidak** | **Tidak** | Ya (Metrik Sparing) |

- **Peringatan Rekonsiliasi Kuorum (Temuan Kritis Audit)**:
  - Script referensi `baru.py` memakai syarat kuorum `>= 3` peserta sah per jenjang.
  - Implementasi GSC 2026 saat ini di `lib/medalTally.ts` (baris 129) memakai `validParticipants.length <= 3` (artinya `>= 4` peserta sah).
  - **Keputusan yang wajib dikunci sebelum implementasi Analytics**: Panitia harus menetapkan satu angka kuorum resmi (`MIN_MEDAL_QUORUM = 3` atau `4`) agar modul Analytics dan ekspor medali tidak memakai batas berbeda.

---

## 4. Dynamic Ranking, Result Revision & Strategi Caching

### 4.1 Siklus Revisi & Pembatalan
1. **Edit sebelum final**: Wasit/Admin mengubah waktu pada kategori `is_final = false` → Analytics **tidak berubah**.
2. **Finalisasi / Pengesahan revisi**: Saat kategori disahkan (`is_final = true`) atau hasil final direvisi melalui aksi resmi + alasan tertulis di `ResultAuditLog` → cache Analytics diinvalidasi dan ranking langsung mencerminkan data final terbaru.
3. **Pembatalan / Anulir hasil final**: Jika hasil peserta diubah ke `DQ`/`DNS` atau status `EventBook.is_final` dicabut melalui proses resmi ber-audit → kontribusi medali otomatis keluar pada perhitungan berikutnya tanpa meninggalkan "medali hantu".

### 4.2 Perbandingan Strategi Agregasi & Rekomendasi

| Strategi | Kelebihan | Kekurangan | Kecocokan untuk GSC 2026 |
| :--- | :--- | :--- | :--- |
| **On-Demand Aggregation** | Selalu 100% konsisten, nol risiko stale cache, tanpa tabel turunan baru | Melakukan query & komputasi setiap request | **Sangat cocok** untuk volume GSC (~500–2.000 baris `RaceResult` memakan < 30 ms di Node.js + PostgreSQL) |
| **Cached Aggregation + Invalidation** | Respon instan (< 5 ms) bila Superadmin membuka ulang dashboard berkali-kali | Perlu titik invalidasi disiplin di setiap endpoint finalisasi/revisi/pembatalan | **Rekomendasi Terbaik (Hybrid)**: On-demand engine + cache in-memory/Next `revalidateTag('gsc-analytics')` TTL 60 detik yang langsung diinvalidasi saat `finalize`, `revise`, atau `annul` |
| **Materialized Summary Table** | Cepat untuk jutaan baris data | Menambah risiko sumber kebenaran ganda dan kompleksitas sinkronisasi | **Tidak diperlukan** (over-engineering untuk skala kejuaraan tahunan < 50.000 hasil) |

---

## 5. Struktur Modul & Metrik Dashboard Analytics

### 5.1 Endpoint API (`/api/superadmin/analytics/*`)
- `GET /api/superadmin/analytics/overview`: KPI ringkas (total peserta aktif, total instansi, progres nomor final vs total nomor, total medali terbit, ringkasan DQ/DNS/SP).
- `GET /api/superadmin/analytics/institutions?jenjang=SMA|PERGURUAN_TINGGI`: Klasemen instansi terbaik + rincian medali individu vs estafet.
- `GET /api/superadmin/analytics/athletes?jenjang=...&gender=...`: Klasemen individu terbaik + jumlah nomor diikuti + detail medali.
- `GET /api/superadmin/analytics/events`: Statistik per nomor lomba (jumlah peserta, status final, catatan waktu tercepat, rata-rata waktu, jumlah DQ/DNS).
- `GET /api/superadmin/analytics/audit-log`: Jejak audit perubahan hasil final yang memengaruhi ranking.

### 5.2 Contoh Output Sintetis (Data Fiktif)
- **Instansi Terbaik (PT)**:
  1. `UNIVERSITAS NUSANTARA` — Emas: 6 (4 Ind, 2 Est), Perak: 3, Perunggu: 2
  2. `INSTITUT HARAPAN BANGSA` — Emas: 4 (4 Ind, 0 Est), Perak: 5, Perunggu: 4
- **Individu Terbaik (PT Putra)**:
  1. `Bima Santoso` (`UNIVERSITAS NUSANTARA`) — Emas: 3, Perak: 1, Perunggu: 0 (hanya nomor individu; medali estafet timnya tidak dihitung di sini).
