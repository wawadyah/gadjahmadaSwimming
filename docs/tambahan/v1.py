# ============================================================
# V2 - PARSE RAW DATA
#
# Input  : v1.txt
# Output : v2.txt
#
# CATATAN:
# - DATA RAW SUDAH DINORMALISASI.
# - V2 TIDAK melakukan uppercase.
# - V2 TIDAK melakukan typo correction.
# - V2 TIDAK melakukan normalisasi nama institusi.
# - V2 TIDAK melakukan normalisasi nama sekolah.
# - V2 hanya mem-parsing / memecah struktur data.
# - 59:99:99 diubah menjadi NT karena merupakan
#   representasi seed time invalid.
# - ID ATLET TIDAK DIGUNAKAN.
#
# FORMAT INDIVIDU:
#
# 6 Rama Vardana Priyandono
# UNIVERSITAS NEGERI YOGYAKARTA 19 NT
#
# FORMAT ESTAFET:
#
# TEAM UNIVERSITAS SEBELAS MARET NT
#
# 1 Athar Rajendra Putra
# UNIVERSITAS SEBELAS MARET 17
#
# ============================================================

import re


# ============================================================
# FILE
# ============================================================

BASE_DIR = r"D:\Hub\02_Workspace\Sandbox\Buku Hasil"

INPUT_FILE = BASE_DIR + r"\v1.txt"
OUTPUT_FILE = BASE_DIR + r"\v2.txt"


# ============================================================
# EVENT
# ============================================================

EVENT_MAP = {

    101: ("200M", "GAYA BEBAS", "PUTRA"),
    102: ("200M", "GAYA BEBAS", "PUTRI"),

    103: ("100M", "GAYA PUNGGUNG", "PUTRA"),
    104: ("100M", "GAYA PUNGGUNG", "PUTRI"),

    105: ("100M", "GAYA DADA", "PUTRA"),
    106: ("100M", "GAYA DADA", "PUTRI"),

    107: ("100M", "GAYA BEBAS", "PUTRA"),
    108: ("100M", "GAYA BEBAS", "PUTRI"),

    109: ("200M", "GAYA DADA", "PUTRA"),
    110: ("200M", "GAYA DADA", "PUTRI"),

    111: ("200M", "GAYA PUNGGUNG", "PUTRA"),
    112: ("200M", "GAYA PUNGGUNG", "PUTRI"),

    113: ("50M", "GAYA DADA", "PUTRA"),
    114: ("50M", "GAYA DADA", "PUTRI"),

    115: ("200M", "GAYA GANTI", "PUTRA"),
    116: ("200M", "GAYA GANTI", "PUTRI"),

    117: ("50M", "GAYA KUPU-KUPU", "PUTRA"),
    118: ("50M", "GAYA KUPU-KUPU", "PUTRI"),

    119: ("50M", "GAYA PUNGGUNG", "PUTRA"),
    120: ("50M", "GAYA PUNGGUNG", "PUTRI"),

    121: ("100M", "GAYA KUPU-KUPU", "PUTRA"),
    122: ("100M", "GAYA KUPU-KUPU", "PUTRI"),

    123: ("50M", "GAYA BEBAS", "PUTRA"),
    124: ("50M", "GAYA BEBAS", "PUTRI"),
}


# ============================================================
# ESTAFET
# ============================================================

RELAY_MAP = {

    125: (
        "50M",
        "4 X 50 M ESTAFET GAYA BEBAS",
        "CAMPURAN",
    ),

    126: (
        "50M",
        "4 X 50 M ESTAFET GAYA GANTI",
        "CAMPURAN",
    ),
}


# ============================================================
# PREFIX INSTITUSI
#
# DIPAKAI HANYA UNTUK MENENTUKAN POSISI AWAL SEKOLAH.
#
# TIDAK ADA NORMALISASI / PERUBAHAN TEKS.
# ============================================================

INSTITUTION_PREFIXES = (

    "UNIVERSITAS ",
    "UNESA ",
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
    "SMKN ",
    "SMP ",
    "SD ",
    "MA ",
    "MAN ",
    "MTS ",
    "MI ",
)


