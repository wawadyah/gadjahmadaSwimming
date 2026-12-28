# ============================================================
# V3 - STATISTIK DATA PESERTA
#
# INPUT:
#     v2.txt
#
# OUTPUT:
#     statistik_ringkasan.txt
#     statistik_atlet.txt
#     statistik_instansi.txt
#     statistik_event.txt
#     statistik_detail_instansi.txt
#     statistik_detail_atlet.txt
#     statistik_warning.txt   -> hanya dibuat jika ada warning
#
# ============================================================
#
# DEFINISI:
#
# ATLET UNIK
#     NAMA + INSTANSI
#
# ENTRY
#     Satu keikutsertaan atlet pada satu nomor/event.
#
# CONTOH:
#
# Budi - SMA A - Event 101
# Budi - SMA A - Event 107
# Budi - SMA A - Event 123
#
# HASIL:
#
# Atlet unik : 1
# Entry      : 3
# Nomor      : 3
#
# ============================================================

# ============================================================
# FILE
# ============================================================
import os
import re
from collections import defaultdict

BASE_DIR = r"D:\Hub\02_Workspace\Sandbox\Buku Hasil"

INPUT_FILE = os.path.join(BASE_DIR, "v2.txt")

OUTPUT_RINGKASAN = os.path.join(BASE_DIR, "statistik ringkasan.txt")
OUTPUT_ATLET = os.path.join(BASE_DIR, "statistik atlet.txt")
OUTPUT_INSTANSI = os.path.join(BASE_DIR, "statistik instansi.txt")
OUTPUT_EVENT = os.path.join(BASE_DIR, "statistik event.txt")
OUTPUT_DETAIL_INSTANSI = os.path.join(BASE_DIR, "statistik detail instansi.txt")
OUTPUT_DETAIL_ATLET = os.path.join(BASE_DIR, "statistik detail atlet.txt")
OUTPUT_WARNING = os.path.join(BASE_DIR, "statistik warning.txt")



# ============================================================
# KONFIGURASI
# ============================================================

TOP_N = 50


# ============================================================
# EVENT MAP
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
# HELPER
# ============================================================

def clean_spaces(text):

    return re.sub(
        r"\s+",
        " ",
        text.strip(),
    )


def normalize_key(text):

    """
    Normalisasi hanya untuk KEY statistik.

    Teks asli tidak diubah.

    Tujuan:
        SMA A
        SMA A
    tetap dianggap instansi yang sama
    walaupun ada perbedaan whitespace.
    """

    return clean_spaces(
        text
    ).casefold()


def format_number(value):

    return f"{value:,}".replace(
        ",",
        ".",
    )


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

        f.write(
            "\n".join(lines)
        )

        f.write("\n")


def separator():

    return "=" * 80


def small_separator():

    return "-" * 80


# ============================================================
# PARSE EVENT
# ============================================================

def parse_event(line):

    text = line.strip()

    match = re.match(
        r"^(\d+)\s+(.+?)\s+\((PUTRA|PUTRI|CAMPURAN)\)\s*$",
        text,
        re.IGNORECASE,
    )

    if not match:

        return None

    event_no = int(
        match.group(1)
    )

    description = match.group(2).strip()

    gender = match.group(3).upper()

    # --------------------------------------------------------
    # EVENT DI MAP
    # --------------------------------------------------------

    if event_no in EVENT_MAP:

        jarak, gaya, event_gender = (
            EVENT_MAP[event_no]
        )

        return {

            "no_event":
                event_no,

            "jarak":
                jarak,

            "gaya":
                gaya,

            "gender":
                event_gender,

            "label":
                (
                    f"{event_no} "
                    f"{jarak} "
                    f"{gaya} "
                    f"({event_gender})"
                ),
        }

    # --------------------------------------------------------
    # EVENT UNKNOWN
    # --------------------------------------------------------

    return {

        "no_event":
            event_no,

        "jarak":
            "",

        "gaya":
            description,

        "gender":
            gender,

        "label":
            (
                f"{event_no} "
                f"{description} "
                f"({gender})"
            ),
    }


# ============================================================
# PARSE HEAT
# ============================================================

