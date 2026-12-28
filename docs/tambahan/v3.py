import csv
import re
from collections import defaultdict

# ============================================================
# V4 - AUTO-ASSIGN SEQUENTIAL LANE (L1, L2, L3, DST)
# ============================================================

BASE_DIR = r"D:\Hub\02_Workspace\Sandbox\Buku Hasil"

INPUT_FILE = BASE_DIR + r"\v3.txt"
OUTPUT_FILE = BASE_DIR + r"\v4.txt"
AUDIT_FILE = BASE_DIR + r"\v4_audit.txt"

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

RELAY_TEAM_SIZE = 4

# ============================================================
# UTILITIES
# ============================================================

def upper(value):
    if value is None:
        return ""
    return str(value).strip().upper()

def clean_spaces(value):
    return re.sub(r"\s+", " ", upper(value))

def safe_int(value, default=999999):
    try:
        return int(str(value).strip())
    except (ValueError, TypeError):
        return default

def is_relay(record):
    event = safe_int(record.get("No Event", ""), -1)
    if event >= 125:
        return True

    lomba = clean_spaces(record.get("Lomba", ""))
    gaya = clean_spaces(record.get("Gaya", ""))
    return (
        "ESTAFET" in lomba
        or "RELAY" in lomba
        or "ESTAFET" in gaya
        or "RELAY" in gaya
    )

# ============================================================
# READ TSV
# ============================================================

def read_tsv(path):
    records = []
    with open(path, "r", encoding="utf-8-sig", newline="") as f:
        for line_number, line in enumerate(f, start=1):
            line = line.rstrip("\n\r")
            if not line.strip() or line.startswith("#") or line.startswith("No\t"):
                continue

            parts = line.split("\t")
            if len(parts) < len(HEADERS):
                parts += [""] * (len(HEADERS) - len(parts))

            record = {}
            for index, header in enumerate(HEADERS):
                value = parts[index] if index < len(parts) else ""
                record[header] = clean_spaces(value)

            record["_source_index"] = len(records)
            record["_source_line"] = line_number
            records.append(record)

    return records

# ============================================================
# PROCESS LANES (BERURUTAN 1, 2, 3...)
# ============================================================

def fill_sequential_lanes(records):
    # Kelompokkan per Event dan Heat berdasarkan urutan baris
    event_heat_groups = defaultdict(list)
    for r in records:
        event = r.get("No Event", "")
        heat = r.get("Heat", "1")  # Default Heat 1 jika kosong
        if not r.get("Heat"):
            r["Heat"] = "1"
        event_heat_groups[(event, heat)].append(r)

    for (event, heat), members in event_heat_groups.items():
        # Cek apakah grup ini estafet atau individu
        if is_relay(members[0]):
            # ESTAFET: 4 atlet per tim = 1 lane
            current_lane = 1
            for start_idx in range(0, len(members), RELAY_TEAM_SIZE):
                team_chunk = members[start_idx : start_idx + RELAY_TEAM_SIZE]
                
                # Gunakan lane yang ada jika sudah terisi, jika kosong gunakan current_lane
                existing_lane = team_chunk[0].get("Lane", "").strip()
                lane_to_assign = existing_lane if existing_lane else str(current_lane)

                for athlete in team_chunk:
                    athlete["Lane"] = lane_to_assign

                current_lane += 1
        else:
            # INDIVIDU: 1 atlet = 1 lane
            for idx, athlete in enumerate(members, start=1):
                if not athlete.get("Lane", "").strip():
                    athlete["Lane"] = str(idx)

# ============================================================
# VALIDATION
# ============================================================

