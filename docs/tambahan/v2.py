# ============================================================
# V3 - PARSING NORMALIZED RAW DATA
#
# Input  : v2.txt
# Output : v3.txt
# ============================================================

import re
import csv


# ============================================================
# FILE
# ============================================================

BASE_DIR = r"D:\Hub\02_Workspace\Sandbox\Buku Hasil"

INPUT_FILE = BASE_DIR + r"\v2.txt"
OUTPUT_FILE = BASE_DIR + r"\v3.txt"


# ============================================================
# HEADER
# ============================================================

HEADERS = [
    "No",
    "No Event",
    "Lomba",
    "Jarak",
    "Gaya",
    "Kategori",
    "Jenis Kelamin",
    "Heat",
    "Lane",
    "No Tim",
    "Nama Atlet",
    "Umur",
    "Nama Sekolah",
    "Seed Time",
    "Finish Time",
    "Rank",
    "Status",
]


# ============================================================
# EVENT
# ============================================================

EVENTS = {
    101: {"lomba": "200M GAYA BEBAS", "jarak": "200M", "gaya": "GAYA BEBAS", "gender": "PUTRA", "tipe": "INDIVIDU"},
    102: {"lomba": "200M GAYA BEBAS", "jarak": "200M", "gaya": "GAYA BEBAS", "gender": "PUTRI", "tipe": "INDIVIDU"},
    103: {"lomba": "100M GAYA PUNGGUNG", "jarak": "100M", "gaya": "GAYA PUNGGUNG", "gender": "PUTRA", "tipe": "INDIVIDU"},
    104: {"lomba": "100M GAYA PUNGGUNG", "jarak": "100M", "gaya": "GAYA PUNGGUNG", "gender": "PUTRI", "tipe": "INDIVIDU"},
    105: {"lomba": "100M GAYA DADA", "jarak": "100M", "gaya": "GAYA DADA", "gender": "PUTRA", "tipe": "INDIVIDU"},
    106: {"lomba": "100M GAYA DADA", "jarak": "100M", "gaya": "GAYA DADA", "gender": "PUTRI", "tipe": "INDIVIDU"},
    107: {"lomba": "100M GAYA BEBAS", "jarak": "100M", "gaya": "GAYA BEBAS", "gender": "PUTRA", "tipe": "INDIVIDU"},
    108: {"lomba": "100M GAYA BEBAS", "jarak": "100M", "gaya": "GAYA BEBAS", "gender": "PUTRI", "tipe": "INDIVIDU"},
    109: {"lomba": "200M GAYA DADA", "jarak": "200M", "gaya": "GAYA DADA", "gender": "PUTRA", "tipe": "INDIVIDU"},
    110: {"lomba": "200M GAYA DADA", "jarak": "200M", "gaya": "GAYA DADA", "gender": "PUTRI", "tipe": "INDIVIDU"},
    111: {"lomba": "200M GAYA PUNGGUNG", "jarak": "200M", "gaya": "GAYA PUNGGUNG", "gender": "PUTRA", "tipe": "INDIVIDU"},
    112: {"lomba": "200M GAYA PUNGGUNG", "jarak": "200M", "gaya": "GAYA PUNGGUNG", "gender": "PUTRI", "tipe": "INDIVIDU"},
    113: {"lomba": "50M GAYA DADA", "jarak": "50M", "gaya": "GAYA DADA", "gender": "PUTRA", "tipe": "INDIVIDU"},
    114: {"lomba": "50M GAYA DADA", "jarak": "50M", "gaya": "GAYA DADA", "gender": "PUTRI", "tipe": "INDIVIDU"},
    115: {"lomba": "200M GAYA GANTI", "jarak": "200M", "gaya": "GAYA GANTI", "gender": "PUTRA", "tipe": "INDIVIDU"},
    116: {"lomba": "200M GAYA GANTI", "jarak": "200M", "gaya": "GAYA GANTI", "gender": "PUTRI", "tipe": "INDIVIDU"},
    117: {"lomba": "50M GAYA KUPU-KUPU", "jarak": "50M", "gaya": "GAYA KUPU-KUPU", "gender": "PUTRA", "tipe": "INDIVIDU"},
    118: {"lomba": "50M GAYA KUPU-KUPU", "jarak": "50M", "gaya": "GAYA KUPU-KUPU", "gender": "PUTRI", "tipe": "INDIVIDU"},
    119: {"lomba": "50M GAYA PUNGGUNG", "jarak": "50M", "gaya": "GAYA PUNGGUNG", "gender": "PUTRA", "tipe": "INDIVIDU"},
    120: {"lomba": "50M GAYA PUNGGUNG", "jarak": "50M", "gaya": "GAYA PUNGGUNG", "gender": "PUTRI", "tipe": "INDIVIDU"},
    121: {"lomba": "100M GAYA KUPU-KUPU", "jarak": "100M", "gaya": "GAYA KUPU-KUPU", "gender": "PUTRA", "tipe": "INDIVIDU"},
    122: {"lomba": "100M GAYA KUPU-KUPU", "jarak": "100M", "gaya": "GAYA KUPU-KUPU", "gender": "PUTRI", "tipe": "INDIVIDU"},
    123: {"lomba": "50M GAYA BEBAS", "jarak": "50M", "gaya": "GAYA BEBAS", "gender": "PUTRA", "tipe": "INDIVIDU"},
    124: {"lomba": "50M GAYA BEBAS", "jarak": "50M", "gaya": "GAYA BEBAS", "gender": "PUTRI", "tipe": "INDIVIDU"},
    125: {"lomba": "50M 4 X 50 M ESTAFET GAYA BEBAS", "jarak": "50M", "gaya": "4 X 50 M ESTAFET GAYA BEBAS", "gender": "CAMPURAN", "tipe": "ESTAFET"},
    126: {"lomba": "50M 4 X 50 M ESTAFET GAYA GANTI", "jarak": "50M", "gaya": "4 X 50 M ESTAFET GAYA GANTI", "gender": "CAMPURAN", "tipe": "ESTAFET"},
}