# ============================================================
# TIME
#
# Format:
# MM:SS:MS
# ============================================================

TIME_PATTERN = r"\b\d{2}:\d{2}:\d{2}\b"


# ============================================================
# AGE
# ============================================================

AGE_PATTERN = r"\b\d{1,2}\b"


# ============================================================
# HELPER
# ============================================================

def clean_spaces(text):

    return re.sub(
        r"\s+",
        " ",
        text.strip(),
    )


# ============================================================
# SEED TIME
#
# 59:99:99 -> NT
# ============================================================

def parse_seed_time(value):

    value = clean_spaces(value)

    if value == "59:99:99":

        return "NT"

    return value


# ============================================================
# EXTRACT TIME
# ============================================================

def extract_time(text):

    match = re.search(
        TIME_PATTERN,
        text,
    )

    if match:

        return match.group(0)

    return ""


# ============================================================
# REMOVE TIME
# ============================================================

def remove_time(text):

    return clean_spaces(
        re.sub(
            TIME_PATTERN,
            "",
            text,
        )
    )


# ============================================================
# EXTRACT AGE SEBELUM TIME
# ============================================================

def extract_age_before_time(text):

    match = re.search(
        r"\b(\d{1,2})\s*$",
        text.strip(),
    )

    if match:

        return match.group(1)

    return ""


# ============================================================
# REMOVE AGE
# ============================================================

def remove_age_from_end(
    text,
    age,
):

    if not age:

        return clean_spaces(text)

    return re.sub(
        rf"\s+{re.escape(age)}$",
        "",
        text.strip(),
    ).strip()


# ============================================================
# SPLIT NAME / SCHOOL
#
# Prefix hanya dianggap valid jika berada pada batas kata.
#
# Contoh:
#
# RAMA VARDANA
#
# tidak akan salah membaca "MA " dari RAMA.
# ============================================================

def split_name_school(text):

    text = clean_spaces(text)

    candidates = []

    for prefix in INSTITUTION_PREFIXES:

        pattern = (
            r"(?<!\S)"
            + re.escape(prefix)
        )

        match = re.search(
            pattern,
            text,
        )

        if match and match.start() > 0:

            candidates.append(
                (
                    match.start(),
                    prefix,
                )
            )

    if not candidates:

        return text, ""

    pos, prefix = min(
        candidates,
        key=lambda x: x[0],
    )

    name = text[:pos].strip()
    school = text[pos:].strip()

    if not name:

        return text, ""

    return name, school


# ============================================================
# EVENT DARI NOMOR
# ============================================================

def parse_event(line):

    text = line.strip()

    # --------------------------------------------------------
    # FORMAT:
    #
    # #101 - 200m Gaya Bebas (Putra)
    #
    # --------------------------------------------------------

    match = re.match(
        r"^#\s*(\d+)\s*[-–]\s*(.+?)\s*\((PUTRA|PUTRI|CAMPURAN)\)\s*$",
        text,
        re.IGNORECASE,
    )

    if match:

        event_no = int(
            match.group(1)
        )

        # ----------------------------------------------------
        # EVENT INDIVIDU
        # ----------------------------------------------------

        if event_no in EVENT_MAP:

            jarak, gaya, gender = (
                EVENT_MAP[event_no]
            )

            return {
                "no_event": event_no,
                "tipe": "INDIVIDU",
                "jarak": jarak,
                "gaya": gaya,
                "gender": gender,
            }

        # ----------------------------------------------------
        # EVENT ESTAFET
        # ----------------------------------------------------

        if event_no in RELAY_MAP:

            jarak, gaya, gender = (
                RELAY_MAP[event_no]
            )

            return {
                "no_event": event_no,
                "tipe": "ESTAFET",
                "jarak": jarak,
                "gaya": gaya,
                "gender": gender,
            }

        # ----------------------------------------------------
        # FALLBACK
        # ----------------------------------------------------

        description = match.group(2).strip()
        gender = match.group(3).upper()

        return {
            "no_event": event_no,
            "tipe": "UNKNOWN",
            "jarak": "",
            "gaya": description,
            "gender": gender,
        }

    # --------------------------------------------------------
    # FORMAT TANPA #
    #
    # 101 ...
    #
    # --------------------------------------------------------

    match = re.match(
        r"^(\d+)\s+",
        text,
    )

    if not match:

        return None

    event_no = int(
        match.group(1)
    )

    if event_no in EVENT_MAP:

        jarak, gaya, gender = (
            EVENT_MAP[event_no]
        )

        return {
            "no_event": event_no,
            "tipe": "INDIVIDU",
            "jarak": jarak,
            "gaya": gaya,
            "gender": gender,
        }

    if event_no in RELAY_MAP:

        jarak, gaya, gender = (
            RELAY_MAP[event_no]
        )

        return {
            "no_event": event_no,
            "tipe": "ESTAFET",
            "jarak": jarak,
            "gaya": gaya,
            "gender": gender,
        }

    return None


