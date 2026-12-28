import re
import shutil
from pathlib import Path
from difflib import SequenceMatcher


# ============================================================
# KONFIGURASI
# ============================================================

INPUT_FILE = Path(
    r"D:\Hub\02_Workspace\Sandbox\Pendaftar GSC\input\raw.txt"
)

OUTPUT_DIR = Path(
    r"D:\Hub\02_Workspace\Sandbox\Pendaftar GSC\output"
)


# ============================================================
# DATA DUMMY / SALAH INPUT
# ============================================================

DUMMY_WORDS = {
    "TEST",
    "TESTING",
    "DUMMY",
    "CONTOH",
    "SAMPLE",
    "ADMIN",
    "USER",
    "QWERTY",
    "ASD",
    "INPUT",
}


# ============================================================
# DATA YANG DIKECUALIKAN SECARA KHUSUS
# ============================================================

EXCLUDED_IDS = {
    "8257D47A",
    "66043A6B",
}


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
    "UPNVYK": (
        "UNIVERSITAS PEMBANGUNAN NASIONAL "
        "VETERAN YOGYAKARTA"
    ),
    "IPB": "INSTITUT PERTANIAN BOGOR",
    "ITS": (
        "INSTITUT TEKNOLOGI "
        "SEPULUH NOPEMBER"
    ),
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
# PREFIX INSTITUSI
# ============================================================

INSTITUTION_PREFIXES = (
    "UNIVERSITAS ",
    "UNIVERSITY ",
    "UIN ",
    "INSTITUT ",
    "POLITEKNIK ",
    "AKADEMI ",
    "SEKOLAH TINGGI ",
    "PKBM ",
    "PUSAT KEGIATAN BELAJAR MASYARAKAT ",
    "PONDOK PESANTREN ",
    "PESANTREN ",
    "MADRASAH ",
    "SMA ",
    "SMK ",
    "SMP ",
    "SD ",
    "MA ",
    "MTS ",
    "MI ",
)


# ============================================================
# STATUS
# ============================================================

VALID_STATUSES = {
    "Sedang Ditinjau",
    "Perlu Revisi",
    "Terverifikasi",
}

STATUS_ORDER = {
    "Sedang Ditinjau": 1,
    "Perlu Revisi": 2,
    "Terverifikasi": 3,
}

STATUS_PATTERN = (
    r"(Sedang Ditinjau|Perlu Revisi|Terverifikasi)"
    r"\s+(\(\d+/\d+\))"
)


# ============================================================
# UTILITAS
# ============================================================

def clean(text):
    if text is None:
        return ""

    return re.sub(
        r"\s+",
        " ",
        text,
    ).strip()


def normalize_text(text):
    if text is None:
        return ""

    text = text.upper()

    text = text.replace(
        "\u00a0",
        " ",
    )

    text = re.sub(
        r"\s+",
        " ",
        text,
    )

    return text.strip()


def similarity(a, b):
    a = re.sub(
        r"[^A-Z0-9]",
        "",
        normalize_text(a),
    )

    b = re.sub(
        r"[^A-Z0-9]",
        "",
        normalize_text(b),
    )

    if not a or not b:
        return 0

    return SequenceMatcher(
        None,
        a,
        b,
    ).ratio()


# ============================================================
# RESET OUTPUT
# ============================================================

def reset_output():

    if OUTPUT_DIR.exists():
        shutil.rmtree(
            OUTPUT_DIR
        )

    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )


# ============================================================
# PREPROCESS
# ============================================================

def preprocess(raw):

    lines = [
        clean(line)
        for line in raw.splitlines()
        if line.strip()
    ]

    records = []
    current = ""

    for line in lines:

        if line.lower().startswith(
            "no id nama atlet"
        ):
            continue

        if re.match(
            r"^\d+\s+[A-Za-z0-9]+\s+",
            line,
        ):

            if current:
                records.append(current)

            current = line

        else:

            if current:
                current += " " + line

    if current:
        records.append(current)

    return records


# ============================================================
# NAMA
# ============================================================

def is_dummy_name(name):

    name = normalize_text(name)

    words = set(
        re.findall(
            r"[A-Z0-9/]+",
            name,
        )
    )

    return bool(
        words & DUMMY_WORDS
    )


def is_suspicious_name(name):

    name = normalize_text(name)

    if name in {
        "-",
        "--",
        "_",
        "N/A",
        "NA",
    }:
        return True

    if not name:
        return True

    if re.search(
        r"\d",
        name,
    ):
        return True

    if len(name.split()) < 2:
        return True

    return False


# ============================================================
# TYPO
# ============================================================

def normalize_typos(text):

    text = normalize_text(text)

    for typo, correction in TYPO_MAP.items():

        text = re.sub(
            rf"\b{re.escape(typo)}\b",
            correction,
            text,
        )

    return text


# ============================================================
# NORMALISASI INSTITUSI
# ============================================================

def normalize_institution(inst):

    inst = normalize_typos(inst)

    # --------------------------------------------------------
    # ALIAS PERSIS
    # --------------------------------------------------------

    if inst in INSTITUTION_MAP:
        return INSTITUTION_MAP[inst]

    # --------------------------------------------------------
    # ALIAS + KETERANGAN
    # --------------------------------------------------------

    for alias, standard in sorted(
        INSTITUTION_MAP.items(),
        key=lambda x: -len(x[0]),
    ):

        if inst.startswith(
            alias + " "
        ):

            return clean(
                standard
                + inst[len(alias):]
            )

    # --------------------------------------------------------
    # PREFIX SEKOLAH
    # --------------------------------------------------------

    for prefix, standard in sorted(
        SCHOOL_PREFIXES.items(),
        key=lambda x: -len(x[0]),
    ):

        if inst == prefix:
            return standard

        if inst.startswith(
            prefix + " "
        ):

            return clean(
                standard
                + inst[len(prefix):]
            )

    # --------------------------------------------------------
    # INSTITUSI UMUM
    # --------------------------------------------------------

    if any(
        inst.startswith(prefix)
        for prefix in INSTITUTION_PREFIXES
    ):
        return inst

    return None


# ============================================================
# VALIDASI INSTITUSI
# ============================================================

def is_self_institution(
    name,
    institution,
):

    name = normalize_text(name)

    institution = normalize_text(
        institution
    )

    if not name or not institution:
        return False

    if name == institution:
        return True

    return (
        similarity(
            name,
            institution,
        )
        >= 0.95
    )


def is_bad_institution(
    name,
    institution,
    normalized,
):

    institution = normalize_text(
        institution
    )

    normalized = normalize_text(
        normalized
    )

    # UNIVERSITY sengaja dianggap
    # perlu diperiksa.
    if institution.startswith(
        "UNIVERSITY "
    ):
        return True

    # Tidak dikenali
    if not normalized:
        return True

    # Institusi sama dengan nama
    if is_self_institution(
        name,
        normalized,
    ):
        return True

    return False


# ============================================================
# EXTRACT NAMA + INSTITUSI
#
# FUNGSI INI TETAP DIPERTAHANKAN UNTUK KOMPATIBILITAS
# ============================================================

