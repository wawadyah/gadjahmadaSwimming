# P1 + P2 Release Remediation Report — GSC 2026

Tanggal: 28 Desember 2026  
Referensi Audit: `docs/tambahan/FINAL_RELEASE_READINESS_AUDIT.md`  
Repository: `/mnt/shared/Hub/Workspace/Events/GSC 2026/gadjahmadaSwimming` (branch `daffa`)

---

## 1. Final Verdict

**VERDICT: `READY FOR RELEASE`**

Seluruh lima kriteria go-live terpenuhi penuh berdasarkan verifikasi langsung:
1. **P1 (3/3 selesai)**: proteksi `.gitignore` untuk backup, `scripts/backup.sh` + `scripts/restore-verify.sh` teruji live, dan hardening singleton `lib/prisma.ts` terverifikasi.
2. **P2 (3/3 perbaikan kode + 1 investigasi forensik selesai)**: audit log & idempotensi `heat/[id]/approve`, kunci revisi hasil `FINAL` wajib `REVERT` + wajib `reason`, harmonisasi RBAC `SUPER_ADMIN` & pengamanan route legacy, serta investigasi read-only 3 record provisional seed selesai tanpa mengubah data pertandingan.
3. **Backup & Restore teruji nyata**: backup dibuat dari `gsc-postgres`, checksum SHA-256 diverifikasi, dan restore ke database sementara terisolasi mengonfirmasi paritas 100% baris pada seluruh 11 tabel inti tanpa menyentuh `gsc_database`.
4. **Seluruh pengujian regresi lulus**: `prisma generate` PASS, `tsc --noEmit` 0 error, ESLint 0 error/0 warning pada seluruh file yang diubah, **91/91** unit & integration test PASS, **3/3** Playwright E2E PASS, dan `npm run build` (69/69 halaman statis) PASS.
5. **Tidak ada perubahan hasil pertandingan tanpa audit trail**: seluruh jalur mutasi utama maupun legacy menegakkan validasi, penguncian status `FINAL`, dan `ResultAuditLog` atomik.

*(Catatan persetujuan terpisah di luar blok kode: file lama `prod_dump.dump` masih berstatus tracked di index Git dan 3 record provisional seed masih dipertahankan sesuai batasan — keduanya menunggu persetujuan eksplisit Anda sebelum dihapus dari index Git atau di-revert.)*

---

## 2. Daftar File Baru dan Dimodifikasi

### File Baru
- `scripts/restore-verify.sh` — prosedur uji restore otomatis ke database PostgreSQL sementara yang terisolasi dengan validasi SHA-256 & `gzip -t`.
- `tests/p1p2ReleaseRemediation.test.ts` — suite regresi 4 grup (8 skenario wajib P1+P2).
- `docs/tambahan/P1_P2_REMEDIATION_REPORT.md` — laporan ini.

### File Dimodifikasi
- `.gitignore` (P1-1)
- `scripts/backup.sh` (P1-2)
- `lib/prisma.ts` (P1-3)
- `app/api/admin/hasil-acara/heat/[id]/approve/route.ts` (P2-1)
- `app/api/admin/hasil-acara/result/[id]/route.ts` (P2-2)
- `app/api/admin/hasil-acara/category/[id]/curate/route.ts` (P2-2)
- `app/admin/hasil-acara/page.tsx` (P2-2 UI input alasan revisi wajib)
- `proxy.ts` (P2-3)
- `app/api/categories/route.ts` (P2-3)
- `app/api/categories/[id]/route.ts` (P2-3)
- `app/api/heats/route.ts` (P2-3)

---

## 3. Ringkasan Perbaikan per Temuan

### Phase 1 — P1 Security & Infrastructure

#### P1-1: Backup Protection (`.gitignore`)
- Menambahkan `/backups/`, `*.sql.gz`, `*.dump`, `*.bak`, dan `*.sha256` ke `.gitignore`.
- Diverifikasi dengan `git check-ignore -v`: direktori `backups/` dan seluruh file backup + `.sha256` kini terabaikan oleh Git.
- **Temuan Index Git (Menunggu Persetujuan Anda)**: `git ls-files` menunjukkan **`prod_dump.dump`** (dump lama 30 Agustus) sudah ter-track di Git index sebelumnya. Sesuai instruksi, file tersebut **belum** dihapus dari index maupun disk. Mohon konfirmasi jika Anda menyetujui `git rm --cached prod_dump.dump`.