# ============================================================
# DETEKSI EVENT RAW
#
# Digunakan sebagai fallback jika nomor event tidak dikenali
# melalui parse_event().
# ============================================================

def detect_raw_event(line):

    text = clean_spaces(line)
    upper = text.upper()

    # --------------------------------------------------------
    # ESTAFET
    # --------------------------------------------------------

    if "ESTAFET" in upper:

        if (
            "GAYA BEBAS" in upper
            and "CAMPURAN" in upper
        ):

            return {
                "no_event": 125,
                "tipe": "ESTAFET",
                "jarak": "50M",
                "gaya":
                    "4 X 50 M ESTAFET GAYA BEBAS",
                "gender": "CAMPURAN",
            }

        if (
            "GAYA GANTI" in upper
            and "CAMPURAN" in upper
        ):

            return {
                "no_event": 126,
                "tipe": "ESTAFET",
                "jarak": "50M",
                "gaya":
                    "4 X 50 M ESTAFET GAYA GANTI",
                "gender": "CAMPURAN",
            }

        return None

    # --------------------------------------------------------
    # GENDER
    # --------------------------------------------------------

    gender = None

    if re.search(
        r"\(\s*PUTRI\s*\)",
        upper,
    ):

        gender = "PUTRI"

    elif re.search(
        r"\(\s*PUTRA\s*\)",
        upper,
    ):

        gender = "PUTRA"

    if not gender:

        return None

    # --------------------------------------------------------
    # JARAK
    # --------------------------------------------------------

    distance_match = re.search(
        r"\b(\d+)\s*M\b",
        upper,
    )

    if not distance_match:

        return None

    distance = (
        distance_match.group(1)
        + "M"
    )

    # --------------------------------------------------------
    # GAYA
    # --------------------------------------------------------

    styles = (

        "GAYA KUPU-KUPU",
        "GAYA PUNGGUNG",
        "GAYA GANTI",
        "GAYA DADA",
        "GAYA BEBAS",
    )

    style = None

    for candidate in styles:

        if candidate in upper:

            style = candidate

            break

    if not style:

        return None

    # --------------------------------------------------------
    # EVENT MAP
    # --------------------------------------------------------

    for event_no, data in EVENT_MAP.items():

        jarak, gaya, event_gender = data

        if (
            jarak == distance
            and gaya == style
            and event_gender == gender
        ):

            return {
                "no_event": event_no,
                "tipe": "INDIVIDU",
                "jarak": jarak,
                "gaya": gaya,
                "gender": gender,
            }

    return None


# ============================================================
# HEAT
#
# Mendukung:
#
# Heat 1
# Heat 1 Nama Atlet Institusi Usia Seed Time
# ============================================================

def parse_heat(line):

    text = line.strip()

    match = re.match(
        r"^HEAT\s+(\d+)\b",
        text,
        re.IGNORECASE,
    )

    if match:

        return int(
            match.group(1)
        )

    return None


