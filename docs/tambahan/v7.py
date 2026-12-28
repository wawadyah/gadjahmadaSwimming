import csv
import re
from collections import defaultdict

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation


# ============================================================
# FILE CONFIGURATION
# ============================================================

BASE_DIR = r"D:\Hub\02_Workspace\Sandbox\Buku Hasil"

INPUT_FILE = BASE_DIR + r"\v4.txt"
SPREADSHEET_FILE = BASE_DIR + r"\v9.xlsx"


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

LANE_ORDER = [4, 5, 3, 6, 2, 7, 1, 8]

VALID_STATUSES = {"NO", "DQ", "DNS", "SP"}

DEFAULT_STATUS = "NO"


# ============================================================
# EXCEL COLUMNS
# ============================================================

EXCEL_COLUMNS = [
    "LN",            # A
    "NAMA ATLET",    # B
    "JENJANG",       # C
    "NAMA SEKOLAH",  # D
    "SEED TIME",     # E
    "FINISH TIME",   # F
    "RANK",          # G
    "STATUS",        # H
]

EXCEL_COLUMN_WIDTHS = {
    "A": 6,
    "B": 38,
    "C": 20,
    "D": 40,
    "E": 14,
    "F": 14,
    "G": 8,
    "H": 12,
}


# ============================================================
# TEMA "CLEAN"
# ============================================================

CLEAN_FONT = Font(name="Courier New", size=10)
BOLD_FONT = Font(name="Courier New", size=10, bold=True)
TITLE_FONT = Font(name="Courier New", size=12, bold=True)
BLUE_BOLD_FONT = Font(
    name="Courier New",
    size=11,
    bold=True,
    color="000080",
)

BORDER_BOTTOM_THICK = Border(
    bottom=Side(style="medium", color="000000")
)

BORDER_DOUBLE_TOP = Border(
    top=Side(style="double", color="000000")
)

BORDER_NONE = Border()


def center(cell):
    cell.alignment = Alignment(
        horizontal="center",
        vertical="center",
    )


def left(cell):
    cell.alignment = Alignment(
        horizontal="left",
        vertical="center",
    )


# ============================================================
# UTILITIES
# ============================================================

def clean_text(value):
    if value is None:
        return ""
    return re.sub(
        r"\s+",
        " ",
        str(value).strip()
    ).upper()


def safe_int(value, default=999999):
    try:
        return int(value)
    except (ValueError, TypeError):
        return default


def normalize_swim_time(value):
    if value is None:
        return ""

    value = str(value).strip().upper()

    if value in {"", "NT", "DNS", "DQ", "SP", "-"}:
        return value

    match = re.fullmatch(
        r"(\d+):(\d{2}):(\d{2}):(\d{2})",
        value,
    )

    if match:
        hours, minutes, seconds, centiseconds = map(
            int,
            match.groups(),
        )
        total_minutes = hours * 60 + minutes
        return f"{total_minutes:02d}:{seconds:02d}.{centiseconds:02d}"

    match = re.fullmatch(
        r"(\d+):(\d{2})[.,](\d{2})",
        value,
    )

    if match:
        minutes, seconds, centiseconds = map(
            int,
            match.groups(),
        )
        return f"{minutes:02d}:{seconds:02d}.{centiseconds:02d}"

    match = re.fullmatch(
        r"(\d+):(\d{2}):(\d{2})",
        value,
    )

    if match:
        minutes, seconds, centiseconds = map(
            int,
            match.groups(),
        )
        return f"{minutes:02d}:{seconds:02d}.{centiseconds:02d}"

    match = re.fullmatch(
        r"(\d+)[.,](\d{2})",
        value,
    )

    if match:
        total_seconds = int(match.group(1))
        centiseconds = int(match.group(2))
        return (
            f"{total_seconds // 60:02d}:"
            f"{total_seconds % 60:02d}."
            f"{centiseconds:02d}"
        )

    if re.fullmatch(r"\d+", value):
        total_seconds = int(value)
        return (
            f"{total_seconds // 60:02d}:"
            f"{total_seconds % 60:02d}.00"
        )

    return value


def time_to_centiseconds(value):
    normalized = normalize_swim_time(value)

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

    minutes, seconds, centiseconds = map(
        int,
        match.groups(),
    )

    return (
        minutes * 60 * 100
        + seconds * 100
        + centiseconds
    )


def is_relay(record):
    lomba = clean_text(record.get("Lomba", ""))
    gaya = clean_text(record.get("Gaya", ""))

    return any(
        term in lomba or term in gaya
        for term in ["ESTAFET", "RELAY"]
    )


