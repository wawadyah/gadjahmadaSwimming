import os
import re
from collections import defaultdict
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

# ============================================================
# KONFIGURASI FILE & PATH OTOMATIS
# ============================================================
BASE_DIR = os.path.dirname(os.path.abspath(__file__)) if '__file__' in locals() else os.getcwd()

INPUT_FILE = os.path.join(BASE_DIR, "rawacara.txt")
OUTPUT_TXT = os.path.join(BASE_DIR, "rekap_penghargaan.txt")
OUTPUT_EXCEL = os.path.join(BASE_DIR, "v6aman.xlsx")

# ============================================================
# STYLING EXCEL
# ============================================================
FONT_TITLE = Font(name="Calibri", size=12, bold=True, color="1F497D")
FONT_HEADER = Font(name="Calibri", size=10, bold=True, color="FFFFFF")
FONT_DATA = Font(name="Calibri", size=10)
FONT_BOLD = Font(name="Calibri", size=10, bold=True)

FILL_HEADER_BLUE = PatternFill(start_color="1F497D", end_color="1F497D", fill_type="solid")
FILL_ZEBRA = PatternFill(start_color="F9FAFC", end_color="F9FAFC", fill_type="solid")

ALIGN_CENTER = Alignment(horizontal="center", vertical="center")
ALIGN_LEFT = Alignment(horizontal="left", vertical="center")

BORDER_THIN = Border(
    left=Side(style='thin', color='D9D9D9'),
    right=Side(style='thin', color='D9D9D9'),
    top=Side(style='thin', color='D9D9D9'),
    bottom=Side(style='thin', color='D9D9D9')
)

# ============================================================
# ROBUST PARSER & VALIDASI DATA
# ============================================================

def is_valid_school_name(name):
    """Mencegah angka-angka rekap (seperti '0 0 1', '8 5 4') terbaca sebagai nama institusi."""
    if not name:
        return False
    clean = str(name).strip()
    if re.fullmatch(r'[\d\s\-\.,]+', clean):
        return False
    if clean.upper() in {"SMA", "PT", "JENJANG", "INSTITUSI", "RANK", "TOTAL", "STATUS", "EMAS", "PERAK", "PERUNGGU", "TOTAL MEDALI"}:
        return False
    return True

def robust_split_line(raw_line):
    """Memecah token baris baik menggunakan pemisah Tab maupun spasi kolom."""
    if '\t' in raw_line:
        parts = [p.strip() for p in raw_line.split('\t')]
    else:
        parts = [p.strip() for p in re.split(r'\s{2,}', raw_line)]
    return [p for p in parts if p]