# ============================================================
# HELPER
# ============================================================

TIME_PATTERN = r"\b\d{2}:\d{2}:\d{2}\b"
AGE_PATTERN = r"\b\d{1,2}\b"


def clean_spaces(text):
    if text is None:
        return ""
    return re.sub(r"\s+", " ", str(text).strip())


def upper(text):
    return clean_spaces(str(text).upper())


def is_comment(line):
    return line.strip().startswith("#")


def parse_event(line):
    match = re.match(r"^(\d+)\s+", line.strip())
    if not match:
        return None

    event_no = int(match.group(1))
    if event_no not in EVENTS:
        return None

    event_data = EVENTS[event_no].copy()
    if "tipe" not in event_data:
        event_data["tipe"] = "ESTAFET" if event_no >= 125 else "INDIVIDU"

    return {
        "no_event": event_no,
        **event_data,
    }


def parse_heat(line):
    match = re.match(r"^HEAT\s+(\d+)", line.strip(), re.IGNORECASE)
    if not match:
        return None
    return int(match.group(1))


def extract_time(line):
    match = re.search(TIME_PATTERN, line)
    return match.group(0) if match else ""


def extract_nt(line):
    return "NT" if re.search(r"\bNT\b", upper(line)) else ""


def extract_seed_value(line):
    time = extract_time(line)
    return time if time else extract_nt(line)


def remove_seed_value(line):
    text = re.sub(TIME_PATTERN, "", line)
    text = re.sub(r"\bNT\b", "", text, flags=re.IGNORECASE)
    return clean_spaces(text)


def extract_age(text):
    if not text:
        return ""
    match = re.search(rf"({AGE_PATTERN})\s*$", text.strip())
    if not match:
        return ""
    age = match.group(1)
    try:
        value = int(age)
        if 1 <= value <= 99:
            return age
    except ValueError:
        pass
    return ""


def remove_age(text):
    text = clean_spaces(text)
    age = extract_age(text)
    if not age:
        return text
    return clean_spaces(re.sub(rf"\s+{re.escape(age)}$", "", text))


SCHOOL_PREFIXES = (
    "UNIVERSITAS ", "UNIVERSITAS", "UIN ", "INSTITUT ", "POLITEKNIK ", "AKADEMI ",
    "SMA ", "SMAN ", "SMK ", "SMKN ", "SMP ", "SMPN ", "SD ", "SDN ",
    "MA ", "MAN ", "MAS ", "MADRASAH ALIYAH ", "MADRASAH ALIYAH NEGERI ",
    "MTS ", "MTSN ", "MADRASAH TSANAWIYAH ",
    "MI ", "MIN ", "PESANTREN ",
    "PONDOK PESANTREN ", "SEKOLAH TINGGI ", "PKBM ", "UGM ", "UNESA ",
    "UNY ", "UNNES ", "UNPAD ", "UNDIP ", "UNAIR ", "UI ", "IPB ", "ITS ", "AKPOL ",
)


