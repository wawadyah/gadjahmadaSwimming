import re


# ============================================================
# ALIAS INSTITUSI
# ============================================================

INSTITUTION_MAP = {
    "UGM": "UNIVERSITAS GADJAH MADA",
    "UNESA": "UNIVERSITAS NEGERI SURABAYA",
    "UNY": "UNIVERSITAS NEGERI YOGYAKARTA",
    "UNNES": "UNIVERSITAS NEGERI SEMARANG",
    "UNPAD": "UNIVERSITAS PADJADJARAN",
    "UNDIP": "UNIVERSITAS DIPONEGORO",
    "UNAIR": "UNIVERSITAS AIRLANGGA",
    "UI": "UNIVERSITAS INDONESIA",
    "UPNVYK": "UNIVERSITAS PEMBANGUNAN NASIONAL VETERAN YOGYAKARTA",
    "IPB": "INSTITUT PERTANIAN BOGOR",
    "ITS": "INSTITUT TEKNOLOGI SEPULUH NOPEMBER",
    "AKPOL": "AKADEMI KEPOLISIAN",
}


# ============================================================
# TYPO
# ============================================================

TYPO_MAP = {
    "NEGRI": "NEGERI",
}


# ============================================================
# PREFIX SEKOLAH
# ============================================================

SCHOOL_PREFIXES = {
    "SMA NEGERI": "SMA NEGERI",
    "SMA N": "SMA NEGERI",
    "SMAN": "SMA NEGERI",

    "SMK NEGERI": "SMK NEGERI",
    "SMK N": "SMK NEGERI",
    "SMKN": "SMK NEGERI",

    "SMP NEGERI": "SMP NEGERI",
    "SMP N": "SMP NEGERI",
    "SMPN": "SMP NEGERI",

    "SD NEGERI": "SD NEGERI",
    "SD N": "SD NEGERI",
    "SDN": "SD NEGERI",

    "MA NEGERI": "MA NEGERI",
    "MA N": "MA NEGERI",
    "MAN": "MA NEGERI",

    "MTS NEGERI": "MTS NEGERI",
    "MTS N": "MTS NEGERI",
    "MTSN": "MTS NEGERI",

    "MI NEGERI": "MI NEGERI",
    "MI N": "MI NEGERI",
    "MIN": "MI NEGERI",
}


# ============================================================
# NORMALISASI TEKS
# ============================================================

def normalize_text(text):

    if not text:
        return ""

    return re.sub(
        r"\s+",
        " ",
        text.strip()
    ).upper()


# ============================================================
# NORMALISASI INSTITUSI
# ============================================================

def normalize_institution(name):

    if not name:
        return ""

    name = name.upper().strip()

    # Rapikan spasi
    name = re.sub(
        r"\s+",
        " ",
        name
    )

    # Hapus tanda baca di awal/akhir
    name = name.strip(
        " \t\n\r.,;:-"
    )

    # Perbaiki typo
    for typo, correct in TYPO_MAP.items():

        name = re.sub(
            rf"\b{re.escape(typo)}\b",
            correct,
            name
        )

    # Alias institusi
    if name in INSTITUTION_MAP:
        return INSTITUTION_MAP[name]

    # Prefix sekolah
    for prefix in sorted(
        SCHOOL_PREFIXES,
        key=len,
        reverse=True
    ):

        normalized_prefix = SCHOOL_PREFIXES[prefix]

        if name == prefix:
            return normalized_prefix

        if name.startswith(prefix + " "):

            remainder = name[
                len(prefix):
            ].strip()

            return (
                f"{normalized_prefix} "
                f"{remainder}"
            )

    return name


# ============================================================
# KELOMPOK INSTANSI
# ============================================================

def institution_group(instansi):

    instansi = instansi.strip().upper()

    # ========================================================
    # 1. SMA SEDERAJAT
    # ========================================================
    #
    # Termasuk:
    # - SMA
    # - SMK
    # - MA
    # - MADRASAH ALIYAH
    # - MADRASAH ALIYAH NEGERI
    # - PKBM
    #

    if (
        instansi.startswith("SMA ") or
        instansi == "SMA" or

        instansi.startswith("SMK ") or
        instansi == "SMK" or

        instansi.startswith("MA ") or
        instansi == "MA" or

        instansi.startswith("MADRASAH ALIYAH") or

        instansi.startswith("PKBM ") or
        instansi == "PKBM"
    ):
        return 1

    # ========================================================
    # 2. SMP SEDERAJAT
    # ========================================================

    if (
        instansi.startswith("SMP ") or
        instansi == "SMP" or

        instansi.startswith("MTS ") or
        instansi == "MTS"
    ):
        return 2

    # ========================================================
    # 3. SD SEDERAJAT
    # ========================================================

    if (
        instansi.startswith("SD ") or
        instansi == "SD" or

        instansi.startswith("MI ") or
        instansi == "MI"
    ):
        return 3

    # ========================================================
    # 4. PERGURUAN TINGGI SEDERAJAT
    # ========================================================

    if (
        instansi.startswith("UNIVERSITAS ") or
        instansi.startswith("INSTITUT ") or
        instansi.startswith("AKADEMI ") or
        instansi.startswith("AKADEMIK ") or
        instansi.startswith("POLITEKNIK ") or
        instansi.startswith("SEKOLAH TINGGI ") or
        instansi.startswith("STIE ") or
        instansi.startswith("STMIK ") or
        instansi.startswith("STIKES ") or
        instansi.startswith("POLTEK ") or
        instansi.startswith("POLTEKKES ")
    ):
        return 4

    # ========================================================
    # 5. LAINNYA
    # ========================================================

    return 5