def extract_name_institution(text):

    text = clean(text)

    upper = normalize_text(text)

    # --------------------------------------------------------
    # ALIAS
    # --------------------------------------------------------

    for alias in sorted(
        INSTITUTION_MAP,
        key=len,
        reverse=True,
    ):

        pattern = (
            rf"^(.*?)\s+"
            rf"({re.escape(alias)}"
            rf"(?:\s+.+)?)$"
        )

        match = re.match(
            pattern,
            upper,
        )

        if match:

            name = (
                text[:match.start(2)]
                .strip()
            )

            institution = (
                text[match.start(2):]
                .strip()
            )

            if name and institution:
                return (
                    name,
                    institution,
                )

    # --------------------------------------------------------
    # PREFIX
    # --------------------------------------------------------

    patterns = [
        r"\bUNIVERSITAS\s+.+$",
        r"\bUNIVERSITY\s+.+$",
        r"\bUIN\s+.+$",
        r"\bINSTITUT\s+.+$",
        r"\bPOLITEKNIK\s+.+$",
        r"\bAKADEMI\s+.+$",
        r"\bSEKOLAH\s+TINGGI\s+.+$",
        r"\bPKBM\s+.+$",

        (
            r"\bPUSAT\s+KEGIATAN\s+BELAJAR"
            r"\s+MASYARAKAT\s+.+$"
        ),

        r"\bPONDOK\s+PESANTREN\s+.+$",
        r"\bPESANTREN\s+.+$",

        r"\bMADRASAH\s+ALIYAH\s+NEGERI\s+.+$",
        r"\bMADRASAH\s+TSANAWIYAH\s+NEGERI\s+.+$",
        r"\bMADRASAH\s+IBTIDAIYAH\s+NEGERI\s+.+$",
        r"\bMADRASAH\s+.+$",

        r"\bSMA\s+NEGERI\s+\d+\s+.+$",
        r"\bSMA\s+N\s+\d+\s+.+$",
        r"\bSMAN\s+\d+\s+.+$",

        r"\bSMK\s+NEGERI\s+\d+\s+.+$",
        r"\bSMK\s+N\s+\d+\s+.+$",
        r"\bSMKN\s+\d+\s+.+$",

        r"\bSMP\s+NEGERI\s+\d+\s+.+$",
        r"\bSMP\s+N\s+\d+\s+.+$",
        r"\bSMPN\s+\d+\s+.+$",

        r"\bSD\s+NEGERI\s+\d+\s+.+$",
        r"\bSD\s+N\s+\d+\s+.+$",
        r"\bSDN\s+\d+\s+.+$",

        r"\bMA\s+NEGERI\s+\d+\s+.+$",
        r"\bMA\s+N\s+\d+\s+.+$",
        r"\bMAN\s+\d+\s+.+$",

        r"\bMTS\s+NEGERI\s+\d+\s+.+$",
        r"\bMTS\s+N\s+\d+\s+.+$",
        r"\bMTSN\s+\d+\s+.+$",

        r"\bMI\s+NEGERI\s+\d+\s+.+$",
        r"\bMI\s+N\s+\d+\s+.+$",
        r"\bMIN\s+\d+\s+.+$",

        r"\bSMA\s+.+$",
        r"\bSMK\s+.+$",
        r"\bSMP\s+.+$",
        r"\bSD\s+.+$",
        r"\bMA\s+.+$",
        r"\bMTS\s+.+$",
        r"\bMI\s+.+$",
    ]

    for pattern in patterns:

        match = re.search(
            pattern,
            upper,
        )

        if match:

            name = (
                text[:match.start()]
                .strip()
            )

            institution = (
                text[match.start():]
                .strip()
            )

            if name and institution:
                return (
                    name,
                    institution,
                )

    # --------------------------------------------------------
    # FALLBACK
    # --------------------------------------------------------

    words = text.split()

    if (
        len(words) >= 4
        and len(words) % 2 == 0
    ):

        half = len(words) // 2

        first = " ".join(
            words[:half]
        )

        second = " ".join(
            words[half:]
        )

        if (
            normalize_text(first)
            == normalize_text(second)
        ):

            return (
                first,
                second,
            )

    return None, None


# ============================================================
# PARSE + CLEAN
#
# FORMAT RAW:
# Nama Atlet ID Sekolah / Institusi No Status Dokumen
#
# CATATAN:
# Parser utama lama tetap digunakan agar data lama yang
# sudah berjalan tidak berubah.
#
# Nomor raw TIDAK digunakan sebagai nomor output.
# ============================================================

def parse_and_clean(raw):

    data = []
    failed = []

    anomalies = {
        "nama": [],
        "id": [],
        "instansi": [],
        "status": [],
        "identitas": [],
    }

    excluded = {
        "dummy": [],
        "instansi": [],
        "nama": [],
    }

    seen_ids = {}

    for line in preprocess(raw):

        # ----------------------------------------------------
        # PARSE
        # ----------------------------------------------------

        match = re.match(
            rf"^(\d+)\s+"
            rf"([A-Za-z0-9]+)\s+"
            rf"(.+?)\s+"
            rf"{STATUS_PATTERN}$",
            line,
            re.IGNORECASE,
        )

        if not match:

            failed.append(line)
            continue

        (
            no,
            athlete_id,
            middle,
            status,
            progress,
        ) = match.groups()

        athlete_id = normalize_text(
            athlete_id
        )

        # ----------------------------------------------------
        # EXCLUDE ID TERTENTU
        # ----------------------------------------------------

        if athlete_id in EXCLUDED_IDS:

            excluded["dummy"].append(
                line
            )

            continue

        # ----------------------------------------------------
        # NAMA + INSTANSI
        # ----------------------------------------------------

        name, institution = (
            extract_name_institution(
                middle
            )
        )

        if not name or not institution:

            failed.append(line)
            continue

        name = normalize_text(
            name
        )

        institution = normalize_text(
            institution
        )

        # ----------------------------------------------------
        # DUMMY / SALAH INPUT
        # ----------------------------------------------------

        if is_dummy_name(name):

            excluded["dummy"].append(
                line
            )

            continue

        # ----------------------------------------------------
        # NAMA TIDAK WAJAR
        # ----------------------------------------------------

        if is_suspicious_name(name):

            anomalies["nama"].append(
                line
            )

        # ----------------------------------------------------
        # ID
        # ----------------------------------------------------

        if not re.fullmatch(
            r"[A-Z0-9]{8}",
            athlete_id,
        ):

            anomalies["id"].append(
                line
            )

        # ----------------------------------------------------
        # INSTITUSI
        # ----------------------------------------------------

        normalized = normalize_institution(
            institution
        )

        if is_bad_institution(
            name,
            institution,
            normalized,
        ):

            excluded["instansi"].append(
                line
            )

            anomalies["instansi"].append(
                line
            )

            continue

        # ----------------------------------------------------
        # STATUS
        # ----------------------------------------------------

        status_full = (
            f"{status} {progress}"
        )

        if status not in VALID_STATUSES:

            anomalies["status"].append(
                line
            )

        # ----------------------------------------------------
        # DUPLIKAT ID
        # ----------------------------------------------------

        if athlete_id in seen_ids:

            anomalies["id"].append(
                f"DUPLIKAT ID: {line}"
            )

            anomalies["id"].append(
                f"SEBELUMNYA: "
                f"{seen_ids[athlete_id]}"
            )

        else:

            seen_ids[
                athlete_id
            ] = line

        # ----------------------------------------------------
        # DATA BERSIH
        # ----------------------------------------------------

        data.append(
            {
                "id": athlete_id,
                "nama": name,
                "institusi": normalized,
                "status": status_full,
                "status_name": status,
                "raw": line,
            }
        )

    # --------------------------------------------------------
    # RESET NOMOR DATA BERSIH
    # --------------------------------------------------------

    data.sort(
        key=lambda x: (
            x["nama"],
            x["id"],
        )
    )

    for index, row in enumerate(
        data,
        1,
    ):
        row["no"] = index

    return (
        data,
        failed,
        excluded,
        anomalies,
    )


# ============================================================
# FORMAT
# ============================================================

def format_main_row(row):

    return (
        f'{row["no"]} '
        f'{row["nama"]} '
        f'{row["id"]} '
        f'{row["institusi"]} '
        f'{row["status"]}'
    )


def format_name_row(row):

    return (
        f'{row["nama"]} '
        f'{row["id"]} '
        f'{row["institusi"]} '
        f'{row["status"]}'
    )


def format_institution_row(row):

    return (
        f'{row["institusi"]} '
        f'{row["nama"]} '
        f'{row["id"]} '
        f'{row["status"]}'
    )


def format_status_row(row):

    return (
        f'{row["status"]} '
        f'{row["nama"]} '
        f'{row["id"]} '
        f'{row["institusi"]}'
    )


# ============================================================
# SAVE
# ============================================================

def save_text(
    path,
    lines,
):
    """
    Menyimpan teks ke file.

    Jika tidak ada isi:
    - file tidak dibuat
    - folder parent tidak dibuat
    """

    if not lines:
        return False

    # Buang baris kosong di awal
    while lines and not str(lines[0]).strip():
        lines.pop(0)

    # Buang baris kosong di akhir
    while lines and not str(lines[-1]).strip():
        lines.pop()

    # Kalau setelah dibersihkan kosong,
    # jangan buat file
    if not lines:
        return False

    path.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    path.write_text(
        "\n".join(
            str(line)
            for line in lines
        )
        + "\n",
        encoding="utf-8",
    )

    return True


def save_rows(
    path,
    rows,
    header,
    formatter,
):
    """
    Menyimpan data berbentuk row.

    Jika rows kosong:
    - file tidak dibuat
    - folder parent tidak dibuat
    """

    if not rows:
        return False

    lines = [
        header,
        "",
    ]

    for row in rows:

        formatted = formatter(row)

        if formatted:
            lines.append(
                formatted
            )

    # Tidak ada data yang benar-benar bisa ditulis
    if len(lines) <= 2:
        return False

    return save_text(
        path,
        lines,
    )


