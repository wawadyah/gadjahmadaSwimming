# Algorithm Playbook — Adaptasi Algoritma ke Aplikasi Web

Dokumen ini mengulas algoritma inti yang diekstrak dari script referensi, kelemahan implementasi aslinya, rancangan modern untuk aplikasi web, pseudocode generik, performa, dan *edge cases*. Seluruh contoh menggunakan data sintetis.

---

## 1. Normalisasi Waktu Renang ke Integer Centiseconds
**Sumber asli**: `v5.py` (`normalize_swim_time`, `time_to_centiseconds`), `statbaru.py` (`time_to_seconds`).
- **Kelemahan asli**: `statbaru.py` memakai *float* detik (`float`), rentan galat presisi IEEE-754 saat membandingkan selisih 0,01 detik.
- **Rancangan web**: Selalu konversi ke bilangan bulat **centiseconds** untuk sorting dan ranking; simpan representasi kanonik `MM:SS.CC`.

```text
FUNCTION parseSwimTimeToCentiseconds(rawInput):
  IF rawInput IS NULL OR NOT STRING: RETURN NULL
  token = TRIM(UPPER(rawInput))
  IF token IN {"", "NT", "DNS", "DQ", "SP", "-", "<KOSONG>"}: RETURN NULL

  IF MATCHES(token, /^(\d+):(\d{2}):(\d{2})[.:](\d{2})$/):
    (h, m, s, cs) = GROUPS
    total = ((h * 3600) + (m * 60) + s) * 100 + cs
  ELSE IF MATCHES(token, /^(\d+):(\d{2})[.:](\d{2})$/):
    (m, s, cs) = GROUPS
    total = ((m * 60) + s) * 100 + cs
  ELSE IF MATCHES(token, /^(\d+)[.,](\d{2})$/):
    (s, cs) = GROUPS
    total = (s * 100) + cs
  ELSE IF MATCHES(token, /^\d+$/):
    total = INT(token) * 100
  ELSE:
    RETURN NULL

  RETURN total > 0 ? total : NULL
```
- **Kompleksitas**: `O(1)` waktu & ruang.
- **Edge cases**: Waktu `00:00.00` (diperlakukan sebagai `NT`/tidak sah), pemisah titik vs titik dua (`01:05:22` vs `01:05.22`), detik `>= 60` pada input manual (perlu validasi `s < 60` pada form input).

---

## 2. Normalisasi Nama Institusi Berbasis Kamus & Prefix
**Sumber asli**: `pendaftar (2).py` (`normalize_typos`, `normalize_institution`), `byins.py`.
- **Kelemahan asli**: Kamus `INSTITUTION_MAP` hardcoded dan beberapa pencocokan berisiko menimpa substring di dalam nama yayasan/swasta.
- **Rancangan web**: Terapkan normalisasi bertahap menggunakan *word boundaries* (`\b`), kecualikan kata kunci sekolah swasta/yayasan saat mengekspansi prefix negeri, dan baca alias tambahan dari tabel database yang di-cache.

```text
FUNCTION normalizeInstitution(rawName, aliasTable, typoMap, prefixRules):
  IF EMPTY(rawName): RETURN ""
  text = COLLAPSE_SPACES(REPLACE(UPPER(rawName), "\u00A0", " "))
  text = REPLACE_WORD_BOUNDARIES(text, typoMap)

  IF text IN aliasTable:
    RETURN aliasTable[text]

  IF NOT CONTAINS_PRIVATE_KEYWORD(text): # misal YAYASAN, SWASTA, MUHAMMADIYAH, ISLAM
    FOR (pattern, canonicalPrefix) IN prefixRules:
      IF MATCHES_START(text, pattern):
        text = REPLACE_START(text, pattern, canonicalPrefix)
        BREAK

  RETURN text
```
- **Contoh sintetis**: `"sman 1  harapan"` → `"SMA NEGERI 1 HARAPAN"`; `"SMA Negri 2 Pelita"` → `"SMA NEGERI 2 PELITA"`; `"SMA Islam Harapan"` → tetap `"SMA ISLAM HARAPAN"`.
- **Kompleksitas**: `O(L + R)` (`L` panjang string, `R` jumlah aturan prefix).

---