# ============================================================
# PARSE DATA
# ============================================================

def parse_institution(text):

    data = []

    text = text.replace(
        "\r\n",
        "\n"
    )

    text = text.replace(
        "\r",
        "\n"
    )

    # Cari semua ID
    id_matches = list(
        re.finditer(
            r"ID:\s*[A-Z0-9]+",
            text
        )
    )

    for i, match in enumerate(id_matches):

        start = match.start()

        if i + 1 < len(id_matches):
            end = id_matches[
                i + 1
            ].start()
        else:
            end = len(text)

        block = text[
            start:end
        ]

        # ====================================================
        # NAMA ATLET
        # ====================================================

        before_id = text[:start]

        lines_before = [
            line.strip()
            for line in before_id.splitlines()
            if line.strip()
        ]

        if not lines_before:
            continue

        atlet = normalize_text(
            lines_before[-1]
        )

        # ====================================================
        # DATA SETELAH ID
        # ====================================================

        lines = [
            line.strip()
            for line in block.splitlines()
            if line.strip()
        ]

        if len(lines) < 5:
            continue

        sekolah_raw = lines[2]

        manager = normalize_text(
            lines[3]
        )

        nomor = lines[4].strip()

        # ====================================================
        # NORMALISASI INSTANSI
        # ====================================================

        sekolah = normalize_institution(
            sekolah_raw
        )

        # ====================================================
        # SIMPAN
        # ====================================================

        data.append({
            "instansi": sekolah,
            "atlet": atlet,
            "manager": manager,
            "nomor": nomor
        })

    return data


# ============================================================
# HAPUS DUPLIKAT
# ============================================================

def remove_duplicates(data):

    unique = {}
    duplicate_count = 0

    for row in data:

        # Duplikat berdasarkan:
        # INSTANSI + NAMA ATLET
        key = (
            row["instansi"],
            row["atlet"]
        )

        if key in unique:

            duplicate_count += 1

            continue

        unique[key] = row

    print(
        f"Ditemukan {duplicate_count} data duplikat."
    )

    return list(
        unique.values()
    )


# ============================================================
# SAVE TXT
# ============================================================

def save_txt(
    data,
    filename
):

    with open(
        filename,
        "w",
        encoding="utf-8"
    ) as file:

        file.write(
            "NO | INSTANSI | NAMA ATLET | NAMA MANAGER | NO TELP MANAGER\n"
        )

        for no, row in enumerate(
            data,
            start=1
        ):

            file.write(
                f"{no} | "
                f"{row['instansi']} | "
                f"{row['atlet']} | "
                f"{row['manager']} | "
                f"{row['nomor']}\n"
            )


# ============================================================
# FILE
# ============================================================

input_file = (
    r"D:\Hub\02_Workspace\Sandbox\Manager GSC\data.txt"
)

output_file = (
    r"D:\Hub\02_Workspace\Sandbox\Manager GSC\perins.txt"
)


# ============================================================
# BACA DATA
# ============================================================

with open(
    input_file,
    "r",
    encoding="utf-8"
) as f:

    text = f.read()


# ============================================================
# PARSING
# ============================================================

data = parse_institution(
    text
)


# ============================================================
# HAPUS DUPLIKAT
# ============================================================

data = remove_duplicates(
    data
)


# ============================================================
# SORTING
# ============================================================
#
# PRIORITAS:
#
# 1. SMA sederajat
#    - SMA
#    - SMK
#    - MA
#    - MADRASAH ALIYAH
#    - PKBM
#
# 2. SMP sederajat
#
# 3. SD sederajat
#
# 4. Perguruan Tinggi
#
# 5. Lainnya
#
# Di dalam setiap kelompok:
# INSTANSI A-Z
# kemudian ATLET A-Z
#

data.sort(
    key=lambda x: (
        institution_group(
            x["instansi"]
        ),
        x["instansi"].strip().upper(),
        x["atlet"].strip().upper()
    )
)


# ============================================================
# SAVE
# ============================================================

save_txt(
    data,
    output_file
)


# ============================================================
# TERMINAL
# ============================================================

print(
    f"Selesai. {len(data)} data atlet disimpan ke:"
)

print(
    output_file
)