# ============================================================
# DATA BERSIH
# ============================================================

def save_clean_outputs(data):

    # Kalau tidak ada data bersih,
    # tidak perlu membuat folder/file apa pun.
    if not data:
        return

    base = (
        OUTPUT_DIR
        / "Data Lengkap"
    )

    # --------------------------------------------------------
    # DATA UTAMA
    #
    # NO HANYA DI SINI
    # NO SELALU 1, 2, 3, 4, 5, ...
    # --------------------------------------------------------

    rows = sorted(
        data,
        key=lambda x: x["no"],
    )

    save_rows(
        base
        / "Data Lengkap.txt",

        rows,

        "No Nama Atlet ID "
        "Sekolah / Institusi Status Dokumen",

        format_main_row,
    )

    # --------------------------------------------------------
    # BERDASARKAN NAMA
    #
    # TANPA NO
    # --------------------------------------------------------

    rows = sorted(
        data,
        key=lambda x: (
            x["nama"],
            x["no"],
        ),
    )

    save_rows(
        base
        / "Berdasarkan Nama.txt",

        rows,

        "Nama Atlet ID "
        "Sekolah / Institusi Status Dokumen",

        format_name_row,
    )

    # --------------------------------------------------------
    # BERDASARKAN INSTANSI
    #
    # TANPA NO
    # --------------------------------------------------------

    rows = sorted(
        data,
        key=lambda x: (
            x["institusi"],
            x["nama"],
            x["no"],
        ),
    )

    save_rows(
        base
        / "Berdasarkan Instansi.txt",

        rows,

        "Instansi Nama Atlet ID "
        "Status Dokumen",

        format_institution_row,
    )


# ============================================================
# BREAKDOWN
# ============================================================

def save_breakdown(data):

    # Kalau tidak ada data,
    # jangan buat folder Breakdown.
    if not data:
        return

    base = (
        OUTPUT_DIR
        / "Breakdown"
    )

    # --------------------------------------------------------
    # BERDASARKAN STATUS
    # --------------------------------------------------------

    status_dir = (
        base
        / "Berdasarkan Status"
    )

    for status in (
        "Sedang Ditinjau",
        "Perlu Revisi",
        "Terverifikasi",
    ):

        rows = [
            row
            for row in data
            if row["status_name"]
            == status
        ]

        # save_rows() otomatis tidak membuat
        # file kalau rows kosong.
        filename = (
            status.replace(
                " ",
                "_",
            )
            + ".txt"
        )

        save_rows(
            status_dir / filename,

            rows,

            "Status Dokumen Nama Atlet "
            "ID Instansi",

            format_status_row,
        )

    # --------------------------------------------------------
    # BERDASARKAN INSTANSI
    # --------------------------------------------------------

    institution_dir = (
        base
        / "Berdasarkan Instansi"
    )

    groups = {}

    for row in data:

        groups.setdefault(
            row["institusi"],
            [],
        ).append(row)

    for institution, rows in sorted(
        groups.items()
    ):

        # Karena groups hanya dibuat dari
        # data yang ada, rows pasti berisi.
        filename = re.sub(
            r'[<>:"/\\|?*]+|\s+',
            "_",
            institution,
        ).strip("_")

        rows.sort(
            key=lambda x: (
                x["nama"],
                x["no"],
            )
        )

        save_rows(
            institution_dir
            / f"{filename}.txt",

            rows,

            "Instansi Nama Atlet ID "
            "Status Dokumen",

            format_institution_row,
        )

# ============================================================
# PEMERIKSAAN
# ============================================================

def save_examination(
    failed,
    excluded,
    anomalies,
):

    base = (
        OUTPUT_DIR
        / "Pemeriksaan"
    )

    # --------------------------------------------------------
    # PERLU DICEK
    # --------------------------------------------------------

    check_dir = (
        base
        / "Perlu Dicek"
    )

    if anomalies["nama"]:

        save_text(
            check_dir
            / "Nama Tidak Wajar.txt",
            anomalies["nama"],
        )

    if anomalies["id"]:

        save_text(
            check_dir
            / "ID Tidak Sesuai.txt",
            anomalies["id"],
        )

    if anomalies["instansi"]:

        save_text(
            check_dir
            / "Instansi Tidak Wajar.txt",
            anomalies["instansi"],
        )

    if anomalies["status"]:

        save_text(
            check_dir
            / "Status Tidak Sesuai.txt",
            anomalies["status"],
        )

    # --------------------------------------------------------
    # DATA DUMMY / SALAH INPUT
    # --------------------------------------------------------

    dummy_rows = excluded["dummy"]

    if dummy_rows:

        save_text(
            base
            / "Data Dikecualikan"
            / "Data Dummy atau Salah Input.txt",

            dummy_rows,
        )

    # --------------------------------------------------------
    # INSTANSI TIDAK WAJAR
    # --------------------------------------------------------

    institution_rows = (
        excluded["instansi"]
    )

    if institution_rows:

        save_text(
            base
            / "Data Dikecualikan"
            / "Instansi Tidak Wajar.txt",

            institution_rows,
        )

    # --------------------------------------------------------
    # DATA TIDAK TERBACA
    # --------------------------------------------------------

    if failed:

        save_text(
            base
            / "Data Tidak Terbaca"
            / "Data Tidak Terbaca.txt",

            failed,
        )


# ============================================================
# DUPLIKAT NAMA
# ============================================================

def detect_duplicates(data):

    results = []

    for i in range(
        len(data)
    ):

        for j in range(
            i + 1,
            len(data),
        ):

            a = data[i]
            b = data[j]

            if a["id"] == b["id"]:
                continue

            score = similarity(
                a["nama"],
                b["nama"],
            )

            same_name = (
                a["nama"]
                == b["nama"]
            )

            same_inst = (
                a["institusi"]
                == b["institusi"]
            )

            if same_name:

                category = "NAMA SAMA"

            elif (
                score >= 0.90
                and same_inst
            ):

                category = (
                    "TYPO / DUPLIKAT TINGGI"
                )

            elif score >= 0.90:

                category = (
                    "KEMUNGKINAN TYPO / DUPLIKAT"
                )

            elif (
                score >= 0.85
                and same_inst
            ):

                category = (
                    "KEMIRIPAN TINGGI"
                )

            else:
                continue

            results.append(
                {
                    "a": a,
                    "b": b,
                    "score": score,
                    "category": category,
                }
            )

    return sorted(
        results,
        key=lambda x: -x["score"],
    )

# ============================================================
# ANALISIS NAMA MIRIP / DUPLIKAT
# ============================================================

def analyze_name_duplicates(data):

    results = detect_duplicates(data)

    # --------------------------------------------------------
    # SEMUA PESERTA YANG TERLIBAT DALAM HASIL PEMERIKSAAN
    #
    # Satu ID hanya dihitung satu kali.
    # --------------------------------------------------------

    involved_ids = set()

    for item in results:

        involved_ids.add(
            item["a"]["id"]
        )

        involved_ids.add(
            item["b"]["id"]
        )

    # --------------------------------------------------------
    # NAMA SAMA PERSIS
    # --------------------------------------------------------

    duplicate_name_ids = set()

    name_groups = {}

    for row in data:

        name_groups.setdefault(
            row["nama"],
            [],
        ).append(row)

    for rows in name_groups.values():

        if len(rows) > 1:

            for row in rows:

                duplicate_name_ids.add(
                    row["id"]
                )

    return {
        "results": results,

        "involved_ids": involved_ids,

        "duplicate_name_ids":
            duplicate_name_ids,

        "total_pairs":
            len(results),

        "total_involved":
            len(involved_ids),

        "total_duplicate_names":
            len(duplicate_name_ids),
    }
# ============================================================
# DATA BERSIH FINAL
# ============================================================

