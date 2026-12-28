# ============================================================
# V4 - STATISTIK HASIL LOMBA RENANG
#
# INPUT:
#     raw.txt
#
# FORMAT RAW:
#
#     ACARA 101                         29 AGUSTUS 2026
#     200M GAYA BEBAS PUTRA
#
#                                      SERI 1
#     LN  NAMA ATLET   UMUR   JENJANG   NAMA SEKOLAH ...
#     1   ...
#     2   ...
#
#                                      SERI 2
#     LN  NAMA ATLET   ...
#
#
# OUTPUT:
#     statistik ringkasan.txt
#     statistik atlet.txt
#     statistik instansi.txt
#     statistik event.txt
#     statistik waktu.txt
#     statistik detail instansi.txt
#     statistik detail atlet.txt
#     statistik warning.txt
#
# ============================================================


import os
import re
from collections import defaultdict

# ============================================================
# KONFIGURASI FILE
# ============================================================

BASE_DIR = r"/mnt/shared/Hub/Workspace/Projects/Completed/Buku Hasil"

INPUT_FILE = os.path.join(
    BASE_DIR,
    "bukuhasil.txt",
)

OUTPUT_RINGKASAN = os.path.join(
    BASE_DIR,
    "statistik ringkasan.txt",
)

OUTPUT_ATLET = os.path.join(
    BASE_DIR,
    "statistik atlet.txt",
)

OUTPUT_INSTANSI = os.path.join(
    BASE_DIR,
    "statistik instansi.txt",
)

OUTPUT_EVENT = os.path.join(
    BASE_DIR,
    "statistik event.txt",
)

OUTPUT_WAKTU = os.path.join(
    BASE_DIR,
    "statistik waktu.txt",
)

OUTPUT_DETAIL_INSTANSI = os.path.join(
    BASE_DIR,
    "statistik detail instansi.txt",
)

OUTPUT_DETAIL_ATLET = os.path.join(
    BASE_DIR,
    "statistik detail atlet.txt",
)

OUTPUT_WARNING = os.path.join(
    BASE_DIR,
    "statistik warning.txt",
)


# ============================================================
# KONFIGURASI
# ============================================================

TOP_N = 50


# ============================================================
# HELPER
# ============================================================


def clean_spaces(text):

    return re.sub(
        r"\s+",
        " ",
        text.strip(),
    )


def normalize_key(text):

    return clean_spaces(text).casefold()


def format_number(value):

    return f"{value:,}".replace(
        ",",
        ".",
    )


def separator():

    return "=" * 90


def small_separator():

    return "-" * 90


def write_file(
    filename,
    lines,
):

    with open(
        filename,
        "w",
        encoding="utf-8",
        newline="\n",
    ) as f:
        f.write("\n".join(lines))

        f.write("\n")


# ============================================================
# TIME
# ============================================================


def time_to_seconds(value):
    """
    Konversi:

        02:25.06
        2:25.06

    menjadi detik.

    Contoh:

        2:25.06
        = 145.06 detik
    """

    if not value:
        return None

    value = value.strip().upper()

    if value == "NT":
        return None

    match = re.match(
        r"^(\d{1,2}):(\d{2})\.(\d{2})$",
        value,
    )

    if not match:
        return None

    minutes = int(match.group(1))

    seconds = int(match.group(2))

    hundredths = int(match.group(3))

    return minutes * 60 + seconds + hundredths / 100