def parse_heat(line):

    match = re.match(
        r"^HEAT\s+(\d+)\s*$",
        line.strip(),
        re.IGNORECASE,
    )

    if not match:

        return None

    return int(
        match.group(1)
    )


# ============================================================
# PARSE NOMOR + NAMA
# ============================================================

def parse_participant_name(line):

    match = re.match(
        r"^(\d+)\s+(.+)$",
        line.strip(),
    )

    if not match:

        return None

    return {

        "number":
            match.group(1),

        "name":
            match.group(2).strip(),
    }


# ============================================================
# PARSE SEKOLAH + UMUR + TIME
# ============================================================

def parse_school_line(line):

    text = clean_spaces(
        line
    )

    # --------------------------------------------------------
    # SEKOLAH + UMUR + TIME
    # --------------------------------------------------------

    match = re.match(
        r"^(.+?)\s+(\d{1,2})\s+(\d{2}:\d{2}:\d{2}|NT)\s*$",
        text,
    )

    if match:

        return {

            "school":
                match.group(1).strip(),

            "age":
                match.group(2),

            "seed_time":
                match.group(3),
        }

    # --------------------------------------------------------
    # SEKOLAH + TIME
    # --------------------------------------------------------

    match = re.match(
        r"^(.+?)\s+(\d{2}:\d{2}:\d{2}|NT)\s*$",
        text,
    )

    if match:

        return {

            "school":
                match.group(1).strip(),

            "age":
                "",

            "seed_time":
                match.group(2),
        }

    return None


# ============================================================
# PARSE V2
# ============================================================

def parse_v2(lines):

    records = []

    warnings = []

    current_event = None
    current_heat = None

    i = 0

    while i < len(lines):

        line = lines[i].strip()

        # ----------------------------------------------------
        # KOSONG
        # ----------------------------------------------------

        if not line:

            i += 1

            continue

        # ----------------------------------------------------
        # KOMENTAR
        # ----------------------------------------------------

        if line.startswith("#"):

            i += 1

            continue

        # ----------------------------------------------------
        # EVENT
        # ----------------------------------------------------

        event = parse_event(
            line
        )

        if event:

            current_event = event

            current_heat = None

            i += 1

            continue

        # ----------------------------------------------------
        # HEAT
        # ----------------------------------------------------

        heat = parse_heat(
            line
        )

        if heat is not None:

            current_heat = heat

            i += 1

            continue

        # ----------------------------------------------------
        # PESERTA
        # ----------------------------------------------------

        participant = (
            parse_participant_name(
                line
            )
        )

        if participant:

            number = participant[
                "number"
            ]

            name = participant[
                "name"
            ]

            # ------------------------------------------------
            # CARI BARIS SEKOLAH
            # ------------------------------------------------

            school_data = None

            if i + 1 < len(lines):

                school_data = (
                    parse_school_line(
                        lines[i + 1]
                    )
                )

            if school_data:

                if current_event is None:

                    warnings.append(
                        (
                            f"Baris {i + 1}: "
                            f"peserta di luar event | "
                            f"{name}"
                        )
                    )

                else:

                    records.append(
                        {

                            "event_no":
                                current_event[
                                    "no_event"
                                ],

                            "event_label":
                                current_event[
                                    "label"
                                ],

                            "heat":
                                current_heat,

                            "number":
                                number,

                            "name":
                                name,

                            "school":
                                school_data[
                                    "school"
                                ],

                            "age":
                                school_data[
                                    "age"
                                ],

                            "seed_time":
                                school_data[
                                    "seed_time"
                                ],
                        }
                    )

                i += 2

                continue

            warnings.append(
                (
                    f"Baris {i + 1}: "
                    f"data peserta tidak lengkap | "
                    f"{line}"
                )
            )

            i += 1

            continue

        # ----------------------------------------------------
        # DATA LAIN
        # ----------------------------------------------------

        warnings.append(
            (
                f"Baris {i + 1}: "
                f"tidak dikenali | "
                f"{line}"
            )
        )

        i += 1

    return records, warnings


# ============================================================
# BUILD STATISTICS
# ============================================================

