import os
import re
from collections import defaultdict

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import (
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

# ============================================================
# KONFIGURASI FILE & PALET WARNA (TAILWIND CSS THEME)
# ============================================================
BASE_DIR = (
    os.path.dirname(os.path.abspath(__file__))
    if "__file__" in locals()
    else r"D:\Hub\02_Workspace\Sandbox\Buku Hasil"
)

INPUT_FILE_TXT = os.path.join(BASE_DIR, "rawacara.txt")
REKAP_FILE_TXT = os.path.join(BASE_DIR, "rekap_penghargaan.txt")
OUTPUT_PDF = os.path.join(BASE_DIR, "Buku_Hasil.pdf")

COLOR_BLUE_GSC = colors.HexColor("#198182")  # --color-blue-gsc
COLOR_BIRU_LANGIT = colors.HexColor("#E6F2F2")  # --color-biru-langit (Banner Tim)
COLOR_ABU = colors.HexColor("#F5F5F5")  # --color-abu (Zebra Row)
COLOR_TEXT_DARK = colors.HexColor("#171717")  # --foreground
COLOR_GRAY_MUTED = colors.HexColor("#6C6C6C")  # --color-input-gray
COLOR_WHITE = colors.HexColor("#FFFFFF")


# ============================================================
# HELPER FORMAT WAKTU, TEKS & JUDUL
# ============================================================
def format_display_time(val_str):
    if not val_str or val_str in {"DQ", "DNS", "SP", "NT", "-"}:
        return val_str
    m = re.match(r"^(\d{1,2}):(\d{2})[.:](\d{2})$", val_str.strip())
    if m:
        mn, s, cs = m.groups()
        return f"{int(mn):02d}:{s}.{cs}"
    return val_str.strip()


def extract_dynamic_event_title(lines):
    title_parts = []
    for line in lines:
        clean_line = line.strip()
        if not clean_line:
            continue
        if any(
            stop in clean_line.upper()
            for stop in [
                "SERI ",
                "LN\t",
                "NAMA ATLET",
                "NAMA TIM",
                "SEED TIME",
                "FINISH TIME",
            ]
        ):
            break
        without_date = re.sub(r"\d{1,2}\s+[A-Za-z]+\s+\d{4}", "", clean_line)
        tokens = [t.strip() for t in without_date.split("\t") if t.strip()]
        for token in tokens:
            if token and token not in title_parts:
                title_parts.append(token)
    return " - ".join(title_parts) if title_parts else "HASIL PERLOMBAAN"


def format_award_header(raw_title):
    """Menormalisasi judul & keterangan per kategori penghargaan."""
    clean = re.sub(r"\(.*?\)", "", raw_title).strip()
    t_up = clean.upper()

    if "PERENANG" in t_up:
        subtitle = "Individu"
        if "SMA" in t_up and "SEDERAJAT" not in t_up:
            t_up = t_up.replace("SMA", "SMA SEDERAJAT")
        if " PT " in f" {t_up} " or t_up.endswith(" PT") or " PT" in t_up:
            t_up = re.sub(r"\bPT\b", "PERGURUAN TINGGI", t_up)
        main_title = t_up
    elif "SMA" in t_up:
        main_title = "SMA SEDERAJAT TERBAIK"
        subtitle = ""
    elif "PT" in t_up or "PERGURUAN TINGGI" in t_up:
        main_title = "PERGURUAN TINGGI TERBAIK"
        subtitle = ""
    else:
        main_title = t_up
        subtitle = ""

    return main_title, subtitle


# ============================================================
# PARSER ACARA LOMBA (MULTI-ACARA TSV)
# ============================================================
def parse_multi_event_tsv(content):
    match_award = re.search(
        r"\n(?=(?:PERENANG|SMA|PT)\s+TERBAIK|REKAPITULASI)", content, re.IGNORECASE
    )
    events_content = content[: match_award.start()] if match_award else content

    event_chunks = re.split(r"(?=ACARA\s+\d+)", events_content)
    parsed_events = []

    for chunk in event_chunks:
        chunk = chunk.strip()
        if not chunk or not chunk.startswith("ACARA"):
            continue

        lines = chunk.splitlines()
        event_title = extract_dynamic_event_title(lines)
        is_relay = (
            "ESTAFET" in event_title.upper()
            or "RELAY" in event_title.upper()
            or "•" in chunk
        )

        categories = defaultdict(list)
        current_team = None

        for line in lines:
            line_str = line.rstrip("\r\n")
            if not line_str.strip() or any(
                h in line_str
                for h in ["NAMA ATLET", "SEED TIME", "SERI ", "29 AGUSTUS"]
            ):
                continue

            parts = [p.strip() for p in line_str.split("\t")]

            # 1. Mode Estafet
            if is_relay:
                athlete_match = re.search(r"•\s*([^•\t]+)", line_str)
                if athlete_match:
                    if current_team is not None:
                        current_team["members"].append(athlete_match.group(1).strip())
                    continue
                elif (
                    len(parts) > 1
                    and parts[0] == ""
                    and parts[1]
                    and current_team is not None
                ):
                    current_team["members"].append(parts[1].replace("•", "").strip())
                    continue

                if parts and parts[0].isdigit():
                    lane = int(parts[0])
                    team_name = parts[1] if len(parts) > 1 else ""

                    if not team_name or "<KOSONG>" in team_name:
                        current_team = None
                        continue

                    tokens = [p for p in parts if p]
                    cat = "SMA" if any("SMA" in t.upper() for t in tokens) else "PT"
                    status = (
                        tokens[-1].upper()
                        if tokens and tokens[-1].upper() in {"NO", "SP", "DQ", "DNS"}
                        else "NO"
                    )
                    finish_time = "-"
                    rank = "-"

                    for idx, t in enumerate(tokens):
                        time_m = re.match(r"^(\d{1,2}):(\d{2})[.:](\d{2})$", t)
                        if time_m:
                            finish_time = format_display_time(t)
                            if idx + 1 < len(tokens) and tokens[idx + 1].isdigit():
                                rank = tokens[idx + 1]

                    if status in {"DQ", "DNS"}:
                        finish_time = status
                        rank = status

                    current_team = {
                        "lane": lane,
                        "team_name": team_name,
                        "institution": team_name.split(" TIM-")[0].strip(),
                        "category": cat,
                        "finish_time": finish_time,
                        "rank": rank,
                        "status": status,
                        "members": [],
                    }
                    categories[cat].append(current_team)

            # 2. Mode Individu
            else:
                if parts and parts[0].isdigit():
                    lane = int(parts[0])
                    name = parts[1] if len(parts) > 1 else ""
                    if not name or "<KOSONG>" in name:
                        continue

                    tokens = [p for p in parts if p]
                    cat = "SMA" if any("SMA" in t.upper() for t in tokens) else "PT"

                    institution = ""
                    for t in tokens[2:]:
                        if (
                            t.upper()
                            not in {
                                "SMA",
                                "PT",
                                "SMA SEDERAJAT",
                                "PERGURUAN TINGGI",
                                "NO",
                                "SP",
                                "DQ",
                                "DNS",
                                "NT",
                            }
                            and not re.match(r"^\d+$", t)
                            and not re.match(r"^\d{1,2}:\d{2}", t)
                        ):
                            institution = t
                            break

                    status = (
                        tokens[-1].upper()
                        if tokens and tokens[-1].upper() in {"NO", "SP", "DQ", "DNS"}
                        else "NO"
                    )
                    finish_time = "-"
                    rank = "-"

                    for idx, t in enumerate(tokens):
                        time_m = re.match(r"^(\d{1,2}):(\d{2})[.:](\d{2})$", t)
                        if time_m:
                            finish_time = format_display_time(t)
                            if idx + 1 < len(tokens) and tokens[idx + 1].isdigit():
                                rank = tokens[idx + 1]

                    if status in {"DQ", "DNS"}:
                        finish_time = status
                        rank = status

                    categories[cat].append(
                        {
                            "lane": lane,
                            "name": name,
                            "institution": institution,
                            "category": cat,
                            "finish_time": finish_time,
                            "rank": rank,
                            "status": status,
                        }
                    )

        sorted_categories = {}
        for cat_name, items in categories.items():
            valid_items = []
            for it in items:
                if (
                    is_relay
                    and len(it["members"]) == 0
                    and it["finish_time"]
                    in {
                        "-",
                        "",
                        "<KOSONG>",
                    }
                ):
                    continue
                valid_items.append(it)

            def sort_key(it):
                st_order = {"NO": 1, "SP": 2, "DQ": 3, "DNS": 4}.get(it["status"], 5)
                try:
                    r_val = int(it["rank"])
                except (TypeError, ValueError):
                    r_val = 999

                return (st_order, r_val)

            sorted_categories[cat_name] = sorted(valid_items, key=sort_key)

        parsed_events.append(
            {
                "event_title": event_title,
                "is_relay": is_relay,
                "categories": sorted_categories,
            }
        )

    return parsed_events


# ============================================================
# PARSER REKAP PENGHARGAAN (MENDUKUNG FORMAT 7 & 9 KOLOM)
# ============================================================
def parse_award_sections(content):
    lines = content.splitlines()
    awards = []
    current_award = None

    for line in lines:
        clean = line.strip()
        if not clean:
            continue

        if "TERBAIK" in clean.upper() and not clean.startswith("RANK"):
            title = clean.split("\t")[0].strip()
            current_award = {"title": title, "headers": [], "rows": []}
            awards.append(current_award)
            continue

        if current_award is None:
            continue

        parts = [
            p.strip()
            for p in (line.split("\t") if "\t" in line else re.split(r"\s{2,}", line))
            if p.strip()
        ]
        if parts and parts[0].upper() == "RANK":
            current_award["headers"] = parts
            continue

        if parts and (parts[0].isdigit() or parts[0] == "-"):
            current_award["rows"].append(parts)

    return awards


# ============================================================
# BUILDER TABEL REPORTLAB
# ============================================================
def build_individual_table(athletes_data, usable_width):
    col_widths = [36, 214, 186, usable_width - (36 + 214 + 186)]
    cell_header = ParagraphStyle(
        "HeaderStyle",
        fontName="Helvetica-Bold",
        fontSize=9,
        leading=11,
        textColor=COLOR_WHITE,
    )
    cell_bold_teal = ParagraphStyle(
        "BoldTeal",
        fontName="Helvetica-Bold",
        fontSize=9,
        leading=11,
        textColor=COLOR_BLUE_GSC,
    )
    cell_normal = ParagraphStyle(
        "NormalStyle",
        fontName="Helvetica",
        fontSize=8.5,
        leading=11,
        textColor=COLOR_TEXT_DARK,
    )

    table_data = [
        [
            Paragraph("Rank", cell_header),
            Paragraph("Nama Atlet", cell_header),
            Paragraph("Asal Institusi", cell_header),
            Paragraph("Waktu", cell_header),
        ]
    ]

    table_styles = [
        ("BACKGROUND", (0, 0), (-1, 0), COLOR_BLUE_GSC),
        ("ALIGN", (0, 0), (0, 0), "CENTER"),
        ("ALIGN", (3, 0), (3, 0), "CENTER"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
    ]

    for idx, ath in enumerate(athletes_data, start=1):
        rank_label = ath["rank"] if ath["status"] == "NO" else ath["status"]
        row_bg = COLOR_WHITE if (idx % 2 != 0) else COLOR_ABU

        table_data.append(
            [
                Paragraph(f"{rank_label}", cell_normal),
                Paragraph(ath["name"], cell_normal),
                Paragraph(ath["institution"], cell_normal),
                Paragraph(f"<b>{ath['finish_time']}</b>", cell_bold_teal),
            ]
        )

        table_styles.extend(
            [
                ("BACKGROUND", (0, idx), (-1, idx), row_bg),
                ("ALIGN", (0, idx), (0, idx), "CENTER"),
                ("ALIGN", (3, idx), (3, idx), "CENTER"),
            ]
        )

    table = Table(table_data, colWidths=col_widths, repeatRows=1)
    table.setStyle(TableStyle(table_styles))
    return table


def build_relay_table(teams_data, usable_width):
    col_widths = [36, 214, 186, usable_width - (36 + 214 + 186)]
    cell_header = ParagraphStyle(
        "HeaderStyle",
        fontName="Helvetica-Bold",
        fontSize=9,
        leading=11,
        textColor=COLOR_WHITE,
    )
    cell_bold_teal = ParagraphStyle(
        "BoldTeal",
        fontName="Helvetica-Bold",
        fontSize=9,
        leading=11,
        textColor=COLOR_BLUE_GSC,
    )
    cell_normal = ParagraphStyle(
        "NormalStyle",
        fontName="Helvetica",
        fontSize=8.5,
        leading=11,
        textColor=COLOR_TEXT_DARK,
    )

    table_data = [
        [
            Paragraph("Rank", cell_header),
            Paragraph("Nama Atlet", cell_header),
            Paragraph("Asal Institusi", cell_header),
            Paragraph("Waktu", cell_header),
        ]
    ]

    table_styles = [
        ("BACKGROUND", (0, 0), (-1, 0), COLOR_BLUE_GSC),
        ("ALIGN", (0, 0), (0, 0), "CENTER"),
        ("ALIGN", (3, 0), (3, 0), "CENTER"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
    ]

    current_row = 1
    for team in teams_data:
        rank_label = team["rank"] if team["status"] == "NO" else team["status"]
        table_data.append(
            [
                Paragraph(f"<b>{rank_label}</b>", cell_bold_teal),
                Paragraph(f"<b>{team['team_name']}</b>", cell_bold_teal),
                "",
                Paragraph(f"<b>{team['finish_time']}</b>", cell_bold_teal),
            ]
        )

        table_styles.extend(
            [
                ("SPAN", (1, current_row), (2, current_row)),
                ("BACKGROUND", (0, current_row), (-1, current_row), COLOR_BIRU_LANGIT),
                ("ALIGN", (0, current_row), (0, current_row), "CENTER"),
                ("ALIGN", (3, current_row), (3, current_row), "CENTER"),
                ("TOPPADDING", (0, current_row), (-1, current_row), 5),
                ("BOTTOMPADDING", (0, current_row), (-1, current_row), 5),
            ]
        )
        current_row += 1

        for idx, member_name in enumerate(team["members"]):
            row_bg = COLOR_WHITE if idx % 2 == 0 else COLOR_ABU
            table_data.append(
                [
                    "",
                    Paragraph(f"{member_name}", cell_normal),
                    Paragraph(team["institution"], cell_normal),
                    "",
                ]
            )
            table_styles.append(
                ("BACKGROUND", (0, current_row), (-1, current_row), row_bg)
            )
            current_row += 1

    relay_table = Table(table_data, colWidths=col_widths, repeatRows=1)
    relay_table.setStyle(TableStyle(table_styles))
    return relay_table


def build_award_table(award, usable_width):
    headers = award["headers"]
    num_cols = (
        len(headers) if headers else (len(award["rows"][0]) if award["rows"] else 7)
    )

    # Styles
    cell_header = ParagraphStyle(
        "AwardHdr",
        fontName="Helvetica-Bold",
        fontSize=7,
        leading=8.5,
        textColor=COLOR_WHITE,
        alignment=1,
    )
    cell_header_left = ParagraphStyle(
        "AwardHdrLeft",
        fontName="Helvetica-Bold",
        fontSize=7,
        leading=8.5,
        textColor=COLOR_WHITE,
        alignment=0,
    )
    cell_bold_teal = ParagraphStyle(
        "AwardTeal",
        fontName="Helvetica-Bold",
        fontSize=7.5,
        leading=9.5,
        textColor=COLOR_BLUE_GSC,
        alignment=1,
    )
    cell_normal = ParagraphStyle(
        "AwardNorm",
        fontName="Helvetica",
        fontSize=7.5,
        leading=9.5,
        textColor=COLOR_TEXT_DARK,
        alignment=1,
    )
    cell_normal_left = ParagraphStyle(
        "AwardNormLeft",
        fontName="Helvetica",
        fontSize=7.5,
        leading=9.5,
        textColor=COLOR_TEXT_DARK,
        alignment=0,
    )

    has_jenjang_in_headers = any(h.upper() == "JENJANG" for h in headers)

    if num_cols >= 9 or has_jenjang_in_headers:
        # Format 8 Kolom (SMA/PT Terbaik setelah kolom JENJANG dihilangkan):
        jenjang_idx = next(
            (i for i, h in enumerate(headers) if h.upper() == "JENJANG"), 2
        )
        filtered_headers = [h for i, h in enumerate(headers) if i != jenjang_idx]

        # Ukuran Kolom Optimal agar muat presisi di A4 (Total 523.27 pt)
        col_widths = [
            28,  # RANK
            195,  # NAMA INSTITUSI
            58,  # INDIV (E-P-PRG)
            64,  # ESTAFET (E-P-PRG)
            34,  # EMAS
            34,  # PERAK
            50,  # PERUNGGU
            usable_width
            - (28 + 195 + 58 + 64 + 34 + 34 + 50),  # TOTAL MEDALI (~60.27 pt)
        ]

        align_left_cols = {1}
        filtered_rows = []
        for row in award["rows"]:
            if len(row) > jenjang_idx:
                filtered_rows.append(
                    [val for i, val in enumerate(row) if i != jenjang_idx]
                )
            else:
                filtered_rows.append(row)

    else:
        # Format 7 Kolom (Perenang Terbaik):
        filtered_headers = headers
        col_widths = [
            28,  # RANK
            165,  # NAMA ATLET
            150,  # ASAL INSTITUSI
            36,  # EMAS
            36,  # PERAK
            50,  # PERUNGGU
            usable_width - (28 + 165 + 150 + 36 + 36 + 50),  # TOTAL MEDALI (~58.27 pt)
        ]

        align_left_cols = {1, 2}
        filtered_rows = award["rows"]

    table_data = []

    # Header Row
    header_cells = []
    for c_idx, h in enumerate(filtered_headers):
        if c_idx in align_left_cols:
            header_cells.append(Paragraph(h, cell_header_left))
        else:
            header_cells.append(Paragraph(h, cell_header))

    table_data.append(header_cells)

    table_styles = [
        ("BACKGROUND", (0, 0), (-1, 0), COLOR_BLUE_GSC),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 3),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
        ("LEFTPADDING", (0, 0), (-1, -1), 2.5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 2.5),
    ]

    # Data Rows
    for idx, row in enumerate(filtered_rows, start=1):
        row_bg = COLOR_WHITE if (idx % 2 != 0) else COLOR_ABU
        row_cells = []
        last_col = len(row) - 1

        for c_idx, val in enumerate(row):
            if c_idx in align_left_cols:
                row_cells.append(Paragraph(val, cell_normal_left))
            elif c_idx == last_col:
                row_cells.append(Paragraph(f"<b>{val}</b>", cell_bold_teal))
            elif c_idx == 0:
                row_cells.append(
                    Paragraph(f"<b>{val}</b>" if val != "-" else "-", cell_normal)
                )
            else:
                row_cells.append(Paragraph(val, cell_normal))

        table_data.append(row_cells)
        table_styles.append(("BACKGROUND", (0, idx), (-1, idx), row_bg))

    table = Table(table_data, colWidths=col_widths, repeatRows=1)
    table.setStyle(TableStyle(table_styles))
    return table


# ============================================================
# GENERATOR DOKUMEN PDF LENGKAP
# ============================================================
def generate_full_pdf(events_data, awards_data, output_pdf_path):
    doc = SimpleDocTemplate(
        output_pdf_path,
        pagesize=A4,
        leftMargin=36,
        rightMargin=36,
        topMargin=36,
        bottomMargin=36,
    )

    usable_width = A4[0] - 72
    story = []

    title_style = ParagraphStyle(
        "DocTitle",
        fontName="Helvetica-Bold",
        fontSize=14,
        leading=17,
        textColor=COLOR_BLUE_GSC,
        alignment=1,
        keepWithNext=True,
    )
    subtitle_style = ParagraphStyle(
        "DocSubtitle",
        fontName="Helvetica",
        fontSize=9.5,
        leading=12,
        textColor=COLOR_GRAY_MUTED,
        alignment=1,
        keepWithNext=True,
    )
    category_style = ParagraphStyle(
        "CategoryHeading",
        fontName="Helvetica-Bold",
        fontSize=11,
        leading=14,
        textColor=COLOR_BLUE_GSC,
        spaceAfter=4,
        keepWithNext=True,
    )

    # 1. CETAK HASIL LOMBA
    for idx, event in enumerate(events_data):
        if idx > 0:
            story.append(PageBreak())

        story.append(Paragraph(event["event_title"].upper(), title_style))
        story.append(Spacer(1, 4))
        story.append(Paragraph("Hasil Akhir Perlombaan", subtitle_style))
        story.append(Spacer(1, 14))

        cat_order = ["PT", "SMA"]
        ordered_cats = [c for c in cat_order if c in event["categories"]] + [
            c for c in event["categories"] if c not in cat_order
        ]

        for cat_name in ordered_cats:
            items = event["categories"][cat_name]
            if not items:
                continue

            story.append(Paragraph(f"Kategori: {cat_name}", category_style))
            story.append(Spacer(1, 2))

            if event["is_relay"]:
                story.append(build_relay_table(items, usable_width))
            else:
                story.append(build_individual_table(items, usable_width))

            story.append(Spacer(1, 14))

    # 2. CETAK REKAPITULASI PENGHARGAAN (SETIAP NOMINASI SATU HALAMAN TERSENDIRI)
    if awards_data:
        for award in awards_data:
            story.append(PageBreak())  # Tiap nominasi memiliki halaman tersendiri

            main_title, sub_title = format_award_header(award["title"])

            # Header Utama Halaman Nominasi
            story.append(Paragraph(main_title, title_style))
            if sub_title:
                story.append(Spacer(1, 4))
                story.append(Paragraph(sub_title, subtitle_style))

            story.append(Spacer(1, 14))
            story.append(build_award_table(award, usable_width))

    doc.build(story)
    print(f"\n[SUKSES] Dokumen PDF berhasil dibuat: {output_pdf_path}")


# ============================================================
# MAIN ENTRY POINT
# ============================================================
if __name__ == "__main__":
    if not os.path.exists(INPUT_FILE_TXT):
        print(f"File '{INPUT_FILE_TXT}' tidak ditemukan.")
    else:
        with open(INPUT_FILE_TXT, "r", encoding="utf-8-sig", errors="ignore") as f:
            full_content = f.read()

        events = parse_multi_event_tsv(full_content)
        awards = parse_award_sections(full_content)

        # Fallback: jika rekap belum ada di rawacara.txt, baca dari file rekap_penghargaan.txt
        if not awards and os.path.exists(REKAP_FILE_TXT):
            with open(REKAP_FILE_TXT, "r", encoding="utf-8-sig", errors="ignore") as f:
                awards = parse_award_sections(f.read())

        print(
            f"Memproses {len(events)} Acara Lomba & {len(awards)} Kategori Penghargaan:"
        )
        for ev in events:
            tipe = "ESTAFET" if ev["is_relay"] else "INDIVIDU"
            print(f" - [{tipe}] {ev['event_title']}")

        generate_full_pdf(events, awards, OUTPUT_PDF)
