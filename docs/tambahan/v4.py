import csv
import re
import textwrap
from collections import defaultdict

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation


# ============================================================
# V5.2 - SEEDING + RANKING JENJANG + STATUS + MEDAL RULE
# ============================================================
#
# ATURAN:
#
# 1. SEMUA NOMOR LOMBA TETAP DILOMBAKAN
#
# 2. NOMOR < 3 PESERTA:
#       - Tetap mendapatkan juara / medali
#       - TIDAK masuk perhitungan total medali
#
# 3. SMA + PT:
#       - DIGABUNG untuk HEAT
#       - DIGABUNG untuk LANE
#       - DIPISAH untuk RANKING
#
# 4. RANKING:
#       - Per EVENT
#       - Per JENJANG
#       - Hanya STATUS = NO
#       - Finish Time tercepat = Rank 1
#       - Tie = rank sama
#
# 5. STATUS:
#       NO  = hasil sah
#       DQ  = disqualified
#       DNS = did not swim
#       SP  = sparing
#
# 6. DEFAULT STATUS:
#       NO
#
# 7. SEEDING:
#       - Seed tercepat -> heat terakhir
#       - Jika 2 heat:
#           seed 1 -> heat 2
#           seed 2 -> heat 1
#           seed 3 -> heat 2
#           dst.
#
#       Contoh 9 peserta:
#           Heat 1 = 4 peserta
#           Heat 2 = 5 peserta
#
# 8. LANE:
#       4 -> 5 -> 3 -> 6 -> 2 -> 7 -> 1 -> 8
#
# 9. AWARD:
#       - Perenang Terbaik SMA Putra
#       - Perenang Terbaik SMA Putri
#       - Perenang Terbaik PT Putra
#       - Perenang Terbaik PT Putri
#       - SMA Terbaik
#       - PT Terbaik
#
# ============================================================


# ============================================================
# FILE
# ============================================================

BASE_DIR = r"D:\Hub\02_Workspace\Sandbox\Buku Hasil"

INPUT_FILE = BASE_DIR + r"\v4.txt"
OUTPUT_FILE = BASE_DIR + r"\v5.txt"
SPREADSHEET_FILE = BASE_DIR + r"\v5aman.xlsx"


# ============================================================
# HEADER DATA
# ============================================================

HEADERS = [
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
    "ID Atlet",
    "Nama Sekolah",
    "Seed Time",
    "Finish Time",
    "Rank",
    "Status",
]


# ============================================================
# KONFIGURASI
# ============================================================

LANE_COUNT = 8

LANE_ORDER = [
    4,
    5,
    3,
    6,
    2,
    7,
    1,
    8,
]
# ============================================================
# STATUS
# ============================================================

DEFAULT_STATUS = "NO"

VALID_STATUSES = {
    "NO",
    "SQ",
    "SP",
    "DNS",
}


# ============================================================
# STATUS YANG BOLEH MENDAPAT RANK
# ============================================================

RANKABLE_STATUSES = {
    "NO",
}


# ============================================================
# JUMLAH PESERTA MINIMAL UNTUK PERHITUNGAN MEDALI SEKOLAH
# ============================================================

MIN_MEDAL_PARTICIPANTS = 3


VALID_STATUSES = {
    "NO",
    "DQ",
    "DNS",
    "SP",
}


# ============================================================
# LEBAR TXT
# ============================================================

COL_LANE = 4
COL_NAME = 28
COL_SCHOOL = 46
COL_JENJANG = 20
COL_SEED = 14
COL_FINISH = 14
COL_RANK = 12
COL_STATUS = 12


# ============================================================
# EXCEL
# ============================================================

EXCEL_COLUMNS = [
    "LN",
    "NAMA ATLET",
    "JENJANG",
    "NAMA SEKOLAH",
    "SEED TIME",
    "FINISH TIME",
    "RANK",
    "STATUS",
]


EXCEL_COLUMN_WIDTHS = {
    "A": 8,
    "B": 32,
    "C": 22,
    "D": 42,
    "E": 16,
    "F": 16,
    "G": 12,
    "H": 14,
}


# ============================================================
# STYLE
# ============================================================

THIN_GRAY = Side(
    style="thin",
    color="B7B7B7",
)

MEDIUM_BLACK = Side(
    style="medium",
    color="000000",
)

CELL_BORDER = Border(
    left=THIN_GRAY,
    right=THIN_GRAY,
    top=THIN_GRAY,
    bottom=THIN_GRAY,
)

EVENT_BORDER = Border(
    top=MEDIUM_BLACK,
    bottom=MEDIUM_BLACK,
)

HEADER_FILL = PatternFill(
    "solid",
    fgColor="D9EAF7",
)

EVENT_FILL = PatternFill(
    "solid",
    fgColor="1F4E78",
)

HEAT_FILL = PatternFill(
    "solid",
    fgColor="D9EAD3",
)

EMPTY_FILL = PatternFill(
    "solid",
    fgColor="F2F2F2",
)

EVENT_FONT = Font(
    bold=True,
    color="FFFFFF",
    size=12,
)

HEAT_FONT = Font(
    bold=True,
    size=11,
)

HEADER_FONT = Font(
    bold=True,
    size=10,
)

NORMAL_FONT = Font(
    size=10,
)


# ============================================================
# HELPER
# ============================================================

def clean_text(value):

    if value is None:
        return ""

    return re.sub(
        r"\s+",
        " ",
        str(value).strip(),
    ).upper()


def safe_int(
    value,
    default=999999,
):

    try:
        return int(value)

    except (
        ValueError,
        TypeError,
    ):
        return default


def event_number(record):

    return safe_int(
        record.get(
            "No Event",
            "",
        )
    )


# ============================================================
# RELAY
# ============================================================

def is_relay(record):

    lomba = clean_text(
        record.get(
            "Lomba",
            "",
        )
    )

    gaya = clean_text(
        record.get(
            "Gaya",
            "",
        )
    )

    return (
        "ESTAFET" in lomba
        or "ESTAFET" in gaya
    )


# ============================================================
# JENJANG
# ============================================================

def get_jenjang(record):

    kategori = clean_text(
        record.get(
            "Kategori",
            "",
        )
    )

    if kategori == "PT":
        return "PERGURUAN TINGGI"

    if kategori == "SMA":
        return "SMA SEDERAJAT"

    return kategori


def normalized_jenjang(record):

    jenjang = clean_text(
        record.get(
            "Kategori",
            "",
        )
    )

    if jenjang == "SMA":
        return "SMA"

    if jenjang in {
        "PT",
        "PERGURUAN TINGGI",
    }:
        return "PT"

    return jenjang


# ============================================================
# STATUS
# ============================================================

def get_status(record):

    status = clean_text(
        record.get(
            "Status",
            "",
        )
    )

    if status not in VALID_STATUSES:
        return "NO"

    return status


def is_valid_result(record):

    return (
        get_status(record) == "NO"
        and not is_zero_time(
            record.get(
                "Finish Time",
                "",
            )
        )
    )


# ============================================================
# TIME
# ============================================================

def is_zero_time(value):

    value = clean_text(value)

    return value in {
        "",
        "00:00:00:00",
        "00:00:00.00",
    }


def time_to_centiseconds(value):

    value = clean_text(value)

    if is_zero_time(value):
        return None

    match = re.fullmatch(
        r"(\d{2}):(\d{2}):(\d{2}):(\d{2})",
        value,
    )

    if not match:
        return None

    hour = int(match.group(1))
    minute = int(match.group(2))
    second = int(match.group(3))
    centisecond = int(match.group(4))

    return (
        (
            hour * 3600
            + minute * 60
            + second
        )
        * 100
        + centisecond
    )


