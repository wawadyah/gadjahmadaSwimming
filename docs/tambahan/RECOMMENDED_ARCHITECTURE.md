# Recommended Web Application Architecture

Dokumen ini merancang arsitektur aplikasi web yang bersih, modular, dan tahan perubahan berdasarkan seluruh logika bisnis yang diekstrak. Bagian pertama dirancang **stack-agnostic** (berlaku untuk Node.js/TypeScript, Python/FastAPI, Go, maupun Java), dilanjutkan pemetaan khusus ke prinsip pemisahan 3 lapisan data (Operational, Analytics, Publication).

---

## 1. Diagram Arsitektur Berlapis (Stack-Agnostic)

```mermaid
flowchart TB
  subgraph PRES["1. Presentation Layer (Web UI & Public Portal)"]
    UI_PUB["Portal Publik (Buku Hasil Web + Unduh PDF)"]
    UI_OPS["Workspace Operasional (Manajer, Wasit, Admin)"]
    UI_ANA["Modul Analytics (Khusus SUPER_ADMIN)"]
  end

  subgraph APP["2. Application & API Layer"]
    GW["Auth & Role Guard (JWT + RBAC Enforcement)"]
    API_OPS["Operational APIs (Registrasi, Verifikasi, Hasil)"]
    API_ANA["Analytics API (SUPER_ADMIN Only)"]
    API_PUB["Public Publication API (Published Snapshots Only)"]
  end

  subgraph BIZ["3. Business Logic / Domain Layer (Pure & Reusable)"]
    NORM["Normalization & Data Quality Engine"]
    SEED["Seeding Engine (Heat & Lane)"]
    RANK["Ranking & Medal Tally Engine"]
    AUDIT["Cross-Check & Diff Validator"]
    SNAP["Publication Snapshot Composer"]
  end

  subgraph DATA["4. Data Access Layer (Repositories & Transactions)"]
    REPO_OPS["Operational Repositories"]
    REPO_PUB["Publication & Audit Repositories"]
    CACHE["Cache Layer (Invalidation on Finalize/Revise)"]
  end

  subgraph DB["5. Storage & Database Layer"]
    DB_OPS[("Operational Tables")]
    DB_AUD[("Audit Trail Tables")]
    DB_PUB[("Publication Snapshot Tables")]
    OBJ[("Object Storage (Archived PDFs)")]
  end

  subgraph BG["6. Background Processing Layer"]
    PDF_W["Deterministic PDF Generator Worker"]
    DQ_W["Async Duplicate / Quality Scanner"]
  end

  UI_PUB --> API_PUB
  UI_OPS --> GW --> API_OPS
  UI_ANA --> GW --> API_ANA

  API_OPS --> NORM & SEED & RANK
  API_ANA --> RANK & CACHE
  API_PUB --> REPO_PUB & OBJ

  API_OPS --> REPO_OPS
  SNAP --> AUDIT & RANK & REPO_PUB
  API_ANA --> SNAP
  SNAP --> PDF_W --> OBJ
  NORM --> DQ_W

  REPO_OPS --> DB_OPS & DB_AUD
  REPO_PUB --> DB_PUB
```

---

## 2. Tanggung Jawab Setiap Lapisan

### 2.1 Presentation Layer
- Menyajikan antarmuka berbasis peran tanpa menyimpan logika bisnis inti di komponen UI.
- Memisahkan jalur publik (`/buku-hasil/[slug]`) yang dapat diindeks mesin pencari dan di-cache secara agresif, dari jalur internal (`/admin/*`, `/superadmin/*`) yang wajib terautentikasi.

### 2.2 Application Layer (API & Security Boundary)
- Menegakkan autentikasi dan otorisasi berbasis peran (*Role-Based Access Control*) di setiap endpoint.
- Memvalidasi skema payload input, menerapkan *rate limiting*, dan mengatur batas transaksi.
- Menolak kebocoran data lintas peran (misal: endpoint publik hanya boleh membaca publikasi berstatus `PUBLISHED` dan membuang seluruh field internal seperti email/telepon manajer atau catatan revisi internal).

### 2.3 Business Logic Layer (Single Source of Truth)
- Berisi modul murni (*pure functions / domain services*) yang tidak terikat framework web maupun format output tertentu:
  - Satu fungsi kanonik untuk parsing waktu renang ke centiseconds.
  - Satu fungsi kanonik untuk normalisasi nama instansi.
  - Satu mesin ranking dan medali yang dipakai bersama oleh halaman Hasil Acara, modul Analytics, dan penyusun Buku Hasil.
- Karena bersifat murni, seluruh aturan kritis (kuorum, deduplikasi estafet, *shared ranking* `1, 1, 3`, eksklusi `DQ`/`DNS`/`SP`) dapat diuji secara unit tanpa menyentuh database.

### 2.4 Data Access Layer
- Mengenkapsulasi query database, kunci konkurensi (`SELECT ... FOR UPDATE` untuk persetujuan/finalisasi), dan manajemen transaksi.
- Mengelola invalidasi cache setiap kali status hasil berubah menjadi final, direvisi, atau dibatalkan.

### 2.5 Database & Storage Layer — Pemisahan 3 Lapisan Data
Arsitektur memisahkan secara tegas tiga konsep data agar operasional tetap lincah sementara publikasi resmi tetap dapat diaudit:

| Lapisan Data | Sifat | Sumber Kebenaran | Perilaku Saat Ada Revisi Hasil |
| :--- | :--- | :--- | :--- |
| **Operational Data** | Mutable (terkontrol audit log) | Tabel transaksi (`Athlete`, `Registration`, `RelayTeam`, `RaceHeat`, `RaceResult`, `EventBook`) | Berubah melalui proses kurasi/revisi resmi dengan pencatatan audit |
| **Analytics Data** | Dinamis / Derived | Dihitung dari Operational Data yang berstatus **Final & Sah** | Otomatis mencerminkan hasil final terbaru (on-demand atau cache terinvalidasi) |
| **Publication Data** | Immutable (Versioning) | Tabel `Publication` + `PublicationSnapshot` + arsip PDF di Object Storage | Versi lama **tidak pernah berubah**; revisi menciptakan versi baru (`v2`) dan menandai versi lama `SUPERSEDED` |

### 2.6 Background Processing Layer
- **PDF Generator Worker**: Mengambil `PublicationSnapshot` yang sudah dibekukan, merender PDF secara deterministik, menghitung checksum `SHA-256`, mengunggah ke Object Storage, dan mencatat metadata artefak.
- **Data Quality Scanner**: Menjalankan deteksi duplikat fuzzy (*blocking* + trigram) di luar jalur *request-response* sinkron saat jumlah pendaftar tumbuh besar.

---

## 3. Prinsip Kualitas Arsitektur
- **Single Source of Truth**: Tidak ada penyalinan tabel medali terpisah yang bisa keluar sinkron dari hasil final; Analytics membaca dari sumber yang sama, sedangkan Snapshot hanya dibekukan secara eksplisit saat publikasi.
- **Defense in Depth**: Otorisasi `SUPER_ADMIN` ditegakkan di middleware routing, handler API, dan query service sekaligus.
- **Deterministic Outputs**: Urutan pengurutan selalu menyertakan *tie-breaker* stabil (misal nama ternormalisasi alfabetis) agar tabel web dan PDF menghasilkan urutan identik pada setiap eksekusi.