def seconds_to_time(seconds):

    if seconds is None:
        return "NT"

    minutes = int(seconds // 60)

    remainder = seconds - minutes * 60

    return f"{minutes:02d}:{remainder:05.2f}"


# ============================================================
# PARSE ACARA
# ============================================================


def parse_event_header(line):
    """
    Contoh:

        ACARA 101    29 AGUSTUS 2026
    """

    text = clean_spaces(line)

    match = re.match(
        r"^ACARA\s+(\d+)(?:\s+(.+))?$",
        text,
        re.IGNORECASE,
    )

    if not match:
        return None

    event_no = int(match.group(1))

    date = ""

    if match.group(2):
        date = match.group(2).strip()

    return {
        "event_no": event_no,
        "date": date,
    }


# ============================================================
# PARSE NAMA EVENT
# ============================================================


def parse_event_name(line):
    """
    Contoh:

        200M GAYA BEBAS PUTRA

    """

    text = clean_spaces(line)

    if not text:
        return None

    # Jangan dianggap nama event kalau:
    # - ACARA
    # - SERI
    # - header tabel

    if re.match(
        r"^ACARA\s+\d+",
        text,
        re.IGNORECASE,
    ):
        return None

    if re.match(
        r"^SERI\s+\d+",
        text,
        re.IGNORECASE,
    ):
        return None

    if re.match(
        r"^LN\s+NAMA",
        text,
        re.IGNORECASE,
    ):
        return None

    # Event renang umumnya mengandung:
    # M / GAYA / PUTRA / PUTRI

    if not re.search(
        r"\b(PUTRA|PUTRI|CAMPURAN)\b",
        text,
        re.IGNORECASE,
    ):
        return None

    return text.upper()


# ============================================================
# PARSE SERI
# ============================================================


def parse_series(line):
    """
    Contoh:

        SERI 1
        SERI 2
    """

    text = clean_spaces(line)

    match = re.match(
        r"^SERI\s+(\d+)",
        text,
        re.IGNORECASE,
    )

    if not match:
        return None

    return int(match.group(1))


# ============================================================
# PARSE PESERTA
# ============================================================


def parse_participant_line(line):
    """
    Format raw:

    3   ALOYSIUS FREDERICK CLYTON AGUNG
        15
        SMA SEDERAJAT
        SMA KOLESE DE BRITTO
        02:25.06
        2:33.45
        2
        NO

    Setelah split whitespace:
        [0] LN
        [1] NAMA
        [2] UMUR
        [3] JENJANG
        [4] SEKOLAH
        [5] SEED
        [6] FINISH
        [7] RANK
        [8] STATUS

    """

    # Tab sangat penting karena raw berasal dari spreadsheet.
    # Tetapi tetap dibuat fleksibel terhadap whitespace.

    columns = line.rstrip("\n").split("\t")

    # --------------------------------------------------------
    # FORMAT TAB NORMAL
    # --------------------------------------------------------

    if len(columns) >= 8:
        number = columns[0].strip()

        if not number.isdigit():
            return None

        name = columns[1].strip()

        if not name or name.upper() == "<KOSONG>":
            return None

        age = columns[2].strip()

        level = columns[3].strip()

        school = columns[5].strip()

        seed_time = columns[6].strip()

        finish_time = columns[7].strip()

        rank = columns[8].strip() if len(columns) > 8 else ""

        status = columns[9].strip() if len(columns) > 9 else ""

        return {
            "number": number,
            "name": name,
            "age": age,
            "level": level,
            "school": school,
            "seed_time": seed_time,
            "finish_time": finish_time,
            "rank": rank,
            "status": status,
        }

    # --------------------------------------------------------
    # FALLBACK
    #
    # Kalau file sudah kehilangan TAB dan berubah menjadi
    # whitespace biasa, coba parser regex.
    # --------------------------------------------------------

    text = clean_spaces(line)

    match = re.match(
        r"^(\d+)\s+"
        r"(.+?)\s+"
        r"(\d{1,2})\s+"
        r"(.+?)\s+"
        r"(.+?)\s+"
        r"(NT|\d{1,2}:\d{2}\.\d{2})\s+"
        r"(NT|\d{1,2}:\d{2}\.\d{2})\s+"
        r"(\d+|-)\s+"
        r"(\S+)$",
        text,
        re.IGNORECASE,
    )

    if not match:
        return None

    number = match.group(1)

    name = match.group(2).strip()

    if not name or name.upper() == "<KOSONG>":
        return None

    return {
        "number": number,
        "name": name,
        "age": match.group(3),
        "level": match.group(4).strip(),
        "school": match.group(5).strip(),
        "seed_time": match.group(6),
        "finish_time": match.group(7),
        "rank": match.group(8),
        "status": match.group(9),
    }


# ============================================================
# PARSE RAW
# ============================================================


def parse_raw(lines):

    records = []

    warnings = []

    current_event_no = None
    current_event_name = ""
    current_date = ""
    current_series = None

    i = 0

    while i < len(lines):
        raw_line = lines[i]

        line = raw_line.strip()

        # ----------------------------------------------------
        # KOSONG
        # ----------------------------------------------------

        if not line:
            i += 1

            continue

        # ----------------------------------------------------
        # ACARA
        # ----------------------------------------------------

        event = parse_event_header(raw_line)

        if event:
            current_event_no = event["event_no"]

            current_date = event["date"]

            current_event_name = ""

            current_series = None

            i += 1

            continue

        # ----------------------------------------------------
        # NAMA EVENT
        # ----------------------------------------------------

        event_name = parse_event_name(raw_line)

        if event_name and current_event_no is not None:
            current_event_name = event_name

            i += 1

            continue

        # ----------------------------------------------------
        # SERI
        # ----------------------------------------------------

        series = parse_series(raw_line)

        if series is not None:
            current_series = series

            i += 1

            continue

        # ----------------------------------------------------
        # HEADER TABEL
        # ----------------------------------------------------

        if re.match(
            r"^LN\s+NAMA",
            line,
            re.IGNORECASE,
        ):
            i += 1

            continue

        # ----------------------------------------------------
        # PESERTA
        # ----------------------------------------------------

        participant = parse_participant_line(raw_line)

        if participant:
            if current_event_no is None:
                warnings.append(
                    f"Baris {i + 1}: peserta ditemukan sebelum ACARA | {line}"
                )

                i += 1

                continue

            if not current_event_name:
                warnings.append(
                    f"Baris {i + 1}: peserta ditemukan tanpa nama event | {line}"
                )

                i += 1

                continue

            if current_series is None:
                warnings.append(f"Baris {i + 1}: peserta ditemukan tanpa SERI | {line}")

                i += 1

                continue

            participant["event_no"] = current_event_no

            participant["event_name"] = current_event_name

            participant["date"] = current_date

            participant["series"] = current_series

            participant["seed_seconds"] = time_to_seconds(participant["seed_time"])

            participant["finish_seconds"] = time_to_seconds(participant["finish_time"])

            records.append(participant)

            i += 1

            continue

        # ----------------------------------------------------
        # BARIS LAIN
        #
        # Jangan langsung warning untuk semua whitespace,
        # karena raw Excel sering mempunyai baris dekoratif.
        # ----------------------------------------------------

        # Kalau baris terlihat seperti kandidat peserta,
        # tetapi gagal diparse, warning.
        if re.match(
            r"^\d+\s+",
            line,
        ):
            warnings.append(f"Baris {i + 1}: format peserta tidak dikenali | {line}")

        i += 1

    return records, warnings


# ============================================================
# STATISTICS
# ============================================================


def build_statistics(records):

    stats = {
        "records": records,
        "events": {},
        "series": set(),
        "athletes": {},
        "schools": {},
        "event_school": defaultdict(lambda: defaultdict(set)),
        "event_athlete": defaultdict(set),
        "school_event": defaultdict(lambda: defaultdict(set)),
        "athlete_records": defaultdict(list),
        "total_entry": len(records),
        "finish_times": [],
        "seed_times": [],
    }

    # ========================================================
    # LOOP
    # ========================================================

    for record in records:
        event_no = record["event_no"]

        event_name = record["event_name"]

        series = record["series"]

        name = record["name"]

        school = record["school"]

        school_key = normalize_key(school)

        athlete_key = (
            normalize_key(name),
            school_key,
        )

        # ----------------------------------------------------
        # EVENT
        # ----------------------------------------------------

        if event_no not in stats["events"]:
            stats["events"][event_no] = {
                "event_no": event_no,
                "name": event_name,
                "date": record["date"],
                "athletes": set(),
                "schools": set(),
                "series": set(),
                "entries": 0,
            }

        event = stats["events"][event_no]

        event["athletes"].add(athlete_key)

        event["schools"].add(school_key)

        event["series"].add(series)

        event["entries"] += 1

        stats["series"].add(
            (
                event_no,
                series,
            )
        )

        # ----------------------------------------------------
        # EVENT - SCHOOL
        # ----------------------------------------------------

        stats["event_school"][event_no][school_key].add(athlete_key)

        # ----------------------------------------------------
        # EVENT - ATHLETE
        # ----------------------------------------------------

        stats["event_athlete"][event_no].add(athlete_key)

        # ----------------------------------------------------
        # SCHOOL
        # ----------------------------------------------------

        if school_key not in stats["schools"]:
            stats["schools"][school_key] = {
                "name": school,
                "athletes": set(),
                "entries": 0,
                "events": set(),
            }

        school_data = stats["schools"][school_key]

        school_data["athletes"].add(athlete_key)

        school_data["entries"] += 1

        school_data["events"].add(event_no)

        stats["school_event"][school_key][event_no].add(athlete_key)

        # ----------------------------------------------------
        # ATHLETE
        # ----------------------------------------------------

        if athlete_key not in stats["athletes"]:
            stats["athletes"][athlete_key] = {
                "name": name,
                "school": school,
                "ages": set(),
                "levels": set(),
                "events": set(),
                "entries": 0,
            }

        athlete = stats["athletes"][athlete_key]

        if record["age"]:
            athlete["ages"].add(record["age"])

        if record["level"]:
            athlete["levels"].add(record["level"])

        athlete["events"].add(event_no)

        athlete["entries"] += 1

        stats["athlete_records"][athlete_key].append(record)

        # ----------------------------------------------------
        # TIME
        # ----------------------------------------------------

        if record["seed_seconds"] is not None:
            stats["seed_times"].append(record["seed_seconds"])

        if record["finish_seconds"] is not None:
            stats["finish_times"].append(record["finish_seconds"])

    return stats


# ============================================================
# SORT ATHLETES
# ============================================================


def sorted_athletes(stats):

    result = []

    for key, data in stats["athletes"].items():
        result.append(
            {
                "key": key,
                "name": data["name"],
                "school": data["school"],
                "age": ", ".join(sorted(data["ages"])),
                "level": ", ".join(sorted(data["levels"])),
                "events": len(data["events"]),
                "entries": data["entries"],
            }
        )

    result.sort(
        key=lambda x: (
            -x["events"],
            -x["entries"],
            x["name"].casefold(),
            x["school"].casefold(),
        )
    )

    return result


# ============================================================
# SORT SCHOOL
# ============================================================


def sorted_schools_by_athletes(stats):

    result = []

    for key, data in stats["schools"].items():
        result.append(
            {
                "key": key,
                "name": data["name"],
                "athletes": len(data["athletes"]),
                "entries": data["entries"],
                "events": len(data["events"]),
            }
        )

    result.sort(
        key=lambda x: (
            -x["athletes"],
            -x["entries"],
            -x["events"],
            x["name"].casefold(),
        )
    )

    return result


def sorted_schools_by_entries(stats):

    result = sorted_schools_by_athletes(stats)

    result.sort(
        key=lambda x: (
            -x["entries"],
            -x["athletes"],
            -x["events"],
            x["name"].casefold(),
        )
    )

    return result


# ============================================================
# SORT EVENTS
# ============================================================


def sorted_events_by_athletes(stats):

    result = []

    for event_no, data in stats["events"].items():
        result.append(
            {
                "event_no": event_no,
                "name": data["name"],
                "date": data["date"],
                "athletes": len(data["athletes"]),
                "schools": len(data["schools"]),
                "series": len(data["series"]),
                "entries": data["entries"],
            }
        )

    result.sort(
        key=lambda x: (
            -x["athletes"],
            -x["schools"],
            -x["entries"],
            x["event_no"],
        )
    )

    return result


def sorted_events_by_schools(stats):

    result = sorted_events_by_athletes(stats)

    result.sort(
        key=lambda x: (
            -x["schools"],
            -x["athletes"],
            -x["entries"],
            x["event_no"],
        )
    )

    return result


# ============================================================
# FILE 1
# RINGKASAN
# ============================================================


def generate_ringkasan(stats):

    output = []

    output.append("# STATISTIK - RINGKASAN")

    output.append("")

    output.append(separator())

    output.append("RINGKASAN KESELURUHAN")

    output.append(separator())

    output.append(f"Total event       : {format_number(len(stats['events']))}")

    output.append(f"Total seri        : {format_number(len(stats['series']))}")

    output.append(f"Total instansi    : {format_number(len(stats['schools']))}")

    output.append(f"Total atlet unik  : {format_number(len(stats['athletes']))}")

    output.append(f"Total entry       : {format_number(stats['total_entry'])}")

    output.append("")

    output.append(separator())

    output.append("DEFINISI")

    output.append(separator())

    output.append("Atlet unik = kombinasi NAMA + INSTANSI.")

    output.append("Entry = satu keikutsertaan atlet pada satu event.")

    output.append("Seri = satu kelompok lomba di dalam event.")

    output.append(
        "Atlet yang mengikuti beberapa event tetap dihitung "
        "satu atlet unik selama NAMA + INSTANSI sama."
    )

    output.append("")

    return output


# ============================================================
# FILE 2
# ATLET
# ============================================================


def generate_atlet(stats):

    output = []

    output.append("# STATISTIK - ATLET")

    output.append("")

    athletes = sorted_athletes(stats)

    # --------------------------------------------------------
    # TOP ATLET
    # --------------------------------------------------------

    output.append(separator())

    output.append(f"TOP {TOP_N} ATLET - JUMLAH NOMOR")

    output.append(separator())

    for rank, athlete in enumerate(
        athletes[:TOP_N],
        start=1,
    ):
        output.append(
            f"{rank:>3}. "
            f"{athlete['name']} | "
            f"{athlete['school']} | "
            f"{athlete['events']} nomor | "
            f"{athlete['entries']} entry"
        )

    output.append("")

    # --------------------------------------------------------
    # SEMUA ATLET
    # --------------------------------------------------------

    output.append(separator())

    output.append("SEMUA ATLET")

    output.append(separator())

    for rank, athlete in enumerate(
        athletes,
        start=1,
    ):
        output.append(
            f"{rank:>4}. "
            f"{athlete['name']} | "
            f"{athlete['school']} | "
            f"Umur: {athlete['age']} | "
            f"Jenjang: {athlete['level']} | "
            f"{athlete['events']} nomor | "
            f"{athlete['entries']} entry"
        )

    output.append("")

    return output


# ============================================================
# FILE 3
# INSTANSI
# ============================================================


def generate_instansi(stats):

    output = []

    output.append("# STATISTIK - INSTANSI")

    output.append("")

    # --------------------------------------------------------
    # JUMLAH ATLET
    # --------------------------------------------------------

    output.append(separator())

    output.append(f"TOP {TOP_N} INSTANSI - JUMLAH ATLET")

    output.append(separator())

    schools = sorted_schools_by_athletes(stats)

    for rank, school in enumerate(
        schools[:TOP_N],
        start=1,
    ):
        output.append(
            f"{rank:>3}. "
            f"{school['name']} | "
            f"{school['athletes']} atlet | "
            f"{school['entries']} entry | "
            f"{school['events']} event"
        )

    output.append("")

    # --------------------------------------------------------
    # JUMLAH ENTRY
    # --------------------------------------------------------

    output.append(separator())

    output.append(f"TOP {TOP_N} INSTANSI - JUMLAH ENTRY")

    output.append(separator())

    schools = sorted_schools_by_entries(stats)

    for rank, school in enumerate(
        schools[:TOP_N],
        start=1,
    ):
        output.append(
            f"{rank:>3}. "
            f"{school['name']} | "
            f"{school['entries']} entry | "
            f"{school['athletes']} atlet | "
            f"{school['events']} event"
        )

    output.append("")

    # --------------------------------------------------------
    # SEMUA INSTANSI
    # --------------------------------------------------------

    output.append(separator())

    output.append("SEMUA INSTANSI")

    output.append(separator())

    schools = sorted(stats["schools"].items(), key=lambda x: x[1]["name"].casefold())

    for rank, (
        school_key,
        data,
    ) in enumerate(
        schools,
        start=1,
    ):
        output.append(
            f"{rank:>4}. "
            f"{data['name']} | "
            f"{len(data['athletes'])} atlet | "
            f"{data['entries']} entry | "
            f"{len(data['events'])} event"
        )

    output.append("")

    return output


# ============================================================
# FILE 4
# EVENT
# ============================================================


def generate_event(stats):

    output = []

    output.append("# STATISTIK - EVENT")

    output.append("")

    # --------------------------------------------------------
    # TOP EVENT - ATLET
    # --------------------------------------------------------

    output.append(separator())

    output.append(f"TOP {TOP_N} EVENT - JUMLAH ATLET")

    output.append(separator())

    events = sorted_events_by_athletes(stats)

    for rank, event in enumerate(
        events[:TOP_N],
        start=1,
    ):
        output.append(f"{rank:>3}. ACARA {event['event_no']} - {event['name']}")

        output.append(f"     Tanggal  : {event['date']}")

        output.append(f"     Atlet    : {event['athletes']}")

        output.append(f"     Instansi : {event['schools']}")

        output.append(f"     Seri     : {event['series']}")

        output.append(f"     Entry    : {event['entries']}")

        output.append("")

    # --------------------------------------------------------
    # SEMUA EVENT
    # --------------------------------------------------------

    output.append(separator())

    output.append("SEMUA EVENT")

    output.append(separator())

    for event_no in sorted(stats["events"].keys()):
        data = stats["events"][event_no]

        output.append(f"ACARA {event_no} - {data['name']}")

        output.append(f"  Tanggal  : {data['date']}")

        output.append(f"  Atlet    : {len(data['athletes'])}")

        output.append(f"  Instansi : {len(data['schools'])}")

        output.append(f"  Seri     : {len(data['series'])}")

        output.append(f"  Entry    : {data['entries']}")

        output.append("")

    return output


# ============================================================
# FILE 5
# WAKTU
# ============================================================


def generate_waktu(stats):

    output = []

    output.append("# STATISTIK - WAKTU")

    output.append("")

    records = stats["records"]

    # --------------------------------------------------------
    # FINISH TIME
    # --------------------------------------------------------

    finish_records = [r for r in records if r["finish_seconds"] is not None]

    finish_records.sort(key=lambda r: r["finish_seconds"])

    output.append(separator())

    output.append("TOP WAKTU FINISH TERCEPAT")

    output.append(separator())

    for rank, record in enumerate(
        finish_records[:TOP_N],
        start=1,
    ):
        output.append(
            f"{rank:>3}. "
            f"{record['finish_time']} | "
            f"{record['name']} | "
            f"{record['school']} | "
            f"ACARA {record['event_no']} | "
            f"{record['event_name']} | "
            f"SERI {record['series']}"
        )

    output.append("")

    # --------------------------------------------------------
    # FINISH TERLAMBAT
    # --------------------------------------------------------

    output.append(separator())

    output.append(f"TOP {TOP_N} WAKTU FINISH TERLAMBAT")

    output.append(separator())

    for rank, record in enumerate(
        reversed(finish_records[-TOP_N:]),
        start=1,
    ):
        output.append(
            f"{rank:>3}. "
            f"{record['finish_time']} | "
            f"{record['name']} | "
            f"{record['school']} | "
            f"ACARA {record['event_no']} | "
            f"SERI {record['series']}"
        )

    output.append("")

    # --------------------------------------------------------
    # PERBANDINGAN SEED VS FINISH
    # --------------------------------------------------------

    output.append(separator())

    output.append("PERUBAHAN SEED TIME -> FINISH TIME")

    output.append(separator())

    improvements = []

    for record in records:
        seed = record["seed_seconds"]

        finish = record["finish_seconds"]

        if seed is None or finish is None:
            continue

        delta = finish - seed

        improvements.append(
            (
                delta,
                record,
            )
        )

    # delta negatif = finish lebih cepat
    improvements.sort(key=lambda x: x[0])

    for rank, (
        delta,
        record,
    ) in enumerate(
        improvements[:TOP_N],
        start=1,
    ):
        if delta < 0:
            label = "LEBIH CEPAT"

        elif delta > 0:
            label = "LEBIH LAMBAT"

        else:
            label = "SAMA"

        output.append(
            f"{rank:>3}. "
            f"{record['name']} | "
            f"{record['school']} | "
            f"Seed {record['seed_time']} | "
            f"Finish {record['finish_time']} | "
            f"Delta {delta:+.2f} detik | "
            f"{label}"
        )

    output.append("")

    # --------------------------------------------------------
    # STATISTIK TIME
    # --------------------------------------------------------

    output.append(separator())

    output.append("RINGKASAN WAKTU")

    output.append(separator())

    if finish_records:
        fastest = finish_records[0]

        slowest = finish_records[-1]

        average = sum(r["finish_seconds"] for r in finish_records) / len(finish_records)

        output.append(f"Finish time tersedia : {len(finish_records)}")

        output.append(
            f"Finish tercepat      : {fastest['finish_time']} | {fastest['name']}"
        )

        output.append(
            f"Finish terlambat     : {slowest['finish_time']} | {slowest['name']}"
        )

        output.append(f"Rata-rata finish     : {seconds_to_time(average)}")

    else:
        output.append("Tidak ada finish time valid.")

    output.append("")

    return output


# ============================================================
# FILE 6
# DETAIL INSTANSI
# ============================================================


def generate_detail_instansi(stats):

    output = []

    output.append("# STATISTIK - DETAIL INSTANSI")

    output.append("")

    output.append("Setiap instansi berisi:")

    output.append("- jumlah atlet unik")

    output.append("- jumlah entry")

    output.append("- jumlah event")

    output.append("- event yang diikuti")

    output.append("- daftar atlet")

    output.append("")

    output.append(separator())

    output.append("DETAIL INSTANSI")

    output.append(separator())

    schools = sorted(stats["schools"].items(), key=lambda x: x[1]["name"].casefold())

    for school_key, data in schools:
        output.append("")

        output.append(data["name"])

        output.append(small_separator())

        output.append(f"Atlet unik   : {len(data['athletes'])}")

        output.append(f"Total entry  : {data['entries']}")

        output.append(f"Jumlah event : {len(data['events'])}")

        # ----------------------------------------------------
        # EVENT
        # ----------------------------------------------------

        output.append("")

        output.append("EVENT YANG DIIKUTI:")

        for event_no in sorted(data["events"]):
            event = stats["events"][event_no]

            athlete_count = len(stats["school_event"][school_key][event_no])

            output.append(
                f"  ACARA {event_no} - {event['name']} | {athlete_count} atlet"
            )

        # ----------------------------------------------------
        # ATLET
        # ----------------------------------------------------

        output.append("")

        output.append("ATLET:")

        athlete_list = []

        for athlete_key in data["athletes"]:
            athlete_data = stats["athletes"][athlete_key]

            athlete_list.append(
                (
                    athlete_data["name"],
                    athlete_data,
                )
            )

        athlete_list.sort(
            key=lambda x: (
                -len(x[1]["events"]),
                x[0].casefold(),
            )
        )

        for name, athlete_data in athlete_list:
            output.append(
                f"  {name} | "
                f"{len(athlete_data['events'])} nomor | "
                f"{athlete_data['entries']} entry"
            )

        output.append("")

    return output


# ============================================================
# FILE 7
# DETAIL ATLET
# ============================================================


def generate_detail_atlet(stats):

    output = []

    output.append("# STATISTIK - DETAIL ATLET")

    output.append("")

    output.append(separator())

    output.append("DETAIL ATLET")

    output.append(separator())

    athletes = sorted_athletes(stats)

    for athlete in athletes:
        athlete_key = athlete["key"]

        data = stats["athletes"][athlete_key]

        output.append("")

        output.append(data["name"])

        output.append(small_separator())

        output.append(f"Instansi     : {data['school']}")

        output.append(f"Umur         : {', '.join(sorted(data['ages']))}")

        output.append(f"Jenjang      : {', '.join(sorted(data['levels']))}")

        output.append(f"Jumlah nomor : {len(data['events'])}")

        output.append(f"Total entry  : {data['entries']}")

        output.append("")

        output.append("NOMOR YANG DIIKUTI:")

        # ----------------------------------------------------
        # GROUP EVENT
        # ----------------------------------------------------

        event_records = defaultdict(list)

        for record in stats["athlete_records"][athlete_key]:
            event_records[record["event_no"]].append(record)

        for event_no in sorted(event_records.keys()):
            event = stats["events"][event_no]

            output.append(f"  ACARA {event_no} - {event['name']}")

            for record in sorted(
                event_records[event_no],
                key=lambda r: (
                    r["series"],
                    int(r["number"]),
                ),
            ):
                output.append(f"    Seri        : {record['series']}")

                output.append(f"    Lintasan    : {record['number']}")

                output.append(f"    Seed Time   : {record['seed_time']}")

                output.append(f"    Finish Time : {record['finish_time']}")

                output.append(f"    Rank        : {record['rank']}")

                output.append(f"    Status      : {record['status']}")

                output.append("")

        output.append("")

    return output


# ============================================================
# WARNING
# ============================================================


def generate_warning(warnings):

    output = []

    output.append("# STATISTIK - WARNING")

    output.append("")

    output.append(separator())

    output.append("WARNING PARSING")

    output.append(separator())

    output.append(f"Total warning: {len(warnings)}")

    output.append("")

    for no, warning in enumerate(
        warnings,
        start=1,
    ):
        output.append(f"{no}. {warning}")

    output.append("")

    return output


# ============================================================
# MAIN
# ============================================================


def main():

    print()

    print("=" * 90)

    print("V4 - STATISTIK HASIL LOMBA RENANG")

    print("=" * 90)

    # ========================================================
    # INPUT
    # ========================================================

    print()

    print("Membaca raw data...")

    try:
        with open(
            INPUT_FILE,
            "r",
            encoding="utf-8-sig",
        ) as f:
            lines = f.readlines()

    except FileNotFoundError:
        print()

        print("ERROR: raw.txt tidak ditemukan.")

        print(f"Lokasi: {INPUT_FILE}")

        return

    print(f"Baris dibaca : {len(lines)}")

    # ========================================================
    # PARSE
    # ========================================================

    print("Parsing data...")

    records, warnings = parse_raw(lines)

    print(f"Entry terbaca: {len(records)}")

    print(f"Warning      : {len(warnings)}")

    # ========================================================
    # STATISTICS
    # ========================================================

    print("Menghitung statistik...")

    stats = build_statistics(records)

    # ========================================================
    # OUTPUT
    # ========================================================

    print("Menulis output...")

    write_file(
        OUTPUT_RINGKASAN,
        generate_ringkasan(stats),
    )

    write_file(
        OUTPUT_ATLET,
        generate_atlet(stats),
    )

    write_file(
        OUTPUT_INSTANSI,
        generate_instansi(stats),
    )

    write_file(
        OUTPUT_EVENT,
        generate_event(stats),
    )

    write_file(
        OUTPUT_WAKTU,
        generate_waktu(stats),
    )

    write_file(
        OUTPUT_DETAIL_INSTANSI,
        generate_detail_instansi(stats),
    )

    write_file(
        OUTPUT_DETAIL_ATLET,
        generate_detail_atlet(stats),
    )

    # ========================================================
    # WARNING
    # ========================================================

    if warnings:
        write_file(
            OUTPUT_WARNING,
            generate_warning(warnings),
        )

    else:
        if os.path.exists(OUTPUT_WARNING):
            try:
                os.remove(OUTPUT_WARNING)

            except OSError:
                pass

    # ========================================================
    # HASIL
    # ========================================================

    print()

    print("=" * 90)

    print("HASIL")

    print("=" * 90)

    print(f"Event         : {len(stats['events'])}")

    print(f"Seri          : {len(stats['series'])}")

    print(f"Instansi      : {len(stats['schools'])}")

    print(f"Atlet unik    : {len(stats['athletes'])}")

    print(f"Entry         : {stats['total_entry']}")

    print(f"Warning       : {len(warnings)}")

    # ========================================================
    # TOP 5 INSTANSI
    # ========================================================

    schools = sorted_schools_by_athletes(stats)

    if schools:
        print()

        print("TOP 5 INSTANSI - JUMLAH ATLET")

        for rank, school in enumerate(
            schools[:5],
            start=1,
        ):
            print(f"{rank}. {school['name']} - {school['athletes']} atlet")

    # ========================================================
    # TOP 5 ATLET
    # ========================================================

    athletes = sorted_athletes(stats)

    if athletes:
        print()

        print("TOP 5 ATLET - JUMLAH NOMOR")

        for rank, athlete in enumerate(
            athletes[:5],
            start=1,
        ):
            print(f"{rank}. {athlete['name']} - {athlete['events']} nomor")

    # ========================================================
    # OUTPUT FILE
    # ========================================================

    print()

    print("FILE OUTPUT:")

    print(f"- {OUTPUT_RINGKASAN}")

    print(f"- {OUTPUT_ATLET}")

    print(f"- {OUTPUT_INSTANSI}")

    print(f"- {OUTPUT_EVENT}")

    print(f"- {OUTPUT_WAKTU}")

    print(f"- {OUTPUT_DETAIL_INSTANSI}")

    print(f"- {OUTPUT_DETAIL_ATLET}")

    if warnings:
        print(f"- {OUTPUT_WARNING}")

    # ========================================================
    # SELESAI
    # ========================================================

    print()

    print("=" * 90)

    print("V4 selesai.")

    print("=" * 90)


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":
    main()