## 3. Deteksi Duplikat Fuzzy dengan Blocking (Anti `O(n²)`)
**Sumber asli**: `pendaftar (2).py` (`analyze_name_duplicates`, `detect_institution_similarity`).
- **Kelemahan asli**: Membandingkan setiap pasangan `(i, j)` dengan `SequenceMatcher`, menghasilkan `n*(n-1)/2` operasi (10.000 peserta = 50 juta perbandingan).
- **Rancangan web**: Gunakan *blocking* (misal berdasarkan `jenjang` + prefix 3 huruf nama atau token pertama, atau indeks trigram database `similarity(a, b) >= 0.85`) sebelum menghitung skor presisi.

```text
FUNCTION findPotentialDuplicates(records, threshold = 0.90):
  buckets = MAP()
  FOR r IN records:
    norm = NORMALIZE_NAME(r.fullName)
    blockKey = r.educationLevel + ":" + SUBSTRING(norm, 0, 3)
    buckets[blockKey].APPEND((r, norm))

  candidates = []
  FOR (key, group) IN buckets:
    FOR i FROM 0 TO LEN(group) - 1:
      FOR j FROM i + 1 TO LEN(group) - 1:
        (a, normA), (b, normB) = group[i], group[j]
        score = SIMILARITY(normA, normB)
        IF normA == normB:
          candidates.APPEND({ type: "EXACT", a, b, score: 1.0 })
        ELSE IF score >= threshold:
          candidates.APPEND({ type: "FUZZY", a, b, score })
  RETURN candidates
```
- **Edge cases**: Salah ketik pada 3 huruf pertama (`"Rina"` vs `"Lina"`) terlewat jika hanya memakai satu *blockKey*; gunakan dua *blockKey* (3 huruf awal DAN 3 huruf akhir, atau `pg_trgm` GIN index di PostgreSQL) lalu deduplikasi pasangan `(min(idA, idB), max(idA, idB))`.

---

## 4. Heat & Lane Seeding Berstandar Kompetisi Renang
**Sumber asli**: `v4.py`–`v7.py` (`seed_event`).
- **Kelemahan asli**: Distribusi selang-seling 2 heat di `v5.py` kurang sesuai dengan aturan FINA/World Aquatics (di mana seluruh perenang tercepat harus berkumpul di heat terakhir, dan heat pertama minimal berisi 3 perenang jika total `>= 3`).
- **Rancangan web**:
  1. Urutkan peserta *seeded* dari tercepat ke terlambat, lalu sambungkan peserta *unseeded* (`NT`) di belakang.
  2. Bagi dari belakang (heat terakhir menerima blok tercepat penuh hingga `LANE_COUNT`, misal 8).
  3. Jika heat pertama (terlambat) menyisakan 1 atau 2 perenang dan ada lebih dari 1 heat, pindahkan 1–2 perenang terlambat dari heat kedua ke heat pertama agar heat pertama minimal 3 perenang.
  4. Di dalam setiap heat, tempatkan perenang berdasarkan urutan lintasan tengah-ke-luar (`[4, 5, 3, 6, 2, 7, 1, 8]` untuk 8 lintasan).

```text
FUNCTION seedHeatsAndLanes(entries, laneOrder = [4,5,3,6,2,7,1,8]):
  laneCount = LEN(laneOrder)
  seeded = SORT_ASC(FILTER(entries, e -> e.seedCs != NULL), by seedCs)
  unseeded = SORT_ASC(FILTER(entries, e -> e.seedCs == NULL), by label)
  rankedFastToSlow = CONCAT(seeded, unseeded)

  IF LEN(rankedFastToSlow) == 0: RETURN []

  # Bentuk heat dari yang tercepat (heat terakhir) ke terlambat (heat 1)
  heatsDesc = CHUNK(rankedFastToSlow, laneCount)
  heatsAsc = REVERSE(heatsDesc) # index 0 = Heat 1 (terlambat), terakhir = Heat N (tercepat)

  # Aturan minimal 3 peserta di Heat 1
  IF LEN(heatsAsc) >= 2 AND LEN(heatsAsc[0]) < 3:
    needed = 3 - LEN(heatsAsc[0])
    # Ambil 'needed' peserta terlambat dari Heat 2 (ujung belakang Heat 2)
    moved = POP_LAST(heatsAsc[1], needed)
    heatsAsc[0] = CONCAT(moved, heatsAsc[0])

  result = []
  FOR hIdx, heatEntries IN ENUMERATE(heatsAsc):
    # heatEntries sudah urut tercepat -> terlambat
    assigned = []
    FOR pos, entry IN ENUMERATE(heatEntries):
      assigned.APPEND({ heatNumber: hIdx + 1, laneNumber: laneOrder[pos], entry })
    result.APPEND(SORT_ASC(assigned, by laneNumber))
  RETURN result
```
- **Kompleksitas**: `O(n log n)` per nomor lomba.