def build_final_clean_data(data):

    if not data:
        return [], [], []

    final_data = []

    excluded_rows = []

    need_check_rows = []

    # ========================================================
    # TRACKING
    # ========================================================

    seen_ids = set()
    seen_names = set()

    # ========================================================
    # PROSES DATA
    # ========================================================

    for row in data:

        athlete_id = row["id"]
        name = row["nama"]
        institution = row["institusi"]

        # ====================================================
        # 1. ID DUPLIKAT
        #
        # Pertahankan data pertama.
        # Data ke-2, ke-3, dst dikeluarkan.
        # ====================================================

        if athlete_id in seen_ids:

            excluded_rows.append(
                {
                    "row": row,
                    "reason": "ID DUPLIKAT",
                }
            )

            continue

        # ====================================================
        # 2. NAMA SAMA PERSIS
        #
        # Pertahankan data pertama.
        # Data ke-2, ke-3, ke-4, dst dikeluarkan.
        #
        # TIDAK PEDULI INSTITUSI.
        # ====================================================

        if name in seen_names:

            # Cari data pertama yang mempunyai
            # nama tersebut.
            original = None

            for existing in final_data:

                if existing["nama"] == name:

                    original = existing
                    break

            excluded_rows.append(
                {
                    "row": row,
                    "reason": "NAMA DUPLIKAT",
                    "original": original,
                }
            )

            continue

        # ====================================================
        # 3. NAMA SANGAT MIRIP
        # ====================================================

        similar_same_institution = None
        similar_different_institution = []

        for existing in final_data:

            score = similarity(
                name,
                existing["nama"],
            )

            # Tidak cukup mirip
            if score < 0.90:
                continue

            same_institution = (
                normalize_text(
                    institution
                )
                ==
                normalize_text(
                    existing["institusi"]
                )
            )

            # ------------------------------------------------
            # Nama sangat mirip + institusi sama
            # ------------------------------------------------

            if same_institution:

                similar_same_institution = {
                    "row": existing,
                    "score": score,
                }

                break

            # ------------------------------------------------
            # Nama sangat mirip + institusi berbeda
            # ------------------------------------------------

            similar_different_institution.append(
                {
                    "row": existing,
                    "score": score,
                }
            )

        # ====================================================
        # 3A. NAMA MIRIP + INSTITUSI SAMA
        #
        # KELUARKAN DARI DATA BERSIH
        # ====================================================

        if similar_same_institution:

            original = (
                similar_same_institution["row"]
            )

            score = (
                similar_same_institution["score"]
            )

            excluded_rows.append(
                {
                    "row": row,
                    "reason": (
                        "NAMA MIRIP / "
                        "INSTITUSI SAMA"
                    ),
                    "original": original,
                    "similarity": score,
                }
            )

            continue

        # ====================================================
        # 3B. NAMA MIRIP + INSTITUSI BERBEDA
        #
        # JANGAN KELUARKAN.
        #
        # Tetap masuk DATA BERSIH.
        # Tetapi tandai sebagai PERLU DICEK.
        # ====================================================

        if similar_different_institution:

            for item in (
                similar_different_institution
            ):

                need_check_rows.append(
                    {
                        "row": row,
                        "similar_to": item["row"],
                        "similarity": item["score"],
                        "reason": (
                            "NAMA SANGAT MIRIP "
                            "TETAPI INSTITUSI BERBEDA"
                        ),
                    }
                )

        # ====================================================
        # 4. PERTAHANKAN DATA
        # ====================================================

        final_data.append(
            row
        )

        seen_ids.add(
            athlete_id
        )

        seen_names.add(
            name
        )

    # ========================================================
    # RESET NOMOR DATA FINAL
    # ========================================================

    final_data.sort(
        key=lambda x: (
            x["nama"],
            x["id"],
        )
    )

    for index, row in enumerate(
        final_data,
        1,
    ):

        row["no"] = index

    return (
        final_data,
        excluded_rows,
        need_check_rows,
    )

# ============================================================
# SIMPAN DUPLIKAT
# ============================================================

def save_duplicates(data):

    results = detect_duplicates(
        data
    )

    if not results:
        return 0

    path = (
        OUTPUT_DIR
        / "Pemeriksaan"
        / "Potensi Data Ganda"
        / "Nama Mirip atau Duplikat.txt"
    )

    lines = [
        "POTENSI NAMA MIRIP / DUPLIKAT",
        "=" * 70,
        "",
        f"Total pasangan: {len(results)}",
        "",
    ]

    for i, item in enumerate(
        results,
        1,
    ):

        a = item["a"]
        b = item["b"]

        lines.extend(
            [
                f"[{i}] {item['category']}",
                f"Kemiripan : {item['score'] * 100:.2f}%",
                "",
                "DATA A",
                f"  No       : {a['no']}",
                f"  Nama     : {a['nama']}",
                f"  ID       : {a['id']}",
                f"  Instansi : {a['institusi']}",
                f"  Status   : {a['status']}",
                "",
                "DATA B",
                f"  No       : {b['no']}",
                f"  Nama     : {b['nama']}",
                f"  ID       : {b['id']}",
                f"  Instansi : {b['institusi']}",
                f"  Status   : {b['status']}",
                "",
                "Instansi sama : "
                + (
                    "YA"
                    if a["institusi"]
                    == b["institusi"]
                    else "TIDAK"
                ),
                "-" * 70,
                "",
            ]
        )

    save_text(
        path,
        lines,
    )

    return len(results)


# ============================================================
# KEMIRIPAN INSTANSI
# ============================================================

def detect_institution_similarity(data):

    institutions = sorted(
        {
            row["institusi"]
            for row in data
        }
    )

    results = []

    for i in range(
        len(institutions)
    ):

        for j in range(
            i + 1,
            len(institutions),
        ):

            a = institutions[i]
            b = institutions[j]

            score = similarity(
                a,
                b,
            )

            if score >= 0.90:

                results.append(
                    (
                        a,
                        b,
                        score,
                    )
                )

    return sorted(
        results,
        key=lambda x: -x[2],
    )
# ============================================================
# SIMPAN DATA BERSIH FINAL
# ============================================================

def save_final_clean_outputs(
    final_data,
    excluded_rows,
    need_check_rows,
):

    # ========================================================
    # DATA BERSIH FINAL
    # ========================================================

    if final_data:

        base = (
            OUTPUT_DIR
            / "Data Bersih Final"
        )

        save_rows(
            base
            / "Data Bersih.txt",

            final_data,

            "No Nama Atlet ID "
            "Sekolah / Institusi Status Dokumen",

            format_main_row,
        )

        # ----------------------------------------------------
        # BERDASARKAN NAMA
        # ----------------------------------------------------

        rows = sorted(
            final_data,
            key=lambda x: (
                x["nama"],
                x["id"],
            ),
        )

        save_rows(
            base
            / "Berdasarkan Nama.txt",

            rows,

            "Nama Atlet ID "
            "Sekolah / Institusi Status Dokumen",

            format_name_row,
        )

        # ----------------------------------------------------
        # BERDASARKAN INSTANSI
        # ----------------------------------------------------

        rows = sorted(
            final_data,
            key=lambda x: (
                x["institusi"],
                x["nama"],
                x["id"],
            ),
        )

        save_rows(
            base
            / "Berdasarkan Instansi.txt",

            rows,

            "Instansi Nama Atlet ID "
            "Status Dokumen",

            format_institution_row,
        )

    # ========================================================
    # DATA YANG DIKELUARKAN
    # ========================================================

    if excluded_rows:

        lines = [
            "DATA YANG DIKELUARKAN "
            "DARI DATA BERSIH FINAL",
            "=" * 70,
            "",
            f"Total data dikeluarkan : "
            f"{len(excluded_rows)}",
            "",
        ]

        for index, item in enumerate(
            excluded_rows,
            1,
        ):

            row = item["row"]

            lines.extend(
                [
                    f"[{index}] {item['reason']}",
                    "",
                    f"Nama     : {row['nama']}",
                    f"ID       : {row['id']}",
                    f"Instansi : {row['institusi']}",
                    f"Status   : {row['status']}",
                ]
            )

            # ------------------------------------------------
            # DATA ASLI
            # ------------------------------------------------

            if item.get("original"):

                original = item["original"]

                lines.extend(
                    [
                        "",
                        "DIPERTAHANKAN:",
                        (
                            f"Nama     : "
                            f"{original['nama']}"
                        ),
                        (
                            f"ID       : "
                            f"{original['id']}"
                        ),
                        (
                            f"Instansi : "
                            f"{original['institusi']}"
                        ),
                    ]
                )

            # ------------------------------------------------
            # NILAI KEMIRIPAN
            # ------------------------------------------------

            if "similarity" in item:

                lines.append(
                    f"Kemiripan: "
                    f"{item['similarity'] * 100:.2f}%"
                )

            lines.extend(
                [
                    "",
                    f"RAW      : {row['raw']}",
                    "-" * 70,
                    "",
                ]
            )

        save_text(
            OUTPUT_DIR
            / "Pemeriksaan"
            / "Data Dikeluarkan "
            "dari Data Bersih.txt",

            lines,
        )

    # ========================================================
    # PERLU DICEK
    #
    # Nama sangat mirip tetapi institusi berbeda.
    # DATA TETAP MASUK DATA BERSIH.
    # ========================================================

    if need_check_rows:

        lines = [
            "NAMA SANGAT MIRIP "
            "DENGAN INSTITUSI BERBEDA",
            "=" * 70,
            "",
            (
                f"Total pasangan yang perlu dicek : "
                f"{len(need_check_rows)}"
            ),
            "",
            (
                "CATATAN: Data tidak dikeluarkan "
                "dari Data Bersih."
            ),
            "",
        ]

        for index, item in enumerate(
            need_check_rows,
            1,
        ):

            row = item["row"]
            similar = item["similar_to"]

            lines.extend(
                [
                    f"[{index}]",
                    "",
                    "DATA A",
                    f"Nama     : {row['nama']}",
                    f"ID       : {row['id']}",
                    (
                        f"Instansi : "
                        f"{row['institusi']}"
                    ),
                    f"Status   : {row['status']}",
                    "",
                    "DATA B",
                    (
                        f"Nama     : "
                        f"{similar['nama']}"
                    ),
                    (
                        f"ID       : "
                        f"{similar['id']}"
                    ),
                    (
                        f"Instansi : "
                        f"{similar['institusi']}"
                    ),
                    (
                        f"Status   : "
                        f"{similar['status']}"
                    ),
                    "",
                    (
                        f"Kemiripan nama : "
                        f"{item['similarity'] * 100:.2f}%"
                    ),
                    (
                        "Keputusan       : "
                        "TETAP DIPERTAHANKAN"
                    ),
                    (
                        "Tindakan        : "
                        "PERLU DICEK"
                    ),
                    "-" * 70,
                    "",
                ]
            )

        save_text(
            OUTPUT_DIR
            / "Pemeriksaan"
            / "Perlu Dicek"
            / "Nama Mirip Institusi Berbeda.txt",

            lines,
        )


