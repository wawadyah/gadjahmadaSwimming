import os
import re
from collections import defaultdict

# ============================================================
# KONFIGURASI FILE
# ============================================================
FILE_ACUAN  = r"D:\Hub\02_Workspace\Sandbox\Buku Hasil\text1.txt"          # File Data Benar / Acuan
FILE_TARGET = r"D:\Hub\02_Workspace\Sandbox\Buku Hasil\text2.txt"          # File Data yang Mau Dicek / Target Audit
FILE_OUTPUT = r"D:\Hub\02_Workspace\Sandbox\Buku Hasil\laporan_audit.txt"  # File Hasil Laporan Audit (.txt)


# ============================================================
# NORMALISASI TEKS & WAKTU
# ============================================================
def clean_spaces(text):
    if not text:
        return ""
    return re.sub(r"\s+", " ", str(text)).strip()


def normalize_event_title(title):
    t = clean_spaces(title).upper()
    t = re.sub(r"^ACARA\s+\d+\s*[-:]?\s*", "", t)
    t = re.sub(r"\b(\d+)\s*M\b", r"\1M", t)
    return t


def normalize_category(cat):
    c = clean_spaces(cat).upper()
    if "PERGURUAN" in c or c == "PT":
        return "PT"
    if "SMA" in c:
        return "SMA"
    return c


def normalize_time(val):
    if not val:
        return "-"
    v = clean_spaces(val).upper()
    m = re.match(r"^(\d{1,2}):(\d{2})[.:](\d{2})$", v)
    if m:
        return f"{int(m.group(1)):02d}:{m.group(2)}.{m.group(3)}"
    return v


# ============================================================
# PARSER ROBUST (MENCEGAH MERGE SALAH EVENT)
# ============================================================
def is_event_header_line(line):
    clean = clean_spaces(line).upper()
    if clean.startswith("ACARA ") or clean.startswith("ACARA:"):
        return True
    if re.match(r"^(\d+M|4\s*X\s*\d+M)\s+", clean):
        return True
    return False


def parse_raw_results(raw_text):
    lines = [line.strip() for line in raw_text.splitlines() if line.strip()]
    events = {}

    current_event_title = None
    current_category = "UMUM"
    pending_athlete_line = None

    for line in lines:
        if "Hasil Akhir Perlombaan" in line:
            continue

        cat_match = re.search(r"^Kategori\s*:\s*(.+)$", line, re.IGNORECASE)
        if cat_match:
            current_category = normalize_category(cat_match.group(1))
            if current_event_title and current_category not in events[current_event_title]:
                events[current_event_title][current_category] = []
            continue

        if (line.upper().startswith("RANK") and "NAMA ATLET" in line.upper()) or line.upper().startswith("SERI "):
            continue

        if is_event_header_line(line):
            current_event_title = line
            if current_event_title not in events:
                events[current_event_title] = defaultdict(list)
            continue

        full_line = line
        if pending_athlete_line:
            full_line = pending_athlete_line + " " + line
            pending_athlete_line = None

        data_match = re.match(r"^(\d+|-)\s+(.+?)\s+(\d{1,2}:\d{2}[.:]\d{2}|DQ|DNS|SP|NT|-)$", full_line, re.IGNORECASE)
        
        if data_match:
            rank_str, name_inst, time_str = data_match.groups()
            athlete_record = {
                "rank": rank_str.strip(),
                "raw_name_inst": clean_spaces(name_inst),
                "name": clean_spaces(name_inst).upper(),
                "time": normalize_time(time_str),
            }

            if not current_event_title:
                current_event_title = "EVENT TANPA JUDUL"
                if current_event_title not in events:
                    events[current_event_title] = defaultdict(list)

            events[current_event_title][current_category].append(athlete_record)
        else:
            if re.match(r"^\d+\s+", line):
                pending_athlete_line = line

    return events