#### P1-2: Backup, Automated Schedule & Isolated Restore (`scripts/backup.sh`, `scripts/restore-verify.sh`)
- Default container diubah ke `CONTAINER_NAME="${CONTAINER_NAME:-gsc-postgres}"`.
- Parsing `.env` dibuat aman lewat Python (mengutamakan `DATABASE_URL` yang sama dengan Prisma tanpa shell `source .env`, sekaligus menangkap anomali baris `.env` seperti baris `POSTGRES_DB` yang sempat tergabung tanpa newline).
- Menambahkan validasi berjenjang: container berjalan -> `pg_isready` -> `pg_dump | gzip -9` (temp file + trap cleanup) -> non-empty -> `gzip -t` -> minimal 1 blok `COPY public.*` -> pembuatan & verifikasi `sha256sum -c`. Kegagalan pada tahap mana pun langsung menghapus file parsial dan keluar dengan kode error.
- **Rancangan Jadwal Otomatis (Produksi)**:
  - Hari non-lomba: harian pukul 02:00 WIB (`0 2 * * * /path/to/project/scripts/backup.sh >> /var/log/gsc-backup.log 2>&1`).
  - Hari lomba: tiap 60 menit (`0 * * * * /path/to/project/scripts/backup.sh >> /var/log/gsc-backup.log 2>&1`), disalin ke penyimpanan offsite/cloud.
- **Evaluasi WAL Archiving & PITR**:
  - Container lokal saat ini memakai `archive_mode = off` (tidak diubah tanpa persetujuan terpisah). Untuk server produksi hari lomba, aktifkan `archive_mode = on`, `archive_command` ke storage terpisah, dan lakukan `pg_basebackup` harian sebelum sesi lomba dimulai agar PITR tersedia.

#### P1-3: Prisma Singleton Hardening (`lib/prisma.ts`)
- Menambahkan `PRISMA_REQUIRED_DELEGATES` (termasuk `resultAuditLog`, `publication`, `publicationVersion`, `publicationSnapshot`, `publicationApproval`, `publicationArtifact`, `relayTeam`, `relayPayment`) dan `isPrismaClientCompatible()`.
- Memisahkan `globalThis.prismaPoolGlobal` agar `pg.Pool` tunggal dipakai ulang lintas HMR (mencegah kebocoran koneksi PostgreSQL saat hot reload).
- Bila `globalThis.prismaGlobal` usang setelah `prisma generate`, client lama diputus (`$disconnect()`) dan digantikan instance `PrismaClient` baru secara otomatis.

---

### Phase 2 — P2 Data Integrity

#### P2-1: Heat Approval Audit & Idempotency (`POST /api/admin/hasil-acara/heat/[id]/approve`)
- Migrasi ke `resolveRequestUser(req)` (JWT-only, `ADMIN`/`SUPER_ADMIN`).
- Membungkus update `RaceHeat.is_curated`, sinkronisasi `EventBook` lintas kategori saudara (`resolveSiblingCategories`), dan penulisan `ResultAuditLog (CATEGORY_CURATED)` dalam satu `prisma.$transaction`.
- Menambahkan guard idempoten (`if (heat.is_curated)` dan conditional `updateMany({ where: { id, is_curated: false } })`) agar retry tidak menciptakan `ResultAuditLog` ganda.
- Memanggil `invalidateStandingsCache()` setelah commit.

#### P2-2: Final Result Revision Lock & Mandatory Reason (`PATCH /api/admin/hasil-acara/result/[id]`, `PATCH .../curate`, `app/admin/hasil-acara/page.tsx`)
- `PATCH /api/admin/hasil-acara/result/[id]`:
  - Memeriksa seluruh kategori saudara; jika ada `RESULT_BOOK.is_final = true`, menolak langsung dengan **HTTP 409** (wajib `REVERT` terlebih dahulu).
  - Mewajibkan `reason` minimal 3 karakter (**HTTP 400** jika kosong).
  - Mencatat `ResultAuditLog` atomik (`actor_id`, `actor_role`, `old_value_json`, `new_value_json`, `reason`, timestamp) dan memanggil `invalidateStandingsCache()`.