# ============================================================
# SIMPAN KEMIRIPAN INSTANSI
# ============================================================

def save_institution_similarity(data):

    results = (
        detect_institution_similarity(
            data
        )
    )

    if not results:
        return 0

    path = (
        OUTPUT_DIR
        / "Pemeriksaan"
        / "Potensi Data Ganda"
        / "Instansi Mirip.txt"
    )

    lines = [
        "POTENSI INSTANSI MIRIP",
        "=" * 70,
        "",
        f"Total pasangan: {len(results)}",
        "",
    ]

    for i, (
        a,
        b,
        score,
    ) in enumerate(
        results,
        1,
    ):

        lines.extend(
            [
                f"[{i}]",
                f"Kemiripan : {score * 100:.2f}%",
                f"A : {a}",
                f"B : {b}",
                "-" * 70,
                "",
            ]
        )

    save_text(
        path,
        lines,
    )

    return len(results)

# ============================================================
# STATISTIK LENGKAP
# ============================================================

# ============================================================
# STATISTIK LENGKAP
# ============================================================

def save_statistics_report(
    data,
    final_data,
    final_excluded,
    final_need_check,
    failed,
    excluded,
    anomalies,
):
    """
    Membuat 12 file statistik.

    Aturan:
    - File hanya dibuat jika memiliki data.
    - Statistik identitas dan duplikat memakai DATA AWAL.
    - Statistik distribusi/status memakai DATA BERSIH FINAL.
    """

    base = OUTPUT_DIR / "Statistik"

    # --------------------------------------------------------
    # UTILITAS
    # --------------------------------------------------------

    def pct(value, total):
        if not total:
            return 0.0

        return value / total * 100

    def write_report(
        filename,
        lines,
    ):
        """
        File hanya dibuat jika ada isi.
        """

        if not lines:
            return False

        return save_text(
            base / filename,
            lines,
        )

    def count_status(rows, status):
        return sum(
            1
            for row in rows
            if row["status_name"] == status
        )

    # --------------------------------------------------------
    # DATA DASAR
    # --------------------------------------------------------

    total_data = len(data)
    total_final = len(final_data)
    total_excluded_final = len(
        final_excluded
    )

    total_failed = len(failed)

    # ========================================================
    # ANALISIS NAMA
    # ========================================================

    name_groups = {}

    for row in data:

        name_groups.setdefault(
            row["nama"],
            [],
        ).append(row)

    duplicate_name_groups = {
        name: rows
        for name, rows in name_groups.items()
        if len(rows) > 1
    }

    duplicate_name_ids = set()

    for rows in duplicate_name_groups.values():

        for row in rows:
            duplicate_name_ids.add(
                row["id"]
            )

    total_atlet_nama_duplikat = len(
        duplicate_name_ids
    )

    # --------------------------------------------------------
    # NAMA MIRIP
    # --------------------------------------------------------

    duplicate_analysis = (
        analyze_name_duplicates(data)
    )

    similar_results = (
        duplicate_analysis["results"]
    )

    similar_ids = set()

    for item in similar_results:

        a = item["a"]
        b = item["b"]

        # Nama sama persis sudah masuk
        # kelompok duplikat nama.
        if a["nama"] == b["nama"]:
            continue

        # Hanya nama sangat mirip
        if item["score"] < 0.90:
            continue

        similar_ids.add(
            a["id"]
        )

        similar_ids.add(
            b["id"]
        )

    total_atlet_nama_mirip = len(
        similar_ids
    )

    # ========================================================
    # ID DUPLIKAT
    # ========================================================

    id_groups = {}

    for row in data:

        id_groups.setdefault(
            row["id"],
            [],
        ).append(row)

    duplicate_id_groups = {
        athlete_id: rows
        for athlete_id, rows in id_groups.items()
        if len(rows) > 1
    }

    duplicate_id_count = len(
        duplicate_id_groups
    )

    duplicate_id_rows = sum(
        len(rows)
        for rows in duplicate_id_groups.values()
    )

    # ========================================================
    # INSTANSI
    # ========================================================

    institution_groups = {}

    for row in final_data:

        institution_groups.setdefault(
            row["institusi"],
            [],
        ).append(row)

    institution_groups = dict(
        sorted(
            institution_groups.items(),
            key=lambda item: (
                -len(item[1]),
                item[0],
            ),
        )
    )

    total_institutions = len(
        institution_groups
    )

    # ========================================================
    # STATUS FINAL
    # ========================================================

    status_counts = {}

    for status in (
        "Sedang Ditinjau",
        "Perlu Revisi",
        "Terverifikasi",
    ):

        status_counts[status] = (
            count_status(
                final_data,
                status,
            )
        )

    # ========================================================
    # DISTRIBUSI INSTANSI
    # ========================================================

    institution_sizes = [
        len(rows)
        for rows in institution_groups.values()
    ]

    largest_institution_size = (
        max(institution_sizes)
        if institution_sizes
        else 0
    )

    smallest_institution_size = (
        min(institution_sizes)
        if institution_sizes
        else 0
    )

    single_institution_count = sum(
        1
        for size in institution_sizes
        if size == 1
    )

    multi_institution_count = sum(
        1
        for size in institution_sizes
        if size >= 2
    )

    average_per_institution = (
        total_final / total_institutions
        if total_institutions
        else 0
    )

    # ========================================================
    # INSTANSI TERBANYAK
    # ========================================================

    largest_institutions = []

    if institution_groups:

        largest_institutions = sorted(
            institution_groups.items(),
            key=lambda item: (
                -len(item[1]),
                item[0],
            ),
        )

        largest_size = len(
            largest_institutions[0][1]
        )

        largest_institutions = [
            item
            for item in largest_institutions
            if len(item[1])
            == largest_size
        ]

    # ========================================================
    # INSTANSI TERSEDIKIT
    # ========================================================

    smallest_institutions = []

    if institution_groups:

        smallest_size = min(
            len(rows)
            for rows
            in institution_groups.values()
        )

        smallest_institutions = sorted(
            [
                item
                for item in institution_groups.items()
                if len(item[1])
                == smallest_size
            ],
            key=lambda item: item[0],
        )

    # ========================================================
    # 1. RINGKASAN.TXT
    # ========================================================

    if total_data:

        lines = [
            "RINGKASAN DATA",
            "=" * 70,
            "",
            f"Total atlet              : {total_data}",
            (
                "Total atlet nama duplikat"
                f": {total_atlet_nama_duplikat}"
            ),
            (
                "Total atlet nama mirip   "
                f": {total_atlet_nama_mirip}"
            ),
            (
                "Total atlet dikeluarkan  "
                f": {total_excluded_final}"
            ),
            (
                "Total atlet bersih       "
                f": {total_final}"
            ),
            f"Total instansi           : {total_institutions}",
            "",
            "DISTRIBUSI DATA",
            "-" * 70,
            (
                "Rata-rata atlet/instansi : "
                f"{average_per_institution:.2f}"
            ),
            (
                "Instansi 1 atlet         : "
                f"{single_institution_count}"
            ),
            (
                "Instansi >= 2 atlet      : "
                f"{multi_institution_count}"
            ),
            (
                "Atlet dalam instansi terbesar: "
                f"{largest_institution_size}"
            ),
            (
                "Atlet dalam instansi terkecil: "
                f"{smallest_institution_size}"
            ),
            "",
        ]

        if largest_institutions:

            lines.extend(
                [
                    "INSTANSI TERBANYAK",
                    "-" * 70,
                ]
            )

            for institution, rows in (
                largest_institutions
            ):

                lines.append(
                    f"- {institution} "
                    f"({len(rows)} atlet)"
                )

            lines.append("")

        if smallest_institutions:

            lines.extend(
                [
                    "INSTANSI TERSEDIKIT",
                    "-" * 70,
                ]
            )

            for institution, rows in (
                smallest_institutions
            ):

                lines.append(
                    f"- {institution} "
                    f"({len(rows)} atlet)"
                )

            lines.append("")

        lines.extend(
            [
                "STATUS DOKUMEN",
                "-" * 70,
                (
                    "Sedang Ditinjau         : "
                    f"{status_counts.get('Sedang Ditinjau', 0)} "
                    f"({pct(status_counts.get('Sedang Ditinjau', 0), total_final):.2f}%)"
                ),
                (
                    "Perlu Revisi            : "
                    f"{status_counts.get('Perlu Revisi', 0)} "
                    f"({pct(status_counts.get('Perlu Revisi', 0), total_final):.2f}%)"
                ),
                (
                    "Terverifikasi           : "
                    f"{status_counts.get('Terverifikasi', 0)} "
                    f"({pct(status_counts.get('Terverifikasi', 0), total_final):.2f}%)"
                ),
                "",
                "IDENTITAS DATA",
                "-" * 70,
                f"Total ID                : {total_data}",
                (
                    "ID unik                 : "
                    f"{len(id_groups)}"
                ),
                (
                    "ID terduplikasi         : "
                    f"{duplicate_id_count}"
                ),
                "",
                f"Total nama              : {total_data}",
                (
                    "Nama unik               : "
                    f"{len(name_groups)}"
                ),
                (
                    "Nama terduplikasi       : "
                    f"{len(duplicate_name_groups)}"
                ),
                "",
                "PEMERIKSAAN",
                "-" * 70,
                (
                    "Potensi nama ganda      : "
                    f"{len(similar_results)} pasangan"
                ),
                (
                    "Instansi mirip          : "
                    f"{len(detect_institution_similarity(data))} pasangan"
                ),
                "",
                "DATA BERSIH FINAL",
                "-" * 70,
                (
                    "Atlet sebelum pembersihan : "
                    f"{total_data}"
                ),
                (
                    "Atlet dikeluarkan         : "
                    f"{total_excluded_final}"
                ),
                (
                    "Atlet bersih              : "
                    f"{total_final}"
                ),
                (
                    "Persentase data bersih    : "
                    f"{pct(total_final, total_data):.2f}%"
                ),
                "",
                "=" * 70,
            ]
        )

        write_report(
            "Ringkasan.txt",
            lines,
        )

    # ========================================================
    # 2. KUALITAS DATA.TXT
    # ========================================================

    if total_data:

        invalid_count = (
            len(anomalies["nama"])
            + len(anomalies["id"])
            + len(anomalies["instansi"])
            + len(anomalies["status"])
            + len(failed)
        )

        lines = [
            "KUALITAS DATA",
            "=" * 70,
            "",
            "DATA AWAL",
            "-" * 70,
            f"Total data RAW           : {total_data + total_failed}",
            f"Data berhasil dibaca     : {total_data}",
            f"Data tidak terbaca       : {total_failed}",
            "",
            "DUPLIKASI",
            "-" * 70,
            (
                "Atlet nama duplikat      : "
                f"{total_atlet_nama_duplikat}"
            ),
            (
                "Atlet nama sangat mirip  : "
                f"{total_atlet_nama_mirip}"
            ),
            (
                "ID terduplikasi          : "
                f"{duplicate_id_rows}"
            ),
            "",
            "DATA DIKECUALIKAN",
            "-" * 70,
            (
                "Data dummy/salah input   : "
                f"{len(excluded['dummy'])}"
            ),
            (
                "Instansi tidak wajar    : "
                f"{len(excluded['instansi'])}"
            ),
            "",
            "ANOMALI",
            "-" * 70,
            (
                "Nama tidak wajar         : "
                f"{len(anomalies['nama'])}"
            ),
            (
                "ID tidak sesuai          : "
                f"{len(anomalies['id'])}"
            ),
            (
                "Instansi tidak wajar    : "
                f"{len(anomalies['instansi'])}"
            ),
            (
                "Status tidak sesuai      : "
                f"{len(anomalies['status'])}"
            ),
            (
                "Data tidak terbaca       : "
                f"{len(failed)}"
            ),
            "",
            "DATA BERSIH FINAL",
            "-" * 70,
            (
                "Total data awal          : "
                f"{total_data}"
            ),
            (
                "Total dikeluarkan        : "
                f"{total_excluded_final}"
            ),
            (
                "Total data bersih        : "
                f"{total_final}"
            ),
            (
                "Kualitas data bersih     : "
                f"{pct(total_final, total_data):.2f}%"
            ),
            "",
            "=" * 70,
        ]

        write_report(
            "Kualitas Data.txt",
            lines,
        )

    # ========================================================
    # 3. DISTRIBUSI ATLET PER INSTANSI
    # ========================================================

    if institution_groups:

        lines = [
            "DISTRIBUSI ATLET PER INSTANSI",
            "=" * 70,
            "",
            f"Total atlet     : {total_final}",
            f"Total instansi  : {total_institutions}",
            "",
        ]

        for index, (
            institution,
            rows,
        ) in enumerate(
            institution_groups.items(),
            1,
        ):

            lines.extend(
                [
                    (
                        f"{index}. {institution}"
                    ),
                    (
                        f"   Atlet      : "
                        f"{len(rows)}"
                    ),
                    (
                        f"   Persentase : "
                        f"{pct(len(rows), total_final):.2f}%"
                    ),
                    "",
                ]
            )

        lines.append(
            "=" * 70
        )

        write_report(
            "Distribusi Atlet per Instansi.txt",
            lines,
        )

    # ========================================================
    # 4. STATISTIK INSTANSI
    # ========================================================

    if institution_groups:

        lines = [
            "STATISTIK INSTANSI",
            "=" * 70,
            "",
            f"Total instansi : {total_institutions}",
            f"Total atlet    : {total_final}",
            "",
            "RANKING INSTANSI",
            "-" * 70,
            "",
        ]

        for index, (
            institution,
            rows,
        ) in enumerate(
            institution_groups.items(),
            1,
        ):

            total_rows = len(rows)

            verified = count_status(
                rows,
                "Terverifikasi",
            )

            revision = count_status(
                rows,
                "Perlu Revisi",
            )

            reviewing = count_status(
                rows,
                "Sedang Ditinjau",
            )

            lines.extend(
                [
                    (
                        f"{index}. "
                        f"{institution}"
                    ),
                    (
                        f"   Atlet           : "
                        f"{total_rows}"
                    ),
                    (
                        f"   Persentase      : "
                        f"{pct(total_rows, total_final):.2f}%"
                    ),
                    (
                        f"   Terverifikasi   : "
                        f"{verified} "
                        f"({pct(verified, total_rows):.2f}%)"
                    ),
                    (
                        f"   Perlu Revisi    : "
                        f"{revision} "
                        f"({pct(revision, total_rows):.2f}%)"
                    ),
                    (
                        f"   Sedang Ditinjau : "
                        f"{reviewing} "
                        f"({pct(reviewing, total_rows):.2f}%)"
                    ),
                    "",
                ]
            )

        lines.append(
            "=" * 70
        )

        write_report(
            "Statistik Instansi.txt",
            lines,
        )

    # ========================================================
    # 5. STATISTIK JENIS INSTITUSI
    # ========================================================

    if final_data:

        type_groups = {}

        for row in final_data:

            institution = row[
                "institusi"
            ]

            institution_upper = (
                normalize_text(
                    institution
                )
            )

            if institution_upper.startswith(
                "UNIVERSITAS "
            ) or institution_upper.startswith(
                "UNIVERSITY "
            ):

                jenis = "UNIVERSITAS"

            elif institution_upper.startswith(
                "UIN "
            ):

                jenis = "UIN"

            elif institution_upper.startswith(
                "INSTITUT "
            ):

                jenis = "INSTITUT"

            elif institution_upper.startswith(
                "POLITEKNIK "
            ):

                jenis = "POLITEKNIK"

            elif institution_upper.startswith(
                "AKADEMI "
            ):

                jenis = "AKADEMI"

            elif institution_upper.startswith(
                "SEKOLAH TINGGI "
            ):

                jenis = "SEKOLAH TINGGI"

            elif institution_upper.startswith(
                "PKBM "
            ) or institution_upper.startswith(
                "PUSAT KEGIATAN BELAJAR MASYARAKAT "
            ):

                jenis = "PKBM"

            elif institution_upper.startswith(
                "PONDOK PESANTREN "
            ) or institution_upper.startswith(
                "PESANTREN "
            ):

                jenis = "PESANTREN"

            elif institution_upper.startswith(
                "SMA "
            ):

                jenis = "SMA"

            elif institution_upper.startswith(
                "SMK "
            ):

                jenis = "SMK"

            elif institution_upper.startswith(
                "SMP "
            ):

                jenis = "SMP"

            elif institution_upper.startswith(
                "SD "
            ):

                jenis = "SD"

            elif institution_upper.startswith(
                "MA "
            ) or institution_upper.startswith(
                "MADRASAH ALIYAH "
            ):

                jenis = "MA"

            elif institution_upper.startswith(
                "MTS "
            ) or institution_upper.startswith(
                "MADRASAH TSANAWIYAH "
            ):

                jenis = "MTS"

            elif institution_upper.startswith(
                "MI "
            ) or institution_upper.startswith(
                "MADRASAH IBTIDAIYAH "
            ):

                jenis = "MI"

            else:

                jenis = "LAINNYA"

            type_groups.setdefault(
                jenis,
                [],
            ).append(row)

        type_groups = dict(
            sorted(
                type_groups.items(),
                key=lambda item: (
                    -len(item[1]),
                    item[0],
                ),
            )
        )

        lines = [
            "STATISTIK JENIS INSTITUSI",
            "=" * 70,
            "",
            f"Total atlet    : {total_final}",
            f"Jenis institusi: {len(type_groups)}",
            "",
        ]

        for index, (
            jenis,
            rows,
        ) in enumerate(
            type_groups.items(),
            1,
        ):

            institution_count_by_type = (
                len(
                    {
                        row["institusi"]
                        for row in rows
                    }
                )
            )

            lines.extend(
                [
                    f"{index}. {jenis}",
                    (
                        f"   Atlet      : "
                        f"{len(rows)} "
                        f"({pct(len(rows), total_final):.2f}%)"
                    ),
                    (
                        f"   Instansi   : "
                        f"{institution_count_by_type}"
                    ),
                    "",
                ]
            )

        lines.append(
            "=" * 70
        )

        write_report(
            "Statistik Jenis Institusi.txt",
            lines,
        )

    # ========================================================
    # 6. STATUS PER INSTANSI
    # ========================================================

    if institution_groups:

        lines = [
            "STATUS PER INSTANSI",
            "=" * 70,
            "",
        ]

        for institution, rows in (
            institution_groups.items()
        ):

            total_rows = len(rows)

            reviewing = count_status(
                rows,
                "Sedang Ditinjau",
            )

            revision = count_status(
                rows,
                "Perlu Revisi",
            )

            verified = count_status(
                rows,
                "Terverifikasi",
            )

            lines.extend(
                [
                    institution,
                    "-" * 70,
                    (
                        f"Total atlet              : "
                        f"{total_rows}"
                    ),
                    (
                        f"Sedang Ditinjau          : "
                        f"{reviewing} "
                        f"({pct(reviewing, total_rows):.2f}%)"
                    ),
                    (
                        f"Perlu Revisi             : "
                        f"{revision} "
                        f"({pct(revision, total_rows):.2f}%)"
                    ),
                    (
                        f"Terverifikasi            : "
                        f"{verified} "
                        f"({pct(verified, total_rows):.2f}%)"
                    ),
                    "",
                ]
            )

        lines.append(
            "=" * 70
        )

        write_report(
            "Status per Instansi.txt",
            lines,
        )

    # ========================================================
    # 7. RANKING VERIFIKASI INSTANSI
    # ========================================================

    if institution_groups:

        ranking = []

        for institution, rows in (
            institution_groups.items()
        ):

            total_rows = len(rows)

            verified = count_status(
                rows,
                "Terverifikasi",
            )

            percentage_verified = pct(
                verified,
                total_rows,
            )

            ranking.append(
                (
                    institution,
                    total_rows,
                    verified,
                    percentage_verified,
                )
            )

        ranking.sort(
            key=lambda item: (
                -item[3],
                -item[2],
                -item[1],
                item[0],
            )
        )

        lines = [
            "RANKING VERIFIKASI INSTANSI",
            "=" * 70,
            "",
        ]

        for index, (
            institution,
            total_rows,
            verified,
            percentage_verified,
        ) in enumerate(
            ranking,
            1,
        ):

            lines.extend(
                [
                    (
                        f"{index}. "
                        f"{institution}"
                    ),
                    (
                        f"   Terverifikasi : "
                        f"{verified}/{total_rows}"
                    ),
                    (
                        f"   Persentase    : "
                        f"{percentage_verified:.2f}%"
                    ),
                    "",
                ]
            )

        lines.append(
            "=" * 70
        )

        write_report(
            "Ranking Verifikasi Instansi.txt",
            lines,
        )

    # ========================================================
    # 8. RANKING PERLU REVISI
    # ========================================================

    if institution_groups:

        ranking = []

        for institution, rows in (
            institution_groups.items()
        ):

            total_rows = len(rows)

            revision = count_status(
                rows,
                "Perlu Revisi",
            )

            percentage_revision = pct(
                revision,
                total_rows,
            )

            ranking.append(
                (
                    institution,
                    total_rows,
                    revision,
                    percentage_revision,
                )
            )

        ranking.sort(
            key=lambda item: (
                -item[2],
                -item[3],
                -item[1],
                item[0],
            )
        )

        # Hanya buat jika ada revisi
        if any(
            item[2] > 0
            for item in ranking
        ):

            lines = [
                "RANKING PERLU REVISI",
                "=" * 70,
                "",
            ]

            for index, (
                institution,
                total_rows,
                revision,
                percentage_revision,
            ) in enumerate(
                [
                    item
                    for item in ranking
                    if item[2] > 0
                ],
                1,
            ):

                lines.extend(
                    [
                        (
                            f"{index}. "
                            f"{institution}"
                        ),
                        (
                            f"   Perlu Revisi : "
                            f"{revision}/{total_rows}"
                        ),
                        (
                            f"   Persentase   : "
                            f"{percentage_revision:.2f}%"
                        ),
                        "",
                    ]
                )

            lines.append(
                "=" * 70
            )

            write_report(
                "Ranking Perlu Revisi.txt",
                lines,
            )

    # ========================================================
    # 9. TOP 10 INSTANSI
    # ========================================================

    if institution_groups:

        top10 = list(
            institution_groups.items()
        )[:10]

        lines = [
            "TOP 10 INSTANSI",
            "=" * 70,
            "",
        ]

        for index, (
            institution,
            rows,
        ) in enumerate(
            top10,
            1,
        ):

            lines.append(
                f"{index}. {institution} "
                f"({len(rows)} atlet)"
            )

        lines.extend(
            [
                "",
                "=" * 70,
            ]
        )

        write_report(
            "Top 10 Instansi.txt",
            lines,
        )

    # ========================================================
    # 10. INSTANSI 100 PERSEN TERVERIFIKASI
    # ========================================================

    fully_verified = []

    for institution, rows in (
        institution_groups.items()
    ):

        total_rows = len(rows)

        verified = count_status(
            rows,
            "Terverifikasi",
        )

        if (
            total_rows > 0
            and verified == total_rows
        ):

            fully_verified.append(
                (
                    institution,
                    total_rows,
                )
            )

    fully_verified.sort(
        key=lambda item: (
            -item[1],
            item[0],
        )
    )

    if fully_verified:

        lines = [
            "INSTANSI 100 PERSEN TERVERIFIKASI",
            "=" * 70,
            "",
            (
                f"Total instansi : "
                f"{len(fully_verified)}"
            ),
            "",
        ]

        for index, (
            institution,
            total_rows,
        ) in enumerate(
            fully_verified,
            1,
        ):

            lines.append(
                f"{index}. {institution} "
                f"({total_rows} atlet)"
            )

        lines.extend(
            [
                "",
                "=" * 70,
            ]
        )

        write_report(
            "Instansi 100 Persen Terverifikasi.txt",
            lines,
        )

    # ========================================================
    # 11. NAMA DUPLIKAT
    # ========================================================

    if duplicate_name_groups:

        lines = [
            "NAMA DUPLIKAT",
            "=" * 70,
            "",
            (
                f"Total nama duplikat : "
                f"{len(duplicate_name_groups)}"
            ),
            (
                f"Total atlet terlibat: "
                f"{total_atlet_nama_duplikat}"
            ),
            "",
        ]

        sorted_groups = sorted(
            duplicate_name_groups.items(),
            key=lambda item: (
                -len(item[1]),
                item[0],
            ),
        )

        for index, (
            name,
            rows,
        ) in enumerate(
            sorted_groups,
            1,
        ):

            lines.extend(
                [
                    (
                        f"[{index}] "
                        f"{name}"
                    ),
                    (
                        f"Jumlah : "
                        f"{len(rows)}"
                    ),
                    "",
                ]
            )

            for row in rows:

                lines.append(
                    f"- {row['id']} | "
                    f"{row['institusi']} | "
                    f"{row['status']}"
                )

            lines.append("")

        lines.append(
            "=" * 70
        )

        write_report(
            "Nama Duplikat.txt",
            lines,
        )

    # ========================================================
    # 12. ID DUPLIKAT
    # ========================================================

    if duplicate_id_groups:

        lines = [
            "ID DUPLIKAT",
            "=" * 70,
            "",
            (
                f"Total ID duplikat : "
                f"{duplicate_id_count}"
            ),
            (
                f"Total baris terlibat : "
                f"{duplicate_id_rows}"
            ),
            "",
        ]

        sorted_groups = sorted(
            duplicate_id_groups.items(),
            key=lambda item: (
                -len(item[1]),
                item[0],
            ),
        )

        for index, (
            athlete_id,
            rows,
        ) in enumerate(
            sorted_groups,
            1,
        ):

            lines.extend(
                [
                    (
                        f"[{index}] "
                        f"ID: {athlete_id}"
                    ),
                    (
                        f"Jumlah : "
                        f"{len(rows)}"
                    ),
                    "",
                ]
            )

            for row in rows:

                lines.append(
                    f"- {row['nama']} | "
                    f"{row['institusi']} | "
                    f"{row['status']}"
                )

            lines.append("")

        lines.append(
            "=" * 70
        )

        write_report(
            "ID Duplikat.txt",
            lines,
        )


