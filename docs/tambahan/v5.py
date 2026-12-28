import csv
import re
from collections import defaultdict

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

# ============================================================
# V5.4
# SEEDING + RANKING + STATUS + PENGHARGAAN FORMULA
# GOOGLE SHEETS FRIENDLY
# ============================================================
#
# ATURAN:
#
# 1. SMA + PT:
#    - Digabung untuk heat
#    - Digabung untuk lane
#    - DIPISAH untuk ranking berdasarkan JENJANG
#
# 2. RANKING:
#    - Dihitung langsung oleh spreadsheet
#    - Event sama
#    - Jenjang sama
#    - Status NO
#    - Finish Time tercepat = rank 1
#    - Tie = rank sama
#
# 3. STATUS:
#    NO
#    DQ
#    DNS
#    SP
#
# 4. SEEDING:
#    Seed tercepat -> heat terakhir
#
# 5. LANE:
#    4 -> 5 -> 3 -> 6 -> 2 -> 7 -> 1 -> 8
#
# 6. MEDAL / POIN:
#    - Event layak medali jika peserta/tim >= 3
#    - Untuk relay, 1 tim = 1 peserta
#    - NO dan DQ dihitung sebagai peserta
#    - DNS dan SP tidak dihitung
#    - Poin hanya untuk status NO
#    - Rank 1 = 3 poin
#    - Rank 2 = 2 poin
#    - Rank 3 = 1 poin
#
# 7. PENGHARGAAN:
#    - Dihitung dengan FORMULA spreadsheet
#    - Bukan nilai statis dari Python
#    - Perubahan Finish Time / Status akan
#      mengubah penghargaan secara otomatis
#
# 8. GOOGLE SHEETS:
#    - Kolom bantu di Hasil Lomba disembunyikan
#    - Kolom bantu:
#        I = EVENT
#        J = JENIS KELAMIN
#        K = ID ATLET
#        L = NO TIM
#        M = POIN
#        N = MEDAL ELIGIBLE
#
# 9. TIDAK ADA OUTPUT TXT.
#    Hanya menghasilkan v5.xlsx.
#
# ============================================================


# ============================================================
# FILE
# ============================================================

BASE_DIR = r"D:\Hub\02_Workspace\Sandbox\Buku Hasil"

INPUT_FILE = BASE_DIR + r"\v4.txt"
SPREADSHEET_FILE = BASE_DIR + r"\v5.xlsx"


# ============================================================
# HEADER INPUT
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

VALID_STATUSES = {
    "NO",
    "DQ",
    "DNS",
    "SP",
}

DEFAULT_STATUS = "NO"

RANKABLE_STATUSES = {
    "NO",
}


# ============================================================
# EXCEL COLUMNS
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


# ============================================================
# HIDDEN HELPER COLUMNS
# ============================================================

HELPER_COLUMNS = {
    "I": "EVENT",
    "J": "JENIS KELAMIN",
    "K": "ID ATLET",
    "L": "NO TIM",
    "M": "POIN",
    "N": "MEDAL ELIGIBLE",
}


# ============================================================
# EXCEL COLUMN WIDTH
# ============================================================