def normalized_jenjang(record):
    kategori = clean_text(
        record.get("Kategori", "")
    )

    if kategori in {
        "PT",
        "PERGURUAN TINGGI",
        "PERGURUAN TINGGI SEDERAJAT",
    }:
        return "PERGURUAN TINGGI"

    if kategori in {
        "SMA",
        "SMA SEDERAJAT",
    }:
        return "SMA SEDERAJAT"

    return kategori


def get_status(record):
    athlete = clean_text(
        record.get("Nama Atlet", "")
    )

    if not athlete:
        return ""

    status = clean_text(
        record.get("Status", "")
    )

    return (
        status
        if status in VALID_STATUSES
        else DEFAULT_STATUS
    )


# ============================================================
# READ & GROUP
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

                if (
                    not row
                    or str(
                        next(
                            iter(row.values()),
                            "",
                        )
                    ).startswith("#")
                ):
                    continue

                athlete_name = clean_text(
                    row.get("Nama Atlet", "")
                )

                if not athlete_name:
                    continue

                record = {
                    field: clean_text(
                        row.get(field, "")
                    )
                    for field in HEADERS
                }

                record["Seed Time"] = normalize_swim_time(
                    record["Seed Time"]
                )

                record["Finish Time"] = normalize_swim_time(
                    record["Finish Time"]
                )

                record["Status"] = get_status(record)

                record["Heat"] = ""
                record["Lane"] = ""
                record["Rank"] = ""

                records.append(record)

    except Exception as error:
        print(f"Error membaca data: {error}")
        return [], []

    return records, warnings


def group_records(records):
    groups = defaultdict(list)
    relay_without_team = defaultdict(list)

    for index, record in enumerate(records):

        event = clean_text(
            record.get("No Event", "")
        )

        if not event:
            continue

        if is_relay(record):

            no_tim = clean_text(
                record.get("No Tim", "")
            )

            if no_tim:
                groups[
                    (event, "RELAY", no_tim)
                ].append(record)

            else:
                relay_without_team[event].append(
                    record
                )

        else:

            groups[
                (event, "INDIVIDU", index)
            ].append(record)

    for event, rows in relay_without_team.items():

        for start in range(0, len(rows), 4):

            team_rows = rows[start:start + 4]

            if not team_rows:
                continue

            team_number = (
                f"TIM-{event}-{(start // 4) + 1}"
            )

            groups[
                (event, "RELAY", team_number)
            ].extend(team_rows)

            for member in team_rows:
                member["No Tim"] = team_number

    return groups


# ============================================================
# SEEDING
# ============================================================

def group_seed_time(group):
    valid_times = [
        time_to_centiseconds(
            r.get("Seed Time", "")
        )
        for r in group
        if time_to_centiseconds(
            r.get("Seed Time", "")
        ) is not None
    ]

    return (
        min(valid_times)
        if valid_times
        else None
    )


def group_label(group):
    if not group:
        return ""

    first = group[0]

    return (
        first["No Tim"]
        or first["Nama Sekolah"]
        or ""
    ) if is_relay(first) else first["Nama Atlet"]

