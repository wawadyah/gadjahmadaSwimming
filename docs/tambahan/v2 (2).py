import os
import re
from collections import defaultdict
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
)

# ============================================================
# KONFIGURASI FILE & PALET WARNA (TAILWIND CSS THEME)
# ============================================================
INPUT_FILE_TXT = r"D:\Hub\02_Workspace\Sandbox\Buku Hasil\raw.txt"
OUTPUT_PDF     = r"D:\Hub\02_Workspace\Sandbox\Buku Hasil\Buku Hasil.pdf"

COLOR_BLUE_GSC      = colors.HexColor("#198182")  # --color-blue-gsc
COLOR_BIRU_LANGIT   = colors.HexColor("#E6F2F2")  # --color-biru-langit (Banner Tim)
COLOR_ABU           = colors.HexColor("#F5F5F5")  # --color-abu (Zebra Row)
COLOR_TEXT_DARK     = colors.HexColor("#171717")  # --foreground
COLOR_GRAY_MUTED    = colors.HexColor("#6C6C6C")  # --color-input-gray
COLOR_WHITE         = colors.HexColor("#FFFFFF")


# ============================================================
# HELPER FORMAT WAKTU & TEKS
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
        if any(stop_word in clean_line.upper() for stop_word in ["SERI ", "LN\t", "NAMA ATLET", "SEED TIME", "FINISH TIME"]):
            break
        without_date = re.sub(r"\d{1,2}\s+[A-Za-z]+\s+\d{4}", "", clean_line)
        tokens = [t.strip() for t in without_date.split("\t") if t.strip()]
        for token in tokens:
            if token and token not in title_parts:
                title_parts.append(token)
    return " - ".join(title_parts) if title_parts else "HASIL PERLOMBAAN"


# ============================================================
# PARSER UNIVERSAL (INDIVIDU & ESTAFET)
# ============================================================
def parse_multi_event_tsv(file_path):
    with open(file_path, "r", encoding="utf-8-sig") as f:
        content = f.read()

    event_chunks = re.split(r"(?=ACARA\s+\d+)", content)
    parsed_events = []

    for chunk in event_chunks:
        chunk = chunk.strip()
        if not chunk or not chunk.startswith("ACARA"):
            continue

        lines = chunk.splitlines()
        event_title = extract_dynamic_event_title(lines)
        is_relay = "ESTAFET" in event_title.upper() or "RELAY" in event_title.upper() or "•" in chunk

        categories = defaultdict(list)
        current_team = None

        for line in lines:
            line_str = line.rstrip("\r\n")
            if not line_str.strip():
                continue

            # Abaikan baris header dan seri
            if any(h in line_str for h in ["NAMA ATLET", "SEED TIME", "SERI ", "29 AGUSTUS"]):
                continue

            # ----------------------------------------------------
            # MODE ESTAFET (Memiliki bullet • atlet)
            # ----------------------------------------------------
            if is_relay:
                athlete_match = re.search(r"•\s*([^•\t]+)", line_str)
                if athlete_match:
                    if current_team is not None:
                        current_team["members"].append(athlete_match.group(1).strip())
                    continue

                parts = [p.strip() for p in line_str.split("\t")]
                if parts and parts[0].isdigit():
                    lane = int(parts[0])
                    team_name = parts[1] if len(parts) > 1 else ""
                    if not team_name or "<KOSONG>" in team_name:
                        current_team = None
                        continue

                    tokens = [p for p in parts if p]
                    cat = "SMA" if any("SMA" in t.upper() for t in tokens) else "PT"

                    status = tokens[-1].upper() if tokens and tokens[-1].upper() in {"NO", "SP", "DQ", "DNS"} else "NO"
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
                        "members": []
                    }
                    categories[cat].append(current_team)

            # ----------------------------------------------------
            # MODE INDIVIDU (Satu baris = Satu atlet)
            # ----------------------------------------------------
            else:
                parts = [p.strip() for p in line_str.split("\t")]
                if parts and parts[0].isdigit():
                    lane = int(parts[0])
                    name = parts[1] if len(parts) > 1 else ""
                    if not name or "<KOSONG>" in name:
                        continue

                    tokens = [p for p in parts if p]
                    cat = "SMA" if any("SMA" in t.upper() for t in tokens) else "PT"

                    # Cari institusi (kolom teks nama sekolah setelah kategori)
                    institution = ""
                    for t in tokens[2:]:
                        if t.upper() not in {"SMA", "PT", "SMA SEDERAJAT", "PERGURUAN TINGGI", "NO", "SP", "DQ", "DNS", "NT"} and not re.match(r"^\d+$", t) and not re.match(r"^\d{1,2}:\d{2}", t):
                            institution = t
                            break

                    status = tokens[-1].upper() if tokens and tokens[-1].upper() in {"NO", "SP", "DQ", "DNS"} else "NO"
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

                    categories[cat].append({
                        "lane": lane,
                        "name": name,
                        "institution": institution,
                        "category": cat,
                        "finish_time": finish_time,
                        "rank": rank,
                        "status": status
                    })

        # Urutkan berdasarkan Rank per kategori
        sorted_categories = {}
        for cat_name, items in categories.items():
            def sort_key(it):
                st_order = {'NO': 1, 'SP': 2, 'DQ': 3, 'DNS': 4}.get(it['status'], 5)
                try:
                    r_val = int(it['rank'])
                except:
                    r_val = 999
                return (st_order, r_val)

            sorted_categories[cat_name] = sorted(items, key=sort_key)

        parsed_events.append({
            "event_title": event_title,
            "is_relay": is_relay,
            "categories": sorted_categories
        })

    return parsed_events


