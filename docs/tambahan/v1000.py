import csv
import re
import textwrap
from collections import defaultdict

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, Side
from openpyxl.worksheet.datavalidation import DataValidation

# ============================================================
# KONFIGURASI FILE
# ============================================================

BASE_DIR = r"D:\Hub\02_Workspace\Sandbox\Buku Acara"
INPUT_FILE = BASE_DIR + r"\text2.txt"
OUTPUT_FILE = BASE_DIR + r"\v1000.txt"
SPREADSHEET_FILE = BASE_DIR + r"\v1000.xlsx"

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

LANE_COUNT = 8

COL_LANE = 4
COL_NAME = 28
COL_AGE = 8
COL_JENJANG = 20
COL_SCHOOL = 46
COL_SEED = 14
COL_FINISH = 14
COL_RANK = 12
COL_STATUS = 12

EXCEL_COLUMNS = [
    "LN",
    "NAMA ATLET",
    "UMUR",
    "JENJANG",
    "NAMA SEKOLAH",
    "SEED TIME",
    "FINISH TIME",
    "RANK",
    "STATUS",
]

EXCEL_COLUMN_WIDTHS = {
    "A": 6, "B": 36, "C": 8, "D": 20, "E": 40,
    "F": 14, "G": 14, "H": 8, "I": 12, "J": 12,
    "K": 16, "L": 18, "M": 12, "N": 16, "O": 18,
}

CLEAN_FONT = Font(name="Courier New", size=10)
BOLD_FONT = Font(name="Courier New", size=10, bold=True)
TITLE_FONT = Font(name="Courier New", size=12, bold=True)
BLUE_BOLD_FONT = Font(name="Courier New", size=11, bold=True, color="000080")

BORDER_BOTTOM_THICK = Border(bottom=Side(style="medium", color="000000"))
BORDER_DOUBLE_TOP = Border(top=Side(style="double", color="000000"))
BORDER_NONE = Border()

# ============================================================
# HELPER & NORMALISASI WAKTU
# ============================================================

def clean_text(value):
    if value is None:
        return ""
    return str(value).strip()

def safe_int(value, default=0):
    try:
        val_str = str(value).strip()
        return int(val_str) if val_str else default
    except (ValueError, TypeError):
        return default

def time_to_seconds(val_str):
    if not val_str:
        return None
    val_str = str(val_str).strip().upper()
    if val_str in {"", "NT", "DNS", "DQ", "SP", "-", "<KOSONG>"}:
        return None

    m = re.fullmatch(r"(\d+):(\d{2}):(\d{2})[.:](\d{2})", val_str)
    if m:
        h, mn, s, cs = map(int, m.groups())
        return h * 3600 + mn * 60 + s + cs / 100.0

    m = re.fullmatch(r"(\d+):(\d{2})[.:](\d{2})", val_str)
    if m:
        mn, s, cs = map(int, m.groups())
        return mn * 60 + s + cs / 100.0

    m = re.fullmatch(r"(\d+)[.,](\d{2})", val_str)
    if m:
        s, cs = map(int, m.groups())
        return s + cs / 100.0

    if re.fullmatch(r"\d+", val_str):
        return float(val_str)

    return None

def time_to_excel_fraction(val_str):
    secs = time_to_seconds(val_str)
    if secs is not None:
        return secs / 86400.0
    return None