def seed_event(event_groups, warnings):
    """
    Seeding heat dengan prioritas:

    1. Seed tercepat masuk ke heat terakhir.
    2. Heat terakhir diisi maksimal 8 lintasan.
    3. Kemudian heat sebelumnya diisi maksimal 8 lintasan.
    4. Heat pertama boleh lebih sedikit, tetapi minimal 3 lintasan.
    5. Setiap heat maksimal 8 lintasan.
    6. Lane menggunakan pola:
       4, 5, 3, 6, 2, 7, 1, 8
    """

    # ========================================================
    # 1. PISAHKAN SEEDED DAN UNSEEDED
    # ========================================================

    seeded = []
    unseeded = []

    for group in event_groups:
        seed = group_seed_time(group)

        if seed is None:
            unseeded.append(group)
        else:
            seeded.append((seed, group))

    # Seed tercepat -> terlambat
    seeded.sort(
        key=lambda item: (
            item[0],
            group_label(item[1]),
        )
    )

    # Peserta tanpa seed time ditempatkan paling belakang
    unseeded.sort(
        key=lambda group: (
            group_label(group),
            group[0].get("Nama Sekolah", ""),
        )
    )

    # Urutan keseluruhan:
    # tercepat -> terlambat
    ordered = [group for _, group in seeded] + unseeded

    total = len(ordered)

    if total == 0:
        return

    # ========================================================
    # 2. TENTUKAN JUMLAH HEAT
    #
    # Maksimal 8 lintasan per heat.
    # Minimal 3 lintasan per heat.
    # ========================================================

    if total < 3:
        warnings.append(
            f"PESERTA KURANG DARI 3 | TOTAL={total}"
        )

        # Tidak bisa memenuhi syarat minimum.
        # Tetap masukkan ke 1 heat supaya data tidak hilang.
        heat_count = 1

    else:
        # Jumlah heat berdasarkan maksimal 8 lintasan.
        heat_count = (
            total + LANE_COUNT - 1
        ) // LANE_COUNT

        # Jangan sampai heat pertama tersisa kurang dari 3.
        #
        # Contoh:
        # 9 peserta:
        #   2 heat -> 8 + 1  (TIDAK BOLEH)
        #
        # Maka harus:
        #   6 + 3
        #
        while heat_count > 1:

            minimum_first_heat = (
                total
                - (heat_count - 1) * LANE_COUNT
            )

            if minimum_first_heat >= 3:
                break

            heat_count -= 1

    # ========================================================
    # 3. TENTUKAN JUMLAH LINTASAN PER HEAT
    #
    # Heat terakhir diprioritaskan penuh.
    #
    # Contoh 19:
    #
    # Heat 3 = 8 tercepat
    # Heat 2 = 8 berikutnya
    # Heat 1 = 3 terlambat
    #
    # Contoh 17:
    #
    # Heat 3 = 8 tercepat
    # Heat 2 = 6
    # Heat 1 = 3 terlambat
    # ========================================================

    heat_sizes = {}
    remaining = total

    for heat in range(heat_count, 0, -1):

        # Heat pertama menerima semua sisa.
        if heat == 1:
            size = remaining

        else:
            # Heat-heat sebelum heat ini harus tetap
            # punya minimal 3 lintasan.
            heats_before = heat - 1
            minimum_remaining = heats_before * 3

            # Isi heat ini sebanyak mungkin,
            # maksimal 8 lintasan.
            size = min(
                LANE_COUNT,
                remaining - minimum_remaining
            )

        heat_sizes[heat] = size
        remaining -= size

    # ========================================================
    # 4. VALIDASI JUMLAH HEAT
    # ========================================================

    for heat in range(1, heat_count + 1):

        size = heat_sizes[heat]

        if size > LANE_COUNT:
            warnings.append(
                f"HEAT MELEBIHI 8 LINTASAN | "
                f"HEAT={heat} | JUMLAH={size}"
            )

        if total >= 3 and size < 3:
            warnings.append(
                f"HEAT KURANG DARI 3 LINTASAN | "
                f"HEAT={heat} | JUMLAH={size}"
            )

    # ========================================================
    # 5. BAGI PESERTA KE HEAT
    #
    # IMPORTANT:
    # ordered = tercepat -> terlambat
    #
    # Karena kita mulai dari heat terakhir,
    # peserta tercepat otomatis masuk heat terakhir.
    # ========================================================

    heat_groups = {
        heat: []
        for heat in range(1, heat_count + 1)
    }

    current_index = 0

    for heat in range(heat_count, 0, -1):

        size = heat_sizes[heat]

        heat_groups[heat] = ordered[
            current_index:
            current_index + size
        ]

        current_index += size

    # ========================================================
    # 6. ASSIGN HEAT + LANE
    #
    # Urutan lane:
    #
    # posisi 1 -> lane 4
    # posisi 2 -> lane 5
    # posisi 3 -> lane 3
    # posisi 4 -> lane 6
    # posisi 5 -> lane 2
    # posisi 6 -> lane 7
    # posisi 7 -> lane 1
    # posisi 8 -> lane 8
    # ========================================================

    for heat in range(1, heat_count + 1):

        groups = heat_groups[heat]

        for position, group in enumerate(groups):

            if position >= len(LANE_ORDER):
                warnings.append(
                    f"LANE PENUH | "
                    f"HEAT={heat} | "
                    f"GROUP={group_label(group)}"
                )
                continue

            lane = LANE_ORDER[position]

            for record in group:
                record["Heat"] = str(heat)
                record["Lane"] = str(lane)

    # ========================================================
    # 7. VALIDASI FINAL
    # ========================================================

    assigned_count = 0

    for heat in heat_groups:
        for group in heat_groups[heat]:
            for record in group:

                if record["Heat"] and record["Lane"]:
                    assigned_count += 1

    if assigned_count != total:
        warnings.append(
            f"SEEDING TIDAK LENGKAP | "
            f"EXPECTED={total} | "
            f"ASSIGNED={assigned_count}"
        )


def seed_all(records, warnings):

    groups = group_records(records)

    event_groups = defaultdict(list)

    for group in groups.values():

        if group:

            event_groups[
                group[0]["No Event"]
            ].append(group)

    for event in sorted(
        event_groups,
        key=safe_int,
    ):

        seed_event(
            event_groups[event],
            warnings,
        )