# ============================================================
# WRAP
# ============================================================

def wrap_text(
    value,
    width,
):

    value = clean_text(value)

    if not value:
        return [""]

    return textwrap.wrap(
        value,
        width=width,
        break_long_words=False,
        break_on_hyphens=False,
    ) or [""]


def format_cell(
    value,
    width,
):

    value = clean_text(value)

    if len(value) > width:

        value = (
            value[:width - 1]
            + "…"
        )

    return value.ljust(width)


# ============================================================
# BACA DATA
# ============================================================

def read_records():

    records = []
    warnings = []

    try:

        with open(
            INPUT_FILE,
            "r",
            encoding="utf-8-sig",
            newline="",
        ) as f:

            reader = csv.DictReader(
                f,
                delimiter="\t",
            )

            for row in reader:

                if not row:
                    continue

                first_value = next(
                    iter(row.values()),
                    "",
                )

                if str(
                    first_value
                ).startswith("#"):

                    continue

                record = {}

                for field in HEADERS:

                    record[field] = clean_text(
                        row.get(
                            field,
                            "",
                        )
                    )

                    # --------------------------------------------------------
                    # STATUS DEFAULT = NO
                    # --------------------------------------------------------

                    status = clean_text(
                        record.get(
                            "Status",
                            "",
                        )
                    )

                    if status not in VALID_STATUSES:
                        status = DEFAULT_STATUS

                    record["Status"] = status


                # --------------------------------------------
                # DEFAULT STATUS
                # --------------------------------------------

                if record["Status"] not in VALID_STATUSES:

                    record["Status"] = "NO"

                records.append(
                    record
                )

    except FileNotFoundError:

        print()
        print(
            "ERROR: v4.txt tidak ditemukan."
        )
        print(
            f"Lokasi: {INPUT_FILE}"
        )

        return [], []

    except Exception as error:

        print()
        print(
            "ERROR SAAT MEMBACA v4.txt:"
        )
        print(error)

        return [], []

    return records, warnings


# ============================================================
# GROUP DATA
# ============================================================

def group_records(records):

    groups = defaultdict(list)

    relay_without_team = defaultdict(list)

    for index, record in enumerate(records):

        event = record[
            "No Event"
        ]

        if is_relay(record):

            no_tim = clean_text(
                record.get(
                    "No Tim",
                    "",
                )
            )

            if no_tim:

                key = (
                    event,
                    "RELAY",
                    no_tim,
                )

                groups[key].append(
                    record
                )

            else:

                relay_without_team[
                    event
                ].append(
                    record
                )

        else:

            key = (
                event,
                "INDIVIDU",
                index,
            )

            groups[key].append(
                record
            )

    for event, rows in relay_without_team.items():

        for start in range(
            0,
            len(rows),
            4,
        ):

            team_rows = rows[
                start:
                start + 4
            ]

            if not team_rows:
                continue

            team_number = (
                f"TIM-{event}-"
                f"{(start // 4) + 1}"
            )

            key = (
                event,
                "RELAY",
                team_number,
            )

            groups[key].extend(
                team_rows
            )

    return groups


# ============================================================
# SEED GROUP
# ============================================================

def group_seed_time(group):

    valid_times = []

    for record in group:

        converted = (
            time_to_centiseconds(
                record[
                    "Seed Time"
                ]
            )
        )

        if converted is not None:

            valid_times.append(
                converted
            )

    if not valid_times:
        return None

    return min(
        valid_times
    )


# ============================================================
# GROUP LABEL
# ============================================================

def group_label(group):

    if not group:
        return ""

    first = group[0]

    if is_relay(first):

        no_tim = clean_text(
            first.get(
                "No Tim",
                "",
            )
        )

        if no_tim:
            return no_tim

        return clean_text(
            first.get(
                "Nama Sekolah",
                "",
            )
        )

    return clean_text(
        first.get(
            "Nama Atlet",
            "",
        )
    )


# ============================================================
# VALIDASI RELAY
# ============================================================

def validate_relay_groups(
    groups,
    warnings,
):

    for key, group in groups.items():

        if not group:
            continue

        if not is_relay(
            group[0]
        ):
            continue

        event = group[0][
            "No Event"
        ]

        team = group_label(
            group
        )

        if len(group) != 4:

            warnings.append(
                "ESTAFET TIDAK 4 ATLET | "
                f"EVENT={event} | "
                f"TIM={team} | "
                f"JUMLAH={len(group)}"
            )


# ============================================================
# SEED EVENT
# ============================================================

def seed_event(
    event_groups,
    warnings,
):

    seeded = []
    unseeded = []

    # --------------------------------------------------------
    # SORT BERDASARKAN SEED TIME
    # --------------------------------------------------------

    for group in event_groups:

        seed = group_seed_time(
            group
        )

        item = (
            seed,
            group,
        )

        if seed is None:

            unseeded.append(
                item
            )

        else:

            seeded.append(
                item
            )

    seeded.sort(
        key=lambda x: x[0]
    )

    unseeded.sort(
        key=lambda x: (
            group_label(
                x[1]
            ),
            x[1][0].get(
                "Nama Sekolah",
                "",
            ),
        )
    )

    ordered = (
        seeded
        + unseeded
    )

    total_slots = len(
        ordered
    )

    if total_slots == 0:
        return

    # --------------------------------------------------------
    # JUMLAH HEAT
    # --------------------------------------------------------

    heat_count = max(
        1,
        (
            total_slots
            + LANE_COUNT
            - 1
        )
        // LANE_COUNT,
    )

    # ========================================================
    # SATU HEAT
    # ========================================================

    if heat_count == 1:

        heat_assignments = [
            1
            for _ in ordered
        ]

    # ========================================================
    # DUA HEAT
    #
    # FASTEST -> LAST HEAT
    #
    # 9 peserta:
    #
    # Seed 1 -> Heat 2
    # Seed 2 -> Heat 1
    # Seed 3 -> Heat 2
    # Seed 4 -> Heat 1
    # Seed 5 -> Heat 2
    # Seed 6 -> Heat 1
    # Seed 7 -> Heat 2
    # Seed 8 -> Heat 1
    # Seed 9 -> Heat 2
    #
    # Hasil:
    # Heat 1 = 4
    # Heat 2 = 5
    # ========================================================

    elif heat_count == 2:

        heat_assignments = []

        for index in range(
            total_slots
        ):

            if index % 2 == 0:

                heat_assignments.append(
                    2
                )

            else:

                heat_assignments.append(
                    1
                )

        counts = defaultdict(int)

        for heat in heat_assignments:
            counts[heat] += 1

        if (
            total_slots >= 6
            and (
                counts[1] < 3
                or counts[2] < 3
            )
        ):

            warnings.append(
                "DISTRIBUSI HEAT < 3 PESERTA | "
                f"TOTAL={total_slots}"
            )

    # ========================================================
    # 3 HEAT ATAU LEBIH
    # ========================================================

    else:

        heat_assignments = []

        base = (
            total_slots
            // heat_count
        )

        remainder = (
            total_slots
            % heat_count
        )

        heat_sizes = {
            heat: base
            for heat in range(
                1,
                heat_count + 1,
            )
        }

        # Peserta tambahan diberikan ke heat terakhir
        # terlebih dahulu.

        for i in range(
            remainder
        ):

            heat = (
                heat_count
                - i
            )

            if heat < 1:

                heat = (
                    heat_count
                    - (
                        i
                        % heat_count
                    )
                )

            heat_sizes[
                heat
            ] += 1

        # ----------------------------------------------------
        # Distribusi seed ke heat.
        # Heat tercepat = heat terakhir.
        # ----------------------------------------------------

        heat_order = list(
            range(
                heat_count,
                0,
                -1,
            )
        )

        counters = {
            heat: 0
            for heat in heat_order
        }

        for seed_index in range(
            total_slots
        ):

            for heat in heat_order:

                if (
                    counters[heat]
                    < heat_sizes[heat]
                ):

                    heat_assignments.append(
                        heat
                    )

                    counters[heat] += 1

                    break

    # ========================================================
    # ASSIGN LANE
    # ========================================================

    heat_counters = defaultdict(int)

    for index, (
        seed,
        group,
    ) in enumerate(
        ordered
    ):

        heat = heat_assignments[
            index
        ]

        position = heat_counters[
            heat
        ]

        heat_counters[
            heat
        ] += 1

        if position >= LANE_COUNT:

            warnings.append(
                "LANE MELEBIHI KAPASITAS | "
                f"HEAT={heat}"
            )

            continue

        lane = LANE_ORDER[
            position
        ]

        for record in group:

            record["Heat"] = str(
                heat
            )

            record["Lane"] = str(
                lane
            )