def build_statistics(records):

    stats = {

        "records":
            records,

        "events":
            {},

        "athletes":
            {},

        "schools":
            {},

        "school_event":
            defaultdict(
                lambda:
                defaultdict(set)
            ),

        "athlete_event":
            defaultdict(set),

        "athlete_records":
            defaultdict(list),

        "heats":
            set(),

        "total_entry":
            len(records),
    }

    # ========================================================
    # LOOP RECORD
    # ========================================================

    for record in records:

        event_no = record[
            "event_no"
        ]

        name = record[
            "name"
        ]

        school = record[
            "school"
        ]

        school_key = normalize_key(
            school
        )

        athlete_key = (
            normalize_key(name),
            school_key,
        )

        # ----------------------------------------------------
        # EVENT
        # ----------------------------------------------------

        if event_no not in stats[
            "events"
        ]:

            stats[
                "events"
            ][event_no] = {

                "label":
                    record[
                        "event_label"
                    ],

                "athletes":
                    set(),

                "schools":
                    set(),

                "entries":
                    0,
            }

        event_data = stats[
            "events"
        ][event_no]

        event_data[
            "athletes"
        ].add(
            athlete_key
        )

        event_data[
            "schools"
        ].add(
            school_key
        )

        event_data[
            "entries"
        ] += 1

        # ----------------------------------------------------
        # HEAT
        # ----------------------------------------------------

        if record[
            "heat"
        ] is not None:

            stats[
                "heats"
            ].add(
                (
                    event_no,
                    record[
                        "heat"
                    ],
                )
            )

        # ----------------------------------------------------
        # INSTANSI
        # ----------------------------------------------------

        if school_key not in stats[
            "schools"
        ]:

            stats[
                "schools"
            ][school_key] = {

                "name":
                    school,

                "athletes":
                    set(),

                "entries":
                    0,

                "events":
                    set(),
            }

        school_data = stats[
            "schools"
        ][school_key]

        school_data[
            "athletes"
        ].add(
            athlete_key
        )

        school_data[
            "entries"
        ] += 1

        school_data[
            "events"
        ].add(
            event_no
        )

        stats[
            "school_event"
        ][school_key][
            event_no
        ].add(
            athlete_key
        )

        # ----------------------------------------------------
        # ATLET
        # ----------------------------------------------------

        if athlete_key not in stats[
            "athletes"
        ]:

            stats[
                "athletes"
            ][athlete_key] = {

                "name":
                    name,

                "school":
                    school,

                "events":
                    set(),

                "entries":
                    0,
            }

        athlete_data = stats[
            "athletes"
        ][athlete_key]

        athlete_data[
            "events"
        ].add(
            event_no
        )

        athlete_data[
            "entries"
        ] += 1

        stats[
            "athlete_event"
        ][athlete_key
        ].add(
            event_no
        )

        stats[
            "athlete_records"
        ][athlete_key].append(
            record
        )

    return stats


# ============================================================
# SORT ATLET
# ============================================================