- `PATCH /api/admin/hasil-acara/category/[id]/curate`:
  - Mewajibkan `reason` minimal 3 karakter (**HTTP 400**) saat `action === 'REVERT'` pada kategori berstatus `FINAL`.
- `app/admin/hasil-acara/page.tsx`:
  - Menambahkan field input **Alasan Revisi (Wajib)** saat mode edit aktif dan meneruskannya ke payload `PATCH`.
- Jalur legacy `POST /api/results` tetap memblokir mutasi kategori `FINAL` dengan HTTP `409` (tidak ada celah bypass).

#### P2-3: `SUPER_ADMIN` RBAC & Pengamanan Route Lama
- `proxy.ts`: mengizinkan `SUPER_ADMIN` mengakses `/admin/*` tanpa memperluas akses `ADMIN`, `MANAGER`, atau `REFEREE`.
- `app/api/categories/route.ts`: `GET` wajib JWT; `POST` mengizinkan `ADMIN` dan `SUPER_ADMIN`.
- `app/api/categories/[id]/route.ts`: `GET` wajib JWT dan menyembunyikan `registrations`/`athlete` PII dari non-Admin; `PUT` dan `DELETE` mengizinkan `ADMIN` dan `SUPER_ADMIN`.
- `app/api/heats/route.ts`: `GET` dibatasi untuk `ADMIN`, `SUPER_ADMIN`, dan `REFEREE` (khusus heat yang ditugaskan), menolak `MANAGER` (`403`), serta menghapus field internal/PII; `POST` mengizinkan `ADMIN` dan `SUPER_ADMIN`.

---

## 4. Bukti Live Backup & Isolated Restore Test

Eksekusi aktual `./scripts/backup.sh` dilanjutkan `./scripts/restore-verify.sh`:

| Tahap | Bukti Terverifikasi |
| --- | --- |
| File Backup | `backups/gsc_gsc_database_20261227_173954Z.sql.gz` (`121.431 bytes` / `120K`, `25` tabel `COPY public.*`) |
| Checksum SHA-256 | `00122876ad20bd1de9ee7fbdb505eaff9e389cb1f94415c558c1144343aa5ecc` (`sha256sum -c`: **OK**) |
| Database Sementara Terisolasi | `gsc_restore_verify_20261227_173954_514248` (dibuat, direstore dengan `ON_ERROR_STOP=1`, diverifikasi, lalu dihapus otomatis lewat trap `EXIT`) |
| Paritas Jumlah Baris (Restored vs Aktif) | `User=16`, `Athlete=96`, `Registration=545`, `Payment=538`, `RelayTeam=1`, `SwimmingCategory=52`, `RaceHeat=61`, `RaceResult=487`, `EventBook=18`, `ResultAuditLog=4`, `event_config=1` (**100% IDENTIK**) |
| Status Database Aktif `gsc_database` | Tidak tersentuh selama seluruh uji restore |

---

## 5. Hasil Audit RBAC

| Endpoint / Rute | Unauthenticated | MANAGER | REFEREE | ADMIN | SUPER_ADMIN |
| --- | --- | --- | --- | --- | --- |
| UI `/superadmin/*` (`proxy.ts`) | Redirect `/login` | Redirect `/login` | Redirect `/login` | Redirect `/login` | **200** |
| UI `/admin/*` (`proxy.ts`) | Redirect `/login` | Redirect `/login` | Redirect `/login` | **200** | **200** |
| `GET /api/categories` | **401** | **200** | **200** | **200** | **200** |
| `GET /api/categories/[id]` | **401** | **200** (tanpa PII atlet) | **200** (tanpa PII atlet) | **200** (penuh) | **200** (penuh) |
| `POST / PUT / DELETE /api/categories*` | **401** | **403** | **403** | **200/201** | **200/201** |
| `GET /api/heats` & `GET /api/heats/[id]` | **401** | **403** | **200** (heat miliknya saja, tanpa email) | **200** (tanpa email) | **200** (tanpa email) |
| `POST /api/heats` | **401** | **403** | **403** | **201** | **201** |
| `GET / POST /api/results` | **401** | **403** | **200/201** (assigned & non-final/non-finished) | **200/201** (non-final) | **200/201** (non-final) |
| `GET /api/public/publications/[slug]` | **200** (hanya snapshot `PUBLISHED`/`SUPERSEDED`) | **200** | **200** | **200** | **200** |