# ============================================================
# SEED SEMUA EVENT
# ============================================================

def seed_all(
    records,
    warnings,
):

    groups = group_records(
        records
    )

    validate_relay_groups(
        groups,
        warnings,
    )

    event_groups = defaultdict(
        list
    )

    for group in groups.values():

        if not group:
            continue

        event = group[0][
            "No Event"
        ]

        event_groups[
            event
        ].append(
            group
        )

    for event in sorted(
        event_groups,
        key=lambda x: safe_int(x),
    ):

        seed_event(
            event_groups[event],
            warnings,
        )
# ============================================================
# RANKING GLOBAL PER NOMOR LOMBA
# ============================================================

def calculate_event_ranking(records):
    """
    Ranking dihitung GABUNGAN dari seluruh heat/seri
    dalam nomor lomba yang sama.

    SMA + PT:
        - tetap satu lomba
        - tetap satu heat/lane
        - ranking overall tetap gabungan

    Status:
        NO  = dapat ranking
        SQ  = tidak ranking
        SP  = tidak ranking
        DNS = tidak ranking
    """

    events = defaultdict(list)

    for record in records:

        events[
            record["No Event"]
        ].append(record)

    for event, event_records in events.items():

        # ----------------------------------------------------
        # Reset rank
        # ----------------------------------------------------

        for record in event_records:

            record["Rank"] = ""

        # ----------------------------------------------------
        # Ambil peserta yang sah
        # ----------------------------------------------------

        valid = []

        for record in event_records:

            status = clean_text(
                record.get(
                    "Status",
                    "NO",
                )
            )

            if status not in RANKABLE_STATUSES:
                continue

            finish = time_to_centiseconds(
                record.get(
                    "Finish Time",
                    "",
                )
            )

            if finish is None:
                continue

            valid.append(
                (
                    finish,
                    record,
                )
            )

        # ----------------------------------------------------
        # Urutkan waktu tercepat
        # ----------------------------------------------------

        valid.sort(
            key=lambda x: x[0]
        )

        # ----------------------------------------------------
        # COMPETITION RANK
        #
        # Contoh:
        #
        # 1
        # 2
        # 2
        # 4
        #
        # Bukan:
        #
        # 1
        # 2
        # 2
        # 3
        # ----------------------------------------------------

        previous_time = None
        previous_rank = 0

        for index, (
            finish,
            record,
        ) in enumerate(
            valid,
            start=1,
        ):

            if (
                previous_time is not None
                and finish == previous_time
            ):

                rank = previous_rank

            else:

                rank = index

            record["Rank"] = str(
                rank
            )

            previous_time = finish
            previous_rank = rank


# ============================================================
# SORT RECORD
# ============================================================

def sort_records(records):

    def sort_key(record):

        return (
            safe_int(
                record["No Event"]
            ),
            safe_int(
                record["Heat"]
            ),
            safe_int(
                record["Lane"]
            ),
            record["No Tim"],
            record["Nama Atlet"],
        )

    return sorted(
        records,
        key=sort_key,
    )

# ============================================================
# RANKING BERDASARKAN JENJANG
# ============================================================

def calculate_jenjang_ranking(records):

    events = defaultdict(list)

    for record in records:

        events[
            record["No Event"]
        ].append(record)

    for event, event_records in events.items():

        jenjang_groups = defaultdict(list)

        for record in event_records:

            jenjang = get_jenjang(
                record
            )

            if jenjang not in {
                "SMA SEDERAJAT",
                "PERGURUAN TINGGI",
            }:
                continue

            status = clean_text(
                record.get(
                    "Status",
                    "NO",
                )
            )

            if status not in RANKABLE_STATUSES:
                continue

            finish = time_to_centiseconds(
                record.get(
                    "Finish Time",
                    "",
                )
            )

            if finish is None:
                continue

            jenjang_groups[
                jenjang
            ].append(
                (
                    finish,
                    record,
                )
            )

        for jenjang, rows in jenjang_groups.items():

            rows.sort(
                key=lambda x: x[0]
            )

            previous_time = None
            previous_rank = 0

            for index, (
                finish,
                record,
            ) in enumerate(
                rows,
                start=1,
            ):

                if (
                    previous_time is not None
                    and finish == previous_time
                ):

                    rank = previous_rank

                else:

                    rank = index

                record[
                    f"Rank {jenjang}"
                ] = str(rank)

                previous_time = finish
                previous_rank = rank

# ============================================================
# HITUNG RANK PER EVENT + JENJANG
# ============================================================

def calculate_ranks(
    records,
):

    events = defaultdict(list)

    for record in records:

        events[
            record["No Event"]
        ].append(
            record
        )

    for event, event_records in events.items():

        # ----------------------------------------------------
        # Pisahkan ranking berdasarkan JENJANG.
        #
        # SMA dan PT tetap berada dalam heat/lane yang sama,
        # tetapi ranking dihitung sendiri-sendiri.
        # ----------------------------------------------------

        groups = defaultdict(list)

        for record in event_records:

            if not is_valid_result(
                record
            ):
                continue

            jenjang = normalized_jenjang(
                record
            )

            converted = (
                time_to_centiseconds(
                    record[
                        "Finish Time"
                    ]
                )
            )

            if converted is None:
                continue

            groups[
                jenjang
            ].append(
                (
                    converted,
                    record,
                )
            )

        # ----------------------------------------------------
        # RANKING SETIAP JENJANG
        # ----------------------------------------------------

        for jenjang, items in groups.items():

            items.sort(
                key=lambda x: x[0]
            )

            previous_time = None
            previous_rank = 0

            for index, (
                finish,
                record,
            ) in enumerate(
                items,
                start=1,
            ):

                if (
                    previous_time
                    is not None
                    and finish
                    == previous_time
                ):

                    rank = previous_rank

                else:

                    rank = index

                record["Rank"] = str(
                    rank
                )

                previous_time = finish
                previous_rank = rank

    # --------------------------------------------------------
    # Record non-NO tidak mendapat rank
    # --------------------------------------------------------

    for record in records:

        if not is_valid_result(
            record
        ):

            record["Rank"] = ""