def sorted_athletes(
    stats
):

    result = []

    for key, data in stats[
        "athletes"
    ].items():

        result.append(
            {

                "key":
                    key,

                "name":
                    data["name"],

                "school":
                    data["school"],

                "events":
                    len(data["events"]),

                "entries":
                    data["entries"],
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
# SORT INSTANSI BERDASARKAN ATLET
# ============================================================

def sorted_schools_by_athletes(
    stats
):

    result = []

    for key, data in stats[
        "schools"
    ].items():

        result.append(
            {

                "key":
                    key,

                "name":
                    data["name"],

                "athletes":
                    len(data["athletes"]),

                "entries":
                    data["entries"],

                "events":
                    len(data["events"]),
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


# ============================================================
# SORT INSTANSI BERDASARKAN ENTRY
# ============================================================

def sorted_schools_by_entries(
    stats
):

    result = (
        sorted_schools_by_athletes(
            stats
        )
    )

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
# SORT EVENT BERDASARKAN ATLET
# ============================================================

def sorted_events_by_athletes(
    stats
):

    result = []

    for event_no, data in stats[
        "events"
    ].items():

        result.append(
            {

                "event_no":
                    event_no,

                "label":
                    data["label"],

                "athletes":
                    len(data["athletes"]),

                "schools":
                    len(data["schools"]),

                "entries":
                    data["entries"],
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


# ============================================================
# SORT EVENT BERDASARKAN INSTANSI
# ============================================================

def sorted_events_by_schools(
    stats
):

    result = (
        sorted_events_by_athletes(
            stats
        )
    )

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

def generate_ringkasan(
    stats
):

    output = []

    output.append(
        "# STATISTIK - RINGKASAN"
    )

    output.append("")

    output.append(
        separator()
    )

    output.append(
        "RINGKASAN KESELURUHAN"
    )

    output.append(
        separator()
    )

    output.append(
        f"Total event       : "
        f"{format_number(len(stats['events']))}"
    )

    output.append(
        f"Total heat        : "
        f"{format_number(len(stats['heats']))}"
    )

    output.append(
        f"Total instansi    : "
        f"{format_number(len(stats['schools']))}"
    )

    output.append(
        f"Total atlet unik  : "
        f"{format_number(len(stats['athletes']))}"
    )

    output.append(
        f"Total entry       : "
        f"{format_number(stats['total_entry'])}"
    )

    output.append("")

    output.append(
        separator()
    )

    output.append(
        "PENGERTIAN"
    )

    output.append(
        separator()
    )

    output.append(
        "Atlet unik = kombinasi NAMA + INSTANSI."
    )

    output.append(
        "Entry = satu keikutsertaan pada satu event."
    )

    output.append(
        "Satu atlet dapat memiliki beberapa entry."
    )

    output.append("")

    return output


# ============================================================
# FILE 2
# STATISTIK ATLET
# ============================================================

def generate_atlet(
    stats
):

    output = []

    output.append(
        "# STATISTIK - ATLET"
    )

    output.append("")

    # --------------------------------------------------------
    # TOP ATLET
    # --------------------------------------------------------

    output.append(
        separator()
    )

    output.append(
        f"TOP {TOP_N} ATLET "
        f"- JUMLAH NOMOR"
    )

    output.append(
        separator()
    )

    athletes = sorted_athletes(
        stats
    )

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

    output.append(
        separator()
    )

    output.append(
        "SEMUA ATLET"
    )

    output.append(
        separator()
    )

    for rank, athlete in enumerate(
        athletes,
        start=1,
    ):

        output.append(
            f"{rank:>4}. "
            f"{athlete['name']} | "
            f"{athlete['school']} | "
            f"{athlete['events']} nomor | "
            f"{athlete['entries']} entry"
        )

    output.append("")

    return output


# ============================================================
# FILE 3
# STATISTIK INSTANSI
# ============================================================

def generate_instansi(
    stats
):

    output = []

    output.append(
        "# STATISTIK - INSTANSI"
    )

    output.append("")

    # --------------------------------------------------------
    # JUMLAH ATLET
    # --------------------------------------------------------

    output.append(
        separator()
    )

    output.append(
        f"TOP {TOP_N} INSTANSI "
        f"- JUMLAH ATLET"
    )

    output.append(
        separator()
    )

    schools = sorted_schools_by_athletes(
        stats
    )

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

    output.append(
        separator()
    )

    output.append(
        f"TOP {TOP_N} INSTANSI "
        f"- JUMLAH ENTRY"
    )

    output.append(
        separator()
    )

    schools = sorted_schools_by_entries(
        stats
    )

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

    output.append(
        separator()
    )

    output.append(
        "SEMUA INSTANSI"
    )

    output.append(
        separator()
    )

    schools = sorted(
        stats["schools"].items(),
        key=lambda x:
            x[1]["name"].casefold()
    )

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
# STATISTIK EVENT
# ============================================================

def generate_event(
    stats
):

    output = []

    output.append(
        "# STATISTIK - EVENT"
    )

    output.append("")

    # --------------------------------------------------------
    # TOP EVENT ATLET
    # --------------------------------------------------------

    output.append(
        separator()
    )

    output.append(
        f"TOP {TOP_N} EVENT "
        f"- JUMLAH ATLET"
    )

    output.append(
        separator()
    )

    events = sorted_events_by_athletes(
        stats
    )

    for rank, event in enumerate(
        events[:TOP_N],
        start=1,
    ):

        output.append(
            f"{rank:>3}. "
            f"{event['label']}"
        )

        output.append(
            f"     Atlet    : "
            f"{event['athletes']}"
        )

        output.append(
            f"     Instansi : "
            f"{event['schools']}"
        )

        output.append(
            f"     Entry    : "
            f"{event['entries']}"
        )

        output.append("")

    # --------------------------------------------------------
    # TOP EVENT INSTANSI
    # --------------------------------------------------------

    output.append(
        separator()
    )

    output.append(
        f"TOP {TOP_N} EVENT "
        f"- JUMLAH INSTANSI"
    )

    output.append(
        separator()
    )

    events = sorted_events_by_schools(
        stats
    )

    for rank, event in enumerate(
        events[:TOP_N],
        start=1,
    ):

        output.append(
            f"{rank:>3}. "
            f"{event['label']}"
        )

        output.append(
            f"     Instansi : "
            f"{event['schools']}"
        )

        output.append(
            f"     Atlet    : "
            f"{event['athletes']}"
        )

        output.append(
            f"     Entry    : "
            f"{event['entries']}"
        )

        output.append("")

    # --------------------------------------------------------
    # SEMUA EVENT
    # --------------------------------------------------------

    output.append(
        separator()
    )

    output.append(
        "SEMUA EVENT"
    )

    output.append(
        separator()
    )

    for event_no in sorted(
        stats["events"].keys()
    ):

        data = stats[
            "events"
        ][event_no]

        output.append(
            data["label"]
        )

        output.append(
            f"  Atlet    : "
            f"{len(data['athletes'])}"
        )

        output.append(
            f"  Instansi : "
            f"{len(data['schools'])}"
        )

        output.append(
            f"  Entry    : "
            f"{data['entries']}"
        )

        output.append("")

    return output


# ============================================================
# FILE 5
# DETAIL INSTANSI
# ============================================================

def generate_detail_instansi(
    stats
):

    output = []

    output.append(
        "# STATISTIK - DETAIL INSTANSI"
    )

    output.append("")

    output.append(
        "Setiap instansi:"
    )

    output.append(
        "- jumlah atlet unik"
    )

    output.append(
        "- jumlah entry"
    )

    output.append(
        "- jumlah event"
    )

    output.append(
        "- atlet yang dikirim"
    )

    output.append(
        "- event yang diikuti"
    )

    output.append("")

    output.append(
        separator()
    )

    output.append(
        "DETAIL INSTANSI"
    )

    output.append(
        separator()
    )

    schools = sorted(
        stats["schools"].items(),
        key=lambda x:
            x[1]["name"].casefold()
    )

    for school_key, data in schools:

        school_name = data[
            "name"
        ]

        output.append("")

        output.append(
            school_name
        )

        output.append(
            small_separator()
        )

        output.append(
            f"Atlet unik   : "
            f"{len(data['athletes'])}"
        )

        output.append(
            f"Total entry  : "
            f"{data['entries']}"
        )

        output.append(
            f"Jumlah event : "
            f"{len(data['events'])}"
        )

        # ----------------------------------------------------
        # EVENT
        # ----------------------------------------------------

        output.append("")

        output.append(
            "EVENT YANG DIIKUTI:"
        )

        for event_no in sorted(
            data["events"]
        ):

            event_data = stats[
                "events"
            ][event_no]

            athlete_count = len(
                stats[
                    "school_event"
                ][school_key][
                    event_no
                ]
            )

            output.append(
                f"  {event_data['label']} "
                f"| {athlete_count} atlet"
            )

        # ----------------------------------------------------
        # ATLET
        # ----------------------------------------------------

        output.append("")

        output.append(
            "ATLET:"
        )

        athlete_list = []

        for athlete_key in data[
            "athletes"
        ]:

            athlete_data = stats[
                "athletes"
            ][athlete_key]

            athlete_list.append(
                (
                    athlete_data["name"],
                    athlete_data,
                )
            )

        athlete_list.sort(
            key=lambda x: (
                -len(
                    x[1]["events"]
                ),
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
# FILE 6
# DETAIL ATLET
# ============================================================

def generate_detail_atlet(
    stats
):

    output = []

    output.append(
        "# STATISTIK - DETAIL ATLET"
    )

    output.append("")

    output.append(
        "Setiap atlet:"
    )

    output.append(
        "- nama"
    )

    output.append(
        "- instansi"
    )

    output.append(
        "- jumlah nomor"
    )

    output.append(
        "- jumlah entry"
    )

    output.append(
        "- event yang diikuti"
    )

    output.append("")

    output.append(
        separator()
    )

    output.append(
        "DETAIL ATLET"
    )

    output.append(
        separator()
    )

    athletes = sorted_athletes(
        stats
    )

    # --------------------------------------------------------
    # Urutan detail:
    # Jumlah nomor terbanyak dulu.
    # --------------------------------------------------------

    for athlete in athletes:

        athlete_key = athlete[
            "key"
        ]

        data = stats[
            "athletes"
        ][athlete_key]

        output.append("")

        output.append(
            data["name"]
        )

        output.append(
            small_separator()
        )

        output.append(
            f"Instansi    : "
            f"{data['school']}"
        )

        output.append(
            f"Jumlah nomor: "
            f"{len(data['events'])}"
        )

        output.append(
            f"Total entry : "
            f"{data['entries']}"
        )

        output.append("")

        output.append(
            "NOMOR YANG DIIKUTI:"
        )

        # ----------------------------------------------------
        # Kelompokkan berdasarkan event.
        # ----------------------------------------------------

        event_records = defaultdict(
            list
        )

        for record in stats[
            "athlete_records"
        ][athlete_key]:

            event_records[
                record["event_no"]
            ].append(
                record
            )

        for event_no in sorted(
            event_records.keys()
        ):

            event_data = stats[
                "events"
            ][event_no]

            output.append(
                f"  {event_data['label']}"
            )

            for record in event_records[
                event_no
            ]:

                if record[
                    "heat"
                ] is not None:

                    output.append(
                        f"    Nomor peserta: "
                        f"{record['number']} | "
                        f"Heat "
                        f"{record['heat']}"
                    )

                else:

                    output.append(
                        f"    Nomor peserta: "
                        f"{record['number']}"
                    )

        output.append("")

    return output


# ============================================================
# FILE 7
# WARNING
# ============================================================

def generate_warning(
    warnings
):

    output = []

    output.append(
        "# STATISTIK - WARNING"
    )

    output.append("")

    output.append(
        separator()
    )

    output.append(
        "WARNING PARSING"
    )

    output.append(
        separator()
    )

    output.append(
        f"Total warning: "
        f"{len(warnings)}"
    )

    output.append("")

    for no, warning in enumerate(
        warnings,
        start=1,
    ):

        output.append(
            f"{no}. {warning}"
        )

    output.append("")

    return output


# ============================================================
# MAIN
# ============================================================

def main():

    print()
    print(
        "=" * 80
    )

    print(
        "V3 - STATISTIK DATA PESERTA"
    )

    print(
        "=" * 80
    )

    # ========================================================
    # BACA V2
    # ========================================================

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
            "ERROR: v2.txt tidak ditemukan."
        )

        print(
            f"Lokasi: {INPUT_FILE}"
        )

        return

    # ========================================================
    # PARSE
    # ========================================================

    print()
    print(
        "Membaca v2.txt..."
    )

    records, warnings = parse_v2(
        lines
    )

    print(
        f"Record terbaca : "
        f"{len(records)}"
    )

    # ========================================================
    # STATISTIK
    # ========================================================

    print(
        "Menghitung statistik..."
    )

    stats = build_statistics(
        records
    )

    # ========================================================
    # GENERATE FILE
    # ========================================================

    print(
        "Menulis file statistik..."
    )

    # --------------------------------------------------------
    # 1. RINGKASAN
    # --------------------------------------------------------

    write_file(
        OUTPUT_RINGKASAN,
        generate_ringkasan(
            stats
        ),
    )

    # --------------------------------------------------------
    # 2. ATLET
    # --------------------------------------------------------

    write_file(
        OUTPUT_ATLET,
        generate_atlet(
            stats
        ),
    )

    # --------------------------------------------------------
    # 3. INSTANSI
    # --------------------------------------------------------

    write_file(
        OUTPUT_INSTANSI,
        generate_instansi(
            stats
        ),
    )

    # --------------------------------------------------------
    # 4. EVENT
    # --------------------------------------------------------

    write_file(
        OUTPUT_EVENT,
        generate_event(
            stats
        ),
    )

    # --------------------------------------------------------
    # 5. DETAIL INSTANSI
    # --------------------------------------------------------

    write_file(
        OUTPUT_DETAIL_INSTANSI,
        generate_detail_instansi(
            stats
        ),
    )

    # --------------------------------------------------------
    # 6. DETAIL ATLET
    # --------------------------------------------------------

    write_file(
        OUTPUT_DETAIL_ATLET,
        generate_detail_atlet(
            stats
        ),
    )

    # --------------------------------------------------------
    # 7. WARNING
    # --------------------------------------------------------

    if warnings:

        write_file(
            OUTPUT_WARNING,
            generate_warning(
                warnings
            ),
        )

    else:

        # ----------------------------------------------------
        # Jika sebelumnya ada file warning,
        # hapus agar tidak meninggalkan file lama.
        # ----------------------------------------------------

        try:

            import os

            if os.path.exists(
                OUTPUT_WARNING
            ):

                os.remove(
                    OUTPUT_WARNING
                )

        except Exception:

            pass

    # ========================================================
    # HASIL
    # ========================================================

    print()
    print(
        "=" * 80
    )

    print(
        "STATISTIK"
    )

    print(
        "=" * 80
    )

    print(
        f"Event          : "
        f"{len(stats['events'])}"
    )

    print(
        f"Heat           : "
        f"{len(stats['heats'])}"
    )

    print(
        f"Instansi unik  : "
        f"{len(stats['schools'])}"
    )

    print(
        f"Atlet unik     : "
        f"{len(stats['athletes'])}"
    )

    print(
        f"Total entry    : "
        f"{stats['total_entry']}"
    )

    print(
        f"Warning        : "
        f"{len(warnings)}"
    )

    # ========================================================
    # TOP 5 INSTANSI
    # ========================================================

    schools = sorted_schools_by_athletes(
        stats
    )

    if schools:

        print()
        print(
            "TOP 5 INSTANSI - JUMLAH ATLET"
        )

        for rank, school in enumerate(
            schools[:5],
            start=1,
        ):

            print(
                f"{rank}. "
                f"{school['name']} - "
                f"{school['athletes']} atlet"
            )

    # ========================================================
    # TOP 5 ATLET
    # ========================================================

    athletes = sorted_athletes(
        stats
    )

    if athletes:

        print()
        print(
            "TOP 5 ATLET - JUMLAH NOMOR"
        )

        for rank, athlete in enumerate(
            athletes[:5],
            start=1,
        ):

            print(
                f"{rank}. "
                f"{athlete['name']} - "
                f"{athlete['events']} nomor"
            )

    # ========================================================
    # OUTPUT FILE
    # ========================================================

    print()
    print(
        "FILE OUTPUT:"
    )

    print(
        f"- {OUTPUT_RINGKASAN}"
    )

    print(
        f"- {OUTPUT_ATLET}"
    )

    print(
        f"- {OUTPUT_INSTANSI}"
    )

    print(
        f"- {OUTPUT_EVENT}"
    )

    print(
        f"- {OUTPUT_DETAIL_INSTANSI}"
    )

    print(
        f"- {OUTPUT_DETAIL_ATLET}"
    )

    if warnings:

        print(
            f"- {OUTPUT_WARNING}"
        )

    # ========================================================
    # SELESAI
    # ========================================================

    print()
    print(
        "=" * 80
    )

    print(
        "V3 selesai."
    )

    print(
        "=" * 80
    )


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":

    main()