def normalize_swim_time(value):
    secs = time_to_seconds(value)
    if secs is None:
        return clean_text(value).upper()
    minutes = int(secs // 60)
    rem_secs = secs % 60
    return f"{minutes:02d}:{rem_secs:05.2f}"

def set_swim_time_cell(cell, time_str):
    excel_val = time_to_excel_fraction(time_str)
    if excel_val is not None:
        cell.value = excel_val
        cell.number_format = "[mm]:ss.00"
    else:
        cell.value = str(time_str).strip().upper() if time_str else ""
        cell.number_format = "@"

def get_event_gender(event_no):
    eno = safe_int(event_no)
    if eno in {125, 126}:
        return "CAMPURAN"
    return "PUTRA" if eno % 2 != 0 else "PUTRI"

def is_relay(record):
    eno = safe_int(record.get("No Event", ""), -1)
    if eno >= 125:
        return True
    lomba = clean_text(record.get("Lomba", "")).upper()
    gaya = clean_text(record.get("Gaya", "")).upper()
    return "ESTAFET" in lomba or "ESTAFET" in gaya or "RELAY" in lomba or "RELAY" in gaya

def get_jenjang(record):
    kategori = clean_text(record.get("Kategori", "")).upper()
    if kategori in {"PT", "PERGURUAN TINGGI", "PERGURUAN TINGGI SEDERAJAT"}:
        return "PERGURUAN TINGGI"
    if kategori in {"SMA", "SMA SEDERAJAT"}:
        return "SMA SEDERAJAT"
    return kategori

def normalized_jenjang(record):
    jenjang = clean_text(record.get("Kategori", "")).upper()
    if jenjang in {"SMA", "SMA SEDERAJAT"}:
        return "SMA"
    if jenjang in {"PT", "PERGURUAN TINGGI", "PERGURUAN TINGGI SEDERAJAT"}:
        return "PT"
    return jenjang

def wrap_text(value, width):
    value = clean_text(value)
    if not value:
        return [""]
    return textwrap.wrap(value, width=width, break_long_words=False, break_on_hyphens=False) or [""]

def format_cell(value, width):
    value = clean_text(value)
    if len(value) > width:
        value = value[:width - 1] + "…"
    return value.ljust(width)

# ============================================================
# READ FILE
# ============================================================

def read_records():
    records = []
    warnings = []

    try:
        with open(INPUT_FILE, "r", encoding="utf-8-sig", newline="") as f:
            for raw_index, line in enumerate(f, start=1):
                line = line.rstrip("\r\n")
                if not line.strip() or line.startswith("#"):
                    continue
                if line.startswith("No\t") or line.startswith("No Event\t"):
                    continue

                parts = line.split("\t")
                if len(parts) < len(HEADERS):
                    parts += [""] * (len(HEADERS) - len(parts))

                record = {HEADERS[i]: clean_text(parts[i]) for i in range(len(HEADERS))}
                record["_raw_index"] = raw_index
                record["Jenis Kelamin"] = get_event_gender(record.get("No Event", ""))

                records.append(record)

    except FileNotFoundError:
        print(f"FILE TIDAK DITEMUKAN: {INPUT_FILE}")
        return [], []
    except Exception as error:
        print(f"ERROR SAAT MEMBACA {INPUT_FILE}: {error}")
        return [], []

    return records, warnings

def sort_records_asc(records):
    return sorted(
        records,
        key=lambda r: (
            safe_int(r.get("No Event", "")),
            safe_int(r.get("Heat", "")),
            safe_int(r.get("Lane", "")),
            r.get("_raw_index", 999999),
        ),
    )

# ============================================================
# WRITE TXT OUTPUT
# ============================================================

def write_event_header(f, event, records):
    if not records:
        return
    first = records[0]
    event_title = f"{first.get('Jarak', '')} {first.get('Gaya', '')} {first.get('Jenis Kelamin', '')}".strip()
    f.write("\n" + "=" * 150 + "\n")
    line = f"ACARA {event}".ljust(90) + event_title
    f.write(line[:150] + "\n" + "=" * 150 + "\n")

def write_heat_header(f, heat, relay=False):
    f.write(f"\nSERI {heat}\n" + "-" * 150 + "\n")
    name_header = "NAMA TIM" if relay else "NAMA ATLET"
    school_header = "ANGGOTA / SEKOLAH" if relay else "NAMA SEKOLAH"
    header = (
        format_cell("LN", COL_LANE)
        + format_cell(name_header, COL_NAME)
        + format_cell("UMUR", COL_AGE)
        + format_cell("JENJANG", COL_JENJANG)
        + format_cell(school_header, COL_SCHOOL)
        + format_cell("SEED TIME", COL_SEED)
        + format_cell("FINISH TIME", COL_FINISH)
        + format_cell("RANK", COL_RANK)
        + format_cell("STATUS", COL_STATUS)
    )
    f.write(header.rstrip() + "\n" + "-" * 150 + "\n")

def write_empty_lane(f, lane):
    line = (
        format_cell(str(lane), COL_LANE)
        + format_cell("<KOSONG>", COL_NAME)
        + format_cell("", COL_AGE)
        + format_cell("", COL_JENJANG)
        + format_cell("", COL_SCHOOL)
        + format_cell("", COL_SEED)
        + format_cell("", COL_FINISH)
        + format_cell("", COL_RANK)
        + format_cell("", COL_STATUS)
    )
    f.write(line.rstrip() + "\n")

def write_individual(f, record):
    lane = record.get("Lane", "")
    name = record.get("Nama Atlet", "") or "<KOSONG>"
    age = record.get("Umur", "")
    school = record.get("Nama Sekolah", "")
    jenjang = get_jenjang(record)
    seed = normalize_swim_time(record.get("Seed Time", "")) or "NT"
    finish = normalize_swim_time(record.get("Finish Time", ""))
    rank = record.get("Rank", "")
    status = record.get("Status", "")

    name_lines = wrap_text(name, COL_NAME)
    school_lines = wrap_text(school, COL_SCHOOL)
    line_count = max(len(name_lines), len(school_lines), 1)

    for i in range(line_count):
        line = (
            format_cell(lane if i == 0 else "", COL_LANE)
            + format_cell(name_lines[i] if i < len(name_lines) else "", COL_NAME)
            + format_cell(age if i == 0 else "", COL_AGE)
            + format_cell(jenjang if i == 0 else "", COL_JENJANG)
            + format_cell(school_lines[i] if i < len(school_lines) else "", COL_SCHOOL)
            + format_cell(seed if i == 0 else "", COL_SEED)
            + format_cell(finish if i == 0 else "", COL_FINISH)
            + format_cell(rank if i == 0 else "", COL_RANK)
            + format_cell(status if i == 0 else "", COL_STATUS)
        )
        f.write(line.rstrip() + "\n")

def write_relay_lane(f, lane, team):
    if not team:
        write_empty_lane(f, lane)
        return

    first = team[0]
    team_name = first.get("No Tim", "") or first.get("Nama Sekolah", "") or "<TANPA NAMA TIM>"
    jenjang = get_jenjang(first)
    seed = normalize_swim_time(first.get("Seed Time", "")) or "NT"
    finish = normalize_swim_time(first.get("Finish Time", ""))
    rank = first.get("Rank", "")
    status = first.get("Status", "")

    member_lines = [f"• {r.get('Nama Atlet', '')}" for r in team if r.get("Nama Atlet", "")] or ["• <KOSONG>"]
    team_lines = wrap_text(team_name, COL_NAME)
    member_wrapped = []
    for member in member_lines:
        member_wrapped.extend(wrap_text(member, COL_SCHOOL))

    line_count = max(len(team_lines), len(member_wrapped), 1)

    for i in range(line_count):
        line = (
            format_cell(str(lane) if i == 0 else "", COL_LANE)
            + format_cell(team_lines[i] if i < len(team_lines) else "", COL_NAME)
            + format_cell("", COL_AGE)
            + format_cell(jenjang if i == 0 else "", COL_JENJANG)
            + format_cell(member_wrapped[i] if i < len(member_wrapped) else "", COL_SCHOOL)
            + format_cell(seed if i == 0 else "", COL_SEED)
            + format_cell(finish if i == 0 else "", COL_FINISH)
            + format_cell(rank if i == 0 else "", COL_RANK)
            + format_cell(status if i == 0 else "", COL_STATUS)
        )
        f.write(line.rstrip() + "\n")

def write_formatted_output(records, warnings):
    events = defaultdict(list)
    for record in records:
        events[record.get("No Event", "")].append(record)

    with open(OUTPUT_FILE, "w", encoding="utf-8", newline="") as f:
        for event in sorted(events, key=safe_int):
            event_records = sort_records_asc(events[event])
            if not event_records:
                continue

            write_event_header(f, event, event_records)
            relay = is_relay(event_records[0])
            heat_groups = defaultdict(lambda: defaultdict(list))

            if relay:
                team_map = defaultdict(list)
                for record in event_records:
                    heat = safe_int(record.get("Heat", ""))
                    lane = safe_int(record.get("Lane", ""))
                    team_name = clean_text(record.get("No Tim", ""))
                    team_map[(heat, lane, team_name)].append(record)

                for (heat, lane, _), team in team_map.items():
                    heat_groups[heat][lane] = team
            else:
                for record in event_records:
                    heat = safe_int(record.get("Heat", ""))
                    lane = safe_int(record.get("Lane", ""))
                    heat_groups[heat][lane] = record

            max_heat = max(heat_groups.keys()) if heat_groups else 0
            for heat in range(1, max_heat + 1):
                write_heat_header(f, heat, relay)

                for lane in range(1, LANE_COUNT + 1):
                    item = heat_groups[heat].get(lane)
                    if relay:
                        write_relay_lane(f, lane, item)
                    else:
                        if item:
                            write_individual(f, item)
                        else:
                            write_empty_lane(f, lane)
                f.write("\n")
            f.write("\n")

# ============================================================
# EXCEL GENERATOR HELPER
# ============================================================

def excel_center(cell):
    cell.alignment = Alignment(horizontal="center", vertical="center")

def excel_left(cell):
    cell.alignment = Alignment(horizontal="left", vertical="center")

def setup_excel_sheet(ws):
    for column, width in EXCEL_COLUMN_WIDTHS.items():
        ws.column_dimensions[column].width = width
    ws.freeze_panes = "A1"
    ws.sheet_view.showGridLines = False
    ws.page_setup.orientation = "landscape"
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True

def write_excel_event_header(ws, row, event, event_title):
    if row > 1:
        ws.row_dimensions[row].height = 15
        row += 1

    ws.row_dimensions[row].height = 20
    for col in range(1, 10):
        ws.cell(row=row, column=col).border = BORDER_DOUBLE_TOP

    cell_acara = ws.cell(row=row, column=1, value=f"ACARA {event}")
    cell_acara.font = BLUE_BOLD_FONT
    excel_left(cell_acara)

    cell_date = ws.cell(row=row, column=9, value="29 AGUSTUS 2026")
    cell_date.font = BLUE_BOLD_FONT
    cell_date.alignment = Alignment(horizontal="right", vertical="center")
    row += 1

    ws.row_dimensions[row].height = 20
    ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=9)
    cell_title = ws.cell(row=row, column=1, value=event_title)
    cell_title.font = TITLE_FONT
    excel_center(cell_title)
    row += 1

    ws.row_dimensions[row].height = 15
    row += 1
    return row