def extract_record_from_tokens(tokens, current_event, current_heat):
    if not tokens or not tokens[0].isdigit():
        return None

    lane = int(tokens[0])
    if len(tokens) == 1 or tokens[1].upper() == "<KOSONG>":
        return None

    name = tokens[1]

    # Ekstraksi status dari posisi paling belakang (NO, DQ, SP, DNS, DNF, -)
    valid_statuses = {"NO", "DQ", "SP", "DNS", "DNF", "-"}
    if len(tokens) >= 3 and tokens[-1].upper() in valid_statuses:
        status = tokens[-1].upper()
        rem_tokens = tokens[2:-1]
    else:
        status = "NO"
        rem_tokens = tokens[2:]

    rank = ""
    finish_time = ""
    seed_time = ""

    # Ambil Rank
    if rem_tokens and rem_tokens[-1].isdigit():
        rank = rem_tokens[-1]
        rem_tokens = rem_tokens[:-1]

    # Ambil Finish Time
    if rem_tokens and any(c in rem_tokens[-1] for c in [":", "."]) and not any(w in rem_tokens[-1].upper() for w in ["SMA", "UNIVERSITAS", "SEKOLAH", "INSTITUT"]):
        finish_time = rem_tokens[-1]
        rem_tokens = rem_tokens[:-1]

    # Ambil Seed Time
    if rem_tokens and (any(c in rem_tokens[-1] for c in [":", "."]) or rem_tokens[-1].upper() in {"NT", "-"}) and not any(w in rem_tokens[-1].upper() for w in ["SMA", "UNIVERSITAS", "SEKOLAH"]):
        seed_time = rem_tokens[-1]
        rem_tokens = rem_tokens[:-1]

    age = ""
    jenjang_raw = ""
    school = ""

    if len(rem_tokens) >= 3:
        if rem_tokens[0].isdigit():
            age = rem_tokens[0]
            jenjang_raw = rem_tokens[1]
            school = " ".join(rem_tokens[2:])
        else:
            jenjang_raw = rem_tokens[0]
            school = " ".join(rem_tokens[1:])
    elif len(rem_tokens) == 2:
        if rem_tokens[0].isdigit():
            age = rem_tokens[0]
            school = rem_tokens[1]
        else:
            jenjang_raw = rem_tokens[0]
            school = rem_tokens[1]
    elif len(rem_tokens) == 1:
        school = rem_tokens[0]

    # Normalisasi Jenjang
    j_up = jenjang_raw.upper()
    if "SMA" in j_up:
        norm_jenjang = "SMA"
    elif "PT" in j_up or "PERGURUAN TINGGI" in j_up or "UNIVERSITAS" in j_up or "AKADEMI" in j_up or "INSTITUT" in j_up or "POLITEKNIK" in j_up:
        norm_jenjang = "PT"
    else:
        norm_jenjang = jenjang_raw

    return {
        "event_no": current_event["event_no"] if current_event else "",
        "heat": current_heat,
        "lane": lane,
        "name": name,
        "age": age,
        "jenjang": norm_jenjang,
        "school": school,
        "seed_time": seed_time,
        "finish_time": finish_time,
        "rank": rank,
        "status": status,
        "is_relay": current_event["is_relay"] if current_event else False,
        "gender": current_event["gender"] if current_event else "PUTRA"
    }

def parse_input_file(filepath):
    if not os.path.exists(filepath):
        print(f"[ERROR] File tidak ditemukan di: {filepath}")
        return []

    with open(filepath, "r", encoding="utf-8-sig", errors="ignore") as f:
        content = f.read()

    lines = content.splitlines()
    events = []
    current_event = None
    current_heat = None

    for raw_line in lines:
        line = raw_line.strip()
        if not line or line.startswith('#') or line.startswith('='):
            continue

        # Jika bertemu bagian rekap/tabel ringkasan, hentikan parsing acara agar tidak membaca angka rekap
        if any(line.upper().startswith(kw) for kw in ["PERENANG TERBAIK", "SMA TERBAIK", "PT TERBAIK", "REKAPITULASI"]):
            current_event = None
            current_heat = None
            continue

        # 1. Baris ACARA (Contoh: "ACARA 101")
        m_acara = re.search(r"\bACARA\s+(\d+)", line, re.IGNORECASE)
        if m_acara:
            event_no = m_acara.group(1)
            eno_int = int(event_no)
            gender_default = "CAMPURAN" if eno_int in {125, 126} else ("PUTRA" if eno_int % 2 != 0 else "PUTRI")

            current_event = {
                "event_no": event_no,
                "title": "",
                "gender": gender_default,
                "is_relay": eno_int >= 125,
                "records": []
            }
            events.append(current_event)
            current_heat = 1

            rest_of_line = line[m_acara.end():].strip()
            rest_of_line = re.sub(r"\d{1,2}\s+[A-Za-z]+\s+\d{4}", "", rest_of_line).strip()
            if rest_of_line:
                current_event["title"] = rest_of_line
            continue

        # 2. Baris SERI (Contoh: "SERI 1")
        m_seri = re.search(r"\bSERI\s+(\d+)", line, re.IGNORECASE)
        if m_seri:
            current_heat = int(m_seri.group(1))
            continue

        if current_event is None or current_heat is None:
            continue

        # 3. Baris Judul Lomba
        if not current_event["title"]:
            if not line.startswith("LN") and not m_seri and not re.match(r"^\d+\b", line):
                tokens_title = robust_split_line(raw_line)
                if tokens_title:
                    title_clean = tokens_title[0]
                    current_event["title"] = title_clean
                    title_up = title_clean.upper()
                    if "ESTAFET" in title_up or "RELAY" in title_up:
                        current_event["is_relay"] = True
                    if "PUTRA" in title_up:
                        current_event["gender"] = "PUTRA"
                    elif "PUTRI" in title_up:
                        current_event["gender"] = "PUTRI"
                    elif "CAMPURAN" in title_up or "MIXED" in title_up:
                        current_event["gender"] = "CAMPURAN"
                continue

        # 4. Lewati header tabel dan anggota estafet
        if line.startswith("LN") or "NAMA ATLET" in line or "NAMA TIM" in line or line.startswith("•") or line.startswith("-"):
            continue

        # 5. Parsing baris lintasan
        tokens = robust_split_line(raw_line)
        if not tokens or not tokens[0].isdigit():
            continue

        rec = extract_record_from_tokens(tokens, current_event, current_heat)
        if rec and is_valid_school_name(rec["school"]):
            current_event["records"].append(rec)

    return events