---

## 5. Ranking Kompetitif (Standard Competition `1, 1, 3`) & Akumulasi Medali
**Sumber asli**: `baru.py` (`process_medals`), `v4.py` (`calculate_jenjang_ranking`), `statbaru.py` (dengan koreksi urutan prioritas medali).
- **Perbaikan wajib atas script lama**:
  - Gunakan urutan **Emas → Perak → Perunggu** (`(-gold, -silver, -bronze)`), bukan total medali terlebih dahulu seperti di `statbaru.py`.
  - Lakukan **deduplikasi estafet sebelum cek kuorum dan pemotongan medali**: 1 `RelayTeam` (4 anggota) = 1 unit peserta dan 1 medali untuk instansinya, bukan 4 medali.
  - Kecualikan `SP` (Sparing Partner) dan `DNS` dari kuorum maupun peringkat kompetitif; kecualikan `DQ` dari penerima medali.
  - Terapkan *shared ranking* (`1, 1, 3`): jika dua peserta mencatat waktu centiseconds identik di posisi 1, keduanya mendapat Emas (rank 1), tidak ada Perak (rank 2), dan peserta berikutnya mendapat Perunggu (rank 3).

```text
FUNCTION computeAnalyticsMedals(finalCategories, quorumMinValid):
  instMedals = MAP()    # key: (jenjang, canonicalInstitution)
  athleteMedals = MAP() # key: (jenjang, gender, athleteId)

  FOR cat IN finalCategories:
    IF NOT cat.isFinalApproved: CONTINUE
    units = DEDUPLICATE_BY_PARTICIPANT(cat.results, cat.isRelay)

    FOR (jenjang, groupUnits) IN GROUP_BY_JENJANG(units):
      validParticipants = FILTER(groupUnits, u -> NOT u.isSparing AND NOT u.isDns)
      IF LEN(validParticipants) < quorumMinValid: CONTINUE

      timed = SORT_ASC(
        FILTER(validParticipants, u -> NOT u.isDq AND u.finishCs != NULL),
        by finishCs
      )

      prevCs = NULL
      currentRank = 0
      FOR idx, unit IN ENUMERATE(timed):
        IF prevCs == NULL OR unit.finishCs != prevCs:
          currentRank = idx + 1
          prevCs = unit.finishCs
        IF currentRank > 3: BREAK

        medal = RANK_TO_MEDAL[currentRank] # 1->gold, 2->silver, 3->bronze
        INCREMENT(instMedals[(jenjang, unit.canonicalInstitution)], medal, cat.isRelay)

        IF NOT cat.isRelay:
          INCREMENT(athleteMedals[(jenjang, unit.gender, unit.athleteId)], medal)

  rankedInst = SORT(instMedals, by (-gold, -silver, -bronze, name ASC))
  rankedAthletes = SORT(athleteMedals, by (-gold, -silver, -bronze, name ASC))
  RETURN { rankedInst, rankedAthletes }
```
- **Catatan Audit Penting (Quorum Reconciliation)**: `baru.py` memakai syarat kuorum `>= 3` (`min 3`), sedangkan implementasi GSC 2026 di `lib/medalTally.ts` baris 129 saat ini memakai `validParticipants.length <= 3` (yaitu `>= 4`, lebih dari 3 peserta). Parameter `quorumMinValid` harus disepakati secara eksplisit oleh panitia dan dikunci sebagai konstanta konfigurasi tunggal agar Analytics dan Buku Hasil tidak pernah berbeda!

---

## 6. Cross-Check Diff Engine (Pra-Publikasi)
**Sumber asli**: `compare.py` (`compare_datasets`).
- **Adaptasi web**: Alih-alih membandingkan dua file teks mentah, bandingkan hasil perhitungan `RankingAndMedalService` terhadap kandidat `PublicationSnapshot` sebelum dipublikasikan untuk mendeteksi:
  1. Nomor lomba yang belum berstatus final.
  2. Duplikasi rank yang tidak sah (rank sama dengan waktu berbeda).
  3. Selisih total medali antara rekap acara dan papan klasemen instansi (`sum(eventMedals) == sum(institutionMedals)`).