# ============================================================
# MAIN
# ============================================================

def main():

    print(
        "PENGOLAHAN DATA PENDAFTAR"
    )

    # ========================================================
    # CEK INPUT
    # ========================================================

    if not INPUT_FILE.exists():

        print(
            f"ERROR: File tidak ditemukan: "
            f"{INPUT_FILE}"
        )

        return

    # ========================================================
    # BACA RAW
    # ========================================================

    with open(
        INPUT_FILE,
        "r",
        encoding="utf-8",
        newline="",
    ) as f:

        raw = f.read()

    # ========================================================
    # PREPROCESS
    # ========================================================

    raw_records = preprocess(
        raw
    )

    print(
        f"Data RAW terbaca       : "
        f"{len(raw_records)}"
    )

    # ========================================================
    # RESET OUTPUT
    # ========================================================

    reset_output()

    # ========================================================
    # CLEANING AWAL
    # ========================================================

    (
        data,
        failed,
        excluded,
        anomalies,
    ) = parse_and_clean(
        raw
    )

    # ========================================================
    # OUTPUT DATA LENGKAP
    # ========================================================

    save_clean_outputs(
        data
    )

    save_breakdown(
        data
    )

    save_examination(
        failed,
        excluded,
        anomalies,
    )

    # ========================================================
    # ANALISIS DUPLIKAT
    # ========================================================

    duplicate_count = (
        save_duplicates(
            data
        )
    )

    institution_similarity_count = (
        save_institution_similarity(
            data
        )
    )

    # ========================================================
    # DATA BERSIH FINAL
    #
    # Pastikan fungsi ini sudah ada:
    #
    # build_final_clean_data()
    #
    # Aturannya:
    #
    # - nama sama persis:
    #       pertahankan pertama
    #       keluarkan duplikat berikutnya
    #
    # - nama sangat mirip + institusi sama:
    #       keluarkan
    #
    # - nama sangat mirip + institusi berbeda:
    #       jangan keluarkan
    #       tandai perlu dicek
    # ========================================================

    (
        final_data,
        final_excluded,
        final_need_check,
    ) = build_final_clean_data(
        data
    )

    # ========================================================
    # SIMPAN DATA BERSIH FINAL
    # ========================================================

    save_final_clean_outputs(
        final_data,
        final_excluded,
        final_need_check,
    )

    # ========================================================
    # STATISTIK 12 FILE
    # ========================================================

    save_statistics_report(
        data=data,
        final_data=final_data,
        final_excluded=final_excluded,
        final_need_check=final_need_check,
        failed=failed,
        excluded=excluded,
        anomalies=anomalies,
    )

    # ========================================================
    # STATISTIK UNTUK CONSOLE
    # ========================================================

    status_counts = {}

    for status in (
        "Sedang Ditinjau",
        "Perlu Revisi",
        "Terverifikasi",
    ):

        status_counts[status] = sum(
            1
            for row in final_data
            if row["status_name"]
            == status
        )

    institution_count = len(
        {
            row["institusi"]
            for row in final_data
        }
    )

    # ========================================================
    # JUMLAH DATA DIKECUALIKAN AWAL
    # ========================================================

    excluded_count = sum(
        len(rows)
        for rows in excluded.values()
    )

    # ========================================================
    # CONSOLE
    # ========================================================

    print()
    print("=" * 70)
    print("HASIL")
    print("=" * 70)

    print(
        f"Data RAW              : "
        f"{len(raw_records)}"
    )

    print(
        f"Data Lengkap          : "
        f"{len(data)}"
    )

    print(
        f"Data Dikecualikan     : "
        f"{excluded_count}"
    )

    print(
        f"Data Tidak Terbaca    : "
        f"{len(failed)}"
    )

    print(
        f"Data Bersih Final     : "
        f"{len(final_data)}"
    )

    print(
        f"Dikeluarkan dari Final: "
        f"{len(final_excluded)}"
    )

    print(
        f"Perlu Dicek           : "
        f"{len(final_need_check)}"
    )

    # ========================================================
    # PERLU DICEK
    # ========================================================

    print()
    print("=" * 70)
    print("PERLU DICEK")
    print("=" * 70)

    print(
        f"Nama Tidak Wajar      : "
        f"{len(anomalies['nama'])}"
    )

    print(
        f"ID Tidak Sesuai       : "
        f"{len(anomalies['id'])}"
    )

    print(
        f"Instansi Tidak Wajar  : "
        f"{len(anomalies['instansi'])}"
    )

    print(
        f"Status Tidak Sesuai   : "
        f"{len(anomalies['status'])}"
    )

    print(
        f"Nama Mirip            : "
        f"{len(final_need_check)}"
    )

    # ========================================================
    # STATUS
    # ========================================================

    print()
    print("=" * 70)
    print("STATUS")
    print("=" * 70)

    print(
        f"Sedang Ditinjau        : "
        f"{status_counts.get('Sedang Ditinjau', 0)}"
    )

    print(
        f"Perlu Revisi           : "
        f"{status_counts.get('Perlu Revisi', 0)}"
    )

    print(
        f"Terverifikasi          : "
        f"{status_counts.get('Terverifikasi', 0)}"
    )

    # ========================================================
    # ANALISIS
    # ========================================================

    print()
    print("=" * 70)
    print("ANALISIS")
    print("=" * 70)

    print(
        f"Jumlah instansi        : "
        f"{institution_count}"
    )

    print(
        f"Nama mirip/duplikat    : "
        f"{duplicate_count}"
    )

    print(
        f"Instansi mirip         : "
        f"{institution_similarity_count}"
    )

    # ========================================================
    # SELESAI
    # ========================================================

    print()
    print("=" * 70)
    print("SELESAI")
    print("=" * 70)

    print(
        f"Output                 : "
        f"{OUTPUT_DIR}"
    )


if __name__ == "__main__":
    main()