# ============================================================
# PEMROSESAN MEDALI SELURUH PESERTA & INSTITUSI
# ============================================================

def process_medals(events):
    athlete_dict = {}
    school_v1_dict = {}
    school_v2_dict = {}

    # 1. Inisialisasi awal seluruh institusi dan atlet yang terdaftar (medali = 0)
    for ev in events:
        for r in ev["records"]:
            j = r["jenjang"]
            gnd = r["gender"]
            name = r["name"]
            sch = r["school"]
            is_rel = r["is_relay"]

            if not j or not sch or not is_valid_school_name(sch):
                continue

            # Institusi Versi Baru (Semua institusi dari seluruh nomor lomba)
            if (j, sch) not in school_v2_dict:
                school_v2_dict[(j, sch)] = {
                    "gold": 0, "silver": 0, "bronze": 0, "total": 0,
                    "indiv_gold": 0, "indiv_silver": 0, "indiv_bronze": 0,
                    "relay_gold": 0, "relay_silver": 0, "relay_bronze": 0
                }

            if not is_rel and name:
                # Atlet (Khusus nomor perorangan)
                if (j, gnd, name, sch) not in athlete_dict:
                    athlete_dict[(j, gnd, name, sch)] = {"gold": 0, "silver": 0, "bronze": 0, "total": 0}

                # Institusi Versi Lama (Institusi dari nomor perorangan)
                if (j, sch) not in school_v1_dict:
                    school_v1_dict[(j, sch)] = {"gold": 0, "silver": 0, "bronze": 0, "total": 0}

    # 2. Distribusi medali berdasarkan kuorum & ranking hasil lomba
    for ev in events:
        records = ev["records"]
        is_rel = ev["is_relay"]
        event_gender = ev["gender"]

        # Hitung kuorum peserta per jenjang di event ini
        jenjang_counts = defaultdict(int)
        for r in records:
            if r["jenjang"]:
                jenjang_counts[r["jenjang"]] += 1

        for r in records:
            j = r["jenjang"]
            school = r["school"]
            rank_str = str(r["rank"]).strip()
            status = str(r["status"]).strip().upper()
            name = r["name"]

            # Syarat: Kuorum >= 3, Status sah "NO", dan meraih Rank 1, 2, atau 3
            has_quorum = jenjang_counts[j] >= 3
            is_valid = (status == "NO") and rank_str in {"1", "2", "3"} and bool(r["finish_time"])

            if not (has_quorum and is_valid):
                continue

            rank = int(rank_str)

            if is_rel:
                # Estafet: Masuk ke Institusi Versi Baru (1 tim = 1 medali)
                if (j, school) in school_v2_dict:
                    if rank == 1:
                        school_v2_dict[(j, school)]["gold"] += 1
                        school_v2_dict[(j, school)]["relay_gold"] += 1
                        school_v2_dict[(j, school)]["total"] += 1
                    elif rank == 2:
                        school_v2_dict[(j, school)]["silver"] += 1
                        school_v2_dict[(j, school)]["relay_silver"] += 1
                        school_v2_dict[(j, school)]["total"] += 1
                    elif rank == 3:
                        school_v2_dict[(j, school)]["bronze"] += 1
                        school_v2_dict[(j, school)]["relay_bronze"] += 1
                        school_v2_dict[(j, school)]["total"] += 1
            else:
                # Individu: Masuk ke Perenang & Institusi
                ath_key = (j, event_gender, name, school)
                if ath_key in athlete_dict:
                    if rank == 1:
                        athlete_dict[ath_key]["gold"] += 1
                        athlete_dict[ath_key]["total"] += 1
                    elif rank == 2:
                        athlete_dict[ath_key]["silver"] += 1
                        athlete_dict[ath_key]["total"] += 1
                    elif rank == 3:
                        athlete_dict[ath_key]["bronze"] += 1
                        athlete_dict[ath_key]["total"] += 1

                if (j, school) in school_v1_dict:
                    if rank == 1:
                        school_v1_dict[(j, school)]["gold"] += 1
                        school_v1_dict[(j, school)]["total"] += 1
                    elif rank == 2:
                        school_v1_dict[(j, school)]["silver"] += 1
                        school_v1_dict[(j, school)]["total"] += 1
                    elif rank == 3:
                        school_v1_dict[(j, school)]["bronze"] += 1
                        school_v1_dict[(j, school)]["total"] += 1

                if (j, school) in school_v2_dict:
                    if rank == 1:
                        school_v2_dict[(j, school)]["gold"] += 1
                        school_v2_dict[(j, school)]["indiv_gold"] += 1
                        school_v2_dict[(j, school)]["total"] += 1
                    elif rank == 2:
                        school_v2_dict[(j, school)]["silver"] += 1
                        school_v2_dict[(j, school)]["indiv_silver"] += 1
                        school_v2_dict[(j, school)]["total"] += 1
                    elif rank == 3:
                        school_v2_dict[(j, school)]["bronze"] += 1
                        school_v2_dict[(j, school)]["indiv_bronze"] += 1
                        school_v2_dict[(j, school)]["total"] += 1

    return athlete_dict, school_v1_dict, school_v2_dict