# ============================================================
# HEADER
# ============================================================

def is_header(line):

    text = line.strip().upper()

    return (
        "NAMA ATLET" in text
        or "INSTITUSI" in text
        or "SEED TIME" in text
    )


# ============================================================
# NOMOR + NAMA
# ============================================================

def parse_number_name(line):

    match = re.match(
        r"^(\d+)\s+(.+)$",
        line.strip(),
    )

    if not match:

        return None

    return {
        "number": match.group(1),
        "name": match.group(2).strip(),
    }


# ============================================================
# CEK SEKOLAH / INSTITUSI
# ============================================================

def looks_like_school(line):

    text = line.strip()

    return text.startswith(
        INSTITUTION_PREFIXES
    )


# ============================================================
# PARSE SCHOOL + AGE + TIME
#
# Contoh:
#
# UNIVERSITAS NEGERI YOGYAKARTA 19 59:99:99
#
# menjadi:
#
# school    = UNIVERSITAS NEGERI YOGYAKARTA
# age       = 19
# seed_time = NT
# ============================================================

def parse_school_age_time(line):

    text = line.strip()

    time = extract_time(
        text
    )

    if not time:

        return "", "", ""

    before_time = remove_time(
        text
    )

    age = extract_age_before_time(
        before_time
    )

    school = remove_age_from_end(
        before_time,
        age,
    )

    seed_time = parse_seed_time(
        time
    )

    return (
        school,
        age,
        seed_time,
    )


# ============================================================
# PARSE PESERTA INDIVIDU
# ============================================================

def parse_participant_block(
    lines,
    index,
    warnings,
):

    original_index = index

    number_name = (
        parse_number_name(
            lines[index]
        )
    )

    if not number_name:

        return None, index + 1

    number = number_name["number"]
    raw_name = number_name["name"]

    name = raw_name
    school = ""
    age = ""
    seed_time = ""

    j = index + 1

    # ========================================================
    # KASUS 1:
    #
    # SEMUA DALAM SATU BARIS
    #
    # 6 Rama Vardana Priyandono
    #   UNIVERSITAS NEGERI YOGYAKARTA 19 59:99:99
    #
    # ========================================================

    inline_time = extract_time(
        raw_name
    )

    if inline_time:

        before_time = remove_time(
            raw_name
        )

        age = extract_age_before_time(
            before_time
        )

        before_time = remove_age_from_end(
            before_time,
            age,
        )

        name, school = (
            split_name_school(
                before_time
            )
        )

        seed_time = parse_seed_time(
            inline_time
        )

    # ========================================================
    # KASUS 2:
    #
    # 6 Nama
    # SEKOLAH 19 59:99:99
    #
    # ========================================================

    if not school and j < len(lines):

        if extract_time(lines[j]):

            (
                possible_school,
                possible_age,
                possible_time,
            ) = parse_school_age_time(
                lines[j]
            )

            if looks_like_school(
                possible_school
            ):

                school = possible_school
                age = possible_age
                seed_time = possible_time

                j += 1

    # ========================================================
    # KASUS 3:
    #
    # 6 Nama
    # SEKOLAH
    # 19
    # 59:99:99
    #
    # ========================================================

    if not school and j < len(lines):

        if looks_like_school(
            lines[j]
        ):

            if (
                j + 2 < len(lines)
                and re.fullmatch(
                    AGE_PATTERN,
                    lines[j + 1].strip(),
                )
                and extract_time(
                    lines[j + 2]
                )
            ):

                school = lines[j].strip()

                age = lines[
                    j + 1
                ].strip()

                seed_time = parse_seed_time(
                    extract_time(
                        lines[j + 2]
                    )
                )

                j += 3

    # ========================================================
    # KASUS 4:
    #
    # 6 Nama
    # SEKOLAH
    # 59:99:99
    #
    # ========================================================

    if not school and j < len(lines):

        if looks_like_school(
            lines[j]
        ):

            if (
                j + 1 < len(lines)
                and extract_time(
                    lines[j + 1]
                )
            ):

                school = lines[j].strip()

                seed_time = parse_seed_time(
                    extract_time(
                        lines[j + 1]
                    )
                )

                j += 2

    # ========================================================
    # VALIDASI
    # ========================================================

    if not school:

        warnings.append(
            (
                f"WARNING BARIS "
                f"{original_index + 1}: "
                f"SEKOLAH TIDAK TERDETEKSI | "
                f"{name}"
            )
        )

    if not seed_time:

        warnings.append(
            (
                f"WARNING BARIS "
                f"{original_index + 1}: "
                f"SEED TIME TIDAK TERDETEKSI | "
                f"{name}"
            )
        )

    # ========================================================
    # HASIL
    # ========================================================

    return {
        "number": number,
        "name": name,
        "school": school,
        "age": age,
        "seed_time": seed_time,
    }, j