def validate_data(records, warnings):
    occupancy = defaultdict(list)
    relay_teams = defaultdict(list)

    for record in records:
        event = record.get("No Event", "")
        heat = record.get("Heat", "")
        lane = record.get("Lane", "")
        no_tim = record.get("No Tim", "")

        if not event:
            warnings.append(
                f"NO EVENT KOSONG | LINE {record.get('_source_line', '')} | ATLET: {record.get('Nama Atlet', '')}"
            )

        if not heat or not lane:
            warnings.append(
                f"POSISI TIDAK LENGKAP | EVENT {event} | ATLET: {record.get('Nama Atlet', '')} | H:{heat} L:{lane}"
            )
            continue

        occupancy[(event, heat, lane)].append(record)

        if is_relay(record):
            team_key = no_tim if no_tim else f"EVENT-{event}-H{heat}-L{lane}"
            relay_teams[(event, heat, lane, team_key)].append(record)

    # 1. Cek Bentrok Lintasan Individu
    for (event, heat, lane), rows in occupancy.items():
        individual_rows = [r for r in rows if not is_relay(r)]
        if len(individual_rows) > 1:
            names = ", ".join([r.get("Nama Atlet", "") for r in individual_rows])
            warnings.append(
                f"KONFLIK LANE INDIVIDU | EVENT {event} | HEAT {heat} LANE {lane} | ATLET: {names}"
            )

    # 2. Cek Jumlah Anggota Estafet
    for (event, heat, lane, team_key), rows in relay_teams.items():
        if len(rows) != RELAY_TEAM_SIZE:
            warnings.append(
                f"RELAY BUKAN 4 ATLET | EVENT {event} | H:{heat} L:{lane} | TIM: {team_key} | JUMLAH: {len(rows)}"
            )

# ============================================================
# WRITE OUTPUT
# ============================================================

def write_v4(records, warnings):
    # Urutkan berdasarkan No Event -> Heat -> Lane -> Urutan Awal
    def sort_key(record):
        return (
            safe_int(record.get("No Event", "")),
            safe_int(record.get("Heat", "")),
            safe_int(record.get("Lane", "")),
            safe_int(record.get("_source_index", 999999)),
        )

    output = sorted(records, key=sort_key)

    for number, record in enumerate(output, start=1):
        record["No"] = str(number)

    with open(OUTPUT_FILE, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(
            f,
            fieldnames=HEADERS,
            delimiter="\t",
            lineterminator="\n",
            extrasaction="ignore",
        )
        writer.writeheader()

        for record in output:
            clean_record = {header: upper(record.get(header, "")) for header in HEADERS}
            writer.writerow(clean_record)

        if warnings:
            f.write("\n# WARNING - PERLU CEK MANUAL\n")
            for warning in warnings:
                f.write(f"# {upper(warning)}\n")

    return output

def write_audit(records, warnings):
    with open(AUDIT_FILE, "w", encoding="utf-8-sig", newline="") as f:
        f.write("STATUS AUDIT DATA SEEDING (SEQUENTIAL LANE)\n")
        f.write("=" * 60 + "\n\n")
        f.write(f"TOTAL PESERTA : {len(records)}\n")
        f.write(f"TOTAL WARNING : {len(warnings)}\n\n")

        if warnings:
            f.write("DAFTAR TEMUAN / WARNING:\n")
            f.write("-" * 60 + "\n")
            for w in warnings:
                f.write(f"- {w}\n")
        else:
            f.write("STATUS: SEMUA LINTASAN BERHASIL DIISI (TIDAK ADA BENTROK).\n")

# ============================================================
# MAIN
# ============================================================

def main():
    print("\n" + "=" * 60)
    print("V4 - PEMBAGIAN LANE BERURUTAN (L1, L2, L3...)")
    print("=" * 60)

    try:
        records = read_tsv(INPUT_FILE)
    except FileNotFoundError:
        print(f"ERROR: File input tidak ditemukan di {INPUT_FILE}")
        return
    except Exception as error:
        print(f"ERROR membaca file: {error}")
        return

    if not records:
        print("ERROR: Data kosong.")
        return

    # Isi lane kosong secara berurutan
    fill_sequential_lanes(records)

    # Validasi
    warnings = []
    validate_data(records, warnings)

    # Simpan output
    final_records = write_v4(records, warnings)
    write_audit(final_records, warnings)

    print(f"Total baris diproses : {len(final_records)}")
    print(f"Total warning        : {len(warnings)}")

    if warnings:
        print("\nCatatan peringatan:")
        for w in warnings[:5]:
            print(f"  [!] {w}")
    else:
        print("\nSemua data Lane kosong berhasil diisi berurutan tanpa ada bentrok.")

    print(f"\nSelesai. File output tersimpan di:\n- {OUTPUT_FILE}")

if __name__ == "__main__":
    main()