# ============================================================
# PEMERINGKATAN TERMASUK RANK "-" (NON-MEDALI)
# ============================================================

def sort_and_rank(items):
    winners = [x for x in items if x["total"] > 0]
    non_winners = [x for x in items if x["total"] == 0]

    # Urutan peraih medali: Emas desc -> Perak desc -> Perunggu desc -> Nama asc
    sorted_winners = sorted(
        winners,
        key=lambda x: (-x["gold"], -x["silver"], -x["bronze"], x["name"].upper())
    )

    # Urutan non-medali: Nama asc
    sorted_non_winners = sorted(
        non_winners,
        key=lambda x: x["name"].upper()
    )

    ranked_list = []
    prev_score = None
    prev_rank = 1

    for idx, item in enumerate(sorted_winners, start=1):
        score = (item["gold"], item["silver"], item["bronze"])
        if score == prev_score:
            item["rank"] = str(prev_rank)
        else:
            item["rank"] = str(idx)
            prev_rank = idx
            prev_score = score
        ranked_list.append(item)

    for item in sorted_non_winners:
        item["rank"] = "-"
        ranked_list.append(item)

    return ranked_list

# ============================================================
# TAMPILAN TERMINAL & EKSPOR TXT
# ============================================================

def generate_text_and_console(athlete_medals, school_medals_v2):
    lines = []
    lines.append("=" * 95)
    lines.append("        REKAPITULASI PENGHARGAAN JUARA RENANG (PROSES PYTHON)")
    lines.append("=" * 95)

    # 1. PERENANG TERBAIK
    athlete_cats = [
        ("PERENANG TERBAIK SMA PUTRA", "SMA", "PUTRA"),
        ("PERENANG TERBAIK SMA PUTRI", "SMA", "PUTRI"),
        ("PERENANG TERBAIK PT PUTRA", "PT", "PUTRA"),
        ("PERENANG TERBAIK PT PUTRI", "PT", "PUTRI"),
    ]

    for title, jnj, gnd in athlete_cats:
        items = []
        for (jenjang, gender, name, school), counts in athlete_medals.items():
            if jenjang == jnj and gender == gnd:
                items.append({
                    "name": name,
                    "institution": school,
                    "gold": counts["gold"],
                    "silver": counts["silver"],
                    "bronze": counts["bronze"],
                    "total": counts["total"],
                })

        ranked = sort_and_rank(items)
        lines.append(f"\n[ {title} ] (Khusus Nomor Perorangan)")
        lines.append(f"{'RANK':<6}{'NAMA ATLET':<34}{'INSTITUSI':<38}{'EMAS':<6}{'PERAK':<6}{'PRG':<6}{'TOTAL':<6}")
        lines.append("-" * 102)

        if not ranked:
            lines.append("  <TIDAK ADA PESERTA>")
        else:
            for r in ranked:
                lines.append(f"{r['rank']:<6}{r['name'][:32]:<34}{r['institution'][:36]:<38}{r['gold']:<6}{r['silver']:<6}{r['bronze']:<6}{r['total']:<6}")

    # 2. INSTITUSI TERBAIK (ATURAN BARU: INDIVIDU + ESTAFET)
    school_cats = [
        ("SMA TERBAIK (INDIVIDU + ESTAFET)", "SMA"),
        ("PT TERBAIK (INDIVIDU + ESTAFET)", "PT"),
    ]

    for title, jnj in school_cats:
        items = []
        for (jenjang, school), counts in school_medals_v2.items():
            if jenjang == jnj:
                items.append({
                    "name": school,
                    "jenjang": jenjang,
                    "gold": counts["gold"],
                    "silver": counts["silver"],
                    "bronze": counts["bronze"],
                    "total": counts["total"],
                    "indiv": f"{counts['indiv_gold']}-{counts['indiv_silver']}-{counts['indiv_bronze']}",
                    "relay": f"{counts['relay_gold']}-{counts['relay_silver']}-{counts['relay_bronze']}"
                })

        ranked = sort_and_rank(items)
        lines.append(f"\n[ {title} ] (Aturan Baru: Estafet Dihitung)")
        lines.append(f"{'RANK':<6}{'NAMA INSTITUSI':<40}{'INDIV':<10}{'ESTAFET':<10}{'EMAS':<6}{'PERAK':<6}{'PRG':<6}{'TOTAL':<6}")
        lines.append("-" * 90)

        if not ranked:
            lines.append(f"  <TIDAK ADA INSTITUSI>")
        else:
            for r in ranked:
                lines.append(f"{r['rank']:<6}{r['name'][:38]:<40}{r['indiv']:<10}{r['relay']:<10}{r['gold']:<6}{r['silver']:<6}{r['bronze']:<6}{r['total']:<6}")

    full_output = "\n".join(lines)
    print(full_output)

    with open(OUTPUT_TXT, "w", encoding="utf-8") as f:
        f.write(full_output)