def write_excel_heat_header(ws, row, heat):
    ws.cell(row=row - 1, column=9, value=f"SERI {heat}").font = BOLD_FONT
    ws.cell(row=row - 1, column=9).alignment = Alignment(horizontal="center", vertical="center")

    ws.row_dimensions[row].height = 18
    for col, header in enumerate(EXCEL_COLUMNS, start=1):
        cell = ws.cell(row=row, column=col, value=header)
        cell.font = CLEAN_FONT
        cell.border = BORDER_BOTTOM_THICK
        excel_left(cell) if col in {2, 4, 5} else excel_center(cell)

    row += 1
    return row

def write_excel_empty_lane(ws, row, lane):
    ws.row_dimensions[row].height = 16
    values = [lane, "<KOSONG>", "", "", "", "", "", "", ""]
    for col, value in enumerate(values, start=1):
        cell = ws.cell(row=row, column=col, value=value)
        cell.border = BORDER_NONE
        cell.font = CLEAN_FONT
        excel_left(cell) if col in {2, 5} else excel_center(cell)
    return row + 1

def write_excel_individual(ws, row, lane, record):
    ws.row_dimensions[row].height = 16
    
    c1 = ws.cell(row=row, column=1, value=lane)
    c1.font, c1.border = CLEAN_FONT, BORDER_NONE
    excel_center(c1)

    c2 = ws.cell(row=row, column=2, value=record.get("Nama Atlet", "") or "<KOSONG>")
    c2.font, c2.border = CLEAN_FONT, BORDER_NONE
    excel_left(c2)

    c3 = ws.cell(row=row, column=3, value=record.get("Umur", ""))
    c3.font, c3.border = CLEAN_FONT, BORDER_NONE
    excel_center(c3)

    c4 = ws.cell(row=row, column=4, value=get_jenjang(record))
    c4.font, c4.border = CLEAN_FONT, BORDER_NONE
    excel_left(c4)

    c5 = ws.cell(row=row, column=5, value=record.get("Nama Sekolah", ""))
    c5.font, c5.border = CLEAN_FONT, BORDER_NONE
    excel_left(c5)

    c6 = ws.cell(row=row, column=6)
    set_swim_time_cell(c6, record.get("Seed Time", ""))
    c6.font, c6.border = CLEAN_FONT, BORDER_NONE
    excel_center(c6)

    c7 = ws.cell(row=row, column=7)
    set_swim_time_cell(c7, record.get("Finish Time", ""))
    c7.font, c7.border = CLEAN_FONT, BORDER_NONE
    excel_center(c7)

    c8 = ws.cell(row=row, column=8, value="")
    c8.font, c8.border = CLEAN_FONT, BORDER_NONE
    excel_center(c8)

    c9 = ws.cell(row=row, column=9, value=record.get("Status", "") or "NO")
    c9.font, c9.border = CLEAN_FONT, BORDER_NONE
    excel_center(c9)

    return row + 1

def write_excel_relay(ws, row, lane, team):
    if not team:
        return write_excel_empty_lane(ws, row, lane)

    first = team[0]
    team_name = first.get("No Tim", "") or first.get("Nama Sekolah", "") or "<TANPA NAMA TIM>"

    ws.row_dimensions[row].height = 16

    c1 = ws.cell(row=row, column=1, value=lane)
    c1.font, c1.border = CLEAN_FONT, BORDER_NONE
    excel_center(c1)

    c2 = ws.cell(row=row, column=2, value=team_name)
    c2.font, c2.border = CLEAN_FONT, BORDER_NONE
    excel_left(c2)

    c3 = ws.cell(row=row, column=3, value="")
    c3.font, c3.border = CLEAN_FONT, BORDER_NONE
    excel_center(c3)

    c4 = ws.cell(row=row, column=4, value=get_jenjang(first))
    c4.font, c4.border = CLEAN_FONT, BORDER_NONE
    excel_left(c4)

    c5 = ws.cell(row=row, column=5, value=first.get("Nama Sekolah", ""))
    c5.font, c5.border = CLEAN_FONT, BORDER_NONE
    excel_left(c5)

    c6 = ws.cell(row=row, column=6)
    set_swim_time_cell(c6, first.get("Seed Time", ""))
    c6.font, c6.border = CLEAN_FONT, BORDER_NONE
    excel_center(c6)

    c7 = ws.cell(row=row, column=7)
    set_swim_time_cell(c7, first.get("Finish Time", ""))
    c7.font, c7.border = CLEAN_FONT, BORDER_NONE
    excel_center(c7)

    c8 = ws.cell(row=row, column=8, value="")
    c8.font, c8.border = CLEAN_FONT, BORDER_NONE
    excel_center(c8)

    c9 = ws.cell(row=row, column=9, value=first.get("Status", "") or "NO")
    c9.font, c9.border = CLEAN_FONT, BORDER_NONE
    excel_center(c9)

    row += 1
    for member in team:
        ws.row_dimensions[row].height = 16
        ws.cell(row=row, column=2, value=f"• {member.get('Nama Atlet', '') or '<KOSONG>'}")
        for col in range(1, 10):
            cell = ws.cell(row=row, column=col)
            cell.border = BORDER_NONE
            cell.font = CLEAN_FONT
            excel_left(cell) if col == 2 else excel_center(cell)
        row += 1

    return row

