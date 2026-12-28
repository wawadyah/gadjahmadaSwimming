# Git Backup Artifact Cleanup Report — GSC 2026

Tanggal: 28 Desember 2026  
Repository: `/mnt/shared/Hub/Workspace/Events/GSC 2026/gadjahmadaSwimming` (branch `daffa`)

---

## 1. Tindakan yang Dijalankan

Dijalankan sesuai persetujuan eksplisit:

```bash
git rm --cached prod_dump.dump
```

Tidak ada operasi `git filter-repo`, rewrite riwayat Git, `git commit`, `git push`, maupun perubahan database.

---

## 2. Hasil Verifikasi

| Pemeriksaan | Perintah | Hasil |
| --- | --- | --- |
| Pelepasan dari Git index | `git rm --cached prod_dump.dump` | **PASS** (`rm 'prod_dump.dump'`) |
| Keutuhan file lokal | `ls -lh prod_dump.dump` | **PASS** (`149K`, mtime 30 Agustus — file tetap utuh di filesystem lokal) |
| Aturan `.gitignore` | `git check-ignore -v prod_dump.dump` | **PASS** (`.gitignore:52:*.dump	prod_dump.dump`) |
| Status tracking | `git ls-files prod_dump.dump` | **PASS** (`0` baris — tidak lagi tracked di index) |
| Status working tree | `git status --short prod_dump.dump .gitignore` | `D  prod_dump.dump` (ter-stage keluar dari index), ` M .gitignore` |

---

## 3. Status Database & 3 Provisional `EventBook`

Sesuai keputusan untuk menunda REVERT, tidak ada satu pun operasi database yang dijalankan. Ketiga record provisional `EventBook` (`is_curated = true, is_final = false`) tetap dipertahankan:
- Gaya Punggung 50m Putra (SMA) — `01fd4b37-aa60-49da-b412-c519c4e2b1d8`
- Gaya Punggung 50m Putri (SMA) — `519a381b-77bc-4626-b6f8-0bf5141bb9f0`
- Gaya Kupu-Kupu 50m Putra (SMA) — `86423f84-15f6-4b67-8de3-5fcd5d722a13`

---

*Verifikasi selesai. Tidak ada commit atau push yang dilakukan.*