# ============================================================
# PARSE RELAY TEAM HEADER
#
# Contoh:
#
# UNIVERSITAS SEBELAS MARET 59:99:99
# UNIVERSITAS GADJAH MADA TIM-1 59:99:99
#
# Ini adalah TEAM HEADER, bukan peserta.
# ============================================================

def parse_relay_team_header(line):

    text = clean_spaces(line)

    # ========================================================
    # FORMAT 1:
    #
    # UNIVERSITAS NEGERI SEMARANG 59:99:99
    #
    # ========================================================

    time = extract_time(text)

    if time:

        before_time = remove_time(text)

        if looks_like_school(before_time):

            return {
                "team_name": before_time.strip(),
                "seed_time": parse_seed_time(time),
            }

    # ========================================================
    # FORMAT 2:
    #
    # TEAM UNIVERSITAS NEGERI SEMARANG NT
    #
    # Ini adalah format yang sudah diproses sebelumnya.
    # ========================================================

    match = re.match(
        r"^TEAM\s+(.+?)\s+(NT)$",
        text,
        re.IGNORECASE,
    )

    if match:

        team_name = match.group(1).strip()
        seed_time = match.group(2).upper()

        if team_name:

            return {
                "team_name": team_name,
                "seed_time": seed_time,
            }

    return None

# ============================================================
# PARSE PESERTA ESTAFET
#
# Input:
#
# 1 Athar Rajendra Putra UNIVERSITAS SEBELAS MARET 17
#
# Output:
#
# number = 1
# name   = Athar Rajendra Putra
# school = UNIVERSITAS SEBELAS MARET
# age    = 17
#
# Tidak ada seed time individual.
# ============================================================

def parse_relay_participant(
    lines,
    index,
    warnings,
):

    original_index = index

    number_name = parse_number_name(
        lines[index]
    )

    if not number_name:

        return None, index + 1

    number = number_name["number"]
    raw_data = number_name["name"].strip()

    j = index + 1

    # ========================================================
    # KASUS 1
    #
    # Semua data dalam SATU BARIS:
    #
    # 1 Restika Ari Fatmawati UNIVERSITAS NEGERI SEMARANG 21
    #
    # ========================================================

    age_match = re.search(
        r"\s+(\d{1,2})$",
        raw_data,
    )

    if age_match:

        age = age_match.group(1)

        before_age = raw_data[
            :age_match.start()
        ].strip()

        name, school = split_name_school(
            before_age
        )

        if school:

            return {
                "number": number,
                "name": name,
                "school": school,
                "age": age,
            }, index + 1

    # ========================================================
    # KASUS 2
    #
    # Dua baris:
    #
    # 1 Restika Ari Fatmawati
    # UNIVERSITAS NEGERI SEMARANG 21
    #
    # ========================================================

    name = raw_data

    if j < len(lines):

        school_age_line = lines[j].strip()

        age_match = re.search(
            r"\s+(\d{1,2})$",
            school_age_line,
        )

        if age_match:

            age = age_match.group(1)

            school = school_age_line[
                :age_match.start()
            ].strip()

            if looks_like_school(school):

                return {
                    "number": number,
                    "name": name,
                    "school": school,
                    "age": age,
                }, j + 1

    # ========================================================
    # GAGAL
    # ========================================================

    warnings.append(
        (
            f"WARNING BARIS "
            f"{original_index + 1}: "
            f"PESERTA ESTAFET TIDAK TERPARSING | "
            f"{lines[index].strip()}"
        )
    )

    return None, index + 1