# ============================================================
# MEDAL ELIGIBILITY
# ============================================================

def calculate_medal_eligibility(
    records,
):

    events = defaultdict(list)

    for record in records:

        events[
            record["No Event"]
        ].append(
            record
        )

    event_info = {}

    for event, event_records in events.items():

        # ----------------------------------------------------
        # Hitung peserta / tim unik.
        # Estafet dihitung sebagai 1 tim.
        # ----------------------------------------------------

        groups = group_records(
            event_records
        )

        valid_groups = []

        for group in groups.values():

            if not group:
                continue

            # Hanya hasil normal yang dianggap peserta
            # untuk menentukan apakah event >= 3.
            #
            # DNS tidak dianggap finish.
            # DQ tetap merupakan peserta lomba.
            # SP tetap peserta tetapi bukan hasil resmi.
            #

            has_participation = False

            for record in group:

                status = get_status(
                    record
                )

                if status in {
                    "NO",
                    "DQ",
                }:

                    has_participation = True
                    break

            if has_participation:

                valid_groups.append(
                    group
                )

        participant_count = len(
            valid_groups
        )

        event_info[event] = {
            "participant_count":
                participant_count,
            "medal_counted":
                participant_count >= 3,
        }

    return event_info


# ============================================================
# POINTS
# ============================================================

def calculate_points(
    records,
):

    """
    Poin hanya diberikan dari event dengan >= 3 peserta.

    Juara:
        1 = 3 poin
        2 = 2 poin
        3 = 1 poin

    Nomor < 3 peserta:
        Tetap juara/medali
        tetapi 0 poin untuk klasemen/penghargaan.

    Ranking tetap berdasarkan JENJANG.
    """

    event_info = calculate_medal_eligibility(
        records
    )

    points = defaultdict(
        int
    )

    for record in records:

        event = record[
            "No Event"
        ]

        rank_text = record[
            "Rank"
        ]

        if not rank_text:
            continue

        if not event_info.get(
            event,
            {}
        ).get(
            "medal_counted",
            False,
        ):

            continue

        try:

            rank = int(
                rank_text
            )

        except (
            ValueError,
            TypeError,
        ):

            continue

        if rank == 1:

            point = 3

        elif rank == 2:

            point = 2

        elif rank == 3:

            point = 1

        else:

            point = 0

        if point <= 0:
            continue

        # Untuk individu:
        # nama atlet.
        #
        # Untuk estafet:
        # gunakan No Tim.

        if is_relay(record):

            key = (
                "TEAM",
                normalized_jenjang(
                    record
                ),
                record[
                    "Jenis Kelamin"
                ],
                record[
                    "No Tim"
                ],
            )

        else:

            key = (
                "ATHLETE",
                normalized_jenjang(
                    record
                ),
                record[
                    "Jenis Kelamin"
                ],
                record[
                    "ID Atlet"
                ]
                or record[
                    "Nama Atlet"
                ],
            )

        points[key] += point

    return points, event_info


# ============================================================
# WRITE EVENT HEADER TXT
# ============================================================

def write_event_header(
    f,
    event,
    records,
):

    if not records:
        return

    first = records[0]

    event_title = (
        f"{first['Jarak']} "
        f"{first['Gaya']} "
        f"{first['Jenis Kelamin']}"
    )

    f.write("\n")

    f.write(
        "=" * 130
        + "\n"
    )

    left = f"ACARA {event}"

    line = (
        left.ljust(75)
        + event_title
    )

    f.write(
        line[:130]
        + "\n"
    )

    f.write(
        "=" * 130
        + "\n"
    )


# ============================================================
# WRITE HEAT HEADER TXT
# ============================================================

def write_heat_header(
    f,
    heat,
    relay=False,
):

    f.write("\n")

    f.write(
        f"SERI {heat}\n"
    )

    f.write(
        "-" * 130
        + "\n"
    )

    if relay:

        header = (
            format_cell(
                "LN",
                COL_LANE,
            )
            + format_cell(
                "NAMA TIM",
                COL_NAME,
            )
            + format_cell(
                "JENJANG",
                COL_JENJANG,
            )
            + format_cell(
                "ANGGOTA",
                COL_SCHOOL,
            )
            + format_cell(
                "SEED TIME",
                COL_SEED,
            )
            + format_cell(
                "FINISH TIME",
                COL_FINISH,
            )
            + format_cell(
                "RANK",
                COL_RANK,
            )
            + format_cell(
                "STATUS",
                COL_STATUS,
            )
        )

    else:

        header = (
            format_cell(
                "LN",
                COL_LANE,
            )
            + format_cell(
                "NAMA ATLET",
                COL_NAME,
            )
            + format_cell(
                "JENJANG",
                COL_JENJANG,
            )
            + format_cell(
                "NAMA SEKOLAH",
                COL_SCHOOL,
            )
            + format_cell(
                "SEED TIME",
                COL_SEED,
            )
            + format_cell(
                "FINISH TIME",
                COL_FINISH,
            )
            + format_cell(
                "RANK",
                COL_RANK,
            )
            + format_cell(
                "STATUS",
                COL_STATUS,
            )
        )

    f.write(
        header.rstrip()
        + "\n"
    )

    f.write(
        "-" * 130
        + "\n"
    )


# ============================================================
# EMPTY LANE TXT
# ============================================================

def write_empty_lane(
    f,
    lane,
):

    line = (
        format_cell(
            str(lane),
            COL_LANE,
        )
        + format_cell(
            "<KOSONG>",
            COL_NAME,
        )
        + format_cell(
            "",
            COL_JENJANG,
        )
        + format_cell(
            "",
            COL_SCHOOL,
        )
        + format_cell(
            "",
            COL_SEED,
        )
        + format_cell(
            "",
            COL_FINISH,
        )
        + format_cell(
            "",
            COL_RANK,
        )
        + format_cell(
            "",
            COL_STATUS,
        )
    )

    f.write(
        line.rstrip()
        + "\n"
    )


# ============================================================
# INDIVIDUAL TXT
# ============================================================

def write_individual(
    f,
    record,
):

    lane = record[
        "Lane"
    ]

    name = (
        record[
            "Nama Atlet"
        ]
        or "<KOSONG>"
    )

    school = record[
        "Nama Sekolah"
    ]

    jenjang = get_jenjang(
        record
    )

    seed = (
        record["Seed Time"]
        or "NT"
    )

    finish = record[
        "Finish Time"
    ]

    rank = record[
        "Rank"
    ]

    status = get_status(
        record
    )

    name_lines = wrap_text(
        name,
        COL_NAME,
    )

    school_lines = wrap_text(
        school,
        COL_SCHOOL,
    )

    line_count = max(
        len(name_lines),
        len(school_lines),
        1,
    )

    for i in range(
        line_count
    ):

        line = (
            format_cell(
                lane
                if i == 0
                else "",
                COL_LANE,
            )
            + format_cell(
                name_lines[i]
                if i < len(name_lines)
                else "",
                COL_NAME,
            )
            + format_cell(
                jenjang
                if i == 0
                else "",
                COL_JENJANG,
            )
            + format_cell(
                school_lines[i]
                if i < len(school_lines)
                else "",
                COL_SCHOOL,
            )
            + format_cell(
                seed
                if i == 0
                else "",
                COL_SEED,
            )
            + format_cell(
                finish
                if i == 0
                else "",
                COL_FINISH,
            )
            + format_cell(
                rank
                if i == 0
                else "",
                COL_RANK,
            )
            + format_cell(
                status
                if i == 0
                else "",
                COL_STATUS,
            )
        )

        f.write(
            line.rstrip()
            + "\n"
        )