# ============================================================
# BUILDER TABEL INDIVIDU (ZEBRA STRIPED)
# ============================================================
def build_individual_table(athletes_data, usable_width):
    col_widths = [36, 214, 186, usable_width - (36 + 214 + 186)]

    cell_header = ParagraphStyle(
        'HeaderStyle', fontName='Helvetica-Bold', fontSize=9, leading=11, textColor=COLOR_WHITE
    )
    cell_bold_teal = ParagraphStyle(
        'BoldTeal', fontName='Helvetica-Bold', fontSize=9, leading=11, textColor=COLOR_BLUE_GSC
    )
    cell_normal = ParagraphStyle(
        'NormalStyle', fontName='Helvetica', fontSize=8.5, leading=11, textColor=COLOR_TEXT_DARK
    )

    table_data = [
        [
            Paragraph("Rank", cell_header),
            Paragraph("Nama Atlet", cell_header),
            Paragraph("Asal Institusi", cell_header),
            Paragraph("Waktu", cell_header)
        ]
    ]

    table_styles = [
        ('BACKGROUND', (0, 0), (-1, 0), COLOR_BLUE_GSC),
        ('ALIGN', (0, 0), (0, 0), 'CENTER'),
        ('ALIGN', (3, 0), (3, 0), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
    ]

    for idx, ath in enumerate(athletes_data, start=1):
        rank_label = ath['rank'] if ath['status'] == 'NO' else ath['status']
        row_bg = COLOR_WHITE if (idx % 2 != 0) else COLOR_ABU

        table_data.append([
            Paragraph(f"{rank_label}", cell_normal),
            Paragraph(ath['name'], cell_normal),
            Paragraph(ath['institution'], cell_normal),
            Paragraph(f"<b>{ath['finish_time']}</b>", cell_bold_teal)
        ])

        table_styles.extend([
            ('BACKGROUND', (0, idx), (-1, idx), row_bg),
            ('ALIGN', (0, idx), (0, idx), 'CENTER'),
            ('ALIGN', (3, idx), (3, idx), 'CENTER'),
        ])

    indiv_table = Table(table_data, colWidths=col_widths, repeatRows=1)
    indiv_table.setStyle(TableStyle(table_styles))
    return indiv_table


# ============================================================
# BUILDER TABEL ESTAFET (BANNER TIM & ANGGOTA)
# ============================================================
def build_relay_table(teams_data, usable_width):
    col_widths = [36, 214, 186, usable_width - (36 + 214 + 186)]

    cell_header = ParagraphStyle(
        'HeaderStyle', fontName='Helvetica-Bold', fontSize=9, leading=11, textColor=COLOR_WHITE
    )
    cell_bold_teal = ParagraphStyle(
        'BoldTeal', fontName='Helvetica-Bold', fontSize=9, leading=11, textColor=COLOR_BLUE_GSC
    )
    cell_normal = ParagraphStyle(
        'NormalStyle', fontName='Helvetica', fontSize=8.5, leading=11, textColor=COLOR_TEXT_DARK
    )

    table_data = [
        [
            Paragraph("Rank", cell_header),
            Paragraph("Nama Atlet", cell_header),
            Paragraph("Asal Institusi", cell_header),
            Paragraph("Waktu", cell_header)
        ]
    ]

    table_styles = [
        ('BACKGROUND', (0, 0), (-1, 0), COLOR_BLUE_GSC),
        ('ALIGN', (0, 0), (0, 0), 'CENTER'),
        ('ALIGN', (3, 0), (3, 0), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
    ]

    current_row = 1
    for team in teams_data:
        rank_label = team['rank'] if team['status'] == 'NO' else team['status']
        table_data.append([
            Paragraph(f"<b>{rank_label}</b>", cell_bold_teal),
            Paragraph(f"<b>{team['team_name']}</b>", cell_bold_teal),
            "",
            Paragraph(f"<b>{team['finish_time']}</b>", cell_bold_teal)
        ])

        table_styles.extend([
            ('SPAN', (1, current_row), (2, current_row)),
            ('BACKGROUND', (0, current_row), (-1, current_row), COLOR_BIRU_LANGIT),
            ('ALIGN', (0, current_row), (0, current_row), 'CENTER'),
            ('ALIGN', (3, current_row), (3, current_row), 'CENTER'),
            ('TOPPADDING', (0, current_row), (-1, current_row), 5),
            ('BOTTOMPADDING', (0, current_row), (-1, current_row), 5),
        ])
        current_row += 1

        for idx, member_name in enumerate(team['members']):
            row_bg = COLOR_WHITE if idx % 2 == 0 else COLOR_ABU
            table_data.append([
                "",
                Paragraph(f"• {member_name}", cell_normal),
                Paragraph(team['institution'], cell_normal),
                ""
            ])
            table_styles.append(('BACKGROUND', (0, current_row), (-1, current_row), row_bg))
            current_row += 1

    relay_table = Table(table_data, colWidths=col_widths, repeatRows=1)
    relay_table.setStyle(TableStyle(table_styles))
    return relay_table


# ============================================================
# GENERATOR PDF
# ============================================================
def generate_full_pdf(events_data, output_pdf_path):
    doc = SimpleDocTemplate(
        output_pdf_path,
        pagesize=A4,
        leftMargin=36,
        rightMargin=36,
        topMargin=36,
        bottomMargin=36
    )

    usable_width = A4[0] - 72
    story = []
    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        'DocTitle',
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=17,
        textColor=COLOR_BLUE_GSC,
        alignment=1,
        keepWithNext=True
    )

    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        fontName='Helvetica',
        fontSize=10,
        leading=13,
        textColor=COLOR_GRAY_MUTED,
        alignment=1,
        keepWithNext=True
    )

    category_style = ParagraphStyle(
        'CategoryHeading',
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=14,
        textColor=COLOR_BLUE_GSC,
        spaceAfter=4,
        keepWithNext=True
    )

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

    doc.build(story)
    print(f"File PDF berhasil dibuat: {output_pdf_path}")


# ============================================================
# EKSEKUSI
# ============================================================
if __name__ == "__main__":
    if not os.path.exists(INPUT_FILE_TXT):
        print(f"File '{INPUT_FILE_TXT}' tidak ditemukan. Silakan buat file tersebut.")
    else:
        events = parse_multi_event_tsv(INPUT_FILE_TXT)
        print(f"Memproses {len(events)} Acara:")
        for ev in events:
            tipe = "ESTAFET" if ev["is_relay"] else "INDIVIDU"
            print(f" - [{tipe}] {ev['event_title']}")
        generate_full_pdf(events, OUTPUT_PDF)