# ============================================================
# FORMAT EVENT
# ============================================================

def format_event(event):

    return (
        f"{event['no_event']} "
        f"{event['jarak']} "
        f"{event['gaya']} "
        f"({event['gender']})"
    )


# ============================================================
# FORMAT PESERTA INDIVIDU
# ============================================================

def format_participant(
    participant
):

    number = participant["number"]
    name = participant["name"]
    school = participant["school"]
    age = participant["age"]
    seed_time = participant["seed_time"]

    result = []

    # --------------------------------------------------------
    # NOMOR + NAMA
    # --------------------------------------------------------

    result.append(
        f"{number} {name}"
    )

    # --------------------------------------------------------
    # SEKOLAH + UMUR + TIME
    # --------------------------------------------------------

    if school:

        data = school

        if age:

            data += f" {age}"

        if seed_time:

            data += f" {seed_time}"

        result.append(
            data
        )

    elif age and seed_time:

        result.append(
            f"{age} {seed_time}"
        )

    elif age:

        result.append(
            age
        )

    elif seed_time:

        result.append(
            seed_time
        )

    return result


# ============================================================
# FORMAT TEAM ESTAFET
# ============================================================

def format_relay_team(team):

    return (
        f"TEAM "
        f"{team['team_name']} "
        f"{team['seed_time']}"
    )


# ============================================================
# FORMAT PESERTA ESTAFET
# ============================================================

def format_relay_participant(
    participant
):

    return [

        (
            f"{participant['number']} "
            f"{participant['name']}"
        ),

        (
            f"{participant['school']} "
            f"{participant['age']}"
        ),

    ]


# ============================================================
# PROCESS FILE
# ============================================================