# ============================================================
# RELAY TXT
# ============================================================

def write_relay_lane(
    f,
    lane,
    team,
):

    if not team:

        write_empty_lane(
            f,
            lane,
        )

        return

    first = team[0]

    team_name = (
        first["No Tim"]
        or first["Nama Sekolah"]
        or "<TANPA NAMA TIM>"
    )

    jenjang = get_jenjang(
        first
    )

    seed = (
        first["Seed Time"]
        or "NT"
    )

    finish = first[
        "Finish Time"
    ]

    rank = first[
        "Rank"
    ]

    status = get_status(
        first
    )

    member_lines = []

    for record in team:

        name = clean_text(
            record.get(
                "Nama Atlet",
                "",
            )
        )

        if name:

            member_lines.append(
                f"• {name}"
            )

    if not member_lines:

        member_lines = [
            "• <KOSONG>"
        ]

    team_lines = wrap_text(
        team_name,
        COL_NAME,
    )

    member_wrapped = []

    for member in member_lines:

        member_wrapped.extend(
            wrap_text(
                member,
                COL_SCHOOL,
            )
        )

    line_count = max(
        len(team_lines),
        len(member_wrapped),
        1,
    )

    for i in range(
        line_count
    ):

        line = (
            format_cell(
                str(lane)
                if i == 0
                else "",
                COL_LANE,
            )
            + format_cell(
                team_lines[i]
                if i < len(team_lines)
                else "",
                COL_NAME,
            )
            + format_cell(
                jenjang
                if i == 0
                else "",
                COL_JENJANG,
            )
            + format_cell(
                member_wrapped[i]
                if i < len(member_wrapped)
                else "",
                COL_SCHOOL,
            )
            + format_cell(
                seed
                if i == 0
                else "",
                COL_SEED,
            )
            + format_cell(
                finish
                if i == 0
                else "",
                COL_FINISH,
            )
            + format_cell(
                rank
                if i == 0
                else "",
                COL_RANK,
            )
            + format_cell(
                status
                if i == 0
                else "",
                COL_STATUS,
            )
        )

        f.write(
            line.rstrip()
            + "\n"
        )


# ============================================================
# OUTPUT TXT
# ============================================================

def write_formatted_output(
    records,
    warnings,
):

    events = defaultdict(list)

    for record in records:

        events[
            record["No Event"]
        ].append(
            record
        )

    with open(
        OUTPUT_FILE,
        "w",
        encoding="utf-8",
        newline="",
    ) as f:

        for event in sorted(
            events,
            key=lambda x: safe_int(x),
        ):

            event_records = sort_records(
                events[event]
            )

            if not event_records:
                continue

            write_event_header(
                f,
                event,
                event_records,
            )

            relay = is_relay(
                event_records[0]
            )

            heat_groups = defaultdict(
                list
            )

            if relay:

                team_map = {}

                for record in event_records:

                    key = (
                        record["Heat"],
                        record["Lane"],
                        record["No Tim"],
                    )

                    team_map.setdefault(
                        key,
                        [],
                    ).append(
                        record
                    )

                for key, team in team_map.items():

                    heat = safe_int(
                        key[0]
                    )

                    lane = safe_int(
                        key[1]
                    )

                    heat_groups[
                        heat
                    ].append(
                        (
                            lane,
                            team,
                        )
                    )

            else:

                for record in event_records:

                    heat = safe_int(
                        record["Heat"]
                    )

                    heat_groups[
                        heat
                    ].append(
                        record
                    )

            max_heat = max(
                heat_groups.keys()
            ) if heat_groups else 0

            for heat in range(
                1,
                max_heat + 1,
            ):

                write_heat_header(
                    f,
                    heat,
                    relay,
                )

                if relay:

                    lane_map = {}

                    for lane, team in heat_groups.get(
                        heat,
                        [],
                    ):

                        lane_map[
                            lane
                        ] = team

                    for lane in range(
                        1,
                        LANE_COUNT + 1,
                    ):

                        team = lane_map.get(
                            lane
                        )

                        if team:

                            write_relay_lane(
                                f,
                                lane,
                                team,
                            )

                        else:

                            write_empty_lane(
                                f,
                                lane,
                            )

                else:

                    lane_map = {}

                    for record in heat_groups.get(
                        heat,
                        [],
                    ):

                        lane = safe_int(
                            record[
                                "Lane"
                            ]
                        )

                        lane_map[
                            lane
                        ] = record

                    for lane in range(
                        1,
                        LANE_COUNT + 1,
                    ):

                        record = lane_map.get(
                            lane
                        )

                        if record:

                            write_individual(
                                f,
                                record,
                            )

                        else:

                            write_empty_lane(
                                f,
                                lane,
                            )

                f.write("\n")

            f.write("\n")

        if warnings:

            f.write(
                "\n"
            )

            f.write(
                "# ==================================================\n"
            )

            f.write(
                "# WARNING - PERLU CEK MANUAL\n"
            )

            f.write(
                "# ==================================================\n"
            )

            for warning in warnings:

                f.write(
                    "# "
                    + clean_text(
                        warning
                    )
                    + "\n"
                )


# ============================================================
# EXCEL ALIGNMENT
# ============================================================

def excel_center(
    cell,
    vertical="center",
):

    cell.alignment = Alignment(
        horizontal="center",
        vertical=vertical,
        wrap_text=True,
    )


def excel_left(
    cell,
    vertical="center",
):

    cell.alignment = Alignment(
        horizontal="left",
        vertical=vertical,
        wrap_text=True,
    )


# ============================================================
# EXCEL EVENT HEADER
# ============================================================

def write_excel_event_header(
    ws,
    row,
    event,
    event_title,
):

    ws.cell(
        row=row,
        column=1,
        value=f"ACARA {event}",
    )

    ws.merge_cells(
        start_row=row,
        start_column=2,
        end_row=row,
        end_column=8,
    )

    merged = ws.cell(
        row=row,
        column=2,
    )

    merged.value = event_title

    for col in range(
        1,
        9,
    ):

        cell = ws.cell(
            row=row,
            column=col,
        )

        cell.fill = EVENT_FILL
        cell.font = EVENT_FONT
        cell.border = EVENT_BORDER

        excel_center(
            cell
        )

    ws.row_dimensions[
        row
    ].height = 24

    return row + 1


# ============================================================
# EXCEL HEAT HEADER
# ============================================================

def write_excel_heat_header(
    ws,
    row,
    heat,
):

    ws.cell(
        row=row,
        column=1,
        value=f"SERI {heat}",
    )

    ws.merge_cells(
        start_row=row,
        start_column=1,
        end_row=row,
        end_column=8,
    )

    cell = ws.cell(
        row=row,
        column=1,
    )

    cell.fill = HEAT_FILL
    cell.font = HEAT_FONT

    excel_left(
        cell
    )

    for col in range(
        1,
        9,
    ):

        ws.cell(
            row=row,
            column=col,
        ).border = CELL_BORDER

    row += 1

    for col, header in enumerate(
        EXCEL_COLUMNS,
        start=1,
    ):

        cell = ws.cell(
            row=row,
            column=col,
            value=header,
        )

        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.border = CELL_BORDER

        excel_center(
            cell
        )

    ws.row_dimensions[
        row
    ].height = 22

    return row + 1