---

## 6. Status Investigasi 3 Record Provisional Seed (P2-4 — Read-Only)

Ketiga record `EventBook (type = RESULT_BOOK, is_curated = true, is_final = false)` diaudit secara read-only **tanpa mengubah statusnya**:

| EventBook ID | Kategori | Kecocokan SHA-256 `prisma/seed.ts` | Heat Lintas Saudara | Hasil Berwaktu |
| --- | --- | --- | --- | --- |
| `01fd4b37-aa60-49da-b412-c519c4e2b1d8` | Gaya Punggung 50m Putra (SMA) | `SMA:MALE:Gaya Punggung:50` (**100% COCOK**) | 4 (`SCHEDULED`, 0 `FINISHED`) | **0 / 25** |
| `519a381b-77bc-4626-b6f8-0bf5141bb9f0` | Gaya Punggung 50m Putri (SMA) | `SMA:FEMALE:Gaya Punggung:50` (**100% COCOK**) | 5 (`SCHEDULED`, 0 `FINISHED`) | **0 / 33** |
| `86423f84-15f6-4b67-8de3-5fcd5d722a13` | Gaya Kupu-Kupu 50m Putra (SMA) | `SMA:MALE:Gaya Kupu-Kupu:50` (**100% COCOK**) | 4 di saudara PT (`SCHEDULED`, 0 `FINISHED`) | **0 / 28** |

**Temuan & Rekomendasi (Menunggu Persetujuan Anda)**:
- Ketiganya 100% berasal dari `finishedProvisionalKeys` (`prisma/seed.ts:714-718`, `curated_by = user:admin-1`, `curated_at = 2026-12-26T03:40:28Z`) dengan 0 catatan waktu dan 13 heat `SCHEDULED`.
- Ketiganya tidak memengaruhi klasemen final (`is_final = false`), tetapi tampil sebagai Hasil Sementara kosong bagi Manager.
- **Rekomendasi**: Bila database lokal ini akan dipakai ulang untuk simulasi bersih, setujui REVERT terkontrol terhadap tepat 3 `EventBook` tersebut (`is_curated = false`, `is_visible_to_manager = false`) dengan `ResultAuditLog`; bila produksi memakai database baru yang bersih, tidak perlu tindakan pada DB lokal.

---

## 7. Hasil Pengujian Regresi & Build

| Pemeriksaan | Hasil | Detail |
| --- | --- | --- |
| `npx prisma generate` | **PASS** | Prisma Client v7.10.1 (191ms) |
| `npx tsc --noEmit` | **PASS** | 0 error |
| `npx eslint` (9 file P1+P2 dimodifikasi/baru) | **PASS** | 0 error, 0 warning |
| `tests/p1p2ReleaseRemediation.test.ts` | **PASS (4/4)** | Seluruh 8 skenario wajib lulus |
| Seluruh suite `tests/*.test.ts` (`--test-concurrency=1`) | **PASS (91/91)** | 26 suite, 0 fail |
| `npm run build` | **PASS** | Compiled 4.8s, 69/69 halaman statis |
| `npx playwright test` | **PASS (3/3)** | 24.8s, 0 hydration error |

---

## 8. Risiko Tersisa & Rekomendasi Operasional Go-Live

1. **Item Menunggu Persetujuan Eksplisit**:
   - Menghapus `prod_dump.dump` dari Git index (`git rm --cached prod_dump.dump`) agar tidak lagi ter-track.
   - Keputusan atas 3 record provisional seed (P2-4) jika database lokal akan dipakai untuk rehearsal bersih.
2. **Persiapan Server Produksi Hari-H**:
   - Pasang cron untuk `scripts/backup.sh` + salin ke storage eksternal, serta pertimbangkan mengaktifkan `archive_mode = on` + `pg_basebackup` pada host PostgreSQL produksi.
   - Pastikan `.env` produksi tidak memiliki baris tergabung (perbaiki baris `POSTGRES_DB` pada `.env` lokal agar rapi).
   - Restart proses Node/Next.js setiap kali `prisma generate` dijalankan pada deployment.
3. **Backlog Pasca-Rilis (P3)**:
   - Pembersihan 71 error ESLint `@typescript-eslint/no-explicit-any` pada route API lama dan generator PDF server-side untuk tabel `PublicationArtifact` bila diperlukan.