def add_status_dropdown(ws, rows):
    if not rows:
        return
    validation = DataValidation(type="list", formula1='"NO,DQ,SP,DNS"', allow_blank=True)
    validation.error = "Pilih status: NO, DQ, SP, atau DNS."
    validation.errorTitle = "Status tidak valid"
    ws.add_data_validation(validation)

    for r in rows:
        validation.add(ws.cell(row=r, column=9))

def setup_excel_ranking_formula(ws, event_rows):
    if not event_rows:
        return
    start_row = min(event_rows)
    end_row = max(event_rows)

    for row in event_rows:
        formula = (
            f'=IF(OR(G{row}="",I{row}=""),"", '
            f'IF(I{row}="NO", '
            f'COUNTIFS($O${start_row}:$O${end_row},O{row}, $I${start_row}:$I${end_row},"NO", $G${start_row}:$G${end_row},"<"&G{row}, $G${start_row}:$G${end_row},"<>") + 1, '
            f'IF(I{row}="DQ", '
            f'COUNTIFS($O${start_row}:$O${end_row},O{row}, $I${start_row}:$I${end_row},"NO", $G${start_row}:$G${end_row},"<>") + '
            f'COUNTIFS($O${start_row}:$O${end_row},O{row}, $I${start_row}:$I${end_row},"DQ", $G${start_row}:$G${end_row},"<"&G{row}, $G${start_row}:$G${end_row},"<>") + 1, '
            f'IF(I{row}="SP", '
            f'COUNTIFS($O${start_row}:$O${end_row},O{row}, $I${start_row}:$I${end_row},"NO", $G${start_row}:$G${end_row},"<>") + '
            f'COUNTIFS($O${start_row}:$O${end_row},O{row}, $I${start_row}:$I${end_row},"DQ", $G${start_row}:$G${end_row},"<>") + '
            f'COUNTIFS($O${start_row}:$O${end_row},O{row}, $I${start_row}:$I${end_row},"SP", $G${start_row}:$G${end_row},"<"&G{row}, $G${start_row}:$G${end_row},"<>") + 1, '
            f'IF(I{row}="DNS", '
            f'COUNTIFS($O${start_row}:$O${end_row},O{row}, $I${start_row}:$I${end_row},"NO", $G${start_row}:$G${end_row},"<>") + '
            f'COUNTIFS($O${start_row}:$O${end_row},O{row}, $I${start_row}:$I${end_row},"DQ", $G${start_row}:$G${end_row},"<>") + '
            f'COUNTIFS($O${start_row}:$O${end_row},O{row}, $I${start_row}:$I${end_row},"SP", $G${start_row}:$G${end_row},"<>") + '
            f'COUNTIFS($O${start_row}:$O${end_row},O{row}, $I${start_row}:$I${end_row},"DNS", $G${start_row}:$G${end_row},"<"&G{row}, $G${start_row}:$G${end_row},"<>") + 1, '
            f'"")))))'
        )
        cell = ws.cell(row=row, column=8)
        cell.value = formula
        cell.font = CLEAN_FONT
        cell.border = BORDER_NONE
        excel_center(cell)

def write_helper_columns(ws, data_row, record, event_start_row, event_end_row, event_number):
    ws.cell(row=data_row, column=10, value=safe_int(event_number))
    gender = get_event_gender(event_number)
    ws.cell(row=data_row, column=11, value=gender)

    is_rel = is_relay(record)
    ws.cell(row=data_row, column=12, value=clean_text(record.get("No Tim", "")) if is_rel else "")
    ws.cell(row=data_row, column=15, value=normalized_jenjang(record))

    # Syarat Nominasi: Peserta jenjang tersebut di event ini >= 3
    medal_formula = (
        f'=IF(OR(J{data_row}="",O{data_row}=""),FALSE,'
        f'COUNTIFS($J${event_start_row}:$J${event_end_row},J{data_row},'
        f'$O${event_start_row}:$O${event_end_row},O{data_row})>=3)'
    )
    ws.cell(row=data_row, column=14, value=medal_formula)

    points_formula = (
        f'=IF(OR(I{data_row}<>"NO",G{data_row}="",N{data_row}<>TRUE,L{data_row}<>""),0,'
        f'IF(H{data_row}=1,3,IF(H{data_row}=2,2,IF(H{data_row}=3,1,0))))'
    )
    ws.cell(row=data_row, column=13, value=points_formula)

    for col in range(10, 16):
        excel_center(ws.cell(row=data_row, column=col))

# ============================================================
# SHEET 2: EXCEL AWARD SHEET (VERSI LAMA - HANYA INDIVIDU)
# ============================================================