# ============================================================
# EXCEL EMPTY
# ============================================================

def write_excel_empty_lane(
    ws,
    row,
    lane,
):

    values = [
        lane,
        "<KOSONG>",
        "",
        "",
        "",
        "",
        "",
        "NO",
    ]

    for col, value in enumerate(
        values,
        start=1,
    ):

        cell = ws.cell(
            row=row,
            column=col,
            value=value,
        )

        cell.border = CELL_BORDER
        cell.fill = EMPTY_FILL
        cell.font = NORMAL_FONT

        if col == 2:

            excel_left(
                cell
            )

        else:

            excel_center(
                cell
            )

    ws.row_dimensions[
        row
    ].height = 20

    return row + 1


# ============================================================
# EXCEL INDIVIDUAL
# ============================================================

def write_excel_individual(
    ws,
    row,
    lane,
    record,
):

    seed = (
        record["Seed Time"]
        or "NT"
    )

    values = [
        lane,
        record["Nama Atlet"]
        or "<KOSONG>",
        get_jenjang(
            record
        ),
        record["Nama Sekolah"],
        seed,
        record["Finish Time"],
        record["Rank"],
        get_status(
            record
        ),
    ]

    for col, value in enumerate(
        values,
        start=1,
    ):

        cell = ws.cell(
            row=row,
            column=col,
            value=value,
        )

        cell.border = CELL_BORDER
        cell.font = NORMAL_FONT

        if col in (
            2,
            4,
        ):

            excel_left(
                cell
            )

        else:

            excel_center(
                cell
            )

    ws.row_dimensions[
        row
    ].height = 20

    return row + 1


# ============================================================
# EXCEL RELAY
# ============================================================

def write_excel_relay(
    ws,
    row,
    lane,
    team,
):

    if not team:

        return write_excel_empty_lane(
            ws,
            row,
            lane,
        )

    first = team[0]

    team_name = (
        first["No Tim"]
        or first["Nama Sekolah"]
        or "<TANPA NAMA TIM>"
    )

    seed = (
        first["Seed Time"]
        or "NT"
    )

    values = [
        lane,
        team_name,
        get_jenjang(
            first
        ),
        first["Nama Sekolah"],
        seed,
        first["Finish Time"],
        first["Rank"],
        get_status(
            first
        ),
    ]

    for col, value in enumerate(
        values,
        start=1,
    ):

        cell = ws.cell(
            row=row,
            column=col,
            value=value,
        )

        cell.border = CELL_BORDER
        cell.font = NORMAL_FONT

        if col in (
            2,
            4,
        ):

            excel_left(
                cell
            )

        else:

            excel_center(
                cell
            )

    ws.row_dimensions[
        row
    ].height = 20

    row += 1

    for member in team:

        member_name = (
            member["Nama Atlet"]
            or "<KOSONG>"
        )

        ws.cell(
            row=row,
            column=2,
            value=f"• {member_name}",
        )

        for col in range(
            1,
            9,
        ):

            cell = ws.cell(
                row=row,
                column=col,
            )

            cell.border = CELL_BORDER
            cell.font = NORMAL_FONT

            if col == 2:

                excel_left(
                    cell
                )

            else:

                excel_center(
                    cell
                )

        ws.row_dimensions[
            row
        ].height = 20

        row += 1

    return row


# ============================================================
# EXCEL STATUS DROPDOWN
# ============================================================

def add_status_dropdown(
    ws,
    data_rows,
):

    if not data_rows:
        return

    status_dropdown = DataValidation(
        type="list",
        formula1='"NO,DQ,DNS,SP"',
        allow_blank=False,
    )

    status_dropdown.error = (
        "Pilih status: NO, DQ, DNS, atau SP."
    )

    status_dropdown.errorTitle = (
        "Status tidak valid"
    )

    status_dropdown.prompt = (
        "Pilih status hasil lomba."
    )

    status_dropdown.promptTitle = (
        "STATUS"
    )

    ws.add_data_validation(
        status_dropdown
    )

    for row in data_rows:

        status_dropdown.add(
            ws.cell(
                row=row,
                column=8,
            )
        )


# ============================================================
# EXCEL RANK FORMULA
# ============================================================

def setup_excel_ranking_formula(
    ws,
    event_rows,
):

    """
    Ranking:
        - Per EVENT
        - Per JENJANG
        - Hanya NO
        - Finish Time tercepat = 1
        - Tie = rank sama
    """

    if not event_rows:
        return

    start_row = min(
        event_rows
    )

    end_row = max(
        event_rows
    )

    for row in event_rows:

        # C = Jenjang
        # F = Finish Time
        # H = Status

        formula = (
            f'=IF(OR(H{row}<>"NO",'
            f'F{row}=""),"",'
            f'COUNTIFS('
            f'$C${start_row}:$C${end_row},C{row},'
            f'$F${start_row}:$F${end_row},"<"&F{row},'
            f'$H${start_row}:$H${end_row},"NO"'
            f')+1)'
        )

        cell = ws.cell(
            row=row,
            column=7,
            value=formula,
        )

        excel_center(
            cell
        )


# ============================================================
# EXCEL SETUP
# ============================================================

def setup_excel_sheet(
    ws,
):

    for column, width in EXCEL_COLUMN_WIDTHS.items():

        ws.column_dimensions[
            column
        ].width = width

    ws.freeze_panes = "A1"

    ws.sheet_view.showGridLines = False

    ws.page_setup.orientation = "landscape"

    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0

    ws.sheet_properties.pageSetUpPr.fitToPage = True

    ws.page_margins.left = 0.25
    ws.page_margins.right = 0.25
    ws.page_margins.top = 0.5
    ws.page_margins.bottom = 0.5

    ws.print_options.horizontalCentered = True


# ============================================================
# EXCEL AWARD SHEET
# ============================================================