# ============================================================
# EKSPOR EXCEL (3 SHEETS LENGKAP)
# ============================================================

def export_to_excel(events, athlete_medals, school_medals_v1, school_medals_v2):
    wb = Workbook()

    # --------------------------------------------------------
    # SHEET 1: PENGHARGAAN (VERSI BARU - INDIVIDU + ESTAFET)
    # --------------------------------------------------------
    ws1 = wb.active
    ws1.title = "Penghargaan (Versi Baru)"
    ws1.sheet_view.showGridLines = True
    cur_row = 2

    # A. Perenang Terbaik
    athlete_cats = [
        ("PERENANG TERBAIK SMA PUTRA", "SMA", "PUTRA"),
        ("PERENANG TERBAIK SMA PUTRI", "SMA", "PUTRI"),
        ("PERENANG TERBAIK PT PUTRA", "PT", "PUTRA"),
        ("PERENANG TERBAIK PT PUTRI", "PT", "PUTRI"),
    ]

    for title, jnj, gnd in athlete_cats:
        ws1.cell(row=cur_row, column=1, value=title).font = FONT_TITLE
        cur_row += 1

        headers = ["RANK", "NAMA ATLET", "INSTITUSI", "EMAS", "PERAK", "PERUNGGU", "TOTAL MEDALI"]
        for col_idx, h in enumerate(headers, start=1):
            c = ws1.cell(row=cur_row, column=col_idx, value=h)
            c.font, c.fill, c.alignment, c.border = FONT_HEADER, FILL_HEADER_BLUE, ALIGN_CENTER, BORDER_THIN
        cur_row += 1

        items = []
        for (jenjang, gender, name, school), counts in athlete_medals.items():
            if jenjang == jnj and gender == gnd:
                items.append({
                    "name": name,
                    "institution": school,
                    "gold": counts["gold"],
                    "silver": counts["silver"],
                    "bronze": counts["bronze"],
                    "total": counts["total"],
                })

        ranked = sort_and_rank(items)
        for r_idx, r in enumerate(ranked):
            row_data = [r["rank"], r["name"], r["institution"], r["gold"], r["silver"], r["bronze"], r["total"]]
            for col_idx, val in enumerate(row_data, start=1):
                c = ws1.cell(row=cur_row, column=col_idx, value=val)
                c.font, c.border = FONT_DATA, BORDER_THIN
                if r_idx % 2 == 1:
                    c.fill = FILL_ZEBRA
                c.alignment = ALIGN_LEFT if col_idx in {2, 3} else ALIGN_CENTER
            cur_row += 1
        cur_row += 1

    # B. Institusi Terbaik (Versi Baru: Individu + Estafet)
    for title, jnj in [("SMA TERBAIK (INDIVIDU + ESTAFET)", "SMA"), ("PT TERBAIK (INDIVIDU + ESTAFET)", "PT")]:
        ws1.cell(row=cur_row, column=1, value=title).font = FONT_TITLE
        cur_row += 1

        headers = ["RANK", "NAMA INSTITUSI", "JENJANG", "INDIV (E-P-PRG)", "ESTAFET (E-P-PRG)", "EMAS", "PERAK", "PERUNGGU", "TOTAL MEDALI"]
        for col_idx, h in enumerate(headers, start=1):
            c = ws1.cell(row=cur_row, column=col_idx, value=h)
            c.font, c.fill, c.alignment, c.border = FONT_HEADER, FILL_HEADER_BLUE, ALIGN_CENTER, BORDER_THIN
        cur_row += 1

        items = []
        for (jenjang, school), counts in school_medals_v2.items():
            if jenjang == jnj:
                items.append({
                    "name": school,
                    "jenjang": jenjang,
                    "gold": counts["gold"],
                    "silver": counts["silver"],
                    "bronze": counts["bronze"],
                    "total": counts["total"],
                    "indiv": f"{counts['indiv_gold']}-{counts['indiv_silver']}-{counts['indiv_bronze']}",
                    "relay": f"{counts['relay_gold']}-{counts['relay_silver']}-{counts['relay_bronze']}"
                })

        ranked = sort_and_rank(items)
        for r_idx, r in enumerate(ranked):
            row_data = [r["rank"], r["name"], r["jenjang"], r["indiv"], r["relay"], r["gold"], r["silver"], r["bronze"], r["total"]]
            for col_idx, val in enumerate(row_data, start=1):
                c = ws1.cell(row=cur_row, column=col_idx, value=val)
                c.font, c.border = FONT_DATA, BORDER_THIN
                if r_idx % 2 == 1:
                    c.fill = FILL_ZEBRA
                c.alignment = ALIGN_LEFT if col_idx == 2 else ALIGN_CENTER
            cur_row += 1
        cur_row += 1

    col_widths = {1: 8, 2: 42, 3: 10, 4: 18, 5: 18, 6: 10, 7: 10, 8: 12, 9: 14}
    for col_idx, width in col_widths.items():
        ws1.column_dimensions[get_column_letter(col_idx)].width = width

    # --------------------------------------------------------
    # SHEET 2: PENGHARGAAN (VERSI LAMA - HANYA INDIVIDU)
    # --------------------------------------------------------
    ws2 = wb.create_sheet("Penghargaan (Versi Lama)")
    ws2.sheet_view.showGridLines = True
    cur_row = 2

    for title, jnj in [("SMA TERBAIK (HANYA INDIVIDU)", "SMA"), ("PT TERBAIK (HANYA INDIVIDU)", "PT")]:
        ws2.cell(row=cur_row, column=1, value=title).font = FONT_TITLE
        cur_row += 1

        headers = ["RANK", "NAMA INSTITUSI", "JENJANG", "EMAS", "PERAK", "PERUNGGU", "TOTAL MEDALI"]
        for col_idx, h in enumerate(headers, start=1):
            c = ws2.cell(row=cur_row, column=col_idx, value=h)
            c.font, c.fill, c.alignment, c.border = FONT_HEADER, FILL_HEADER_BLUE, ALIGN_CENTER, BORDER_THIN
        cur_row += 1

        items = []
        for (jenjang, school), counts in school_medals_v1.items():
            if jenjang == jnj:
                items.append({
                    "name": school,
                    "jenjang": jenjang,
                    "gold": counts["gold"],
                    "silver": counts["silver"],
                    "bronze": counts["bronze"],
                    "total": counts["total"],
                })

        ranked = sort_and_rank(items)
        for r_idx, r in enumerate(ranked):
            row_data = [r["rank"], r["name"], r["jenjang"], r["gold"], r["silver"], r["bronze"], r["total"]]
            for col_idx, val in enumerate(row_data, start=1):
                c = ws2.cell(row=cur_row, column=col_idx, value=val)
                c.font, c.border = FONT_DATA, BORDER_THIN
                if r_idx % 2 == 1:
                    c.fill = FILL_ZEBRA
                c.alignment = ALIGN_LEFT if col_idx == 2 else ALIGN_CENTER
            cur_row += 1
        cur_row += 1

    for col_idx, width in {1: 8, 2: 42, 3: 10, 4: 10, 5: 10, 6: 12, 7: 14}.items():
        ws2.column_dimensions[get_column_letter(col_idx)].width = width

    # --------------------------------------------------------
    # SHEET 3: DATA HASIL LOMBA
    # --------------------------------------------------------
    ws3 = wb.create_sheet("Data Hasil Lomba")
    ws3.sheet_view.showGridLines = True
    row_raw = 1

    headers_raw = ["ACARA", "SERI", "LN", "NAMA ATLET / TIM", "UMUR", "JENJANG", "SEKOLAH / INSTITUSI", "SEED TIME", "FINISH TIME", "RANK", "STATUS"]
    for col_idx, h in enumerate(headers_raw, start=1):
        c = ws3.cell(row=row_raw, column=col_idx, value=h)
        c.font, c.fill, c.alignment, c.border = FONT_HEADER, FILL_HEADER_BLUE, ALIGN_CENTER, BORDER_THIN
    row_raw += 1

    for ev in events:
        for r in ev["records"]:
            row_vals = [
                ev["event_no"], r["heat"], r["lane"], r["name"], r["age"],
                r["jenjang"], r["school"], r["seed_time"], r["finish_time"],
                r["rank"], r["status"]
            ]
            for col_idx, val in enumerate(row_vals, start=1):
                c = ws3.cell(row=row_raw, column=col_idx, value=val)
                c.font, c.border = FONT_DATA, BORDER_THIN
                c.alignment = ALIGN_LEFT if col_idx in {4, 7} else ALIGN_CENTER
            row_raw += 1

    for col_idx, width in {1: 8, 2: 8, 3: 6, 4: 35, 5: 8, 6: 12, 7: 38, 8: 14, 9: 14, 10: 8, 11: 10}.items():
        ws3.column_dimensions[get_column_letter(col_idx)].width = width

    wb.save(OUTPUT_EXCEL)

# ============================================================
# MAIN ENTRY POINT
# ============================================================

def main():
    print("\n" + "=" * 80)
    print("PROSES BUKU HASIL & PENGHARGAAN RENANG (PYTHON ENGINE)")
    print("=" * 80)

    print(f"Membaca file input: {INPUT_FILE}")
    events = parse_input_file(INPUT_FILE)
    if not events:
        print("Proses dihentikan karena tidak ada data yang terbaca.")
        return

    total_records = sum(len(e["records"]) for e in events)
    print(f"Berhasil membaca {len(events)} Acara Lomba dan {total_records} data atlet/tim.")

    athlete_medals, school_medals_v1, school_medals_v2 = process_medals(events)

    generate_text_and_console(athlete_medals, school_medals_v2)
    export_to_excel(events, athlete_medals, school_medals_v1, school_medals_v2)

    print("\n" + "=" * 80)
    print(f"[SUKSES] Laporan rekapitulasi teks : {OUTPUT_TXT}")
    print(f"[SUKSES] Spreadsheet Excel lengkap : {OUTPUT_EXCEL}")
    print("=" * 80 + "\n")

if __name__ == "__main__":
    main()