def looks_like_school(text):
    return upper(text).startswith(SCHOOL_PREFIXES)


def get_category(school):
    school = upper(school)
    school_prefixes = (
        "SMA ", "SMAN ", "SMK ", "SMKN ", "SMP ", "SMPN ", "SD ", "SDN ",
        "MA ", "MAN ", "MAS ", "MADRASAH ALIYAH",
        "MTS ", "MTSN ", "MADRASAH TSANAWIYAH",
        "MI ", "MIN ", "PKBM ",
    )
    return "SMA" if school.startswith(school_prefixes) else "PT"


def is_source_header(line):
    text = upper(line)
    return "NAMA ATLET" in text or "INSTITUSI" in text or "SEED TIME" in text


# ============================================================
# TEAM (RAW TEAM NAME DITANGKAP UTUH)
# ============================================================

def parse_team_header(line):
    text = clean_spaces(line)
    if not text.upper().startswith("TEAM "):
        return None

    content = clean_spaces(text[5:])
    seed_time = extract_seed_value(content)
    team_name = remove_seed_value(content) if seed_time else content

    return {
        "team_name": upper(team_name),  # Contoh: "UNIVERSITAS NEGERI JAKARTA TIM-3"
        "seed_time": upper(seed_time),  # Contoh: "NT"
    }


# ============================================================
# PARSE PESERTA INDIVIDU
# ============================================================

def parse_individual_participant(lines, index, event, heat, warnings):
    line = lines[index].strip()
    match = re.match(r"^(\d+)\s+(.+)$", line)
    if not match:
        return None, index + 1

    lane = match.group(1)
    raw_name = match.group(2)
    name = upper(raw_name)
    school, age, seed_time = "", "", ""
    j = index + 1

    # Inline check
    inline_seed = extract_seed_value(raw_name)
    if inline_seed:
        before_seed = remove_seed_value(raw_name)
        age = extract_age(before_seed)
        before_school = remove_age(before_seed) if age else before_seed

        found = None
        for prefix in SCHOOL_PREFIXES:
            position = before_school.upper().find(prefix)
            if position > 0 and (found is None or position < found):
                found = position

        if found is not None:
            name = upper(before_school[:found])
            school = upper(before_school[found:])
        seed_time = upper(inline_seed)

    # Multi-line check (Baris 1 = Sekolah + Umur, Baris 2 = Seed Time)
    if not seed_time and j < len(lines):
        current = lines[j].strip()
        seed_value = extract_seed_value(current)
        if seed_value:
            before_seed = remove_seed_value(current)
            age = extract_age(before_seed)
            school = upper(remove_age(before_seed) if age else before_seed)
            seed_time = upper(seed_value)
            j += 1

    # Multi-line check (Baris 1 = Sekolah, Baris 2 = Umur, Baris 3 = Seed Time)
    if not seed_time and j + 2 < len(lines):
        p_school, p_age, p_time = lines[j].strip(), lines[j + 1].strip(), lines[j + 2].strip()
        if looks_like_school(p_school) and re.fullmatch(AGE_PATTERN, p_age) and extract_seed_value(p_time):
            school, age, seed_time = upper(p_school), p_age, upper(extract_seed_value(p_time))
            j += 3

    # Multi-line check (Baris 1 = Sekolah, Baris 2 = Seed Time)
    if not seed_time and j + 1 < len(lines):
        p_school, p_seed = lines[j].strip(), lines[j + 1].strip()
        if looks_like_school(p_school) and extract_seed_value(p_seed):
            school = upper(p_school)
            age = extract_age(p_school) or age
            if age:
                school = upper(remove_age(p_school))
            seed_time = upper(extract_seed_value(p_seed))
            j += 2

    if not school:
        warnings.append(f"BARIS {index + 1}: NAMA SEKOLAH TIDAK TERDETEKSI | {name}")
    if not age:
        warnings.append(f"BARIS {index + 1}: UMUR TIDAK TERDETEKSI | {name}")
    if not seed_time:
        warnings.append(f"BARIS {index + 1}: SEED TIME TIDAK TERDETEKSI | {name}")

    record = {
        "No": "",
        "No Event": event["no_event"],
        "Lomba": upper(event["lomba"]),
        "Jarak": upper(event["jarak"]),
        "Gaya": upper(event["gaya"]),
        "Kategori": get_category(school),
        "Jenis Kelamin": upper(event["gender"]),
        "Heat": heat if heat is not None else "",
        "Lane": lane,
        "No Tim": "",
        "Nama Atlet": name,
        "Umur": upper(age),
        "Nama Sekolah": upper(school),
        "Seed Time": upper(seed_time),
        "Finish Time": "",
        "Rank": "",
        "Status": "",
        "_source_line": index + 1,
    }
    return record, j