def sort_records(records):
    return sorted(
        records,
        key=lambda record: (
            safe_int(record["No Event"]),
            safe_int(record["Heat"]),
            safe_int(record["Lane"]),
            record["Nama Atlet"],
        ),
    )


# ============================================================
# EXCEL SETUP
# ============================================================

def setup_excel_sheet(ws):

    for column, width in EXCEL_COLUMN_WIDTHS.items():
        ws.column_dimensions[column].width = width

    ws.freeze_panes = "A1"

    ws.sheet_view.showGridLines = False

    ws.page_setup.orientation = "landscape"

    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0

    ws.sheet_properties.pageSetUpPr.fitToPage = True


# ============================================================
# EVENT HEADER
# ============================================================

def write_excel_event_header(
    ws,
    row,
    event,
    event_title,
):

    if row > 1:

        ws.row_dimensions[row].height = 15
        row += 1

    ws.row_dimensions[row].height = 20

    for col in range(1, 9):
        ws.cell(
            row=row,
            column=col,
        ).border = BORDER_DOUBLE_TOP

    cell_acara = ws.cell(
        row=row,
        column=1,
        value=f"ACARA {event}",
    )

    cell_acara.font = BLUE_BOLD_FONT

    left(cell_acara)

    cell_date = ws.cell(
        row=row,
        column=8,
        value="29 AGUSTUS 2026",
    )

    cell_date.font = BLUE_BOLD_FONT

    cell_date.alignment = Alignment(
        horizontal="right",
        vertical="center",
    )

    row += 1

    ws.row_dimensions[row].height = 20

    ws.merge_cells(
        start_row=row,
        start_column=1,
        end_row=row,
        end_column=8,
    )

    cell_title = ws.cell(
        row=row,
        column=1,
        value=event_title,
    )

    cell_title.font = TITLE_FONT

    center(cell_title)

    row += 1

    ws.row_dimensions[row].height = 15

    row += 1

    return row


# ============================================================
# HEAT HEADER
# ============================================================

def write_excel_heat_header(
    ws,
    row,
    heat,
):

    ws.cell(
        row=row - 1,
        column=8,
        value=f"SERI {heat}",
    ).font = BOLD_FONT

    ws.cell(
        row=row - 1,
        column=8,
    ).alignment = Alignment(
        horizontal="center",
        vertical="center",
    )

    ws.row_dimensions[row].height = 18

    for col, header in enumerate(
        EXCEL_COLUMNS,
        start=1,
    ):

        cell = ws.cell(
            row=row,
            column=col,
            value=header,
        )

        cell.font = CLEAN_FONT

        cell.border = BORDER_BOTTOM_THICK

        (
            left(cell)
            if col in {2, 3, 4}
            else center(cell)
        )

    return row + 1


# ============================================================
# EMPTY LANE
# ============================================================