def write_award_sheet(
    wb,
    records,
):

    points, event_info = calculate_points(
        records
    )

    ws = wb.create_sheet(
        "Penghargaan"
    )

    ws.sheet_view.showGridLines = False

    # --------------------------------------------------------
    # TITLE
    # --------------------------------------------------------

    ws.merge_cells(
        "A1:F1"
    )

    ws["A1"] = (
        "REKAP PENGHARGAAN"
    )

    ws["A1"].font = Font(
        bold=True,
        size=16,
        color="FFFFFF",
    )

    ws["A1"].fill = EVENT_FILL

    excel_center(
        ws["A1"]
    )

    # --------------------------------------------------------
    # AWARD INDIVIDU
    # --------------------------------------------------------

    award_rows = [
        (
            "PERENANG TERBAIK SMA PUTRA",
            "ATHLETE",
            "SMA",
            "PUTRA",
        ),
        (
            "PERENANG TERBAIK SMA PUTRI",
            "ATHLETE",
            "SMA",
            "PUTRI",
        ),
        (
            "PERENANG TERBAIK PT PUTRA",
            "ATHLETE",
            "PT",
            "PUTRA",
        ),
        (
            "PERENANG TERBAIK PT PUTRI",
            "ATHLETE",
            "PT",
            "PUTRI",
        ),
    ]

    row = 3

    for title, kind, jenjang, gender in award_rows:

        ws.merge_cells(
            start_row=row,
            start_column=1,
            end_row=row,
            end_column=6,
        )

        cell = ws.cell(
            row=row,
            column=1,
            value=title,
        )

        cell.fill = HEAT_FILL
        cell.font = HEAT_FONT

        excel_left(
            cell
        )

        row += 1

        headers = [
            "RANK",
            "NAMA",
            "JENJANG",
            "SEKOLAH",
            "POIN",
            "STATUS",
        ]

        for col, header in enumerate(
            headers,
            start=1,
        ):

            cell = ws.cell(
                row=row,
                column=col,
                value=header,
            )

            cell.fill = HEADER_FILL
            cell.font = HEADER_FONT
            cell.border = CELL_BORDER

            excel_center(
                cell
            )

        row += 1

        candidates = []

        for record in records:

            if is_relay(record):
                continue

            if normalized_jenjang(
                record
            ) != jenjang:
                continue

            if clean_text(
                record[
                    "Jenis Kelamin"
                ]
            ) != gender:
                continue

            key = (
                "ATHLETE",
                jenjang,
                gender,
                record[
                    "ID Atlet"
                ]
                or record[
                    "Nama Atlet"
                ],
            )

            point = points.get(
                key,
                0,
            )

            if point > 0:

                candidates.append(
                    (
                        point,
                        record,
                    )
                )

        # ----------------------------------------------------
        # Hapus duplikasi atlet
        # ----------------------------------------------------

        athlete_map = {}

        for point, record in candidates:

            athlete_key = (
                record["ID Atlet"]
                or record["Nama Atlet"]
            )

            if (
                athlete_key not in athlete_map
                or point
                > athlete_map[
                    athlete_key
                ][0]
            ):

                athlete_map[
                    athlete_key
                ] = (
                    point,
                    record,
                )

        candidates = list(
            athlete_map.values()
        )

        candidates.sort(
            key=lambda x: (
                -x[0],
                x[1]["Nama Atlet"],
            )
        )

        for index, (
            point,
            record,
        ) in enumerate(
            candidates[:3],
            start=1,
        ):

            values = [
                index,
                record["Nama Atlet"],
                get_jenjang(record),
                record["Nama Sekolah"],
                point,
                "PEMENANG",
            ]

            for col, value in enumerate(
                values,
                start=1,
            ):

                cell = ws.cell(
                    row=row,
                    column=col,
                    value=value,
                )

                cell.border = CELL_BORDER

                if col == 2:

                    excel_left(
                        cell
                    )

                else:

                    excel_center(
                        cell
                    )

            row += 1

        row += 1

    # --------------------------------------------------------
    # SEKOLAH TERBAIK
    # --------------------------------------------------------

    school_points = defaultdict(
        int
    )

    school_jenjang = {}

    for record in records:

        if not record["Rank"]:
            continue

        event = record[
            "No Event"
        ]

        if not event_info.get(
            event,
            {},
        ).get(
            "medal_counted",
            False,
        ):
            continue

        try:

            rank = int(
                record["Rank"]
            )

        except (
            ValueError,
            TypeError,
        ):

            continue

        if rank == 1:
            point = 3

        elif rank == 2:
            point = 2

        elif rank == 3:
            point = 1

        else:
            point = 0

        if point <= 0:
            continue

        school = record[
            "Nama Sekolah"
        ]

        jenjang = normalized_jenjang(
            record
        )

        if not school:
            continue

        school_points[
            (
                jenjang,
                school,
            )
        ] += point

        school_jenjang[
            school
        ] = jenjang

    for title, jenjang in [
        (
            "SMA TERBAIK",
            "SMA",
        ),
        (
            "PT TERBAIK",
            "PT",
        ),
    ]:

        ws.merge_cells(
            start_row=row,
            start_column=1,
            end_row=row,
            end_column=6,
        )

        cell = ws.cell(
            row=row,
            column=1,
            value=title,
        )

        cell.fill = HEAT_FILL
        cell.font = HEAT_FONT

        excel_left(
            cell
        )

        row += 1

        headers = [
            "RANK",
            "NAMA SEKOLAH",
            "JENJANG",
            "POIN",
            "MEDALI",
            "STATUS",
        ]

        for col, header in enumerate(
            headers,
            start=1,
        ):

            cell = ws.cell(
                row=row,
                column=col,
                value=header,
            )

            cell.fill = HEADER_FILL
            cell.font = HEADER_FONT
            cell.border = CELL_BORDER

            excel_center(
                cell
            )

        row += 1

        schools = []

        for (
            (
                school_jenjang_key,
                school,
            ),
            point,
        ) in school_points.items():

            if school_jenjang_key != jenjang:
                continue

            schools.append(
                (
                    point,
                    school,
                )
            )

        schools.sort(
            key=lambda x: (
                -x[0],
                x[1],
            )
        )

        for index, (
            point,
            school,
        ) in enumerate(
            schools[:3],
            start=1,
        ):

            values = [
                index,
                school,
                jenjang,
                point,
                "",
                "PEMENANG",
            ]

            for col, value in enumerate(
                values,
                start=1,
            ):

                cell = ws.cell(
                    row=row,
                    column=col,
                    value=value,
                )

                cell.border = CELL_BORDER

                if col == 2:

                    excel_left(
                        cell
                    )

                else:

                    excel_center(
                        cell
                    )

            row += 1

        row += 1

    # --------------------------------------------------------
    # WIDTH
    # --------------------------------------------------------

    widths = {
        "A": 12,
        "B": 34,
        "C": 22,
        "D": 42,
        "E": 12,
        "F": 14,
    }

    for col, width in widths.items():

        ws.column_dimensions[
            col
        ].width = width

    ws.freeze_panes = "A3"


# ============================================================
# OUTPUT EXCEL
# ============================================================