# ============================================================
# PARSE PESERTA ESTAFET (NAMA TIM = NAMA RAW DI BARIS TEAM)
# ============================================================

def parse_relay_participant(lines, index, event, current_heat, team_context, warnings):
    line = lines[index].strip()
    match = re.match(r"^(\d+)\s+(.+)$", line)
    if not match:
        return None, index + 1

    raw_no_urut = match.group(1)
    name = upper(match.group(2))
    school, age = "", ""
    j = index + 1

    if j < len(lines):
        school_line = lines[j].strip()
        if looks_like_school(school_line):
            school = upper(school_line)
            age = extract_age(school_line)
            if age:
                school = upper(remove_age(school_line))
            j += 1

    if school and not age and j < len(lines):
        possible_age = lines[j].strip()
        if re.fullmatch(AGE_PATTERN, possible_age):
            age = possible_age
            j += 1

    # Ambil nama tim resmi langsung dari raw TEAM
    raw_team_name = team_context.get("team_name", "") if team_context else ""

    if not school and raw_team_name:
        # Fallback jika baris sekolah atlet kosong: ambil basis sekolah dari nama tim
        school_from_team = re.sub(r"\s+TIM-\d+\s*$", "", raw_team_name, flags=re.IGNORECASE)
        school = upper(clean_spaces(school_from_team))

    seed_time = upper(team_context.get("seed_time", "")) if team_context else ""

    if not school:
        warnings.append(f"BARIS {index + 1}: NAMA SEKOLAH TIDAK TERDETEKSI | {name}")
    if not age:
        warnings.append(f"BARIS {index + 1}: UMUR TIDAK TERDETEKSI | {name}")
    if not seed_time:
        warnings.append(f"BARIS {index + 1}: SEED TIME ESTAFET TIDAK TERDETEKSI | {name}")

    record = {
        "No": "",
        "No Event": event["no_event"],
        "Lomba": upper(event["lomba"]),
        "Jarak": upper(event["jarak"]),
        "Gaya": upper(event["gaya"]),
        "Kategori": get_category(school or raw_team_name),
        "Jenis Kelamin": upper(event["gender"]),
        "Heat": team_context.get("heat", current_heat) if team_context else current_heat,
        "Lane": "",
        "No Tim": raw_team_name,  # Mengikuti nama tim di raw secara utuh
        "Nama Atlet": name,
        "Umur": upper(age),
        "Nama Sekolah": upper(school),
        "Seed Time": seed_time,
        "Finish Time": "",
        "Rank": "",
        "Status": "",
        "_source_line": index + 1,
    }
    return record, j


# ============================================================
# VALIDASI RELAY
# ============================================================

def validate_relay_groups(records, warnings):
    groups = {}

    for record in records:
        event_no = record["No Event"]
        if event_no < 125:
            continue

        key = (
            event_no,
            record["Heat"],
            record["No Tim"],
        )
        groups.setdefault(key, []).append(record)

    for key, members in groups.items():
        event_no, heat, no_tim = key
        count = len(members)
        if count != 4:
            source_line = members[0].get("_source_line", 0)
            warnings.append(
                f"BARIS {source_line}: "
                f"ESTAFET TIDAK 4 ATLET | "
                f"EVENT={event_no} | "
                f"HEAT={heat} | "
                f"TIM={no_tim} | "
                f"JUMLAH={count}"
            )

    return groups


# ============================================================
# PARSE FILE
# ============================================================

