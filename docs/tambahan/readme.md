# Normalisasi & Validasi Data Atlet

Script Python untuk membersihkan, menormalisasi, memvalidasi, mendeteksi duplikat, dan mengelompokkan data atlet dari raw text sebelum digunakan untuk sertifikat, administrasi, atau dokumentasi.

## Fitur

- Parsing data atlet dari raw text
- Normalisasi nama menjadi uppercase
- Normalisasi nama sekolah/institusi menjadi uppercase
- Normalisasi:
  - `SMAN` → `SMA NEGERI`
  - `SMA N` → `SMA NEGERI`
  - `SMKN` → `SMK NEGERI`
  - `SMPN` → `SMP NEGERI`
  - `SDN` → `SD NEGERI`
  - `MAN` → `MA NEGERI`
  - `MA N` → `MA NEGERI`
  - dan variasi lainnya
- Normalisasi alias universitas
- Mengubah nama universitas menjadi nama lengkap
- Menolak input `University ...`
- Deteksi ID yang tidak valid
- Deteksi ID duplikat
- Deteksi nama duplikat
- Deteksi nama yang kemungkinan typo
- Deteksi kemiripan antar nama atlet
- Deteksi kemiripan antar institusi
- Deteksi nama atlet yang digunakan sebagai nama institusi
- Deteksi nama dummy/testing
- Deteksi nama mencurigakan
- Deteksi status tidak dikenal
- Sorting berdasarkan:
  - nama
  - institusi
  - status
  - nomor
  - ID
- Membuat file terpisah berdasarkan institusi
- Memisahkan data excluded
- Memisahkan data gagal parsing
- Memisahkan data anomali untuk pemeriksaan manual

## Struktur Folder

```text
GSC/
├── pendaftar.py
├── raw.txt
└── output/
    ├── hasil_normalisasi.txt
    ├── sort_nama.txt
    ├── sort_instansi.txt
    ├── sort_status.txt
    ├── sort_no.txt
    ├── sort_id.txt
    ├── kandidat_duplikat.txt
    ├── anomali_nama.txt
    ├── anomali_id.txt
    ├── anomali_instansi.txt
    ├── anomali_status.txt
    ├── anomali_identitas.txt
    ├── excluded.txt
    ├── gagal_normalisasi.txt
    └── per_instansi/
        ├── SMA_NEGERI_1_GAMPING.txt
        ├── UNIVERSITAS_GADJAH_MADA.txt
        └── ...
```