def write_spreadsheet_output(
    records,
):

    events = defaultdict(list)

    for record in records:

        events[
            record["No Event"]
        ].append(
            record
        )

    wb = Workbook()

    ws = wb.active

    ws.title = "Hasil Lomba"

    setup_excel_sheet(
        ws
    )

    row = 1

    # --------------------------------------------------------
    # Data rows per event.
    # Digunakan untuk formula rank.
    # --------------------------------------------------------

    event_data_rows = defaultdict(
        list
    )

    all_status_rows = []

    for event in sorted(
        events,
        key=lambda x: safe_int(x),
    ):

        event_records = sort_records(
            events[event]
        )

        if not event_records:
            continue

        first = event_records[0]

        event_title = (
            f"{first['Jarak']} "
            f"{first['Gaya']} "
            f"{first['Jenis Kelamin']}"
        )

        row = write_excel_event_header(
            ws,
            row,
            event,
            event_title,
        )

        relay = is_relay(
            first
        )

        heat_groups = defaultdict(
            dict
        )

        if relay:

            team_map = {}

            for record in event_records:

                key = (
                    record["Heat"],
                    record["Lane"],
                    record["No Tim"],
                )

                team_map.setdefault(
                    key,
                    [],
                ).append(
                    record
                )

            for (
                key,
                team,
            ) in team_map.items():

                heat = safe_int(
                    key[0]
                )

                lane = safe_int(
                    key[1]
                )

                heat_groups[
                    heat
                ][
                    lane
                ] = team

        else:

            for record in event_records:

                heat = safe_int(
                    record["Heat"]
                )

                lane = safe_int(
                    record["Lane"]
                )

                heat_groups[
                    heat
                ][
                    lane
                ] = record

        max_heat = max(
            heat_groups.keys()
        ) if heat_groups else 0

        # ====================================================
        # SETIAP HEAT
        # ====================================================

        for heat in range(
            1,
            max_heat + 1,
        ):

            row = write_excel_heat_header(
                ws,
                row,
                heat,
            )

            for lane in range(
                1,
                LANE_COUNT + 1,
            ):

                item = heat_groups[
                    heat
                ].get(
                    lane
                )

                if not item:

                    row = write_excel_empty_lane(
                        ws,
                        row,
                        lane,
                    )

                    continue

                # --------------------------------------------
                # INDIVIDU
                # --------------------------------------------

                if not relay:

                    data_row = row

                    row = write_excel_individual(
                        ws,
                        row,
                        lane,
                        item,
                    )

                    event_data_rows[
                        event
                    ].append(
                        data_row
                    )

                    all_status_rows.append(
                        data_row
                    )

                # --------------------------------------------
                # ESTAFET
                # --------------------------------------------

                else:

                    data_row = row

                    row = write_excel_relay(
                        ws,
                        row,
                        lane,
                        item,
                    )

                    # Baris utama tim adalah row pertama.
                    event_data_rows[
                        event
                    ].append(
                        data_row
                    )

                    all_status_rows.append(
                        data_row
                    )

            row += 1

        row += 1

    # ========================================================
    # PASANG FORMULA RANK PER EVENT
    # ========================================================

    for event, rows in event_data_rows.items():

        setup_excel_ranking_formula(
            ws,
            rows,
        )

    # ========================================================
    # STATUS DROPDOWN
    # ========================================================

    add_status_dropdown(
        ws,
        all_status_rows,
    )

    # ========================================================
    # SHEET PENGHARGAAN
    # ========================================================

    write_award_sheet(
        wb,
        records,
    )

    # ========================================================
    # PRINT AREA
    # ========================================================

    if ws.max_row > 0:

        ws.print_area = (
            f"A1:H{ws.max_row}"
        )

    # ========================================================
    # SAVE
    # ========================================================

    wb.save(
        SPREADSHEET_FILE
    )


# ============================================================
# VALIDASI HASIL
# ============================================================

def validate_result(
    records,
    warnings,
):

    occupancy = defaultdict(list)

    for record in records:

        event = record[
            "No Event"
        ]

        heat = record[
            "Heat"
        ]

        lane = record[
            "Lane"
        ]

        if not heat or not lane:

            warnings.append(
                "SEEDING TIDAK LENGKAP | "
                f"EVENT={event} | "
                f"ATLET={record['Nama Atlet']}"
            )

            continue

        key = (
            event,
            heat,
            lane,
        )

        occupancy[key].append(
            record
        )

    for key, group in occupancy.items():

        if len(group) <= 1:
            continue

        if all(
            is_relay(record)
            for record in group
        ):

            teams = {
                clean_text(
                    record["No Tim"]
                )
                for record in group
            }

            if len(teams) == 1:
                continue

        warnings.append(
            "KONFLIK LANE | "
            f"EVENT={key[0]} | "
            f"HEAT={key[1]} | "
            f"LANE={key[2]}"
        )



# ============================================================
# JUMLAH PESERTA SAH DALAM EVENT
# ============================================================

def get_valid_event_participants(
    event_records
):

    valid = []

    for record in event_records:

        status = clean_text(
            record.get(
                "Status",
                "NO",
            )
        )

        if status not in RANKABLE_STATUSES:
            continue

        finish = time_to_centiseconds(
            record.get(
                "Finish Time",
                "",
            )
        )

        if finish is None:
            continue

        valid.append(
            record
        )

    return valid

# ============================================================
# STATISTIK
# ============================================================

def print_statistics(
    records,
    warnings,
):

    events = defaultdict(list)

    for record in records:

        events[
            record["No Event"]
        ].append(
            record
        )

    event_info = calculate_medal_eligibility(
        records
    )

    print()
    print(
        "=" * 80
    )

    print(
        "V5.2 - SEEDING + RANKING JENJANG + STATUS + MEDAL"
    )

    print(
        "=" * 80
    )

    print(
        f"Input        : {INPUT_FILE}"
    )

    print(
        f"Output TXT   : {OUTPUT_FILE}"
    )

    print(
        f"Output Excel : {SPREADSHEET_FILE}"
    )

    print(
        f"Total baris  : {len(records)}"
    )

    print(
        f"Total event  : {len(events)}"
    )

    print(
        f"Warning      : {len(warnings)}"
    )

    print()

    print(
        "-" * 80
    )

    print(
        "EVENT"
    )

    print(
        "-" * 80
    )

    for event in sorted(
        events,
        key=lambda x: safe_int(x),
    ):

        rows = events[
            event
        ]

        groups = group_records(
            rows
        )

        participant_count = event_info.get(
            event,
            {},
        ).get(
            "participant_count",
            0,
        )

        medal_counted = event_info.get(
            event,
            {},
        ).get(
            "medal_counted",
            False,
        )

        if rows and is_relay(
            rows[0]
        ):

            teams = {
                (
                    row["No Tim"]
                    or row["Nama Sekolah"]
                )
                for row in rows
            }

            print(
                f"Event {event}: "
                f"{len(teams)} tim / "
                f"{len(rows)} atlet | "
                f"Peserta={participant_count} | "
                f"Medal Tally="
                f"{'YA' if medal_counted else 'TIDAK'}"
            )

        else:

            print(
                f"Event {event}: "
                f"{len(groups)} peserta | "
                f"Medal Tally="
                f"{'YA' if medal_counted else 'TIDAK'}"
            )

    if warnings:

        print()

        print(
            "-" * 80
        )

        print(
            "WARNING"
        )

        print(
            "-" * 80
        )

        for warning in warnings:

            print(
                warning
            )

    else:

        print()

        print(
            "SEEDING BERHASIL - "
            "TIDAK ADA WARNING"
        )

    print(
        "=" * 80
    )


# ============================================================
# MAIN
# ============================================================

def main():

    print()

    print(
        "=" * 80
    )

    print(
        "V5.2 - SEEDING + RANKING JENJANG + STATUS + MEDAL"
    )

    print(
        "=" * 80
    )

    # ========================================================
    # BACA
    # ========================================================

    records, warnings = read_records()

    if not records:

        print()
        print(
            "Tidak ada data untuk diproses."
        )

        return

    # ========================================================
    # DEFAULT STATUS
    # ========================================================

    for record in records:

        if record["Status"] not in VALID_STATUSES:

            record["Status"] = "NO"

    # ========================================================
    # SEEDING
    # ========================================================

    seed_all(
        records,
        warnings,
    )
    # ========================================================
    # RANKING GLOBAL SEMUA SERI
    # ========================================================

    calculate_event_ranking(
        records
    )

    # ========================================================
    # RANKING SMA / PT
    # ========================================================

    calculate_jenjang_ranking(
        records
    )

    # ========================================================
    # RANKING
    #
    # PER EVENT + PER JENJANG
    # ========================================================

    calculate_ranks(
        records
    )

    # ========================================================
    # VALIDASI
    # ========================================================

    validate_result(
        records,
        warnings,
    )

    # ========================================================
    # SORT
    # ========================================================

    records = sort_records(
        records
    )

    # ========================================================
    # TXT
    # ========================================================

    write_formatted_output(
        records,
        warnings,
    )

    # ========================================================
    # EXCEL
    # ========================================================

    write_spreadsheet_output(
        records
    )

    # ========================================================
    # STATISTIK
    # ========================================================

    print_statistics(
        records,
        warnings,
    )


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":

    main()
