import os
import re
from collections import Counter, defaultdict

BASE_DIR = r"/mnt/shared/Hub/Workspace/Projects/Completed/Buku Hasil"
INPUT_FILE = os.path.join(BASE_DIR, "statbaru.txt")
OUTPUT_FILES = {
    "atlet": os.path.join(BASE_DIR, "statistik atlet.txt"),
    "detail_atlet": os.path.join(BASE_DIR, "statistik detail atlet.txt"),
    "detail_instansi": os.path.join(BASE_DIR, "statistik detail instansi.txt"),
    "dq": os.path.join(BASE_DIR, "statistik dq.txt"),
    "event": os.path.join(BASE_DIR, "statistik event.txt"),
    "gaya": os.path.join(BASE_DIR, "statistik gaya.txt"),
    "gender": os.path.join(BASE_DIR, "statistik gender.txt"),
    "instansi": os.path.join(BASE_DIR, "statistik instansi.txt"),
    "kategori": os.path.join(BASE_DIR, "statistik kategori.txt"),
    "partisipasi": os.path.join(BASE_DIR, "statistik partisipasi.txt"),
    "peringkat": os.path.join(BASE_DIR, "statistik peringkat.txt"),
    "podium": os.path.join(BASE_DIR, "statistik podium.txt"),
    "ringkasan": os.path.join(BASE_DIR, "statistik ringkasan.txt"),
    "waktu": os.path.join(BASE_DIR, "statistik waktu.txt"),
    "warning": os.path.join(BASE_DIR, "statistik warning.txt"),
}
TOP_N = 50
SEPARATOR = "=" * 90
MINOR_SEPARATOR = "-" * 90
TIME_RE = r"\d{1,2}:\d{2}\.\d{2}"
TIME_PATTERN = re.compile(TIME_RE)
TEAM_PATTERN = re.compile(r"\bTIM-\d+\b", re.I)
RELAY_PATTERN = re.compile(
    r"^(?:(\d+)\s+)?(.+?)\s+(TIM-\d+)\s+(" + TIME_RE + r")$", re.I
)
RANK_PATTERN = re.compile(r"^(\d+)\s+(.+?)\s+(" + TIME_RE + r")$")
DQ_PATTERN = re.compile(r"^DQ\s+(.+?)\s+DQ$", re.I)
MEDAL_PATTERN = re.compile(r"\b\d+-\d+-\d+\s+\d+-\d+-\d+\s+\d+\s+\d+\s+\d+\s+\d+\s*$")
INSTITUTION_PREFIXES = (
    "UNIVERSITAS ",
    "INSTITUT ",
    "SEKOLAH TINGGI ",
    "POLITEKNIK ",
    "AKADEMI ",
    "AKADEMIK ",
    "UIN ",
    "IAIN ",
    "SMA ",
    "SMK ",
    "MAN ",
    "MADRASAH ",
    "MA ",
    "PKBM ",
    "SPARING PARTNER",
)


def clean(text):
    return re.sub(r"\s+", " ", text.strip())


def normalize(text):
    return clean(text).casefold()


def write_file(path, lines):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def format_number(value):
    return f"{value:,}".replace(",", ".")


def time_to_seconds(value):
    if not value or value.upper() in {"DQ", "NT", "-"}:
        return None
    m = re.fullmatch(r"(\d{1,2}):(\d{2})\.(\d{2})", value.strip())
    if not m:
        return None
    return int(m.group(1)) * 60 + int(m.group(2)) + int(m.group(3)) / 100