def write_award_sheet_v1(wb, records, sheet_title="Penghargaan (Versi Lama)"):
    ws = wb.create_sheet(sheet_title)
    ws.sheet_view.showGridLines = False
    ws.freeze_panes = "A2"

    source = "'Hasil Lomba'"
    row = 2

    # 1. PERENANG TERBAIK (INDIVIDU)
    athlete_sections = [
        ("PERENANG TERBAIK SMA PUTRA", "SMA", "PUTRA"),
        ("PERENANG TERBAIK SMA PUTRI", "SMA", "PUTRI"),
        ("PERENANG TERBAIK PT PUTRA", "PT", "PUTRA"),
        ("PERENANG TERBAIK PT PUTRI", "PT", "PUTRI"),
    ]

    headers_athlete = ["RANK", "NAMA ATLET", "INSTITUSI", "EMAS", "PERAK", "PERUNGGU", "TOTAL MEDALI"]
    indiv_records = [r for r in records if not is_relay(r)]

    for title, jenjang, gender in athlete_sections:
        ws.row_dimensions[row].height = 22
        ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=7)
        cell = ws.cell(row=row, column=1, value=title)
        cell.font = TITLE_FONT
        excel_left(cell)
        row += 1

        ws.row_dimensions[row].height = 18
        for col, h in enumerate(headers_athlete, start=1):
            c = ws.cell(row=row, column=col, value=h)
            c.font, c.border = BOLD_FONT, BORDER_BOTTOM_THICK
            excel_center(c)
        row += 1

        athletes_map = {}
        for r in indiv_records:
            r_jenjang = normalized_jenjang(r)
            r_gender = r.get("Jenis Kelamin", "")
            name = r.get("Nama Atlet", "").strip()
            school = r.get("Nama Sekolah", "").strip()
            if r_jenjang == jenjang and r_gender == gender and name:
                if name not in athletes_map:
                    athletes_map[name] = school

        if not athletes_map:
            ws.cell(row=row, column=2, value="<TIDAK ADA PESERTA>").font = CLEAN_FONT
            row += 2
            continue

        sec_start = row
        sec_end = row + len(athletes_map) - 1
        sorted_athletes = sorted(athletes_map.items())

        # MASTER DATA (KOLOM K - Q HIDDEN)
        for idx, (athlete_name, school_name) in enumerate(sorted_athletes):
            m_row = sec_start + idx
            
            ws.cell(row=m_row, column=11, value=athlete_name)
            ws.cell(row=m_row, column=12, value=school_name)
            ws.cell(row=m_row, column=13, value=(
                f'=COUNTIFS({source}!$B:$B,K{m_row},{source}!$O:$O,"{jenjang}",'
                f'{source}!$K:$K,"{gender}",{source}!$H:$H,1,{source}!$I:$I,"NO",'
                f'{source}!$N:$N,TRUE,{source}!$L:$L,"")'
            ))
            ws.cell(row=m_row, column=14, value=(
                f'=COUNTIFS({source}!$B:$B,K{m_row},{source}!$O:$O,"{jenjang}",'
                f'{source}!$K:$K,"{gender}",{source}!$H:$H,2,{source}!$I:$I,"NO",'
                f'{source}!$N:$N,TRUE,{source}!$L:$L,"")'
            ))
            ws.cell(row=m_row, column=15, value=(
                f'=COUNTIFS({source}!$B:$B,K{m_row},{source}!$O:$O,"{jenjang}",'
                f'{source}!$K:$K,"{gender}",{source}!$H:$H,3,{source}!$I:$I,"NO",'
                f'{source}!$N:$N,TRUE,{source}!$L:$L,"")'
            ))
            ws.cell(row=m_row, column=16, value=f'=SUM(M{m_row}:O{m_row})')
            ws.cell(row=m_row, column=17, value=(
                f'=IF(P{m_row}>0, (M{m_row}*100000000)+(N{m_row}*100000)+(O{m_row}*100)+(10000-ROW()), 10000-ROW())'
            ))

        # PRESENTATION DATA (KOLOM A - G VISIBLE)
        for k_pos in range(1, len(sorted_athletes) + 1):
            curr_row = sec_start + k_pos - 1
            ws.row_dimensions[curr_row].height = 16

            ws.cell(row=curr_row, column=2, value=(
                f'=INDEX($K${sec_start}:$K${sec_end}, MATCH(LARGE($Q${sec_start}:$Q${sec_end}, {k_pos}), $Q${sec_start}:$Q${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=3, value=(
                f'=INDEX($L${sec_start}:$L${sec_end}, MATCH(B{curr_row}, $K${sec_start}:$K${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=4, value=(
                f'=INDEX($M${sec_start}:$M${sec_end}, MATCH(B{curr_row}, $K${sec_start}:$K${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=5, value=(
                f'=INDEX($N${sec_start}:$N${sec_end}, MATCH(B{curr_row}, $K${sec_start}:$K${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=6, value=(
                f'=INDEX($O${sec_start}:$O${sec_end}, MATCH(B{curr_row}, $K${sec_start}:$K${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=7, value=f'=SUM(D{curr_row}:F{curr_row})')

            if k_pos == 1:
                rank_f = f'=IF(G{curr_row}=0, "-", 1)'
            else:
                prev_row = curr_row - 1
                rank_f = (
                    f'=IF(G{curr_row}=0, "-", '
                    f'IF(AND(D{curr_row}=D{prev_row}, E{curr_row}=E{prev_row}, F{curr_row}=F{prev_row}), A{prev_row}, {k_pos}))'
                )
            ws.cell(row=curr_row, column=1, value=rank_f)

            for col in range(1, 8):
                c = ws.cell(row=curr_row, column=col)
                c.font, c.border = CLEAN_FONT, BORDER_NONE
                excel_left(c) if col in {2, 3} else excel_center(c)

        row = sec_end + 1
        ws.row_dimensions[row].height = 15
        row += 1

    # 2. SEKOLAH / INSTITUSI TERBAIK (VERSI LAMA: HANYA DARI INDIVIDU)
    school_sections = [
        ("SMA TERBAIK", "SMA"),
        ("PT TERBAIK", "PT"),
    ]

    headers_school = ["RANK", "NAMA INSTITUSI", "JENJANG", "EMAS", "PERAK", "PERUNGGU", "TOTAL MEDALI"]

    for title, jenjang in school_sections:
        ws.row_dimensions[row].height = 22
        ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=7)
        cell = ws.cell(row=row, column=1, value=title)
        cell.font = TITLE_FONT
        excel_left(cell)
        row += 1

        ws.row_dimensions[row].height = 18
        for col, h in enumerate(headers_school, start=1):
            c = ws.cell(row=row, column=col, value=h)
            c.font, c.border = BOLD_FONT, BORDER_BOTTOM_THICK
            excel_center(c)
        row += 1

        schools_set = set()
        for r in indiv_records:
            if normalized_jenjang(r) == jenjang:
                sch = r.get("Nama Sekolah", "").strip()
                if sch:
                    schools_set.add(sch)

        if not schools_set:
            ws.cell(row=row, column=2, value="<TIDAK ADA INSTITUSI>").font = CLEAN_FONT
            row += 2
            continue

        sec_start = row
        sec_end = row + len(schools_set) - 1
        sorted_schools = sorted(schools_set)

        for idx, school_name in enumerate(sorted_schools):
            m_row = sec_start + idx
            
            ws.cell(row=m_row, column=11, value=school_name)
            ws.cell(row=m_row, column=12, value=jenjang)
            ws.cell(row=m_row, column=13, value=(
                f'=COUNTIFS({source}!$E:$E,K{m_row},{source}!$O:$O,"{jenjang}",'
                f'{source}!$H:$H,1,{source}!$I:$I,"NO",'
                f'{source}!$N:$N,TRUE,{source}!$L:$L,"")'
            ))
            ws.cell(row=m_row, column=14, value=(
                f'=COUNTIFS({source}!$E:$E,K{m_row},{source}!$O:$O,"{jenjang}",'
                f'{source}!$H:$H,2,{source}!$I:$I,"NO",'
                f'{source}!$N:$N,TRUE,{source}!$L:$L,"")'
            ))
            ws.cell(row=m_row, column=15, value=(
                f'=COUNTIFS({source}!$E:$E,K{m_row},{source}!$O:$O,"{jenjang}",'
                f'{source}!$H:$H,3,{source}!$I:$I,"NO",'
                f'{source}!$N:$N,TRUE,{source}!$L:$L,"")'
            ))
            ws.cell(row=m_row, column=16, value=f'=SUM(M{m_row}:O{m_row})')
            ws.cell(row=m_row, column=17, value=(
                f'=IF(P{m_row}>0, (M{m_row}*100000000)+(N{m_row}*100000)+(O{m_row}*100)+(10000-ROW()), 10000-ROW())'
            ))

        for k_pos in range(1, len(sorted_schools) + 1):
            curr_row = sec_start + k_pos - 1
            ws.row_dimensions[curr_row].height = 16

            ws.cell(row=curr_row, column=2, value=(
                f'=INDEX($K${sec_start}:$K${sec_end}, MATCH(LARGE($Q${sec_start}:$Q${sec_end}, {k_pos}), $Q${sec_start}:$Q${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=3, value=jenjang)
            ws.cell(row=curr_row, column=4, value=(
                f'=INDEX($M${sec_start}:$M${sec_end}, MATCH(B{curr_row}, $K${sec_start}:$K${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=5, value=(
                f'=INDEX($N${sec_start}:$N${sec_end}, MATCH(B{curr_row}, $K${sec_start}:$K${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=6, value=(
                f'=INDEX($O${sec_start}:$O${sec_end}, MATCH(B{curr_row}, $K${sec_start}:$K${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=7, value=f'=SUM(D{curr_row}:F{curr_row})')

            if k_pos == 1:
                rank_f = f'=IF(G{curr_row}=0, "-", 1)'
            else:
                prev_row = curr_row - 1
                rank_f = (
                    f'=IF(G{curr_row}=0, "-", '
                    f'IF(AND(D{curr_row}=D{prev_row}, E{curr_row}=E{prev_row}, F{curr_row}=F{prev_row}), A{prev_row}, {k_pos}))'
                )
            ws.cell(row=curr_row, column=1, value=rank_f)

            for col in range(1, 8):
                c = ws.cell(row=curr_row, column=col)
                c.font, c.border = CLEAN_FONT, BORDER_NONE
                excel_left(c) if col in {2, 3} else excel_center(c)

        row = sec_end + 1
        ws.row_dimensions[row].height = 15
        row += 1

    widths = {"A": 8, "B": 38, "C": 38, "D": 10, "E": 10, "F": 10, "G": 16}
    for col, width in widths.items():
        ws.column_dimensions[col].width = width

    for hidden_col in ["K", "L", "M", "N", "O", "P", "Q"]:
        ws.column_dimensions[hidden_col].hidden = True

    ws.page_setup.orientation = "landscape"
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True

# ============================================================
# SHEET 3: EXCEL AWARD SHEET (VERSI BARU - ESTAFET MASUK INSTITUSI)
# ============================================================

def write_award_sheet_v2(wb, records, sheet_title="Penghargaan (Versi Baru)"):
    ws = wb.create_sheet(sheet_title)
    ws.sheet_view.showGridLines = False
    ws.freeze_panes = "A2"

    source = "'Hasil Lomba'"
    row = 2

    # 1. PERENANG TERBAIK (TETAP HANYA NOMOR PERORANGAN / INDIVIDU)
    athlete_sections = [
        ("PERENANG TERBAIK SMA PUTRA", "SMA", "PUTRA"),
        ("PERENANG TERBAIK SMA PUTRI", "SMA", "PUTRI"),
        ("PERENANG TERBAIK PT PUTRA", "PT", "PUTRA"),
        ("PERENANG TERBAIK PT PUTRI", "PT", "PUTRI"),
    ]

    headers_athlete = ["RANK", "NAMA ATLET", "INSTITUSI", "EMAS", "PERAK", "PERUNGGU", "TOTAL MEDALI"]
    indiv_records = [r for r in records if not is_relay(r)]

    for title, jenjang, gender in athlete_sections:
        ws.row_dimensions[row].height = 22
        ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=7)
        cell = ws.cell(row=row, column=1, value=title)
        cell.font = TITLE_FONT
        excel_left(cell)
        row += 1

        ws.row_dimensions[row].height = 18
        for col, h in enumerate(headers_athlete, start=1):
            c = ws.cell(row=row, column=col, value=h)
            c.font, c.border = BOLD_FONT, BORDER_BOTTOM_THICK
            excel_center(c)
        row += 1

        athletes_map = {}
        for r in indiv_records:
            r_jenjang = normalized_jenjang(r)
            r_gender = r.get("Jenis Kelamin", "")
            name = r.get("Nama Atlet", "").strip()
            school = r.get("Nama Sekolah", "").strip()
            if r_jenjang == jenjang and r_gender == gender and name:
                if name not in athletes_map:
                    athletes_map[name] = school

        if not athletes_map:
            ws.cell(row=row, column=2, value="<TIDAK ADA PESERTA>").font = CLEAN_FONT
            row += 2
            continue

        sec_start = row
        sec_end = row + len(athletes_map) - 1
        sorted_athletes = sorted(athletes_map.items())

        # MASTER DATA (KOLOM K - Q HIDDEN) - Tetap filter Kolom L = "" (Tanpa Estafet)
        for idx, (athlete_name, school_name) in enumerate(sorted_athletes):
            m_row = sec_start + idx
            
            ws.cell(row=m_row, column=11, value=athlete_name)
            ws.cell(row=m_row, column=12, value=school_name)
            ws.cell(row=m_row, column=13, value=(
                f'=COUNTIFS({source}!$B:$B,K{m_row},{source}!$O:$O,"{jenjang}",'
                f'{source}!$K:$K,"{gender}",{source}!$H:$H,1,{source}!$I:$I,"NO",'
                f'{source}!$N:$N,TRUE,{source}!$L:$L,"")'
            ))
            ws.cell(row=m_row, column=14, value=(
                f'=COUNTIFS({source}!$B:$B,K{m_row},{source}!$O:$O,"{jenjang}",'
                f'{source}!$K:$K,"{gender}",{source}!$H:$H,2,{source}!$I:$I,"NO",'
                f'{source}!$N:$N,TRUE,{source}!$L:$L,"")'
            ))
            ws.cell(row=m_row, column=15, value=(
                f'=COUNTIFS({source}!$B:$B,K{m_row},{source}!$O:$O,"{jenjang}",'
                f'{source}!$K:$K,"{gender}",{source}!$H:$H,3,{source}!$I:$I,"NO",'
                f'{source}!$N:$N,TRUE,{source}!$L:$L,"")'
            ))
            ws.cell(row=m_row, column=16, value=f'=SUM(M{m_row}:O{m_row})')
            ws.cell(row=m_row, column=17, value=(
                f'=IF(P{m_row}>0, (M{m_row}*100000000)+(N{m_row}*100000)+(O{m_row}*100)+(10000-ROW()), 10000-ROW())'
            ))

        # PRESENTATION DATA (KOLOM A - G VISIBLE)
        for k_pos in range(1, len(sorted_athletes) + 1):
            curr_row = sec_start + k_pos - 1
            ws.row_dimensions[curr_row].height = 16

            ws.cell(row=curr_row, column=2, value=(
                f'=INDEX($K${sec_start}:$K${sec_end}, MATCH(LARGE($Q${sec_start}:$Q${sec_end}, {k_pos}), $Q${sec_start}:$Q${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=3, value=(
                f'=INDEX($L${sec_start}:$L${sec_end}, MATCH(B{curr_row}, $K${sec_start}:$K${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=4, value=(
                f'=INDEX($M${sec_start}:$M${sec_end}, MATCH(B{curr_row}, $K${sec_start}:$K${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=5, value=(
                f'=INDEX($N${sec_start}:$N${sec_end}, MATCH(B{curr_row}, $K${sec_start}:$K${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=6, value=(
                f'=INDEX($O${sec_start}:$O${sec_end}, MATCH(B{curr_row}, $K${sec_start}:$K${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=7, value=f'=SUM(D{curr_row}:F{curr_row})')

            if k_pos == 1:
                rank_f = f'=IF(G{curr_row}=0, "-", 1)'
            else:
                prev_row = curr_row - 1
                rank_f = (
                    f'=IF(G{curr_row}=0, "-", '
                    f'IF(AND(D{curr_row}=D{prev_row}, E{curr_row}=E{prev_row}, F{curr_row}=F{prev_row}), A{prev_row}, {k_pos}))'
                )
            ws.cell(row=curr_row, column=1, value=rank_f)

            for col in range(1, 8):
                c = ws.cell(row=curr_row, column=col)
                c.font, c.border = CLEAN_FONT, BORDER_NONE
                excel_left(c) if col in {2, 3} else excel_center(c)

        row = sec_end + 1
        ws.row_dimensions[row].height = 15
        row += 1

    # 2. SEKOLAH / INSTITUSI TERBAIK (VERSI BARU: INDIVIDU + ESTAFET DIHITUNG)
    school_sections = [
        ("SMA TERBAIK", "SMA"),
        ("PT TERBAIK", "PT"),
    ]

    headers_school = ["RANK", "NAMA INSTITUSI", "JENJANG", "EMAS", "PERAK", "PERUNGGU", "TOTAL MEDALI"]

    for title, jenjang in school_sections:
        ws.row_dimensions[row].height = 22
        ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=7)
        cell = ws.cell(row=row, column=1, value=title)
        cell.font = TITLE_FONT
        excel_left(cell)
        row += 1

        ws.row_dimensions[row].height = 18
        for col, h in enumerate(headers_school, start=1):
            c = ws.cell(row=row, column=col, value=h)
            c.font, c.border = BOLD_FONT, BORDER_BOTTOM_THICK
            excel_center(c)
        row += 1

        # Ambil nama sekolah dari SEMUA record (termasuk estafet)
        schools_set = set()
        for r in records:
            if normalized_jenjang(r) == jenjang:
                sch = r.get("Nama Sekolah", "").strip()
                if sch:
                    schools_set.add(sch)

        if not schools_set:
            ws.cell(row=row, column=2, value="<TIDAK ADA INSTITUSI>").font = CLEAN_FONT
            row += 2
            continue

        sec_start = row
        sec_end = row + len(schools_set) - 1
        sorted_schools = sorted(schools_set)

        # MASTER DATA SEKOLAH (Hapus filter Kolom L = "" agar medali Estafet ikut masuk)
        for idx, school_name in enumerate(sorted_schools):
            m_row = sec_start + idx
            
            ws.cell(row=m_row, column=11, value=school_name)
            ws.cell(row=m_row, column=12, value=jenjang)
            ws.cell(row=m_row, column=13, value=(
                f'=COUNTIFS({source}!$E:$E,K{m_row},{source}!$O:$O,"{jenjang}",'
                f'{source}!$H:$H,1,{source}!$I:$I,"NO",'
                f'{source}!$N:$N,TRUE)'
            ))
            ws.cell(row=m_row, column=14, value=(
                f'=COUNTIFS({source}!$E:$E,K{m_row},{source}!$O:$O,"{jenjang}",'
                f'{source}!$H:$H,2,{source}!$I:$I,"NO",'
                f'{source}!$N:$N,TRUE)'
            ))
            ws.cell(row=m_row, column=15, value=(
                f'=COUNTIFS({source}!$E:$E,K{m_row},{source}!$O:$O,"{jenjang}",'
                f'{source}!$H:$H,3,{source}!$I:$I,"NO",'
                f'{source}!$N:$N,TRUE)'
            ))
            ws.cell(row=m_row, column=16, value=f'=SUM(M{m_row}:O{m_row})')
            ws.cell(row=m_row, column=17, value=(
                f'=IF(P{m_row}>0, (M{m_row}*100000000)+(N{m_row}*100000)+(O{m_row}*100)+(10000-ROW()), 10000-ROW())'
            ))

        # PRESENTATION DATA SEKOLAH
        for k_pos in range(1, len(sorted_schools) + 1):
            curr_row = sec_start + k_pos - 1
            ws.row_dimensions[curr_row].height = 16

            ws.cell(row=curr_row, column=2, value=(
                f'=INDEX($K${sec_start}:$K${sec_end}, MATCH(LARGE($Q${sec_start}:$Q${sec_end}, {k_pos}), $Q${sec_start}:$Q${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=3, value=jenjang)
            ws.cell(row=curr_row, column=4, value=(
                f'=INDEX($M${sec_start}:$M${sec_end}, MATCH(B{curr_row}, $K${sec_start}:$K${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=5, value=(
                f'=INDEX($N${sec_start}:$N${sec_end}, MATCH(B{curr_row}, $K${sec_start}:$K${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=6, value=(
                f'=INDEX($O${sec_start}:$O${sec_end}, MATCH(B{curr_row}, $K${sec_start}:$K${sec_end}, 0))'
            ))
            ws.cell(row=curr_row, column=7, value=f'=SUM(D{curr_row}:F{curr_row})')

            if k_pos == 1:
                rank_f = f'=IF(G{curr_row}=0, "-", 1)'
            else:
                prev_row = curr_row - 1
                rank_f = (
                    f'=IF(G{curr_row}=0, "-", '
                    f'IF(AND(D{curr_row}=D{prev_row}, E{curr_row}=E{prev_row}, F{curr_row}=F{prev_row}), A{prev_row}, {k_pos}))'
                )
            ws.cell(row=curr_row, column=1, value=rank_f)

            for col in range(1, 8):
                c = ws.cell(row=curr_row, column=col)
                c.font, c.border = CLEAN_FONT, BORDER_NONE
                excel_left(c) if col in {2, 3} else excel_center(c)

        row = sec_end + 1
        ws.row_dimensions[row].height = 15
        row += 1

    widths = {"A": 8, "B": 38, "C": 38, "D": 10, "E": 10, "F": 10, "G": 16}
    for col, width in widths.items():
        ws.column_dimensions[col].width = width

    for hidden_col in ["K", "L", "M", "N", "O", "P", "Q"]:
        ws.column_dimensions[hidden_col].hidden = True

    ws.page_setup.orientation = "landscape"
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True

# ============================================================
# WRITE SPREADSHEET OUTPUT (3 SHEETS)
# ============================================================

def write_spreadsheet_output(records):
    events = defaultdict(list)
    for record in records:
        events[record.get("No Event", "")].append(record)

    wb = Workbook()
    
    # Sheet 1: Hasil Lomba
    ws = wb.active
    ws.title = "Hasil Lomba"
    setup_excel_sheet(ws)

    row = 1
    event_data_rows = defaultdict(list)
    all_status_rows = []

    for event in sorted(events, key=safe_int):
        event_records = sort_records_asc(events[event])
        if not event_records:
            continue

        first = event_records[0]
        event_title = f"{first.get('Jarak', '')} {first.get('Gaya', '')} {first.get('Jenis Kelamin', '')}".strip()
        row = write_excel_event_header(ws, row, event, event_title)

        relay = is_relay(first)
        heat_groups = defaultdict(lambda: defaultdict(list))

        if relay:
            team_map = defaultdict(list)
            for record in event_records:
                heat = safe_int(record.get("Heat", ""))
                lane = safe_int(record.get("Lane", ""))
                team_name = clean_text(record.get("No Tim", ""))
                team_map[(heat, lane, team_name)].append(record)

            for (heat, lane, _), team in team_map.items():
                heat_groups[heat][lane] = team
        else:
            for record in event_records:
                heat = safe_int(record.get("Heat", ""))
                lane = safe_int(record.get("Lane", ""))
                heat_groups[heat][lane] = record

        max_heat = max(heat_groups.keys()) if heat_groups else 0
        event_rows_temp = []

        for heat in range(1, max_heat + 1):
            row = write_excel_heat_header(ws, row, heat)

            for lane in range(1, LANE_COUNT + 1):
                item = heat_groups[heat].get(lane)
                if not item:
                    row = write_excel_empty_lane(ws, row, lane)
                    continue

                data_row = row
                if relay:
                    row = write_excel_relay(ws, row, lane, item)
                    first_team_record = item[0]
                    event_rows_temp.append((data_row, first_team_record))
                else:
                    row = write_excel_individual(ws, row, lane, item)
                    event_rows_temp.append((data_row, item))

                event_data_rows[event].append(data_row)
                all_status_rows.append(data_row)

            row += 1
            ws.row_dimensions[row].height = 15
            row += 1

        if event_rows_temp:
            event_start_row = min(dr for dr, _ in event_rows_temp)
            event_end_row = max(dr for dr, _ in event_rows_temp)
            for data_row, record in event_rows_temp:
                write_helper_columns(ws, data_row, record, event_start_row, event_end_row, event)

        row += 1

    for event, rows in event_data_rows.items():
        setup_excel_ranking_formula(ws, rows)

    add_status_dropdown(ws, all_status_rows)

    for column in ["J", "K", "L", "M", "N", "O"]:
        ws.column_dimensions[column].hidden = True

    ws.print_area = f"A1:I{ws.max_row}"

    # Sheet 2: Penghargaan Versi Lama (Hanya Individu)
    write_award_sheet_v1(wb, records, sheet_title="Penghargaan (Versi Lama)")

    # Sheet 3: Penghargaan Versi Baru (Estafet Masuk ke Institusi)
    write_award_sheet_v2(wb, records, sheet_title="Penghargaan (Versi Baru)")

    wb.save(SPREADSHEET_FILE)

# ============================================================
# MAIN
# ============================================================

def main():
    print("\n" + "=" * 80 + "\nPROSES BUKU HASIL RENANG (3 SHEETS LIVE SORTING)\n" + "=" * 80)

    records, warnings = read_records()
    if not records:
        print("Tidak ada data untuk diproses.")
        return

    records = sort_records_asc(records)

    write_formatted_output(records, warnings)
    write_spreadsheet_output(records)

    print(f"Selesai! Hasil berhasil disimpan di:")
    print(f"- TXT   : {OUTPUT_FILE}")
    print(f"- Excel : {SPREADSHEET_FILE}")

if __name__ == "__main__":
    main()