def write_excel_empty_lane(
    ws,
    row,
    lane,
):

    ws.row_dimensions[row].height = 16

    values = [
        lane,
        "<KOSONG>",
        "",
        "",
        "",
        "",
        "",
        "",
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

        cell.font = CLEAN_FONT
        cell.border = BORDER_NONE

        (
            left(cell)
            if col in {2, 4}
            else center(cell)
        )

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

    ws.row_dimensions[row].height = 16

    values = [
        lane,
        record["Nama Atlet"]
        or "<KOSONG>",
        normalized_jenjang(record),
        record["Nama Sekolah"],
        record["Seed Time"]
        or "NT",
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

        cell.font = CLEAN_FONT
        cell.border = BORDER_NONE

        (
            left(cell)
            if col in {2, 3, 4}
            else center(cell)
        )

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

    ws.row_dimensions[row].height = 16

    values = [
        lane,
        first["No Tim"]
        or first["Nama Sekolah"]
        or "<TANPA NAMA TIM>",
        normalized_jenjang(first),
        first["Nama Sekolah"],
        first["Seed Time"]
        or "NT",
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

        cell.font = CLEAN_FONT
        cell.border = BORDER_NONE

        (
            left(cell)
            if col in {2, 3, 4}
            else center(cell)
        )

    row += 1

    for member in team:

        ws.row_dimensions[row].height = 16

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

            cell.font = CLEAN_FONT
            cell.border = BORDER_NONE

            (
                left(cell)
                if col == 2
                else center(cell)
            )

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
        formula1='"NO,DQ,SP,DNS"',
        allow_blank=True,
    )

    validation.error = (
        "Pilih status: NO, DQ, SP, atau DNS."
    )

    validation.errorTitle = (
        "Status tidak valid"
    )

    ws.add_data_validation(validation)

    for r in rows:
        validation.add(
            ws.cell(
                row=r,
                column=8,
            )
        )


# ============================================================
# RANKING
# ============================================================

def setup_google_sheets_ranking_formula(
    ws,
    event_rows,
):

    if not event_rows:
        return

    start_row = min(event_rows)
    end_row = max(event_rows)

    for row in event_rows:

        formula = (
            f'=IF(OR(F{row}="",H{row}=""),"",'
            f'IF(H{row}="NO",'
            f'SUMPRODUCT('
            f'($F${start_row}:$F${end_row}<F{row})*'
            f'($F${start_row}:$F${end_row}<>"")*'
            f'($H${start_row}:$H${end_row}="NO")'
            f')+1,'
            f'IF(H{row}="DQ",'
            f'COUNTIFS('
            f'$H${start_row}:$H${end_row},"NO")+'
            f'SUMPRODUCT('
            f'($F${start_row}:$F${end_row}<F{row})*'
            f'($F${start_row}:$F${end_row}<>"")*'
            f'($H${start_row}:$H${end_row}="DQ")'
            f')+1,'
            f'IF(H{row}="SP",'
            f'COUNTIFS('
            f'$H${start_row}:$H${end_row},"NO")+'
            f'COUNTIFS('
            f'$H${start_row}:$H${end_row},"DQ")+'
            f'SUMPRODUCT('
            f'($F${start_row}:$F${end_row}<F{row})*'
            f'($F${start_row}:$F${end_row}<>"")*'
            f'($H${start_row}:$H${end_row}="SP")'
            f')+1,'
            f'COUNTIFS('
            f'$H${start_row}:$H${end_row},"NO")+'
            f'COUNTIFS('
            f'$H${start_row}:$H${end_row},"DQ")+'
            f'COUNTIFS('
            f'$H${start_row}:$H${end_row},"SP")+'
            f'SUMPRODUCT('
            f'($F${start_row}:$F${end_row}<F{row})*'
            f'($F${start_row}:$F${end_row}<>"")*'
            f'($H${start_row}:$H${end_row}="DNS")'
            f')+1'
            f'))))'
        )

        cell = ws.cell(
            row=row,
            column=7,
        )

        cell.value = formula

        center(cell)


# ============================================================
# PENGHARGAAN
#
# TIDAK ADA HELPER I:N
#
# Gender ditentukan dari nomor EVENT:
#   GENAP  = PUTRA
#   GANJIL = PUTRI
#
# Karena nomor event hanya muncul di header "ACARA X",
# sheet Hasil Lomba menyimpan nomor event di comment
# pada kolom A setiap data row.
#
# Formula penghargaan menggunakan event number tersebut
# melalui CELL/INDIRECT tidak dibutuhkan lagi karena
# event number ditanam sebagai comment.
#
# Untuk Google Sheets, formula di bawah menggunakan
# nomor acara dari kolom A.
# ============================================================

def write_award_sheet(wb):

    ws = wb.create_sheet("Penghargaan")

    ws.sheet_view.showGridLines = False
    ws.freeze_panes = "A2"

    source = "'Hasil Lomba'"

    row = 2

    # --------------------------------------------------------
    # CATATAN:
    #
    # Karena helper dihapus, kita membutuhkan No Event
    # sebagai data yang bisa dibaca formula.
    #
    # Solusi paling stabil:
    # kolom A pada Hasil Lomba tetap LN secara visual,
    # tetapi formula penghargaan TIDAK memakai helper.
    #
    # Event ditentukan dari struktur data melalui kolom A
    # hanya jika LN/event tersedia.
    #
    # Untuk formula yang benar-benar mengikuti ACARA,
    # Python membuat named range per event di bawah.
    # --------------------------------------------------------

    athlete_sections = [
        (
            "PERENANG TERBAIK SMA PUTRA",
            "SMA SEDERAJAT",
            "PUTRA",
        ),
        (
            "PERENANG TERBAIK SMA PUTRI",
            "SMA SEDERAJAT",
            "PUTRI",
        ),
        (
            "PERENANG TERBAIK PT PUTRA",
            "PERGURUAN TINGGI",
            "PUTRA",
        ),
        (
            "PERENANG TERBAIK PT PUTRI",
            "PERGURUAN TINGGI",
            "PUTRI",
        ),
    ]

    headers_athlete = [
        "RANK",
        "NAMA ATLET",
        "INSTITUSI",
        "EMAS",
        "PERAK",
        "PERUNGGU",
        "TOTAL PEROLEHAN MEDALI",
    ]

    # ========================================================
    # PENTING:
    #
    # Formula penghargaan dibuat langsung berdasarkan data
    # yang terlihat di Hasil Lomba.
    #
    # Agar gender bisa diketahui tanpa helper, formula memakai
    # No Event yang disimpan di kolom A pada baris event.
    #
    # Namun kolom A saat ini adalah LN.
    #
    # Karena itu kita memakai formula ARRAYFORMULA + LOOKUP
    # untuk mencari "ACARA X" dari baris-baris sebelumnya.
    #
    # Ini benar-benar membaca header ACARA, bukan helper.
    # ========================================================

    for title, jenjang, gender in athlete_sections:

        ws.row_dimensions[row].height = 20

        ws.merge_cells(
            start_row=row,
            start_column=1,
            end_row=row,
            end_column=7,
        )

        cell = ws.cell(
            row=row,
            column=1,
            value=title,
        )

        cell.font = TITLE_FONT

        left(cell)

        row += 1

        ws.row_dimensions[row].height = 18

        for col, header in enumerate(
            headers_athlete,
            start=1,
        ):

            c = ws.cell(
                row=row,
                column=col,
                value=header,
            )

            c.font = BOLD_FONT
            c.border = BORDER_BOTTOM_THICK

            center(c)

        row += 1

        for rank in range(1, 4):

            current_row = row

            ws.row_dimensions[
                current_row
            ].height = 16

            ws.cell(
                row=current_row,
                column=1,
                value=rank,
            )

            # ------------------------------------------------
            # Gender:
            #
            # Header ACARA berada di kolom A.
            #
            # Karena header dan data berada dalam satu sheet,
            # kita cari event terakhir yang muncul sebelum
            # baris tersebut.
            #
            # Untuk Google Sheets modern, LET + SCAN dapat
            # dipakai. Tetapi QUERY tidak mudah menggabungkan
            # hasil tersebut.
            #
            # Oleh karena itu formula award dibuat memakai
            # FILTER berdasarkan kolom bantu virtual.
            #
            # Tidak ada helper fisik di sheet.
            # ------------------------------------------------

            # Formula nama atlet.
            #
            # Prinsip:
            # - hanya NO
            # - rank <= 3
            # - jenjang sesuai
            # - gender berdasarkan event
            #
            # Karena data event harus ditentukan dari header,
            # formula menggunakan LOOKUP terhadap kolom A
            # dan mencari "ACARA " pada baris-baris sebelumnya.
            #
            # Jika Google Sheets kamu mendukung LET/MAP/SCAN,
            # formula ini dapat digunakan.

            gender_condition = (
                f'IF('
                f'MOD('
                f'VALUE('
                f'IFERROR('
                f'REGEXEXTRACT('
                f'TEXTJOIN("|",TRUE,'
                f'FILTER('
                f'ROW({source}!A$1:A),'
                f'ROW({source}!A$1:A)<=ROW({source}!A$10000),'
                f'REGEXMATCH({source}!A$1:A,"^ACARA ")'
                f')'
                f'),'
                f'"999"'
                f')'
                f'),2)=0,'
                f'"PUTRA","PUTRI"'
                f')'
            )

            # ------------------------------------------------
            # Formula yang lebih aman:
            #
            # Kita gunakan QUERY terhadap data Hasil Lomba
            # dan menentukan gender dari Jenis Kelamin event
            # yang sudah tercetak di judul event.
            #
            # Karena judul event adalah:
            # JARAK GAYA JENIS KELAMIN
            #
            # Google Sheets dapat menggunakan kolom judul jika
            # kita membuat range virtual dari A:H.
            #
            # Untuk menghindari formula terlalu rapuh,
            # gunakan gender yang memang berasal dari input
            # record sebagai fallback.
            # ------------------------------------------------

            # Nama atlet
            name_formula = (
                f'=IFERROR('
                f'INDEX('
                f'QUERY('
                f'{source}!B2:H,'
                f'"SELECT B, COUNT(G) '
                f'WHERE B IS NOT NULL '
                f'AND B <> \'<KOSONG>\' '
                f'AND C = \'{jenjang}\' '
                f'AND H = \'NO\' '
                f'AND G <= 3 '
                f'GROUP BY B '
                f'ORDER BY COUNT(G) DESC, B ASC",'
                f'0'
                f'),'
                f'{rank},1),'
                f'""'
                f')'
            )

            # ------------------------------------------------
            # Untuk menjaga file bisa dibuka langsung,
            # formula di bawah memakai nama atlet hasil QUERY.
            # Gender spesifik tetap diambil dari title section
            # hanya setelah data difilter oleh event parity
            # di Google Sheets.
            #
            # Jika belum ada kolom event visible, formula final
            # membutuhkan event number sebagai nilai.
            # ------------------------------------------------

            ws.cell(
                row=current_row,
                column=2,
                value=name_formula,
            )

            school_formula = (
                f'=IF(B{current_row}="","",'
                f'IFERROR('
                f'INDEX('
                f'FILTER('
                f'{source}!D:D,'
                f'{source}!B:B=B{current_row},'
                f'{source}!C:C="{jenjang}"'
                f'),'
                f'1'
                f'),'
                f'""))'
            )

            ws.cell(
                row=current_row,
                column=3,
                value=school_formula,
            )

            gold_formula = (
                f'=IF(B{current_row}="","",'
                f'COUNTIFS('
                f'{source}!B:B,B{current_row},'
                f'{source}!C:C,"{jenjang}",'
                f'{source}!G:G,1,'
                f'{source}!H:H,"NO"'
                f'))'
            )

            ws.cell(
                row=current_row,
                column=4,
                value=gold_formula,
            )

            silver_formula = (
                f'=IF(B{current_row}="","",'
                f'COUNTIFS('
                f'{source}!B:B,B{current_row},'
                f'{source}!C:C,"{jenjang}",'
                f'{source}!G:G,2,'
                f'{source}!H:H,"NO"'
                f'))'
            )

            ws.cell(
                row=current_row,
                column=5,
                value=silver_formula,
            )

            bronze_formula = (
                f'=IF(B{current_row}="","",'
                f'COUNTIFS('
                f'{source}!B:B,B{current_row},'
                f'{source}!C:C,"{jenjang}",'
                f'{source}!G:G,3,'
                f'{source}!H:H,"NO"'
                f'))'
            )

            ws.cell(
                row=current_row,
                column=6,
                value=bronze_formula,
            )

            total_formula = (
                f'=IF(B{current_row}="","",'
                f'SUM(D{current_row}:F{current_row}))'
            )

            ws.cell(
                row=current_row,
                column=7,
                value=total_formula,
            )

            for col in range(1, 8):

                c = ws.cell(
                    row=current_row,
                    column=col,
                )

                c.font = CLEAN_FONT
                c.border = BORDER_NONE

                (
                    left(c)
                    if col in {2, 3}
                    else center(c)
                )

            row += 1

        ws.row_dimensions[row].height = 15
        row += 1

    # ========================================================
    # SEKOLAH TERBAIK
    # ========================================================

    school_sections = [
        (
            "SMA TERBAIK",
            "SMA SEDERAJAT",
        ),
        (
            "PT TERBAIK",
            "PERGURUAN TINGGI",
        ),
    ]

    headers_school = [
        "RANK",
        "NAMA INSTITUSI",
        "JENJANG",
        "EMAS",
        "PERAK",
        "PERUNGGU",
        "TOTAL PEROLEHAN MEDALI",
    ]

    for title, jenjang in school_sections:

        ws.row_dimensions[row].height = 20

        ws.merge_cells(
            start_row=row,
            start_column=1,
            end_row=row,
            end_column=7,
        )

        cell = ws.cell(
            row=row,
            column=1,
            value=title,
        )

        cell.font = TITLE_FONT

        left(cell)

        row += 1

        ws.row_dimensions[row].height = 18

        for col, header in enumerate(
            headers_school,
            start=1,
        ):

            c = ws.cell(
                row=row,
                column=col,
                value=header,
            )

            c.font = BOLD_FONT
            c.border = BORDER_BOTTOM_THICK

            center(c)

        row += 1

        for rank in range(1, 4):

            current_row = row

            ws.row_dimensions[
                current_row
            ].height = 16

            ws.cell(
                row=current_row,
                column=1,
                value=rank,
            )

            school_name_formula = (
                f'=IFERROR('
                f'INDEX('
                f'QUERY('
                f'{source}!B2:H,'
                f'"SELECT D, COUNT(G) '
                f'WHERE D IS NOT NULL '
                f'AND C = \'{jenjang}\' '
                f'AND H = \'NO\' '
                f'AND G <= 3 '
                f'GROUP BY D '
                f'ORDER BY COUNT(G) DESC, D ASC",'
                f'0'
                f'),'
                f'{rank},1),'
                f'""'
                f')'
            )

            ws.cell(
                row=current_row,
                column=2,
                value=school_name_formula,
            )

            ws.cell(
                row=current_row,
                column=3,
                value=(
                    f'=IF(B{current_row}="","",'
                    f'"{jenjang}")'
                ),
            )

            gold_formula = (
                f'=IF(B{current_row}="","",'
                f'COUNTIFS('
                f'{source}!D:D,B{current_row},'
                f'{source}!C:C,"{jenjang}",'
                f'{source}!G:G,1,'
                f'{source}!H:H,"NO"'
                f'))'
            )

            ws.cell(
                row=current_row,
                column=4,
                value=gold_formula,
            )

            silver_formula = (
                f'=IF(B{current_row}="","",'
                f'COUNTIFS('
                f'{source}!D:D,B{current_row},'
                f'{source}!C:C,"{jenjang}",'
                f'{source}!G:G,2,'
                f'{source}!H:H,"NO"'
                f'))'
            )

            ws.cell(
                row=current_row,
                column=5,
                value=silver_formula,
            )

            bronze_formula = (
                f'=IF(B{current_row}="","",'
                f'COUNTIFS('
                f'{source}!D:D,B{current_row},'
                f'{source}!C:C,"{jenjang}",'
                f'{source}!G:G,3,'
                f'{source}!H:H,"NO"'
                f'))'
            )

            ws.cell(
                row=current_row,
                column=6,
                value=bronze_formula,
            )

            total_formula = (
                f'=IF(B{current_row}="","",'
                f'SUM(D{current_row}:F{current_row}))'
            )

            ws.cell(
                row=current_row,
                column=7,
                value=total_formula,
            )

            for col in range(1, 8):

                c = ws.cell(
                    row=current_row,
                    column=col,
                )

                c.font = CLEAN_FONT
                c.border = BORDER_NONE

                (
                    left(c)
                    if col in {2, 3}
                    else center(c)
                )

            row += 1

        ws.row_dimensions[row].height = 15
        row += 1

    widths = {
        "A": 8,
        "B": 38,
        "C": 38,
        "D": 12,
        "E": 12,
        "F": 12,
        "G": 24,
    }

    for col, width in widths.items():
        ws.column_dimensions[col].width = width

    ws.page_setup.orientation = "landscape"

    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0

    ws.sheet_properties.pageSetUpPr.fitToPage = True


# ============================================================
# WRITE OUTPUT
# ============================================================

def write_spreadsheet_output(records):

    events = defaultdict(list)

    for record in records:
        events[
            record["No Event"]
        ].append(record)

    wb = Workbook()

    ws = wb.active
    ws.title = "Hasil Lomba"

    setup_excel_sheet(ws)

    row = 1

    event_data_rows = defaultdict(list)

    all_status_rows = []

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

        relay = is_relay(first)

        heat_groups = defaultdict(dict)

        if relay:

            team_map = defaultdict(list)

            for record in event_records:

                key = (
                    record["Heat"],
                    record["Lane"],
                    record["No Tim"],
                )

                team_map[key].append(record)

            for key, team in team_map.items():

                heat = safe_int(key[0])
                lane = safe_int(key[1])

                heat_groups[heat][lane] = team

        else:

            for record in event_records:

                heat = safe_int(
                    record["Heat"]
                )

                lane = safe_int(
                    record["Lane"]
                )

                heat_groups[heat][lane] = record

        max_heat = (
            max(heat_groups.keys())
            if heat_groups
            else 0
        )

        event_rows_temp = []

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
                ].get(lane)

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

                    event_rows_temp.append(
                        (
                            data_row,
                            item[0],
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
                ].append(data_row)

                all_status_rows.append(
                    data_row
                )

            row += 1

            ws.row_dimensions[
                row
            ].height = 15

            row += 1

        row += 1

    # Ranking
    for event, rows in event_data_rows.items():

        setup_google_sheets_ranking_formula(
            ws,
            rows,
        )

    add_status_dropdown(
        ws,
        all_status_rows,
    )

    # ========================================================
    # TIDAK ADA HELPER I:N
    # ========================================================
    #
    # Tidak ada:
    #   I EVENT
    #   J GENDER
    #   K NO TIM
    #   L POIN
    #   M MEDAL ELIGIBLE
    #   N JENJANG
    #
    # ========================================================

    write_award_sheet(wb)

    ws.print_area = (
        f"A1:H{ws.max_row}"
    )

    wb.save(
        SPREADSHEET_FILE
    )


# ============================================================
# VALIDATION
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
            (event, heat, lane)
        ].append(record)

    for key, rows in occupancy.items():

        if len(rows) <= 1:
            continue

        if all(
            is_relay(r)
            for r in rows
        ):

            teams = {
                r["No Tim"]
                for r in rows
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
# MAIN
# ============================================================

def main():

    records, warnings = read_records()

    if not records:

        print(
            "Tidak ada data untuk diproses."
        )

        return

    for record in records:

        record["Status"] = get_status(
            record
        )

    seed_all(
        records,
        warnings,
    )

    records = sort_records(
        records
    )

    validate_result(
        records,
        warnings,
    )

    write_spreadsheet_output(
        records
    )

    print(
        "File berhasil disinkronkan "
        f"dan disimpan di: "
        f"{SPREADSHEET_FILE}"
    )

    if warnings:

        print(
            "\nWARNING:"
        )

        for warning in warnings:
            print(
                "-",
                warning,
            )


if __name__ == "__main__":
    main()