EXCEL_COLUMN_WIDTHS = {
    "A": 8,
    "B": 34,
    "C": 22,
    "D": 42,
    "E": 16,
    "F": 16,
    "G": 12,
    "H": 14,
    "I": 12,
    "J": 16,
    "K": 20,
    "L": 16,
    "M": 10,
    "N": 18,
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

def normalize_swim_time(value):
    """
    Normalisasi waktu renang ke format MM:SS.CC.

    Contoh:
        00:02:33:15 -> 02:33.15
        00:02:22:19 -> 02:22.19
        02:33:15    -> 02:33.15
        2:33.15     -> 02:33.15
        02:33.15    -> 02:33.15
        NT          -> NT
        kosong      -> ""
    """

    if value is None:
        return ""

    value = str(value).strip().upper()

    if value in {
        "",
        "NT",
        "DNS",
        "DQ",
        "SP",
        "-",
    }:
        return value

    # --------------------------------------------------------
    # FORMAT LAMA:
    # HH:MM:SS:CC
    # --------------------------------------------------------

    match = re.fullmatch(
        r"(\d+):(\d{2}):(\d{2}):(\d{2})",
        value,
    )

    if match:

        hours = int(match.group(1))
        minutes = int(match.group(2))
        seconds = int(match.group(3))
        centiseconds = int(match.group(4))

        total_minutes = (
            hours * 60
            + minutes
        )

        return (
            f"{total_minutes:02d}:"
            f"{seconds:02d}."
            f"{centiseconds:02d}"
        )

    # --------------------------------------------------------
    # FORMAT:
    # MM:SS.CC
    # --------------------------------------------------------

    match = re.fullmatch(
        r"(\d+):(\d{2})[.,](\d{2})",
        value,
    )

    if match:

        minutes = int(match.group(1))
        seconds = int(match.group(2))
        centiseconds = int(match.group(3))

        return (
            f"{minutes:02d}:"
            f"{seconds:02d}."
            f"{centiseconds:02d}"
        )

    # --------------------------------------------------------
    # FORMAT:
    # MM:SS:CC
    # --------------------------------------------------------

    match = re.fullmatch(
        r"(\d+):(\d{2}):(\d{2})",
        value,
    )

    if match:

        minutes = int(match.group(1))
        seconds = int(match.group(2))
        centiseconds = int(match.group(3))

        return (
            f"{minutes:02d}:"
            f"{seconds:02d}."
            f"{centiseconds:02d}"
        )

    # --------------------------------------------------------
    # FORMAT ANGKA DESIMAL
    # Misalnya 153.25 = 153,25 detik
    # --------------------------------------------------------

    match = re.fullmatch(
        r"(\d+)[.,](\d{2})",
        value,
    )

    if match:

        total_seconds = int(
            match.group(1)
        )

        centiseconds = int(
            match.group(2)
        )

        minutes = (
            total_seconds // 60
        )

        seconds = (
            total_seconds % 60
        )

        return (
            f"{minutes:02d}:"
            f"{seconds:02d}."
            f"{centiseconds:02d}"
        )

    # --------------------------------------------------------
    # FORMAT DETIK BULAT
    # --------------------------------------------------------

    if re.fullmatch(
        r"\d+",
        value,
    ):

        total_seconds = int(value)

        minutes = (
            total_seconds // 60
        )

        seconds = (
            total_seconds % 60
        )

        return (
            f"{minutes:02d}:"
            f"{seconds:02d}.00"
        )

    # --------------------------------------------------------
    # KALAU FORMAT TIDAK DIKENALI
    # BIARKAN NILAI ASLI
    # --------------------------------------------------------

    return value


def time_to_centiseconds(value):
    """
    Mengubah waktu renang menjadi integer centisecond.

    Contoh:
        02:33.15 -> 15315
        02:16.36 -> 13636
        02:00.00 -> 12000
        NT       -> None
    """

    normalized = normalize_swim_time(
        value
    )

    if normalized in {
        "",
        "NT",
        "DNS",
        "DQ",
        "SP",
        "-",
    }:
        return None

    match = re.fullmatch(
        r"(\d+):(\d{2})\.(\d{2})",
        normalized,
    )

    if not match:
        return None

    minutes = int(
        match.group(1)
    )

    seconds = int(
        match.group(2)
    )

    centiseconds = int(
        match.group(3)
    )

    return (
        minutes * 60 * 100
        + seconds * 100
        + centiseconds
    )


def is_zero_time(value):

    return (
        time_to_centiseconds(value)
        is None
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

    if kategori in {
        "PT",
        "PERGURUAN TINGGI",
    }:
        return "PERGURUAN TINGGI"

    if kategori in {
        "SMA",
        "SMA SEDERAJAT",
    }:
        return "SMA SEDERAJAT"

    return kategori


def normalized_jenjang(record):

    jenjang = get_jenjang(
        record
    )

    if jenjang == "SMA SEDERAJAT":
        return "SMA"

    if jenjang == "PERGURUAN TINGGI":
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
        return DEFAULT_STATUS

    return status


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

                # ====================================================
                # NORMALISASI WAKTU RENANG
                # ====================================================

                record["Seed Time"] = normalize_swim_time(
                    record["Seed Time"]
                )

                record["Finish Time"] = normalize_swim_time(
                    record["Finish Time"]
                )

                # ====================================================
                # STATUS
                # ====================================================

                status = get_status(
                    record
                )

                record["Status"] = status

                record["Heat"] = ""
                record["Lane"] = ""
                record["Rank"] = ""

                records.append(
                    record
                )

    except FileNotFoundError:

        print()
        print(
            "ERROR: v4.txt tidak ditemukan."
        )
        print(
            INPUT_FILE
        )

        return [], []

    except Exception as error:

        print()
        print(
            "ERROR MEMBACA DATA:"
        )
        print(error)

        return [], []

    return records, warnings


# ============================================================
# GROUP RECORDS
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
                start:start + 4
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
# GROUP SEED TIME
# ============================================================

def group_seed_time(group):

    valid_times = []

    for record in group:

        seed = time_to_centiseconds(
            record.get(
                "Seed Time",
                "",
            )
        )

        if seed is not None:
            valid_times.append(
                seed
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

        return (
            first["No Tim"]
            or first["Nama Sekolah"]
            or ""
        )

    return first[
        "Nama Atlet"
    ]


# ============================================================
# SEED EVENT
# ============================================================

def seed_event(
    event_groups,
    warnings,
):

    seeded = []
    unseeded = []

    for group in event_groups:

        seed = group_seed_time(
            group
        )

        if seed is None:

            unseeded.append(
                group
            )

        else:

            seeded.append(
                (
                    seed,
                    group,
                )
            )

    seeded.sort(
        key=lambda x: x[0]
    )

    unseeded.sort(
        key=lambda x: (
            group_label(x),
            x[0].get(
                "Nama Sekolah",
                "",
            ),
        )
    )

    ordered = [
        group
        for _, group in seeded
    ]

    ordered.extend(
        unseeded
    )

    total = len(ordered)

    if total == 0:
        return

    heat_count = max(
        1,
        (
            total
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
    # ========================================================

    elif heat_count == 2:

        heat_assignments = []

        for index in range(total):

            if index % 2 == 0:
                heat_assignments.append(2)
            else:
                heat_assignments.append(1)

    # ========================================================
    # 3 HEAT ATAU LEBIH
    # ========================================================

    else:

        base = total // heat_count
        remainder = total % heat_count

        heat_sizes = {
            heat: base
            for heat in range(
                1,
                heat_count + 1,
            )
        }

        for i in range(remainder):

            heat = heat_count - i

            heat_sizes[heat] += 1

        heat_assignments = []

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

        for _ in ordered:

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
    # LANE
    # ========================================================

    heat_counters = defaultdict(int)

    for index, group in enumerate(ordered):

        heat = heat_assignments[index]

        position = heat_counters[
            heat
        ]

        heat_counters[
            heat
        ] += 1

        if position >= LANE_COUNT:

            warnings.append(
                f"LANE PENUH | HEAT={heat}"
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
        key=safe_int,
    ):

        seed_event(
            event_groups[event],
            warnings,
        )


# ============================================================
# SORT RECORD
# ============================================================

def sort_records(records):

    return sorted(
        records,
        key=lambda record: (
            safe_int(
                record["No Event"]
            ),
            safe_int(
                record["Heat"]
            ),
            safe_int(
                record["Lane"]
            ),
            record["Nama Atlet"],
        )
    )


# ============================================================
# ALIGNMENT
# ============================================================

def center(cell):

    cell.alignment = Alignment(
        horizontal="center",
        vertical="center",
        wrap_text=True,
    )


def left(cell):

    cell.alignment = Alignment(
        horizontal="left",
        vertical="center",
        wrap_text=True,
    )


# ============================================================
# EXCEL SETUP
# ============================================================

def setup_excel_sheet(ws):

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


# ============================================================
# EVENT HEADER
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

    ws.cell(
        row=row,
        column=2,
        value=event_title,
    )

    for col in range(1, 9):

        cell = ws.cell(
            row=row,
            column=col,
        )

        cell.fill = EVENT_FILL
        cell.font = EVENT_FONT
        cell.border = EVENT_BORDER

        center(cell)

    ws.row_dimensions[
        row
    ].height = 24

    return row + 1


# ============================================================
# HEAT HEADER
# ============================================================

def write_excel_heat_header(
    ws,
    row,
    heat,
):

    ws.merge_cells(
        start_row=row,
        start_column=1,
        end_row=row,
        end_column=8,
    )

    cell = ws.cell(
        row=row,
        column=1,
        value=f"SERI {heat}",
    )

    cell.fill = HEAT_FILL
    cell.font = HEAT_FONT

    left(cell)

    for col in range(1, 9):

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

        center(cell)

    return row + 1


# ============================================================
# EMPTY LANE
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
            left(cell)
        else:
            center(cell)

    return row + 1


# ============================================================
# INDIVIDUAL
# ============================================================

def write_excel_individual(
    ws,
    row,
    lane,
    record,
):

    values = [
        lane,
        record["Nama Atlet"] or "<KOSONG>",
        get_jenjang(record),
        record["Nama Sekolah"],
        record["Seed Time"] or "NT",
        record["Finish Time"],
        "",
        get_status(record),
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

        if col in {
            2,
            4,
        }:
            left(cell)
        else:
            center(cell)

    return row + 1


# ============================================================
# RELAY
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

    values = [
        lane,
        first["No Tim"]
        or first["Nama Sekolah"]
        or "<TANPA NAMA TIM>",
        get_jenjang(first),
        first["Nama Sekolah"],
        first["Seed Time"] or "NT",
        first["Finish Time"],
        "",
        get_status(first),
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

        if col in {
            2,
            4,
        }:
            left(cell)
        else:
            center(cell)

    row += 1

    for member in team:

        ws.cell(
            row=row,
            column=2,
            value=(
                "• "
                + (
                    member["Nama Atlet"]
                    or "<KOSONG>"
                )
            ),
        )

        for col in range(1, 9):

            cell = ws.cell(
                row=row,
                column=col,
            )

            cell.border = CELL_BORDER
            cell.font = NORMAL_FONT

            if col == 2:
                left(cell)
            else:
                center(cell)

        row += 1

    return row


# ============================================================
# STATUS DROPDOWN
# ============================================================

def add_status_dropdown(
    ws,
    rows,
):

    if not rows:
        return

    validation = DataValidation(
        type="list",
        formula1='"NO,DQ,DNS,SP"',
        allow_blank=False,
    )

    validation.error = (
        "Pilih status: NO, DQ, DNS, atau SP."
    )

    validation.errorTitle = (
        "Status tidak valid"
    )

    ws.add_data_validation(
        validation
    )

    for row in rows:

        validation.add(
            ws.cell(
                row=row,
                column=8,
            )
        )


# ============================================================
# FORMULA RANK
# ============================================================

def setup_excel_ranking_formula(
    ws,
    event_rows,
):

    """
    Ranking:

    - Event sama
    - Jenjang sama
    - Status NO
    - Finish Time lebih cepat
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

        formula = (
            f'=IF(F{row}="","",'
            f'IF(H{row}="NO",'
            f'COUNTIFS('
            f'$C${start_row}:$C${end_row},C{row},'
            f'$H${start_row}:$H${end_row},"NO",'
            f'$F${start_row}:$F${end_row},"<"&F{row}'
            f')+1,'
            f'IF(H{row}="DQ",'
            f'COUNTIFS('
            f'$C${start_row}:$C${end_row},C{row},'
            f'$H${start_row}:$H${end_row},"NO"'
            f')+'
            f'COUNTIFS('
            f'$C${start_row}:$C${end_row},C{row},'
            f'$H${start_row}:$H${end_row},"DQ",'
            f'$F${start_row}:$F${end_row},"<"&F{row}'
            f')+1,'
            f'COUNTIFS('
            f'$C${start_row}:$C${end_row},C{row},'
            f'$H${start_row}:$H${end_row},"NO"'
            f')+'
            f'COUNTIFS('
            f'$C${start_row}:$C${end_row},C{row},'
            f'$H${start_row}:$H${end_row},"DQ"'
            f')+'
            f'COUNTIFS('
            f'$C${start_row}:$C${end_row},C{row},'
            f'$H${start_row}:$H${end_row},"SP",'
            f'$F${start_row}:$F${end_row},"<"&F{row}'
            f')+1'
            f')'
            f')'
            f')'
        )

        cell = ws.cell(
            row=row,
            column=7,
        )

        cell.value = formula

        center(cell)


def calculate_medal_eligibility(
    records,
):

    """
    Menghitung kelayakan medali PER EVENT + JENJANG.

    Aturan:
    - SMA dan PT dipisahkan.
    - NO dan DQ dihitung sebagai peserta.
    - DNS dan SP tidak dihitung.
    - Relay dihitung berdasarkan jumlah tim.
    - Individu dihitung berdasarkan jumlah peserta.
    - Minimal 3 peserta/tim agar event+jenjang layak medali.
    """

    grouped = defaultdict(list)

    for record in records:

        event = record["No Event"]
        jenjang = normalized_jenjang(record)

        grouped[
            (
                event,
                jenjang,
            )
        ].append(record)

    result = {}

    for (
        event,
        jenjang,
    ), rows in grouped.items():

        if not rows:
            continue

        # ====================================================
        # RELAY
        # ====================================================

        if is_relay(rows[0]):

            teams = set()

            for record in rows:

                status = get_status(record)

                if status not in {
                    "NO",
                    "DQ",
                }:
                    continue

                team = (
                    record["No Tim"]
                    or record["Nama Sekolah"]
                    or record["Nama Atlet"]
                )

                if team:
                    teams.add(team)

            participants = len(teams)

        # ====================================================
        # INDIVIDU
        # ====================================================

        else:

            participants = sum(
                1
                for record in rows
                if get_status(record)
                in {
                    "NO",
                    "DQ",
                }
            )

        result[
            (
                event,
                jenjang,
            )
        ] = {
            "eligible": participants >= 3,
            "participants": participants,
        }

    return result


# ============================================================
# HELPER FORMULA COLUMNS
# ============================================================

def write_helper_columns(
    ws,
    data_row,
    record,
    event_start_row,
    event_end_row,
):

    """
    Kolom bantu:

    I = EVENT
    J = JENIS KELAMIN
    K = ID ATLET
    L = NO TIM
    M = POIN
    N = MEDAL ELIGIBLE

    Kolom ini disembunyikan.

    Formula M dan N dibuat agar Google Sheets
    menghitung ulang otomatis.
    """

    # ========================================================
    # EVENT
    # ========================================================

    ws.cell(
        row=data_row,
        column=9,
        value=record["No Event"],
    )

    # ========================================================
    # JENIS KELAMIN
    # ========================================================

    ws.cell(
        row=data_row,
        column=10,
        value=clean_text(
            record["Jenis Kelamin"]
        ),
    )

    # ========================================================
    # ID ATLET
    # ========================================================

    if is_relay(record):

        identity = (
            record["No Tim"]
            or record["Nama Sekolah"]
            or record["Nama Atlet"]
        )

    else:

        identity = (
            record["ID Atlet"]
            or record["Nama Atlet"]
        )

    ws.cell(
        row=data_row,
        column=11,
        value=clean_text(
            identity
        ),
    )

    # ========================================================
    # NO TIM
    # ========================================================

    ws.cell(
        row=data_row,
        column=12,
        value=clean_text(
            record["No Tim"]
        ),
    )

    # ========================================================
    # MEDAL ELIGIBLE
    #
    # Event dianggap eligible jika:
    # jumlah baris peserta/tim dengan status
    # NO atau DQ >= 3.
    #
    # Karena relay hanya memiliki satu baris
    # data untuk tim, otomatis 1 tim = 1 peserta.
    # ========================================================

    medal_formula = (
        f'=IF(I{data_row}="","",'
        f'COUNTIFS('
        f'$I${event_start_row}:$I${event_end_row},I{data_row},'
        f'$H${event_start_row}:$H${event_end_row},"NO"'
        f')+'
        f'COUNTIFS('
        f'$I${event_start_row}:$I${event_end_row},I{data_row},'
        f'$H${event_start_row}:$H${event_end_row},"DQ"'
        f')>=3)'
    )

    ws.cell(
        row=data_row,
        column=14,
        value=medal_formula,
    )

    # ========================================================
    # POIN
    #
    # Hanya:
    # - Status NO
    # - Finish Time ada
    # - Event eligible
    #
    # Rank 1 = 3
    # Rank 2 = 2
    # Rank 3 = 1
    # ========================================================

    points_formula = (
        f'=IF(OR('
        f'H{data_row}<>"NO",'
        f'F{data_row}="",'
        f'N{data_row}<>TRUE'
        f'),0,'
        f'IF(G{data_row}=1,3,'
        f'IF(G{data_row}=2,2,'
        f'IF(G{data_row}=3,1,0))))'
    )

    ws.cell(
        row=data_row,
        column=13,
        value=points_formula,
    )

    # ========================================================
    # STYLE HELPER
    # ========================================================

    for col in range(
        9,
        15,
    ):

        cell = ws.cell(
            row=data_row,
            column=col,
        )

        center(cell)


# ============================================================
# WRITE HELPER HEADERS
# ============================================================

def setup_helper_headers(ws):

    for column, header in HELPER_COLUMNS.items():

        cell = ws[
            f"{column}1"
        ]

        cell.value = header
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.border = CELL_BORDER

        center(cell)


# ============================================================
# AWARD SHEET
# ============================================================

def write_award_sheet(
    wb,
    records,
):

    """
    SHEET PENGHARGAAN.

    SEMUA NILAI PENGHARGAAN DI SINI
    DITENTUKAN OLEH FORMULA.

    Python hanya membuat struktur dan formula.

    Sumber:
        Hasil Lomba

    Helper:
        I = EVENT
        J = JENIS KELAMIN
        K = ID ATLET
        L = NO TIM
        M = POIN
        N = MEDAL ELIGIBLE
    """

    ws = wb.create_sheet(
        "Penghargaan"
    )

    ws.sheet_view.showGridLines = False

    # ========================================================
    # TITLE
    # ========================================================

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

    center(
        ws["A1"]
    )

    # ========================================================
    # INFO
    # ========================================================

    ws.merge_cells(
        "A2:F2"
    )

    ws["A2"] = (
        "REAL-TIME • Poin dihitung otomatis "
        "dari sheet Hasil Lomba"
    )

    ws["A2"].font = Font(
        italic=True,
        size=9,
        color="666666",
    )

    left(
        ws["A2"]
    )

    # ========================================================
    # JUMLAH BARIS DATA
    # ========================================================

    max_source_row = max(
        2,
        1 + len(records) + (
            len(records) * 3
        ),
    )

    source = "'Hasil Lomba'"

    # ========================================================
    # AWARD ATLET
    # ========================================================

    awards = [
        (
            "PERENANG TERBAIK SMA PUTRA",
            "SMA",
            "PUTRA",
        ),
        (
            "PERENANG TERBAIK SMA PUTRI",
            "SMA",
            "PUTRI",
        ),
        (
            "PERENANG TERBAIK PT PUTRA",
            "PT",
            "PUTRA",
        ),
        (
            "PERENANG TERBAIK PT PUTRI",
            "PT",
            "PUTRI",
        ),
    ]

    row = 4

    for title, jenjang, gender in awards:

        # ----------------------------------------------------
        # TITLE
        # ----------------------------------------------------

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

        left(cell)

        row += 1

        # ----------------------------------------------------
        # HEADER
        # ----------------------------------------------------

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

            center(cell)

        row += 1

        # ----------------------------------------------------
        # 3 SLOT PEMENANG
        # ----------------------------------------------------

        for rank in range(
            1,
            4,
        ):

            current_row = row

            # ------------------------------------------------
            # RANK
            # ------------------------------------------------

            ws.cell(
                row=current_row,
                column=1,
                value=rank,
            )

            # ------------------------------------------------
            # NAMA
            #
            # Ambil ID peserta berdasarkan total poin.
            #
            # QUERY:
            #   K = ID
            #   B = Nama
            #   C = Jenjang
            #   J = Gender
            #   M = Poin
            #
            # QUERY mengurutkan total poin.
            # ------------------------------------------------

            name_formula = (
                f'=IFERROR('
                f'INDEX('
                f'QUERY('
                f'{source}!B2:N,'
                f'"SELECT K, B, C, D, SUM(M) '
                f'WHERE K IS NOT NULL '
                f'AND B IS NOT NULL '
                f'AND C = \'{jenjang}\' '
                f'AND J = \'{gender}\' '
                f'GROUP BY K, B, C, D '
                f'HAVING SUM(M) > 0 '
                f'ORDER BY SUM(M) DESC, B ASC",'
                f'0'
                f'),'
                f'{rank},'
                f'2'
                f'),'
                f'"")'
            )

            ws.cell(
                row=current_row,
                column=2,
                value=name_formula,
            )

            # ------------------------------------------------
            # JENJANG
            # ------------------------------------------------

            ws.cell(
                row=current_row,
                column=3,
                value=(
                    f'=IF(B{current_row}="","",'
                    f'"{jenjang}")'
                ),
            )

            # ------------------------------------------------
            # SEKOLAH
            # ------------------------------------------------

            school_formula = (
                f'=IF(B{current_row}="","",'
                f'IFERROR('
                f'INDEX('
                f'FILTER('
                f'{source}!D:D,'
                f'{source}!B:B=B{current_row},'
                f'{source}!C:C="{jenjang}",'
                f'{source}!J:J="{gender}"'
                f'),'
                f'1'
                f'),'
                f'""))'
            )

            ws.cell(
                row=current_row,
                column=4,
                value=school_formula,
            )

            # ------------------------------------------------
            # POIN
            # ------------------------------------------------

            point_formula = (
                f'=IF(B{current_row}="","",'
                f'SUMIFS('
                f'{source}!M:M,'
                f'{source}!K:K,'
                f'INDEX('
                f'QUERY('
                f'{source}!B2:N,'
                f'"SELECT K, SUM(M) '
                f'WHERE K IS NOT NULL '
                f'AND B IS NOT NULL '
                f'AND C = \'{jenjang}\' '
                f'AND J = \'{gender}\' '
                f'GROUP BY K '
                f'HAVING SUM(M) > 0 '
                f'ORDER BY SUM(M) DESC, K ASC",'
                f'0'
                f'),'
                f'{rank},'
                f'1'
                f')'
                f'))'
            )

            ws.cell(
                row=current_row,
                column=5,
                value=point_formula,
            )

            # ------------------------------------------------
            # STATUS
            # ------------------------------------------------

            ws.cell(
                row=current_row,
                column=6,
                value=(
                    f'=IF(B{current_row}="","",'
                    f'"PEMENANG")'
                ),
            )

            # ------------------------------------------------
            # STYLE
            # ------------------------------------------------

            for col in range(
                1,
                7,
            ):

                cell = ws.cell(
                    row=current_row,
                    column=col,
                )

                cell.border = CELL_BORDER
                cell.font = NORMAL_FONT

                if col in {
                    2,
                    4,
                }:
                    left(cell)
                else:
                    center(cell)

            row += 1

        row += 1

    # ========================================================
    # SEKOLAH TERBAIK
    # ========================================================

    school_sections = [
        (
            "SMA TERBAIK",
            "SMA",
        ),
        (
            "PT TERBAIK",
            "PT",
        ),
    ]

    for title, jenjang in school_sections:

        # ----------------------------------------------------
        # TITLE
        # ----------------------------------------------------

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

        left(cell)

        row += 1

        # ----------------------------------------------------
        # HEADER
        # ----------------------------------------------------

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

            center(cell)

        row += 1

        # ----------------------------------------------------
        # TOP 3 SEKOLAH
        # ----------------------------------------------------

        for rank in range(
            1,
            4,
        ):

            current_row = row

            # ------------------------------------------------
            # RANK
            # ------------------------------------------------

            ws.cell(
                row=current_row,
                column=1,
                value=rank,
            )

            # ------------------------------------------------
            # SEKOLAH
            # ------------------------------------------------

            school_formula = (
                f'=IFERROR('
                f'INDEX('
                f'QUERY('
                f'{source}!B2:N,'
                f'"SELECT D, SUM(M) '
                f'WHERE D IS NOT NULL '
                f'AND C = \'{jenjang}\' '
                f'GROUP BY D '
                f'HAVING SUM(M) > 0 '
                f'ORDER BY SUM(M) DESC, D ASC",'
                f'0'
                f'),'
                f'{rank},'
                f'1'
                f'),'
                f'"")'
            )

            ws.cell(
                row=current_row,
                column=2,
                value=school_formula,
            )

            # ------------------------------------------------
            # JENJANG
            # ------------------------------------------------

            ws.cell(
                row=current_row,
                column=3,
                value=(
                    f'=IF(B{current_row}="","",'
                    f'"{jenjang}")'
                ),
            )

            # ------------------------------------------------
            # POIN
            # ------------------------------------------------

            point_formula = (
                f'=IF(B{current_row}="","",'
                f'SUMIFS('
                f'{source}!M:M,'
                f'{source}!D:D,B{current_row},'
                f'{source}!C:C,"{jenjang}"'
                f'))'
            )

            ws.cell(
                row=current_row,
                column=4,
                value=point_formula,
            )

            # ------------------------------------------------
            # MEDALI
            # ------------------------------------------------

            medal_formula = (
                f'=IF(B{current_row}="","",'
                f'IF(A{current_row}=1,"EMAS",'
                f'IF(A{current_row}=2,"PERAK",'
                f'IF(A{current_row}=3,"PERUNGGU",""))))'
            )

            ws.cell(
                row=current_row,
                column=5,
                value=medal_formula,
            )

            # ------------------------------------------------
            # STATUS
            # ------------------------------------------------

            ws.cell(
                row=current_row,
                column=6,
                value=(
                    f'=IF(B{current_row}="","",'
                    f'"PEMENANG")'
                ),
            )

            # ------------------------------------------------
            # STYLE
            # ------------------------------------------------

            for col in range(
                1,
                7,
            ):

                cell = ws.cell(
                    row=current_row,
                    column=col,
                )

                cell.border = CELL_BORDER
                cell.font = NORMAL_FONT

                if col == 2:
                    left(cell)
                else:
                    center(cell)

            row += 1

        row += 1

    # ========================================================
    # WIDTH
    # ========================================================

    widths = {
        "A": 12,
        "B": 36,
        "C": 22,
        "D": 42,
        "E": 12,
        "F": 14,
    }

    for col, width in widths.items():

        ws.column_dimensions[
            col
        ].width = width

    # ========================================================
    # FREEZE
    # ========================================================

    ws.freeze_panes = "A4"

    # ========================================================
    # PAGE SETUP
    # ========================================================

    ws.page_setup.orientation = "landscape"

    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0

    ws.sheet_properties.pageSetUpPr.fitToPage = True

    ws.page_margins.left = 0.25
    ws.page_margins.right = 0.25
    ws.page_margins.top = 0.5
    ws.page_margins.bottom = 0.5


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
        ].append(record)

    wb = Workbook()

    ws = wb.active

    ws.title = "Hasil Lomba"

    setup_excel_sheet(
        ws
    )

    # ========================================================
    # HELPER HEADER
    # ========================================================

    setup_helper_headers(
        ws
    )

    row = 1

    event_data_rows = defaultdict(
        list
    )

    all_status_rows = []

    # ========================================================
    # EVENT
    # ========================================================

    for event in sorted(
        events,
        key=safe_int,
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

            team_map = defaultdict(list)

            for record in event_records:

                key = (
                    record["Heat"],
                    record["Lane"],
                    record["No Tim"],
                )

                team_map[key].append(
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
        # EVENT DATA ROW RANGE
        #
        # Karena event header / seri header / member relay
        # bisa membuat row terpisah, kita kumpulkan data row
        # terlebih dahulu agar formula helper tahu batas event.
        # ====================================================

        event_rows_temp = []

        # ====================================================
        # HEAT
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

                data_row = row

                if relay:

                    row = write_excel_relay(
                        ws,
                        row,
                        lane,
                        item,
                    )

                    first_team_record = item[0]

                    event_rows_temp.append(
                        (
                            data_row,
                            first_team_record,
                        )
                    )

                else:

                    row = write_excel_individual(
                        ws,
                        row,
                        lane,
                        item,
                    )

                    event_rows_temp.append(
                        (
                            data_row,
                            item,
                        )
                    )

                event_data_rows[
                    event
                ].append(
                    data_row
                )

                all_status_rows.append(
                    data_row
                )

            row += 1

        # ====================================================
        # TULIS HELPER EVENT
        # ====================================================

        if event_rows_temp:

            event_start_row = min(
                data_row
                for data_row, _
                in event_rows_temp
            )

            event_end_row = max(
                data_row
                for data_row, _
                in event_rows_temp
            )

            for (
                data_row,
                record,
            ) in event_rows_temp:

                write_helper_columns(
                    ws,
                    data_row,
                    record,
                    event_start_row,
                    event_end_row,
                )

        row += 1

    # ========================================================
    # FORMULA RANK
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
    # HIDE HELPER COLUMNS
    # ========================================================

    for column in [
        "I",
        "J",
        "K",
        "L",
        "M",
        "N",
    ]:

        ws.column_dimensions[
            column
        ].hidden = True

    # ========================================================
    # PENGHARGAAN
    # ========================================================

    write_award_sheet(
        wb,
        records,
    )

    # ========================================================
    # PRINT AREA
    # ========================================================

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
# VALIDASI
# ============================================================

def validate_result(
    records,
    warnings,
):

    occupancy = defaultdict(list)

    for record in records:

        event = record["No Event"]
        heat = record["Heat"]
        lane = record["Lane"]

        if not heat or not lane:

            warnings.append(
                "SEEDING TIDAK LENGKAP | "
                f"EVENT={event} | "
                f"ATLET={record['Nama Atlet']}"
            )

            continue

        occupancy[
            (
                event,
                heat,
                lane,
            )
        ].append(
            record
        )

    for key, rows in occupancy.items():

        if len(rows) <= 1:
            continue

        if all(
            is_relay(record)
            for record in rows
        ):

            teams = {
                record["No Tim"]
                for record in rows
            }

            if len(teams) == 1:
                continue

        warnings.append(
            "KONFLIK LANE | "
            f"EVENT={key[0]} | "
            f"HEAT={key[1]} | "
            f"LANE={key[2]}"
        )
def print_statistics(
    records,
    warnings,
):

    events = defaultdict(list)

    for record in records:

        events[
            record["No Event"]
        ].append(record)

    medal_info = calculate_medal_eligibility(
        records
    )

    print()
    print("=" * 110)
    print(
        "V5.4 - SEEDING + RANKING + STATUS + PENGHARGAAN FORMULA"
    )
    print("=" * 110)

    print(
        f"Input        : {INPUT_FILE}"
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

    # ========================================================
    # ATURAN
    # ========================================================

    print()
    print("ATURAN MEDALI:")
    print("  - Dihitung PER EVENT + JENJANG")
    print("  - SMA dan Perguruan Tinggi dipisahkan")
    print("  - NO + DQ            : dihitung")
    print("  - DNS + SP           : tidak dihitung")
    print("  - Minimal            : 3 peserta/tim")
    print("  - Poin               : hanya status NO")
    print("  - Rank 1             : 3 poin")
    print("  - Rank 2             : 2 poin")
    print("  - Rank 3             : 1 poin")

    # ========================================================
    # HEADER
    # ========================================================

    print()
    print("=" * 110)
    print(
        "STATISTIK EVENT - SMA vs PERGURUAN TINGGI"
    )
    print("=" * 110)

    print(
        f"{'EVENT':<8}"
        f"{'JENJANG':<24}"
        f"{'JENIS':<12}"
        f"{'PESERTA/TIM':>14}"
        f"{'ATLET':>12}"
        f"{'MEDALI':>12}"
    )

    print("-" * 110)

    # ========================================================
    # REKAP
    # ========================================================

    summary = {
        "SMA": {
            "event": 0,
            "participants": 0,
            "athletes": 0,
            "medal": 0,
        },
        "PT": {
            "event": 0,
            "participants": 0,
            "athletes": 0,
            "medal": 0,
        },
    }

    # ========================================================
    # EVENT
    # ========================================================

    for event in sorted(
        events,
        key=safe_int,
    ):

        rows = events[event]

        if not rows:
            continue

        # ----------------------------------------------------
        # PISAH JENJANG
        # ----------------------------------------------------

        grouped = defaultdict(list)

        for record in rows:

            jenjang = normalized_jenjang(
                record
            )

            if jenjang in {
                "SMA",
                "PT",
            }:

                grouped[
                    jenjang
                ].append(
                    record
                )

        # ----------------------------------------------------
        # SMA
        # ----------------------------------------------------

        for jenjang in [
            "SMA",
            "PT",
        ]:

            jenjang_rows = grouped.get(
                jenjang,
                [],
            )

            if not jenjang_rows:
                continue

            # ------------------------------------------------
            # LABEL
            # ------------------------------------------------

            if jenjang == "SMA":

                jenjang_label = (
                    "SMA SEDERAJAT"
                )

            else:

                jenjang_label = (
                    "PERGURUAN TINGGI"
                )

            # ------------------------------------------------
            # JENIS
            # ------------------------------------------------

            relay = is_relay(
                jenjang_rows[0]
            )

            if relay:

                teams = set()

                for record in jenjang_rows:

                    if get_status(record) not in {
                        "NO",
                        "DQ",
                    }:
                        continue

                    team = (
                        record["No Tim"]
                        or record["Nama Sekolah"]
                        or record["Nama Atlet"]
                    )

                    if team:
                        teams.add(team)

                participants = len(teams)
                jenis = "RELAY"

            else:

                participants = sum(
                    1
                    for record in jenjang_rows
                    if get_status(record)
                    in {
                        "NO",
                        "DQ",
                    }
                )

                jenis = "INDIVIDU"

            # ------------------------------------------------
            # ATLET
            # ------------------------------------------------

            athlete_count = len(
                jenjang_rows
            )

            # ------------------------------------------------
            # MEDAL
            # ------------------------------------------------

            info = medal_info.get(
                (
                    event,
                    jenjang,
                ),
                {
                    "eligible": False,
                    "participants": participants,
                },
            )

            eligible = info[
                "eligible"
            ]

            medal = (
                "YA"
                if eligible
                else "TIDAK"
            )

            # ------------------------------------------------
            # PRINT
            # ------------------------------------------------

            print(
                f"{event:<8}"
                f"{jenjang_label:<24}"
                f"{jenis:<12}"
                f"{participants:>14}"
                f"{athlete_count:>12}"
                f"{medal:>12}"
            )

            # ------------------------------------------------
            # REKAP
            # ------------------------------------------------

            summary[
                jenjang
            ]["event"] += 1

            summary[
                jenjang
            ]["participants"] += (
                participants
            )

            summary[
                jenjang
            ]["athletes"] += (
                athlete_count
            )

            if eligible:

                summary[
                    jenjang
                ]["medal"] += 1

    # ========================================================
    # RINGKASAN SMA
    # ========================================================

    print()
    print("-" * 110)
    print("RINGKASAN SMA SEDERAJAT")
    print("-" * 110)

    print(
        f"  Total event          : "
        f"{summary['SMA']['event']}"
    )

    print(
        f"  Total peserta/tim    : "
        f"{summary['SMA']['participants']}"
    )

    print(
        f"  Total atlet          : "
        f"{summary['SMA']['athletes']}"
    )

    print(
        f"  Layak medali         : "
        f"{summary['SMA']['medal']}"
    )

    print(
        f"  Tidak layak medali   : "
        f"{summary['SMA']['event'] - summary['SMA']['medal']}"
    )

    # ========================================================
    # RINGKASAN PT
    # ========================================================

    print()
    print("-" * 110)
    print("RINGKASAN PERGURUAN TINGGI")
    print("-" * 110)

    print(
        f"  Total event          : "
        f"{summary['PT']['event']}"
    )

    print(
        f"  Total peserta/tim    : "
        f"{summary['PT']['participants']}"
    )

    print(
        f"  Total atlet          : "
        f"{summary['PT']['athletes']}"
    )

    print(
        f"  Layak medali         : "
        f"{summary['PT']['medal']}"
    )

    print(
        f"  Tidak layak medali   : "
        f"{summary['PT']['event'] - summary['PT']['medal']}"
    )

    # ========================================================
    # STATUS
    # ========================================================

    status_counter = defaultdict(int)

    for record in records:

        status_counter[
            get_status(record)
        ] += 1

    print()
    print("=" * 110)
    print("RINGKASAN STATUS")
    print("=" * 110)

    print(
        f"  NO  : {status_counter['NO']}"
    )

    print(
        f"  DQ  : {status_counter['DQ']}"
    )

    print(
        f"  DNS : {status_counter['DNS']}"
    )

    print(
        f"  SP  : {status_counter['SP']}"
    )

    # ========================================================
    # PENGHARGAAN
    # ========================================================

    print()
    print("PENGHARGAAN:")
    print(
        "  - Formula spreadsheet / Google Sheets"
    )
    print(
        "  - SMA dan PT dipisahkan"
    )
    print(
        "  - Putra dan Putri dipisahkan"
    )
    print(
        "  - Perubahan Finish Time / Status"
    )
    print(
        "    akan memperbarui poin otomatis"
    )

    # ========================================================
    # WARNING
    # ========================================================

    print()

    if warnings:

        print("=" * 110)
        print("WARNING")
        print("=" * 110)

        for warning in warnings:
            print(warning)

    else:

        print("=" * 110)
        print(
            "SEEDING BERHASIL - TIDAK ADA WARNING"
        )
        print("=" * 110)

# ============================================================
# MAIN
# ============================================================

def main():

    print()
    print("=" * 90)
    print(
        "V5.4 - SEEDING + RANKING + STATUS + PENGHARGAAN FORMULA"
    )
    print("=" * 90)

    # ========================================================
    # BACA
    # ========================================================

    records, warnings = read_records()

    if not records:

        print(
            "Tidak ada data untuk diproses."
        )

        return

    # ========================================================
    # STATUS DEFAULT
    # ========================================================

    for record in records:

        status = get_status(
            record
        )

        record["Status"] = status

    # ========================================================
    # SEEDING
    # ========================================================

    seed_all(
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
    # VALIDASI
    # ========================================================

    validate_result(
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