def process_file(lines):

    output = []
    warnings = []

    current_event = None
    current_heat = None
    current_relay_team = None

    i = 0

    while i < len(lines):

        raw_line = lines[i]
        line = raw_line.strip()

        # ----------------------------------------------------
        # BARIS KOSONG
        # ----------------------------------------------------

        if not line:

            output.append("")

            i += 1

            continue

        # ----------------------------------------------------
        # EVENT
        # ----------------------------------------------------

        event = parse_event(
            line
        )

        if not event:

            event = detect_raw_event(
                line
            )

        if event:

            current_event = event
            current_heat = None
            current_relay_team = None

            output.append(
                format_event(
                    event
                )
            )

            i += 1

            continue

        # ----------------------------------------------------
        # HEAT
        #
        # Jika:
        #
        # Heat 1 Nama Atlet Institusi Usia Seed Time
        #
        # parse_heat tetap membaca Heat 1.
        # Header di belakangnya tidak perlu diproses lagi.
        # ----------------------------------------------------

        heat = parse_heat(
            line
        )

        if heat is not None:

            current_heat = heat

            output.append(
                f"HEAT {heat}"
            )

            i += 1

            continue

        # ----------------------------------------------------
        # HEADER
        # ----------------------------------------------------

        if is_header(line):

            i += 1

            continue

        # ----------------------------------------------------
        # BELUM ADA EVENT
        # ----------------------------------------------------

        if current_event is None:

            warnings.append(
                (
                    f"WARNING BARIS "
                    f"{i + 1}: "
                    f"DATA DI LUAR EVENT | "
                    f"{line}"
                )
            )

            i += 1

            continue

        # ====================================================
        # MODE ESTAFET
        # ====================================================

        if current_event["tipe"] == "ESTAFET":

            # ------------------------------------------------
            # TEAM HEADER
            #
            # Contoh:
            #
            # UNIVERSITAS SEBELAS MARET 59:99:99
            #
            # UNIVERSITAS GADJAH MADA TIM-1 59:99:99
            # ------------------------------------------------

            relay_team = (
                parse_relay_team_header(
                    line
                )
            )

            if relay_team:

                current_relay_team = (
                    relay_team
                )

                output.append(
                    format_relay_team(
                        relay_team
                    )
                )

                output.append("")

                i += 1

                continue

            # ------------------------------------------------
            # PESERTA ESTAFET
            # ------------------------------------------------

            relay_participant, next_index = (
                parse_relay_participant(
                    lines,
                    i,
                    warnings,
                )
            )

            if relay_participant:

                if current_relay_team is None:

                    warnings.append(
                        (
                            f"WARNING BARIS "
                            f"{i + 1}: "
                            f"PESERTA ESTAFET "
                            f"TIDAK MEMILIKI TEAM HEADER | "
                            f"{line}"
                        )
                    )

                output.extend(
                    format_relay_participant(
                        relay_participant
                    )
                )

                output.append("")

                i = next_index

                continue


            # ------------------------------------------------
            # BARIS ESTAFET LAIN
            # ------------------------------------------------

            warnings.append(
                (
                    f"WARNING BARIS "
                    f"{i + 1}: "
                    f"TIDAK TERPARSING ESTAFET | "
                    f"{line}"
                )
            )

            i += 1

            continue

        # ====================================================
        # MODE INDIVIDU
        # ====================================================

        number_name = (
            parse_number_name(
                line
            )
        )

        if number_name:

            participant, next_index = (
                parse_participant_block(
                    lines,
                    i,
                    warnings,
                )
            )

            if participant:

                output.extend(
                    format_participant(
                        participant
                    )
                )

                output.append("")

                i = next_index

                continue

        # ----------------------------------------------------
        # BARIS LAIN
        # ----------------------------------------------------

        warnings.append(
            (
                f"WARNING BARIS "
                f"{i + 1}: "
                f"TIDAK TERPARSING | "
                f"{line}"
            )
        )

        output.append(
            line
        )

        i += 1

    return output, warnings


# ============================================================
# CLEAN BLANK
# ============================================================

def clean_output_blanks(output):

    final_output = []

    previous_blank = False

    for line in output:

        if not line:

            if previous_blank:

                continue

            previous_blank = True

            final_output.append("")

        else:

            previous_blank = False

            final_output.append(line)

    # --------------------------------------------------------
    # Jangan mulai dengan blank.
    # --------------------------------------------------------

    while (
        final_output
        and not final_output[0]
    ):

        final_output.pop(0)

    # --------------------------------------------------------
    # Jangan berakhir dengan blank.
    # --------------------------------------------------------

    while (
        final_output
        and not final_output[-1]
    ):

        final_output.pop()

    return final_output


# ============================================================
# STATISTIK
# ============================================================

def count_events(lines):

    count = 0

    for line in lines:

        if re.match(
            r"^(101|102|103|104|105|106|107|108|"
            r"109|110|111|112|113|114|115|116|"
            r"117|118|119|120|121|122|123|124|"
            r"125|126)\s",
            line,
        ):

            count += 1

    return count


def count_heats(lines):

    return sum(
        line.startswith("HEAT ")
        for line in lines
    )


def count_participants(lines):

    count = 0

    for line in lines:

        if re.match(
            r"^\d+\s+.+$",
            line,
        ):

            # ------------------------------------------------
            # Jangan menghitung event sebagai peserta.
            # ------------------------------------------------

            if re.match(
                r"^(101|102|103|104|105|106|107|108|"
                r"109|110|111|112|113|114|115|116|"
                r"117|118|119|120|121|122|123|124|"
                r"125|126)\s",
                line,
            ):

                continue

            count += 1

    return count


def count_teams(lines):

    return sum(
        line.startswith("TEAM ")
        for line in lines
    )


# ============================================================
# MAIN
# ============================================================

