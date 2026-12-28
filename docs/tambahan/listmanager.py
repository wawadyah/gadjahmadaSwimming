import re
from collections import OrderedDict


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

        if name.startswith(
            prefix + " "
        ):

            remainder = name[
                len(prefix):
            ].strip()

            return (
                f"{normalized_prefix} "
                f"{remainder}"
            )

    return name


# ============================================================
# PARSE DATA
# ============================================================

def parse_manager(text):

    managers = OrderedDict()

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

        before_id = text[
            :start
        ]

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
        # NORMALISASI SEKOLAH
        # ====================================================

        sekolah = normalize_institution(
            sekolah_raw
        )

        # ====================================================
        # MANAGER
        # ====================================================

        if manager not in managers:

            managers[manager] = {
                "nomor": nomor,
                "sekolah": OrderedDict()
            }

        # ====================================================
        # SEKOLAH
        # ====================================================

        if sekolah not in managers[
            manager
        ]["sekolah"]:

            managers[
                manager
            ]["sekolah"][sekolah] = []

        # ====================================================
        # ATLET
        # ====================================================

        if atlet not in managers[
            manager
        ]["sekolah"][sekolah]:

            managers[
                manager
            ]["sekolah"][sekolah].append(
                atlet
            )

    # ========================================================
    # SORT MANAGER A-Z
    # ========================================================

    managers = OrderedDict(
        sorted(
            managers.items(),
            key=lambda item: item[0]
        )
    )

    return managers


# ============================================================
# SAVE TXT
# ============================================================

def save_txt(data, filename):

    with open(
        filename,
        "w",
        encoding="utf-8"
    ) as file:

        for manager_index, (
            manager,
            info
        ) in enumerate(
            data.items(),
            start=1
        ):

            # =================================================
            # HANYA:
            # NO. + NAMA MANAGER + NOMOR TELEPON
            # =================================================

            file.write(
                f"{manager_index}. "
                f"{manager} | "
                f"{info['nomor']}\n"
            )


# ============================================================
# FILE
# ============================================================

input_file = (
    r"D:\Hub\02_Workspace\Sandbox\Manager GSC\data.txt"
)

output_file = (
    r"D:\Hub\02_Workspace\Sandbox\Manager GSC\listmanager.txt"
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

data = parse_manager(
    text
)


# ============================================================
# SAVE
# ============================================================

save_txt(
    data,
    output_file
)


# ============================================================
# TERMINAL CLEAN
# ============================================================

print(
    f"Selesai. "
    f"{len(data)} manager disimpan ke perins.txt"
)
