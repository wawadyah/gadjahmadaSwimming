import os
import re
from reportlab.lib.pagesizes import LETTER
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
)

# ==========================================
# PALET WARNA (DARI CSS TAILWIND)
# ==========================================
COLOR_BLUE_GSC      = colors.HexColor("#198182")  # --color-blue-gsc
COLOR_BIRU_LANGIT   = colors.HexColor("#E6F2F2")  # --color-biru-langit (Banner Tim)
COLOR_ABU           = colors.HexColor("#F5F5F5")  # --color-abu (Zebra Row)
COLOR_TEXT_DARK     = colors.HexColor("#171717")  # --foreground
COLOR_GRAY_MUTED    = colors.HexColor("#6C6C6C")  # --color-input-gray
COLOR_WHITE         = colors.HexColor("#FFFFFF")


# ==========================================
# PARSER RAW TEXT (MULTI-KATEGORI)
# ==========================================
def parse_raw_text_by_category(raw_text):
    """
    Mem-parsing teks hasil lomba yang memiliki penanda kategori (PT, SMA, dll),
    lalu mengelompokkan setiap 4 atlet menjadi 1 tim estafet dengan rank per kategori.
    """
    lines = [line.strip() for line in raw_text.strip().split('\n') if line.strip()]
    
    categories = {}
    current_cat = "UMUM"
    current_athletes = []

    for line in lines:
        # Cek apakah baris merupakan penanda kategori (e.g. "Kategori: PT" atau "Kategori: SMA")
        cat_match = re.search(r"kategori\s*:\s*([A-Za-z0-9_\s]+)", line, re.IGNORECASE)
        if cat_match:
            if current_athletes:
                categories[current_cat] = current_athletes
                current_athletes = []
            current_cat = cat_match.group(1).strip().upper()
            continue

        # Lewati header kolom
        if "Nama Atlet" in line or "Asal Institusi" in line:
            continue

        # Format: [Rank] [Nama Atlet] [Asal Institusi] [Waktu]
        match = re.match(r"^(\d+)\s+(.+?)\s+([A-Z0-9\s\.\-]+?)\s+(\d{2}:\d{2}[\.:]\d{2})$", line)
        if match:
            _, name, inst, time_str = match.groups()
            current_athletes.append({
                "name": name.strip(),
                "institution": inst.strip(),
                "time": time_str.strip()
            })

    if current_athletes:
        categories[current_cat] = current_athletes

    # Kelompokkan atlet menjadi blok 4 orang per tim estafet
    grouped_relay_data = {}
    for cat_name, athletes in categories.items():
        teams = []
        for i in range(0, len(athletes), 4):
            chunk = athletes[i:i+4]
            if not chunk:
                continue
            teams.append({
                "rank": (i // 4) + 1,
                "team_name": chunk[0]["institution"],
                "time": chunk[0]["time"],
                "members": chunk
            })
        grouped_relay_data[cat_name] = teams

    return grouped_relay_data


# ==========================================
# GENERATOR PDF REPORTLAB
# ==========================================
def build_category_table(teams_data, usable_width):
    """Membuat elemen tabel estafet untuk satu kategori."""
    col_widths = [40, 210, 190, usable_width - (40 + 210 + 190)]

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
        # 1. Baris Banner Tim (Background Biru Langit #DFFFFF)
        table_data.append([
            Paragraph(f"<b>{team['rank']}</b>", cell_bold_teal),
            Paragraph(f"<b>{team['team_name']}</b>", cell_bold_teal),
            "",  # Span kolom nama institusi
            Paragraph(f"<b>{team['time']}</b>", cell_bold_teal)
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

        # 2. Baris 4 Atlet di Bawah Tim
        for idx, member in enumerate(team['members']):
            row_bg = COLOR_WHITE if idx % 2 == 0 else COLOR_ABU
            table_data.append([
                "",
                Paragraph(f"{member['name']}", cell_normal),
                Paragraph(member['institution'], cell_normal),
                ""
            ])
            table_styles.append(('BACKGROUND', (0, current_row), (-1, current_row), row_bg))
            current_row += 1

    relay_table = Table(table_data, colWidths=col_widths, repeatRows=1)
    relay_table.setStyle(TableStyle(table_styles))
    return relay_table


def generate_event_pdf(output_pdf_path, event_title, grouped_categories):
    doc = SimpleDocTemplate(
        output_pdf_path,
        pagesize=LETTER,
        leftMargin=36,
        rightMargin=36,
        topMargin=36,
        bottomMargin=36
    )

    usable_width = LETTER[0] - 72
    story = []
    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        'DocTitle',
        fontName='Helvetica-Bold',
        fontSize=15,
        leading=18,
        textColor=COLOR_BLUE_GSC,
        alignment=1
    )

    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        fontName='Helvetica',
        fontSize=10,
        leading=13,
        textColor=COLOR_GRAY_MUTED,
        alignment=1
    )

    category_style = ParagraphStyle(
        'CategoryHeading',
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=15,
        textColor=COLOR_BLUE_GSC,
        spaceAfter=6
    )

    # Header Acara
    story.append(Paragraph(event_title.upper(), title_style))
    story.append(Spacer(1, 4))
    story.append(Paragraph("Hasil Akhir Perlombaan", subtitle_style))
    story.append(Spacer(1, 14))

    # Render Setiap Kategori (PT, SMA, dst.)
    for cat_name, teams in grouped_categories.items():
        cat_flowables = [
            Paragraph(f"Kategori: {cat_name}", category_style),
            Spacer(1, 4),
            build_category_table(teams, usable_width),
            Spacer(1, 16)
        ]
        story.append(KeepTogether(cat_flowables))

    doc.build(story)
    print(f"PDF berhasil diekspor: {output_pdf_path}")


# ==========================================
# EKSEKUSI DATA
# ==========================================
if __name__ == "__main__":
    raw_input_data = """
    Kategori: PT
Rank Nama Atlet Asal Institusi Waktu
1 Daffa Arridho Pratama Zarli UNIVERSITAS NEGERI JAKARTA 02:02.97
2 Maycheilla Rindu Andira UNIVERSITAS NEGERI JAKARTA 02:02.97
3 Dzahabi Falah Abdillah UNIVERSITAS NEGERI JAKARTA 02:02.97
4 Khairunnisa Alya Azizah UNIVERSITAS NEGERI JAKARTA 02:02.97
5 Ottoharman Joko Hutomo UNIVERSITAS AIRLANGGA 02:03.03
6 Ervin Alviana UNIVERSITAS PADJADJARAN 02:03.03
7 Muhammad Ramadhan Islami Putra UNIVERSITAS PADJADJARAN 02:03.03
8 Mutiara Shafira Islami Putri UNIVERSITAS PADJADJARAN 02:03.03
9 Alegra Linette Sruy UNIVERSITAS PADJADJARAN 02:03.03
10 Zeldi Oktaviansyah UNIVERSITAS NEGERI JAKARTA 02:05.06
11 Parisha Banderash UNIVERSITAS NEGERI JAKARTA 02:05.06
12 Syahreza Azhar Nasution UNIVERSITAS NEGERI JAKARTA 02:05.06
13 Tania Shifa Aqila UNIVERSITAS NEGERI JAKARTA 02:05.06
14 Lucienne Benedetta Valerie Arivianto UNIVERSITAS NEGERI JAKARTA 02:05.09
15 Nayla Grizhelda Putri Salsabila UNIVERSITAS GADJAH MADA 02:05.09
16 Irsyad Taufiqurrahman UNIVERSITAS GADJAH MADA 02:05.09
17 Eiffelyn Karinza Kumarta UNIVERSITAS GADJAH MADA 02:05.09
18 Ridho Fadhurrohman UNIVERSITAS GADJAH MADA 02:05.09
19 Difie Muhammad Akhtar UNIVERSITAS GADJAH MADA 02:06.00
20 Nayra Aliifa Asmoro UNIVERSITAS DIPONEGORO 02:06.00
21 Muhammad Fariz Al Farel UNIVERSITAS DIPONEGORO 02:06.00
22 Putu Dyasti Anindya Maharani UNIVERSITAS DIPONEGORO 02:06.00
23 Awwalinuur Raafi Aryadi UNIVERSITAS DIPONEGORO 02:06.00
Rank Nama Atlet Asal Institusi Waktu
24 Alivia Pramesti UNIVERSITAS SEBELAS MARET 02:10.25
25 Alika Daffa Zahrotussita UNIVERSITAS SEBELAS MARET 02:10.25
26 Athar Rajendra Putra UNIVERSITAS SEBELAS MARET 02:10.25
27 Athaya Raissyafi UNIVERSITAS SEBELAS MARET 02:10.25
28 Nara Nandhitya Iqbal UNIVERSITAS GADJAH MADA 02:10.94
29 Auliya Khairunnisa UNIVERSITAS GADJAH MADA 02:10.94
30 Syabilla Rizkia Putri R UNIVERSITAS GADJAH MADA 02:10.94
31 Rasyad Satya Muttaqin UNIVERSITAS PADJADJARAN 02:11.75
32 Nayla Latisha Kurnia UNIVERSITAS PADJADJARAN 02:11.75
33 Shadilla Rizki Ramadhani UNIVERSITAS PADJADJARAN 02:11.75
34 Mochammad Rizal Fadhilah UNIVERSITAS PADJADJARAN 02:11.75
35 Restika Ari Fatmawati UNIVERSITAS NEGERI SEMARANG 02:12.59
36 Muhammad Laguna Aryanta UNIVERSITAS NEGERI SEMARANG 02:12.59
37 Muhammad Abyan Irsyad UNIVERSITAS NEGERI SEMARANG 02:12.59
38 Claudia Ivonne Purwanto UNIVERSITAS NEGERI SEMARANG 02:12.59
39 Arrchela Al Fajr Supriadi UNIVERSITAS NEGERI JAKARTA 02:12.66
40 Khalif Zulfahmi Ahmad UNIVERSITAS NEGERI JAKARTA 02:12.66
41 Muhamad Satria Gumilang UNIVERSITAS NEGERI JAKARTA 02:12.66
42 Glenn Brandon Halomoan Sinaga UNIVERSITAS PADJADJARAN 02:13.50
43 Kafka Mu'Izza UNIVERSITAS PADJADJARAN 02:13.50
44 Dzulkifli Rasyiq UNIVERSITAS PADJADJARAN 02:13.50
45 Hutapea, Fenesia Cleopatra UNIVERSITAS PADJADJARAN 02:13.50
46 Chelsea Hani Marcelia Sundawa UNIVERSITAS AIRLANGGA 02:21.94
47 Muhammad Ganis Sayogyo UNIVERSITAS AIRLANGGA 02:21.94
48 Dean Kayla Averill Agisca Putri UNIVERSITAS AIRLANGGA 02:21.94
Kategori: SMA
Rank Nama Atlet Asal Institusi Waktu
1 Indira Khansa Adwa Kharisma SMA NEGERI 2 NGAGLIK 02:10.25
2 Maula Aksa Pramadha SMA BUDI MULIA DUA 02:12.59
3 Shain Mahessa Kurniawan SMA NEGERI 4 YOGYAKARTA 02:12.88
4 Fahriza Dewi Fitriani SMA NEGERI 4 YOGYAKARTA 02:12.88
5 Mochammad Aksa Pradypta SMA NEGERI 4 YOGYAKARTA 02:12.88
6 Aleesya Dania Nugraheni SMA NEGERI 4 YOGYAKARTA 02:12.88
7 Shakira Rahmadhani SMA BUDI MULIA DUA 03:36.59
8 Ibrahim Shah Akbar SMA BUDI MULIA DUA 03:36.59
9 Pramesti Aqila Darlene SMA BUDI MULIA DUA 03:36.59
    """

    parsed_categories = parse_raw_text_by_category(raw_input_data)

    generate_event_pdf(
        output_pdf_path="D:\Hub\02_Workspace\Sandbox\Buku Hasil\Hasil_Estafet_Lengkap.pdf",
        event_title="50M 4 X 50 M GAYA BEBAS ESTAFET MIX",
        grouped_categories=parsed_categories
    )