def seconds_to_time(seconds):
    if seconds is None:
        return "NT"
    minutes = int(seconds // 60)
    remainder = seconds - minutes * 60
    return f"{minutes:02d}:{remainder:05.2f}"


def parse_event(line):
    m = re.match(r"^ACARA\s+(\d+)\s*-\s*(.+)$", clean(line), re.I)
    if not m:
        return None
    return {"number": int(m.group(1)), "name": clean(m.group(2)).upper()}


def parse_category(line):
    m = re.match(r"^KATEGORI\s*:\s*(.+)$", clean(line), re.I)
    return clean(m.group(1)).upper() if m else None


def get_gender(event_name):
    text = event_name.upper()
    if "PUTRA" in text:
        return "PUTRA"
    if "PUTRI" in text:
        return "PUTRI"
    if "CAMPURAN" in text:
        return "CAMPURAN"
    return "TIDAK DIKETAHUI"


def get_style(event_name):
    text = re.sub(r"\b(PUTRA|PUTRI|CAMPURAN)\b", "", event_name.upper())
    return clean(text)


def looks_like_institution(text):
    text = clean(text).upper()
    return any(text.startswith(prefix) for prefix in INSTITUTION_PREFIXES)


def looks_like_team(text):
    return bool(TEAM_PATTERN.search(text))


def is_header(line):
    text = clean(line).upper()
    if not text:
        return True
    return text.startswith(
        ("ACARA ", "KATEGORI", "HASIL AKHIR", "RANK NAMA", "# STATISTIK")
    )


def is_medal_summary(line):
    return bool(MEDAL_PATTERN.search(clean(line)))


def extract_institution_candidates(lines):
    institutions = set()
    known_phrases = [
        "UNIVERSITAS PEMBANGUNAN NASIONAL VETERAN YOGYAKARTA",
        "INSTITUT TEKNOLOGI SEPULUH NOPEMBER",
        "MADRASAH ALIYAH NEGERI 2 YOGYAKARTA",
        "UNIVERSITAS NEGERI YOGYAKARTA",
        "UNIVERSITAS NEGERI JAKARTA",
        "UNIVERSITAS PADJADJARAN",
        "UNIVERSITAS GADJAH MADA",
        "UNIVERSITAS NEGERI SEMARANG",
        "UNIVERSITAS SEBELAS MARET",
        "UNIVERSITAS DIPONEGORO",
        "UNIVERSITAS AIRLANGGA",
        "UNIVERSITAS INDONESIA",
        "UNIVERSITAS PENDIDIKAN GANESHA",
        "UNIVERSITAS STIKUBANK",
        "UNIVERSITAS PERTAMINA",
        "UNIVERSITAS ISLAM INDONESIA",
        "UNIVERSITAS ATMA JAYA YOGYAKARTA",
        "UNIVERSITAS NGUDI WALUYO",
        "UIN SUNAN KALIJAGA YOGYAKARTA",
        "POLITEKNIK PEMBANGUNAN PERTANIAN YOGYAKARTA - MAGELANG",
        "POLITEKNIK LPP",
        "AKADEMI KEPOLISIAN",
        "UNIVERSITAS ADHYAKSA",
        "UNIVERSITAS TUNAS PEMBANGUNAN",
        "SMA NEGERI 1 SEWON",
        "SMA NEGERI 4 YOGYAKARTA",
        "SMA NEGERI 2 NGAGLIK",
        "SMA NEGERI 2 PLAYEN",
        "SMA NEGERI 1 GAMPING",
        "SMA NEGERI 1 KASIHAN",
        "SMA NEGERI 1 WATES",
        "SMA NEGERI 1 PENGASIH",
        "SMA BOPKRI SATU YOGYAKARTA",
        "SMA BOPKRI 2 YOGYAKARTA",
        "SMA KESATUAN BANGSA YOGYAKARTA",
        "SMA LABSCHOOL UNY",
        "SMA BUDI MULIA DUA",
        "SMA KOLESE DE BRITTO",
        "SMA NEGRI 10 YOGYAKARTA",
        "SMA NEGERI 2 KEBUMEN",
        "SMA NEGERI 2 PURWOREJO",
        "SMK NEGERI 1 WONOSARI",
        "SMK MUHAMMADIYAH PRAMBANAN",
        "MAN 1 KEBUMEN",
        "MA SUNAN PANDANARAN",
        "PKBM BINA KARYA SUNAN PANDANARAN",
        "UNESA 5 MAGETAN",
        "SPARING PARTNER",
    ]
    for item in known_phrases:
        institutions.add(item)
    for line in lines:
        text = clean(line)
        text = TIME_PATTERN.sub("", text)
        text = re.sub(r"^\d+\s+", "", text)
        text = re.sub(r"^DQ\s+", "", text, flags=re.I)
        text = re.sub(r"\s+DQ$", "", text, flags=re.I)
        text = re.sub(r"\bTIM-\d+\b", "", text, flags=re.I)
        for prefix in INSTITUTION_PREFIXES:
            pos = text.upper().find(prefix.strip())
            if pos >= 0:
                candidate = clean(text[pos:])
                if candidate:
                    institutions.add(candidate)
    return sorted(institutions, key=len, reverse=True)


def split_name_institution(body, known_institutions):
    body = clean(body)
    for institution in known_institutions:
        if body.upper().endswith(institution.upper()):
            name = clean(body[: -len(institution)])
            if name:
                return name, institution
    team_match = re.search(r"\s+(TIM-\d+)$", body, re.I)
    body_without_team = body[: team_match.start()].strip() if team_match else body
    for institution in known_institutions:
        if body_without_team.upper().endswith(institution.upper()):
            name = clean(body_without_team[: -len(institution)])
            if name:
                return name, institution
    words = body_without_team.split()
    for i in range(1, len(words)):
        candidate = " ".join(words[i:])
        if looks_like_institution(candidate):
            return " ".join(words[:i]), candidate
    return None, None


def join_broken_result_lines(lines):
    output = []
    i = 0
    while i < len(lines):
        original = lines[i].rstrip("\n")
        text = clean(original)
        if not text:
            output.append((i + 1, ""))
            i += 1
            continue
        if is_header(text):
            output.append((i + 1, text))
            i += 1
            continue
        if text.startswith("- "):
            output.append((i + 1, text))
            i += 1
            continue
        if MEDAL_PATTERN.search(text):
            output.append((i + 1, text))
            i += 1
            continue
        if re.match(r"^(DQ\s+|\d+\s+)", text, re.I):
            start = i + 1
            combined = text
            while i + 1 < len(lines):
                nxt = clean(lines[i + 1])
                if not nxt or is_header(nxt) or nxt.startswith("- "):
                    break
                if re.match(r"^(DQ\s+|\d+\s+)", nxt, re.I):
                    break
                if MEDAL_PATTERN.search(nxt):
                    break
                combined = clean(combined + " " + nxt)
                i += 1
                if TIME_PATTERN.search(combined):
                    break
            output.append((start, combined))
            i += 1
            continue
        output.append((i + 1, text))
        i += 1
    return output


def parse_result(text, line_number, known_institutions):
    text = clean(text)
    if not text or is_header(text) or is_medal_summary(text):
        return None, None
    dq = DQ_PATTERN.match(text)
    if dq:
        body = clean(dq.group(1))
        name, institution = split_name_institution(body, known_institutions)
        if name is None:
            return {
                "line": line_number,
                "rank": "DQ",
                "name": body,
                "institution": "",
                "time": None,
                "status": "DQ",
            }, "nama/institusi tidak dikenali"
        return {
            "line": line_number,
            "rank": "DQ",
            "name": name,
            "institution": institution,
            "time": None,
            "status": "DQ",
        }, None
    relay = RELAY_PATTERN.match(text)
    if relay:
        rank = relay.group(1)
        body = clean(relay.group(2))
        team = relay.group(3).upper()
        finish_time = relay.group(4)
        name, institution = split_name_institution(body, known_institutions)
        if institution is None and looks_like_institution(body):
            institution = body
            name = ""
        if institution is None:
            return {
                "line": line_number,
                "rank": int(rank) if rank else "SP",
                "name": body,
                "institution": "",
                "time": finish_time,
                "status": "RELAY",
                "team": team,
            }, "nama/institusi tidak dikenali"
        return {
            "line": line_number,
            "rank": int(rank) if rank else "SP",
            "name": name or institution,
            "institution": institution,
            "time": finish_time,
            "status": "RELAY",
            "team": team,
        }, None
    match = RANK_PATTERN.match(text)
    if not match:
        return None, "format hasil tidak dikenali"
    rank = int(match.group(1))
    body = clean(match.group(2))
    finish_time = match.group(3)
    name, institution = split_name_institution(body, known_institutions)
    if name is None:
        if looks_like_institution(body):
            return {
                "line": line_number,
                "rank": rank,
                "name": "",
                "institution": body,
                "time": finish_time,
                "status": "RELAY",
                "team": "",
            }, None
        return {
            "line": line_number,
            "rank": rank,
            "name": body,
            "institution": "",
            "time": finish_time,
            "status": "FINISH",
        }, "nama/institusi tidak dikenali"
    status = (
        "RELAY" if looks_like_team(name) or looks_like_team(institution) else "FINISH"
    )
    return {
        "line": line_number,
        "rank": rank,
        "name": name,
        "institution": institution,
        "time": finish_time,
        "status": status,
    }, None


def parse_raw(lines):
    known_institutions = extract_institution_candidates(lines)
    merged = join_broken_result_lines(lines)
    records = []
    warnings = []
    current_event = None
    current_category = None
    for line_number, text in merged:
        text = clean(text)
        if not text:
            continue
        event = parse_event(text)
        if event:
            current_event = event
            current_category = None
            continue
        category = parse_category(text)
        if category:
            current_category = category
            continue
        if current_event is None or current_category is None:
            continue
        if is_header(text) or is_medal_summary(text):
            continue
        record, warning = parse_result(text, line_number, known_institutions)
        if record is None:
            if warning and re.match(r"^(DQ\s+|\d+\s+)", text, re.I):
                warnings.append(f"Baris {line_number}: {warning} | {text}")
            continue
        record["event_no"] = current_event["number"]
        record["event_name"] = current_event["name"]
        record["category"] = current_category
        record["gender"] = get_gender(current_event["name"])
        record["style"] = get_style(current_event["name"])
        record["seconds"] = time_to_seconds(record.get("time"))
        record["is_team"] = record["status"] == "RELAY"
        if warning and not record["is_team"]:
            warnings.append(f"Baris {line_number}: {warning} | {text}")
        records.append(record)
    return records, warnings


def athlete_key(record):
    if not record["name"]:
        return ""
    return normalize(record["name"]) + "|" + normalize(record["institution"])


def institution_key(record):
    return normalize(record["institution"])


def build_stats(records):
    stats = {
        "records": records,
        "events": {},
        "athletes": {},
        "institutions": {},
        "categories": Counter(),
        "genders": Counter(),
        "styles": Counter(),
        "statuses": Counter(),
        "rankings": Counter(),
        "podiums": Counter(),
        "times": [],
        "dq_records": [],
        "relay_records": [],
    }
    for r in records:
        event_no = r["event_no"]
        akey = athlete_key(r)
        ikey = institution_key(r) if r["institution"] else ""
        stats["categories"][r["category"]] += 1
        stats["genders"][r["gender"]] += 1
        stats["styles"][r["style"]] += 1
        stats["statuses"][r["status"]] += 1
        if r["status"] == "DQ":
            stats["dq_records"].append(r)
        elif r["status"] == "RELAY":
            stats["relay_records"].append(r)
        elif isinstance(r["rank"], int):
            stats["rankings"][r["rank"]] += 1
            if r["rank"] <= 3:
                stats["podiums"][r["rank"]] += 1
        if r["seconds"] is not None:
            stats["times"].append(r)
        if event_no not in stats["events"]:
            stats["events"][event_no] = {
                "number": event_no,
                "name": r["event_name"],
                "gender": r["gender"],
                "style": r["style"],
                "categories": set(),
                "athletes": set(),
                "institutions": set(),
                "records": [],
            }
        event = stats["events"][event_no]
        event["categories"].add(r["category"])
        event["records"].append(r)
        if akey and not r["is_team"]:
            event["athletes"].add(akey)
        if ikey:
            event["institutions"].add(ikey)
        if akey and not r["is_team"]:
            if akey not in stats["athletes"]:
                stats["athletes"][akey] = {
                    "key": akey,
                    "name": r["name"],
                    "institution": r["institution"],
                    "categories": set(),
                    "genders": set(),
                    "events": set(),
                    "records": [],
                    "podiums": 0,
                    "gold": 0,
                    "silver": 0,
                    "bronze": 0,
                    "dq": 0,
                }
            athlete = stats["athletes"][akey]
            athlete["categories"].add(r["category"])
            athlete["genders"].add(r["gender"])
            athlete["events"].add(event_no)
            athlete["records"].append(r)
            if r["status"] == "DQ":
                athlete["dq"] += 1
            elif isinstance(r["rank"], int):
                if r["rank"] <= 3:
                    athlete["podiums"] += 1
                if r["rank"] == 1:
                    athlete["gold"] += 1
                elif r["rank"] == 2:
                    athlete["silver"] += 1
                elif r["rank"] == 3:
                    athlete["bronze"] += 1
        if ikey:
            if ikey not in stats["institutions"]:
                stats["institutions"][ikey] = {
                    "key": ikey,
                    "name": r["institution"],
                    "athletes": set(),
                    "events": set(),
                    "categories": set(),
                    "records": [],
                    "gold": 0,
                    "silver": 0,
                    "bronze": 0,
                    "dq": 0,
                }
            institution = stats["institutions"][ikey]
            institution["events"].add(event_no)
            institution["categories"].add(r["category"])
            institution["records"].append(r)
            if akey and not r["is_team"]:
                institution["athletes"].add(akey)
            if r["status"] == "DQ":
                institution["dq"] += 1
            elif isinstance(r["rank"], int):
                if r["rank"] == 1:
                    institution["gold"] += 1
                elif r["rank"] == 2:
                    institution["silver"] += 1
                elif r["rank"] == 3:
                    institution["bronze"] += 1
    return stats


def sorted_athletes(stats):
    return sorted(
        stats["athletes"].values(),
        key=lambda x: (
            -(x["gold"] + x["silver"] + x["bronze"]),
            -x["gold"],
            -x["silver"],
            -x["bronze"],
            -len(x["events"]),
            x["name"].casefold(),
        ),
    )


def sorted_institutions(stats):
    return sorted(
        stats["institutions"].values(),
        key=lambda x: (
            -(x["gold"] + x["silver"] + x["bronze"]),
            -x["gold"],
            -x["silver"],
            -x["bronze"],
            -len(x["athletes"]),
            x["name"].casefold(),
        ),
    )


def sorted_events(stats):
    return sorted(stats["events"].values(), key=lambda x: x["number"])


def generate_ringkasan(stats):
    records = stats["records"]
    valid = [r["seconds"] for r in records if r["seconds"] is not None]
    finish = [
        r for r in records if r["status"] == "FINISH" and r["seconds"] is not None
    ]
    lines = [
        "# STATISTIK - RINGKASAN",
        SEPARATOR,
        "RINGKASAN KESELURUHAN",
        SEPARATOR,
        f"Total event              : {format_number(len(stats['events']))}",
        f"Total entry              : {format_number(len(records))}",
        f"Total atlet unik         : {format_number(len(stats['athletes']))}",
        f"Total instansi           : {format_number(len(stats['institutions']))}",
        f"Total finish valid       : {format_number(len(finish))}",
        f"Total DQ                 : {format_number(len(stats['dq_records']))}",
        f"Total relay/tim          : {format_number(len(stats['relay_records']))}",
        f"Total kategori           : {format_number(len(stats['categories']))}",
        f"Total gaya               : {format_number(len(stats['styles']))}",
        "",
        SEPARATOR,
        "PODIUM",
        SEPARATOR,
        f"Gold                     : {stats['podiums'][1]}",
        f"Silver                   : {stats['podiums'][2]}",
        f"Bronze                   : {stats['podiums'][3]}",
        "",
        SEPARATOR,
        "WAKTU",
        SEPARATOR,
    ]
    if valid:
        fastest = min(
            (r for r in records if r["seconds"] is not None), key=lambda r: r["seconds"]
        )
        slowest = max(
            (r for r in records if r["seconds"] is not None), key=lambda r: r["seconds"]
        )
        lines.extend(
            [
                f"Waktu tercepat          : {fastest['time']}",
                f"Atlet tercepat          : {fastest['name']}",
                f"Event tercepat          : ACARA {fastest['event_no']} - {fastest['event_name']}",
                f"Waktu terlambat         : {slowest['time']}",
                f"Rata-rata waktu         : {seconds_to_time(sum(valid) / len(valid))}",
            ]
        )
    return lines


def generate_atlet(stats):
    lines = [
        "# STATISTIK - ATLET",
        SEPARATOR,
        "RANKING ATLET BERDASARKAN PODIUM",
        SEPARATOR,
    ]
    for i, a in enumerate(sorted_athletes(stats), 1):
        lines.append(
            f"{i:>4}. {a['name']} | {a['institution']} | Emas {a['gold']} | Perak {a['silver']} | Perunggu {a['bronze']} | Podium {a['podiums']} | Event {len(a['events'])}"
        )
    return lines


def generate_detail_atlet(stats):
    lines = ["# STATISTIK - DETAIL ATLET", SEPARATOR, "DETAIL ATLET", SEPARATOR]
    for a in sorted_athletes(stats):
        lines.extend(
            [
                "",
                a["name"],
                MINOR_SEPARATOR,
                f"Instansi       : {a['institution']}",
                f"Kategori       : {', '.join(sorted(a['categories']))}",
                f"Gender         : {', '.join(sorted(a['genders']))}",
                f"Jumlah event   : {len(a['events'])}",
                f"Gold           : {a['gold']}",
                f"Silver         : {a['silver']}",
                f"Bronze         : {a['bronze']}",
                f"Podium         : {a['podiums']}",
                f"DQ             : {a['dq']}",
                "",
                "HASIL:",
            ]
        )
        for r in sorted(
            a["records"],
            key=lambda x: (
                x["event_no"],
                x["category"],
                x["rank"] if isinstance(x["rank"], int) else 9999,
            ),
        ):
            lines.append(
                f"  ACARA {r['event_no']} - {r['event_name']} | {r['category']} | Rank {r['rank']} | {r['time'] or 'DQ'} | {r['status']}"
            )
    return lines


def generate_instansi(stats):
    lines = ["# STATISTIK - INSTANSI", SEPARATOR, "RANKING INSTANSI", SEPARATOR]
    for i, x in enumerate(sorted_institutions(stats), 1):
        lines.append(
            f"{i:>4}. {x['name']} | {len(x['athletes'])} atlet | {len(x['events'])} event | Emas {x['gold']} | Perak {x['silver']} | Perunggu {x['bronze']} | DQ {x['dq']}"
        )
    return lines


def generate_detail_instansi(stats):
    lines = ["# STATISTIK - DETAIL INSTANSI", SEPARATOR, "DETAIL INSTANSI", SEPARATOR]
    for x in sorted_institutions(stats):
        lines.extend(
            [
                "",
                x["name"],
                MINOR_SEPARATOR,
                f"Jumlah atlet   : {len(x['athletes'])}",
                f"Jumlah event   : {len(x['events'])}",
                f"Gold           : {x['gold']}",
                f"Silver         : {x['silver']}",
                f"Bronze         : {x['bronze']}",
                f"DQ             : {x['dq']}",
                "",
                "EVENT:",
            ]
        )
        counts = Counter(r["event_no"] for r in x["records"])
        for event_no in sorted(counts):
            event = stats["events"][event_no]
            lines.append(
                f"  ACARA {event_no} - {event['name']} | {counts[event_no]} entry"
            )
        lines.extend(["", "ATLET:"])
        for key in sorted(x["athletes"]):
            if key in stats["athletes"]:
                lines.append(f"  {stats['athletes'][key]['name']}")
    return lines


def generate_event(stats):
    lines = ["# STATISTIK - EVENT", SEPARATOR, "SEMUA EVENT", SEPARATOR]
    for e in sorted_events(stats):
        finish = [r for r in e["records"] if r["status"] == "FINISH"]
        dq = [r for r in e["records"] if r["status"] == "DQ"]
        relay = [r for r in e["records"] if r["status"] == "RELAY"]
        lines.extend(
            [
                "",
                f"ACARA {e['number']} - {e['name']}",
                MINOR_SEPARATOR,
                f"Gender         : {e['gender']}",
                f"Gaya           : {e['style']}",
                f"Kategori       : {', '.join(sorted(e['categories']))}",
                f"Total entry    : {len(e['records'])}",
                f"Atlet unik     : {len(e['athletes'])}",
                f"Instansi       : {len(e['institutions'])}",
                f"Finish         : {len(finish)}",
                f"DQ             : {len(dq)}",
                f"Relay          : {len(relay)}",
            ]
        )
        times = [r["seconds"] for r in finish if r["seconds"] is not None]
        if times:
            lines.extend(
                [
                    f"Rata-rata waktu : {seconds_to_time(sum(times) / len(times))}",
                    f"Tercepat        : {seconds_to_time(min(times))}",
                    f"Terlambat       : {seconds_to_time(max(times))}",
                ]
            )
    return lines


def generate_gaya(stats):
    data = defaultdict(list)
    for r in stats["records"]:
        data[r["style"]].append(r)
    lines = ["# STATISTIK - GAYA", SEPARATOR, "STATISTIK PER GAYA", SEPARATOR]
    for style in sorted(data, key=str.casefold):
        rs = data[style]
        finish = [r for r in rs if r["seconds"] is not None]
        lines.extend(
            [
                "",
                style,
                MINOR_SEPARATOR,
                f"Entry          : {len(rs)}",
                f"Atlet unik     : {len({athlete_key(r) for r in rs if athlete_key(r)})}",
                f"Instansi       : {len({institution_key(r) for r in rs if r['institution']})}",
                f"Event          : {len({r['event_no'] for r in rs})}",
                f"DQ             : {sum(r['status'] == 'DQ' for r in rs)}",
            ]
        )
        if finish:
            fastest = min(finish, key=lambda r: r["seconds"])
            lines.extend(
                [
                    f"Rata-rata waktu : {seconds_to_time(sum(r['seconds'] for r in finish) / len(finish))}",
                    f"Tercepat        : {fastest['time']} | {fastest['name']}",
                ]
            )
    return lines


def generate_gender(stats):
    lines = ["# STATISTIK - GENDER", SEPARATOR, "STATISTIK GENDER", SEPARATOR]
    for gender in sorted(stats["genders"], key=str.casefold):
        rs = [r for r in stats["records"] if r["gender"] == gender]
        lines.extend(
            [
                "",
                gender,
                MINOR_SEPARATOR,
                f"Entry          : {len(rs)}",
                f"Atlet unik     : {len({athlete_key(r) for r in rs if athlete_key(r)})}",
                f"Instansi       : {len({institution_key(r) for r in rs if r['institution']})}",
                f"Event          : {len({r['event_no'] for r in rs})}",
                f"DQ             : {sum(r['status'] == 'DQ' for r in rs)}",
            ]
        )
    return lines


def generate_kategori(stats):
    lines = ["# STATISTIK - KATEGORI", SEPARATOR, "STATISTIK KATEGORI", SEPARATOR]
    for category in sorted(stats["categories"], key=str.casefold):
        rs = [r for r in stats["records"] if r["category"] == category]
        finish = [r for r in rs if r["seconds"] is not None]
        lines.extend(
            [
                "",
                category,
                MINOR_SEPARATOR,
                f"Entry          : {len(rs)}",
                f"Atlet unik     : {len({athlete_key(r) for r in rs if athlete_key(r)})}",
                f"Instansi       : {len({institution_key(r) for r in rs if r['institution']})}",
                f"Event          : {len({r['event_no'] for r in rs})}",
                f"DQ             : {sum(r['status'] == 'DQ' for r in rs)}",
            ]
        )
        if finish:
            lines.append(
                f"Rata-rata waktu : {seconds_to_time(sum(r['seconds'] for r in finish) / len(finish))}"
            )
    return lines


def generate_partisipasi(stats):
    lines = ["# STATISTIK - PARTISIPASI", SEPARATOR, "PARTISIPASI ATLET", SEPARATOR]
    data = sorted(
        stats["athletes"].values(),
        key=lambda x: (-len(x["events"]), -len(x["records"]), x["name"].casefold()),
    )
    for i, a in enumerate(data, 1):
        lines.append(
            f"{i:>4}. {a['name']} | {a['institution']} | {len(a['events'])} event | {len(a['records'])} entry"
        )
    return lines


def generate_peringkat(stats):
    lines = ["# STATISTIK - PERINGKAT", SEPARATOR, "DISTRIBUSI PERINGKAT", SEPARATOR]
    for rank in sorted(stats["rankings"]):
        lines.append(f"Rank {rank:>3} : {stats['rankings'][rank]} entry")
    lines.extend(["", SEPARATOR, "PERINGKAT 1 - 10", SEPARATOR])
    for rank in range(1, 11):
        rs = [r for r in stats["records"] if r["rank"] == rank]
        if not rs:
            continue
        lines.append(f"RANK {rank}")
        for r in rs:
            lines.append(
                f"  ACARA {r['event_no']} | {r['category']} | {r['name']} | {r['institution']} | {r['time'] or 'DQ'}"
            )
    return lines


def generate_podium(stats):
    lines = ["# STATISTIK - PODIUM", SEPARATOR, "PODIUM", SEPARATOR]
    for rank, label in ((1, "GOLD"), (2, "SILVER"), (3, "BRONZE")):
        rs = [r for r in stats["records"] if r["rank"] == rank]
        lines.extend(["", label, MINOR_SEPARATOR, f"Total: {len(rs)}"])
        for r in rs:
            lines.append(
                f"ACARA {r['event_no']} - {r['event_name']} | {r['category']} | {r['name']} | {r['institution']} | {r['time']}"
            )
    return lines


def generate_waktu(stats):
    valid = sorted(
        [r for r in stats["records"] if r["seconds"] is not None],
        key=lambda r: r["seconds"],
    )
    lines = ["# STATISTIK - WAKTU", SEPARATOR, f"TOP {TOP_N} WAKTU TERCEPAT", SEPARATOR]
    for i, r in enumerate(valid[:TOP_N], 1):
        lines.append(
            f"{i:>3}. {r['time']} | {r['name']} | {r['institution']} | ACARA {r['event_no']} - {r['event_name']} | {r['category']}"
        )
    lines.extend(["", SEPARATOR, "RINGKASAN WAKTU", SEPARATOR])
    if valid:
        lines.extend(
            [
                f"Jumlah waktu valid : {len(valid)}",
                f"Tercepat           : {valid[0]['time']}",
                f"Terlambat          : {valid[-1]['time']}",
                f"Rata-rata          : {seconds_to_time(sum(r['seconds'] for r in valid) / len(valid))}",
            ]
        )
    return lines


def generate_dq(stats):
    lines = [
        "# STATISTIK - DQ",
        SEPARATOR,
        "DAFTAR DISQUALIFICATION",
        SEPARATOR,
        f"TOTAL DQ: {len(stats['dq_records'])}",
    ]
    for i, r in enumerate(stats["dq_records"], 1):
        lines.append(
            f"{i:>4}. {r['name']} | {r['institution']} | ACARA {r['event_no']} - {r['event_name']} | {r['category']} | {r['gender']}"
        )
    if stats["dq_records"]:
        lines.extend(["", SEPARATOR, "DQ PER EVENT", SEPARATOR])
        counter = Counter(r["event_no"] for r in stats["dq_records"])
        for event_no, count in sorted(counter.items()):
            lines.append(
                f"ACARA {event_no} - {stats['events'][event_no]['name']} : {count} DQ"
            )
    return lines


def generate_warning(warnings):
    lines = [
        "# STATISTIK - WARNING",
        SEPARATOR,
        f"TOTAL WARNING: {len(warnings)}",
        SEPARATOR,
    ]
    for i, w in enumerate(warnings, 1):
        lines.append(f"{i}. {w}")
    return lines


def main():
    print(SEPARATOR)
    print("V7 - STATISTIK HASIL LOMBA RENANG")
    print(SEPARATOR)
    if not os.path.exists(INPUT_FILE):
        print(f"ERROR: file tidak ditemukan: {INPUT_FILE}")
        return
    with open(INPUT_FILE, "r", encoding="utf-8-sig") as f:
        lines = f.readlines()
    print(f"Baris input : {len(lines)}")
    records, warnings = parse_raw(lines)
    stats = build_stats(records)
    print(f"Entry       : {len(records)}")
    print(f"Event       : {len(stats['events'])}")
    print(f"Atlet unik  : {len(stats['athletes'])}")
    print(f"Instansi    : {len(stats['institutions'])}")
    print(f"DQ          : {len(stats['dq_records'])}")
    print(f"Relay       : {len(stats['relay_records'])}")
    print(f"Warning     : {len(warnings)}")
    generators = {
        "atlet": generate_atlet,
        "detail_atlet": generate_detail_atlet,
        "detail_instansi": generate_detail_instansi,
        "dq": generate_dq,
        "event": generate_event,
        "gaya": generate_gaya,
        "gender": generate_gender,
        "instansi": generate_instansi,
        "kategori": generate_kategori,
        "partisipasi": generate_partisipasi,
        "peringkat": generate_peringkat,
        "podium": generate_podium,
        "ringkasan": generate_ringkasan,
        "waktu": generate_waktu,
        "warning": lambda s: generate_warning(warnings),
    }
    for name, generator in generators.items():
        write_file(OUTPUT_FILES[name], generator(stats))
    print(SEPARATOR)
    print("V7 selesai.")
    print(SEPARATOR)


if __name__ == "__main__":
    main()