def parse_file(lines):
    records = []
    warnings = []

    current_event = None
    current_heat = None
    current_team = None

    i = 0

    while i < len(lines):
        line = lines[i].strip()

        if not line or is_comment(line):
            i += 1
            continue

        # EVENT
        event = parse_event(line)
        if event is not None:
            current_event = event
            current_heat = None
            current_team = None
            i += 1
            continue

        # TEAM
        team = parse_team_header(line)
        if team is not None:
            team["heat"] = current_heat
            current_team = team
            i += 1
            continue

        # HEAT
        heat = parse_heat(line)
        if heat is not None:
            if current_heat != heat:
                current_heat = heat
                current_team = None
            i += 1
            continue

        # HEADER
        if is_source_header(line):
            i += 1
            continue

        if current_event is None:
            warnings.append(f"BARIS {i + 1}: DATA DI LUAR EVENT | {upper(line)}")
            i += 1
            continue

        if current_event.get("tipe") != "ESTAFET" and current_team is not None:
            current_team = None

        # PESERTA
        if re.match(r"^\d+\s+.+", line):
            if current_event.get("tipe") == "ESTAFET":
                record, next_index = parse_relay_participant(
                    lines, i, current_event, current_heat, current_team, warnings
                )
            else:
                record, next_index = parse_individual_participant(
                    lines, i, current_event, current_heat, warnings
                )

            if record is not None:
                records.append(record)
                i = next_index
                continue

        warnings.append(f"BARIS {i + 1}: TIDAK TERPARSING | {upper(line)}")
        i += 1

    for number, record in enumerate(records, start=1):
        record["No"] = number

    validate_relay_groups(records, warnings)
    return records, warnings


# ============================================================
# WRITE TSV
# ============================================================

def write_tsv(records, warnings):
    with open(OUTPUT_FILE, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(
            f,
            fieldnames=HEADERS,
            delimiter="\t",
            lineterminator="\n",
            extrasaction="ignore",
        )
        writer.writeheader()
        writer.writerows(records)

        if warnings:
            f.write("\n# ============================================================\n")
            f.write("# WARNING - PERLU CEK MANUAL\n")
            f.write("# ============================================================\n")
            for warning in warnings:
                f.write(f"# {warning}\n")


# ============================================================
# STATISTIK
# ============================================================

def print_statistics(records, warnings):
    individual_count = sum(1 for record in records if record["No Event"] <= 124)
    relay_count = sum(1 for record in records if record["No Event"] >= 125)
    events_found = sorted(set(record["No Event"] for record in records))
    heats_found = sorted(set(record["Heat"] for record in records if record["Heat"] != ""))

    relay_groups = {}
    for record in records:
        if record["No Event"] < 125:
            continue
        key = (record["No Event"], record["Heat"], record["No Tim"])
        relay_groups.setdefault(key, 0)
        relay_groups[key] += 1

    print()
    print("=" * 70)
    print("STATISTIK")
    print("=" * 70)
    print(f"Total baris     : {len(records)}")
    print(f"Atlet individu  : {individual_count}")
    print(f"Atlet estafet   : {relay_count}")
    print(f"Jumlah event    : {len(events_found)}")
    print(f"Heat ditemukan  : {len(heats_found)}")
    print(f"Tim estafet     : {len(relay_groups)}")
    print(f"Warning         : {len(warnings)}")

    if events_found:
        print("\nEvent:")
        for event_no in events_found:
            event = EVENTS.get(event_no, {})
            print(f"  - {event_no}: {event.get('lomba', '')}")

    if warnings:
        print("\n" + "=" * 70)
        print("WARNING")
        print("=" * 70)
        for warning in warnings:
            print(warning)
    else:
        print("\nTidak ada warning.")


# ============================================================
# MAIN
# ============================================================

def main():
    print("\n" + "=" * 70)
    print("V3 - PARSING NORMALIZED RAW DATA")
    print("=" * 70 + "\n")
    print(f"Input  : {INPUT_FILE}")
    print(f"Output : {OUTPUT_FILE}")

    try:
        with open(INPUT_FILE, "r", encoding="utf-8-sig") as f:
            lines = f.readlines()
    except FileNotFoundError:
        print(f"\nERROR: v2.txt tidak ditemukan.\nLokasi: {INPUT_FILE}")
        return

    records, warnings = parse_file(lines)
    write_tsv(records, warnings)
    print_statistics(records, warnings)
    print("\n" + "=" * 70 + f"\nBerhasil membuat: {OUTPUT_FILE}\n" + "=" * 70 + "\n")


if __name__ == "__main__":
    main()