# ============================================================
# AUDIT & ENGINE PERBANDINGAN
# ============================================================
def compare_datasets(ref_events, cand_events):
    report = []
    cand_mapped = {normalize_event_title(k): k for k in cand_events}

    for ref_title, ref_cats in ref_events.items():
        norm_ref = normalize_event_title(ref_title)
        cand_title = cand_mapped.get(norm_ref)

        event_report = {
            "ref_title": ref_title,
            "cand_title": cand_title,
            "discrepancies": []
        }

        if not cand_title:
            event_report["discrepancies"].append({
                "type": "EVENT HILANG",
                "desc": f"Nomor lomba '{ref_title}' tidak ditemukan pada file target."
            })
            report.append(event_report)
            continue

        cand_cats = cand_events[cand_title]
        all_categories = sorted(set(list(ref_cats.keys()) + list(cand_cats.keys())))

        for cat in all_categories:
            if cat not in ref_cats:
                event_report["discrepancies"].append({
                    "type": "KATEGORI TAMBAHAN",
                    "category": cat,
                    "desc": f"Kategori '{cat}' ada di target tetapi tidak ada di acuan."
                })
                continue

            if cat not in cand_cats:
                event_report["discrepancies"].append({
                    "type": "KATEGORI HILANG",
                    "category": cat,
                    "desc": f"Kategori '{cat}' ada di acuan tetapi hilang di target."
                })
                continue

            ref_list = ref_cats[cat]
            cand_list = cand_cats[cat]

            # 1. Cek Duplikasi Rank
            rank_counts = defaultdict(list)
            for item in cand_list:
                if item["rank"] != "-":
                    rank_counts[item["rank"]].append(item["raw_name_inst"])

            for r, athletes in rank_counts.items():
                if len(athletes) > 1:
                    event_report["discrepancies"].append({
                        "type": "DUPLIKASI RANK",
                        "category": cat,
                        "desc": f"Rank {r} muncul {len(athletes)}x untuk: {', '.join(athletes)}"
                    })

            # 2. Cek Kesesuaian per Atlet
            ref_by_name = {a["name"]: a for a in ref_list}
            cand_by_name = {a["name"]: a for a in cand_list}

            for name, ref_row in ref_by_name.items():
                if name not in cand_by_name:
                    event_report["discrepancies"].append({
                        "type": "ATLET HILANG",
                        "category": cat,
                        "desc": f"Atlet '{ref_row['raw_name_inst']}' (Rank: {ref_row['rank']}) tidak ada di target."
                    })
                else:
                    cand_row = cand_by_name[name]
                    if ref_row["rank"] != cand_row["rank"]:
                        event_report["discrepancies"].append({
                            "type": "RANK SALAH",
                            "category": cat,
                            "desc": f"Atlet: {ref_row['raw_name_inst']} | Benar: [Rank {ref_row['rank']}] -> Salah: [Rank {cand_row['rank']}]"
                        })
                    if ref_row["time"] != cand_row["time"]:
                        event_report["discrepancies"].append({
                            "type": "WAKTU SALAH",
                            "category": cat,
                            "desc": f"Atlet: {ref_row['raw_name_inst']} | Benar: [{ref_row['time']}] -> Salah: [{cand_row['time']}]"
                        })

            for name, cand_row in cand_by_name.items():
                if name not in ref_by_name:
                    event_report["discrepancies"].append({
                        "type": "ATLET TIDAK DIKENAL",
                        "category": cat,
                        "desc": f"Atlet '{cand_row['raw_name_inst']}' ada di target tetapi tidak ada di data acuan."
                    })

        report.append(event_report)

    return report


# ============================================================
# PENULISAN LAPORAN AUDIT KE FILE .TXT
# ============================================================
def write_audit_report_to_file(report, output_path):
    with open(output_path, "w", encoding="utf-8") as f:
        f.write("=" * 90 + "\n")
        f.write("LAPORAN AUDIT PERBANDINGAN HASIL LOMBA\n")
        f.write("=" * 90 + "\n\n")

        total_issues = 0

        for ev in report:
            f.write(f"[NOMOR LOMBA]: {ev['ref_title']}\n")
            if ev['cand_title'] and ev['cand_title'] != ev['ref_title']:
                f.write(f"Target Header : {ev['cand_title']}\n")

            if not ev["discrepancies"]:
                f.write("  ✓ SEMUA DATA SESUAI (100% VALID)\n\n")
                continue

            f.write(f"  Ditemukan {len(ev['discrepancies'])} ketidaksesuaian:\n")
            for idx, disc in enumerate(ev["discrepancies"], start=1):
                total_issues += 1
                cat_label = f"[{disc.get('category', 'UMUM')}] " if "category" in disc else ""
                f.write(f"  {idx}. [{disc['type']}] {cat_label}{disc['desc']}\n")
            f.write("\n")

        f.write("=" * 90 + "\n")
        if total_issues == 0:
            f.write("HASIL AKHIR: SEMUA NOMOR LOMBA 100% VALID DAN SESUAI DENGAN ACUAN.\n")
        else:
            f.write(f"HASIL AKHIR: DITEMUKAN TOTAL {total_issues} KETIDAKSESUAIAN PADA FILE TARGET.\n")
        f.write("=" * 90 + "\n")

    return total_issues


# ============================================================
# MAIN
# ============================================================
if __name__ == "__main__":
    if not os.path.exists(FILE_ACUAN):
        print(f"File '{FILE_ACUAN}' tidak ditemukan.")
    elif not os.path.exists(FILE_TARGET):
        print(f"File '{FILE_TARGET}' tidak ditemukan.")
    else:
        with open(FILE_ACUAN, "r", encoding="utf-8-sig") as f:
            content_acuan = f.read()

        with open(FILE_TARGET, "r", encoding="utf-8-sig") as f:
            content_target = f.read()

        data_acuan = parse_raw_results(content_acuan)
        data_target = parse_raw_results(content_target)

        hasil_audit = compare_datasets(data_acuan, data_target)
        total_error = write_audit_report_to_file(hasil_audit, FILE_OUTPUT)

        print(f"Audit selesai. Ditemukan {total_error} ketidaksesuaian.")
        print(f"Laporan lengkap telah disimpan di: {FILE_OUTPUT}")