def main():

    print()
    print("=" * 70)
    print("V2 - PARSE RAW DATA")
    print("=" * 70)

    # --------------------------------------------------------
    # BACA INPUT
    # --------------------------------------------------------

    try:

        with open(
            INPUT_FILE,
            "r",
            encoding="utf-8-sig",
        ) as f:

            lines = f.readlines()

    except FileNotFoundError:

        print()
        print(
            "ERROR: v1.txt tidak ditemukan."
        )

        print(
            f"Lokasi: {INPUT_FILE}"
        )

        return

    except Exception as e:

        print()
        print(
            "ERROR membaca v1.txt:"
        )

        print(
            str(e)
        )

        return

    # --------------------------------------------------------
    # PROCESS
    # --------------------------------------------------------

    output, warnings = process_file(
        lines
    )

    # --------------------------------------------------------
    # CLEAN BLANK
    # --------------------------------------------------------

    final_output = clean_output_blanks(
        output
    )

    # --------------------------------------------------------
    # HEADER V2
    # --------------------------------------------------------

    final_output.insert(
        0,
        "# V2 - PARSED RAW DATA"
    )

    # --------------------------------------------------------
    # WARNING
    # --------------------------------------------------------

    if warnings:

        final_output.append("")

        final_output.append(
            "# =================================================="
        )

        final_output.append(
            "# WARNING - PERLU CEK MANUAL"
        )

        final_output.append(
            "# =================================================="
        )

        for warning in warnings:

            final_output.append(
                f"# {warning}"
            )

    # --------------------------------------------------------
    # TULIS OUTPUT
    # --------------------------------------------------------

    try:

        with open(
            OUTPUT_FILE,
            "w",
            encoding="utf-8",
            newline="\n",
        ) as f:

            f.write(
                "\n".join(
                    final_output
                )
            )

            f.write("\n")

    except Exception as e:

        print()
        print(
            "ERROR menulis v2.txt:"
        )

        print(
            str(e)
        )

        return

    # --------------------------------------------------------
    # STATISTIK
    # --------------------------------------------------------

    event_count = count_events(
        final_output
    )

    heat_count = count_heats(
        final_output
    )

    participant_count = count_participants(
        final_output
    )

    team_count = count_teams(
        final_output
    )

    # --------------------------------------------------------
    # OUTPUT
    # --------------------------------------------------------

    print()
    print(
        f"Input  : {INPUT_FILE}"
    )

    print(
        f"Output : {OUTPUT_FILE}"
    )

    print()
    print(
        f"Event terdeteksi      : {event_count}"
    )

    print(
        f"Heat terdeteksi       : {heat_count}"
    )

    print(
        f"Team estafet          : {team_count}"
    )

    print(
        f"Peserta terdeteksi    : {participant_count}"
    )

    print(
        f"Warning               : {len(warnings)}"
    )

    print()
    print(
        "MODE:"
    )

    print(
        "Data raw dianggap SUDAH DINORMALISASI."
    )

    print(
        "V2 hanya melakukan parsing struktur."
    )

    print(
        "Tidak melakukan uppercase."
    )

    print(
        "Tidak melakukan typo correction."
    )

    print(
        "Tidak melakukan normalisasi institusi."
    )

    print(
        "Tidak melakukan normalisasi sekolah."
    )

    print(
        "59:99:99 -> NT"
    )

    print(
        "ID atlet             : TIDAK DIGUNAKAN"
    )

    print(
        "Relay team seed time : DISIMPAN SEBAGAI NT"
    )

    # --------------------------------------------------------
    # WARNING
    # --------------------------------------------------------

    if warnings:

        print()
        print(
            "=" * 70
        )

        print(
            "PERHATIAN: ADA DATA YANG PERLU DICEK"
        )

        print(
            "=" * 70
        )

        for warning in warnings:

            print(
                warning
            )

    else:

        print()
        print(
            "Tidak ada warning."
        )

    # --------------------------------------------------------
    # SELESAI
    # --------------------------------------------------------

    print()
    print(
        "Selesai."
    )

    print(
        "=" * 70
    )


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":

    main()
