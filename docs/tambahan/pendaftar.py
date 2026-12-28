import re
from pathlib import Path
from difflib import SequenceMatcher

INPUT_FILE = r"D:\Hub\02_Workspace\Sandbox\Pendaftar GSC\raw.txt"
OUTPUT_DIR = Path(r"D:\Hub\02_Workspace\Sandbox\Pendaftar GSC\output")

EXCLUDED_IDS = {
    "66043A6B",
    "8257D47A",
}

EXCLUDED_NAME_WORDS = {"SALAH", "INPUT"}

DUMMY_WORDS = {
    "TEST",
    "TESTING",
    "DUMMY",
    "CONTOH",
    "SAMPLE",
    "ADMIN",
    "USER",
    "QWERTY",
    "ASD",
    "N/A",
    "NA",
}

INSTITUTION_MAP = {
    "UGM": "UNIVERSITAS GADJAH MADA",
    "UNESA": "UNIVERSITAS NEGERI SURABAYA",
    "UNY": "UNIVERSITAS NEGERI YOGYAKARTA",
    "UNNES": "UNIVERSITAS NEGERI SEMARANG",
    "UNPAD": "UNIVERSITAS PADJADJARAN",
    "UNDIP": "UNIVERSITAS DIPONEGORO",
    "UNAIR": "UNIVERSITAS AIRLANGGA",
    "UI": "UNIVERSITAS INDONESIA",
    "UPNVYK": "UNIVERSITAS PEMBANGUNAN NASIONAL VETERAN YOGYAKARTA",
    "IPB": "INSTITUT PERTANIAN BOGOR",
    "ITS": "INSTITUT TEKNOLOGI SEPULUH NOPEMBER",
    "AKPOL": "AKADEMI KEPOLISIAN",
}

SCHOOL_PREFIXES = {
    "SMA NEGERI": "SMA NEGERI",
    "SMA N": "SMA NEGERI",
    "SMAN": "SMA NEGERI",
    "SMK NEGERI": "SMK NEGERI",
    "SMK N": "SMK NEGERI",
    "SMKN": "SMK NEGERI",
    "SMP NEGERI": "SMP NEGERI",
    "SMP N": "SMP NEGERI",
    "SMPN": "SMP NEGERI",
    "SD NEGERI": "SD NEGERI",
    "SD N": "SD NEGERI",
    "SDN": "SD NEGERI",
    "MA NEGERI": "MA NEGERI",
    "MA N": "MA NEGERI",
    "MAN": "MA NEGERI",
    "MTS NEGERI": "MTS NEGERI",
    "MTS N": "MTS NEGERI",
    "MTSN": "MTS NEGERI",
    "MI NEGERI": "MI NEGERI",
    "MI N": "MI NEGERI",
    "MIN": "MI NEGERI",
}

INSTITUTION_PREFIXES = (
    "UNIVERSITAS ",
    "UIN ",
    "INSTITUT ",
    "POLITEKNIK ",
    "AKADEMI ",
    "SEKOLAH TINGGI ",
    "PKBM ",
    "PUSAT KEGIATAN BELAJAR MASYARAKAT ",
    "PONDOK PESANTREN ",
    "PESANTREN ",
    "MADRASAH ",
    "SMA ",
    "SMK ",
    "SMP ",
    "SD ",
    "MA ",
    "MTS ",
    "MI ",
)

STATUS_PATTERN = (
    r"(Sedang Ditinjau|Perlu Revisi|Terverifikasi)"
    r"\s+(\(\d+/\d+\))"
)


def clean(text):
    return re.sub(r"\s+", " ", text).strip()


def normalize_text(text):
    text = text.upper()
    text = text.replace("\u00a0", " ")
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def similarity(a, b):
    a = re.sub(r"[^A-Z0-9]", "", normalize_text(a))
    b = re.sub(r"[^A-Z0-9]", "", normalize_text(b))

    if not a or not b:
        return 0

    return SequenceMatcher(None, a, b).ratio()


def preprocess(raw):
    lines = [
        clean(line)
        for line in raw.splitlines()
        if line.strip()
    ]

    records = []
    current = ""

    for line in lines:
        if line.lower().startswith("no id nama atlet"):
            continue

        if re.match(r"^\d+\s+[A-Za-z0-9]+\s+", line):
            if current:
                records.append(current)
            current = line
        else:
            current += " " + line

    if current:
        records.append(current)

    return records


def is_excluded(athlete_id, name):
    athlete_id = normalize_text(athlete_id)
    name = normalize_text(name)

    if athlete_id in EXCLUDED_IDS:
        return True

    words = set(re.findall(r"[A-Z]+", name))

    return EXCLUDED_NAME_WORDS.issubset(words)


def is_dummy_name(name):
    name = normalize_text(name)
    words = set(re.findall(r"[A-Z0-9/]+", name))

    if words & DUMMY_WORDS:
        return True

    if len(name) <= 2:
        return True

    return False


def is_suspicious_name(name):
    name = normalize_text(name)

    if re.search(r"\d", name):
        return True

    if len(name.split()) < 2:
        return True

    return False


def is_self_institution(name, institution):
    name = normalize_text(name)
    institution = normalize_text(institution)

    if name == institution:
        return True

    return similarity(name, institution) >= 0.95


def normalize_institution(inst):
    inst = normalize_text(inst)

    if inst in INSTITUTION_MAP:
        return INSTITUTION_MAP[inst]

    if "UNIVERSITY " in inst:
        return None

    for alias, standard in sorted(
        INSTITUTION_MAP.items(),
        key=lambda x: -len(x[0]),
    ):
        if inst.startswith(alias + " "):
            return clean(
                standard + inst[len(alias):]
            )

    for prefix, standard in sorted(
        SCHOOL_PREFIXES.items(),
        key=lambda x: -len(x[0]),
    ):
        if inst == prefix:
            return standard

        if inst.startswith(prefix + " "):
            return clean(
                standard + inst[len(prefix):]
            )

    if any(
        inst.startswith(prefix)
        for prefix in INSTITUTION_PREFIXES
    ):
        return inst

    return None


def extract_name_institution(text):
    text = clean(text)
    upper = normalize_text(text)

    patterns = [
        r"\bUNIVERSITAS\s+.+$",
        r"\bUIN\s+.+$",
        r"\bINSTITUT\s+.+$",
        r"\bPOLITEKNIK\s+.+$",
        r"\bAKADEMI\s+.+$",
        r"\bSEKOLAH\s+TINGGI\s+.+$",
        r"\bPKBM\s+.+$",
        r"\bPUSAT\s+KEGIATAN\s+BELAJAR\s+MASYARAKAT\s+.+$",
        r"\bPONDOK\s+PESANTREN\s+.+$",
        r"\bPESANTREN\s+.+$",
        r"\bMADRASAH\s+ALIYAH\s+NEGERI\s+.+$",
        r"\bMADRASAH\s+TSANAWIYAH\s+NEGERI\s+.+$",
        r"\bMADRASAH\s+IBTIDAIYAH\s+NEGERI\s+.+$",
        r"\bMADRASAH\s+.+$",
        r"\bSMA\s+NEGERI\s+\d+\s+.+$",
        r"\bSMA\s+N\s+\d+\s+.+$",
        r"\bSMAN\s+\d+\s+.+$",
        r"\bSMK\s+NEGERI\s+\d+\s+.+$",
        r"\bSMK\s+N\s+\d+\s+.+$",
        r"\bSMKN\s+\d+\s+.+$",
        r"\bSMP\s+NEGERI\s+\d+\s+.+$",
        r"\bSMP\s+N\s+\d+\s+.+$",
        r"\bSMPN\s+\d+\s+.+$",
        r"\bSD\s+NEGERI\s+\d+\s+.+$",
        r"\bSD\s+N\s+\d+\s+.+$",
        r"\bSDN\s+\d+\s+.+$",
        r"\bMA\s+NEGERI\s+\d+\s+.+$",
        r"\bMA\s+N\s+\d+\s+.+$",
        r"\bMAN\s+\d+\s+.+$",
        r"\bMTS\s+NEGERI\s+\d+\s+.+$",
        r"\bMTS\s+N\s+\d+\s+.+$",
        r"\bMTSN\s+\d+\s+.+$",
        r"\bMI\s+NEGERI\s+\d+\s+.+$",
        r"\bMI\s+N\s+\d+\s+.+$",
        r"\bMIN\s+\d+\s+.+$",
        r"\bSMA\s+.+$",
        r"\bSMK\s+.+$",
        r"\bSMP\s+.+$",
        r"\bSD\s+.+$",
        r"\bMA\s+.+$",
        r"\bMTS\s+.+$",
        r"\bMI\s+.+$",
    ]

    for pattern in patterns:
        match = re.search(pattern, upper)

        if match:
            name = text[:match.start()].strip()
            institution = text[match.start():].strip()

            if name and institution:
                return name, institution

    return None, None


def parse(raw):
    data = []
    failed = []
    excluded = []
    anomalies = {
        "nama": [],
        "id": [],
        "instansi": [],
        "status": [],
        "identitas": [],
    }

    seen_ids = {}

    for line in preprocess(raw):
        match = re.match(
            rf"^(\d+)\s+([A-Za-z0-9]+)\s+(.+?)\s+{STATUS_PATTERN}$",
            line,
            re.IGNORECASE,
        )

        if not match:
            failed.append(line)
            continue

        no, athlete_id, middle, status, progress = match.groups()

        athlete_id = normalize_text(athlete_id)

        name, institution = extract_name_institution(
            middle
        )

        if not name or not institution:
            failed.append(line)
            continue

        name = normalize_text(name)
        institution = normalize_text(institution)

        if is_excluded(athlete_id, name):
            excluded.append(line)
            continue

        if is_self_institution(name, institution):
            excluded.append(line)
            continue

        if is_dummy_name(name):
            excluded.append(line)
            continue

        if is_suspicious_name(name):
            anomalies["nama"].append(line)

        if not re.fullmatch(
            r"[A-Z0-9]{8}",
            athlete_id,
        ):
            anomalies["id"].append(line)

        normalized = normalize_institution(
            institution
        )

        if not normalized:
            anomalies["instansi"].append(line)
            continue

        status_full = f"{status} {progress}"

        if status not in {
            "Sedang Ditinjau",
            "Perlu Revisi",
            "Terverifikasi",
        }:
            anomalies["status"].append(line)

        if athlete_id in seen_ids:
            anomalies["id"].append(
                f"DUPLIKAT ID: {line}"
            )
            anomalies["id"].append(
                f"SEBELUMNYA: {seen_ids[athlete_id]}"
            )
        else:
            seen_ids[athlete_id] = line

        data.append({
            "no": no,
            "id": athlete_id,
            "nama": name,
            "institusi": normalized,
            "status": status_full,
            "raw": line,
        })

    return data, failed, excluded, anomalies


def detect_duplicates(data):
    results = []

    for i in range(len(data)):
        for j in range(i + 1, len(data)):
            a = data[i]
            b = data[j]

            if a["id"] == b["id"]:
                continue

            score = similarity(
                a["nama"],
                b["nama"],
            )

            same_name = (
                a["nama"] == b["nama"]
            )

            same_inst = (
                a["institusi"]
                == b["institusi"]
            )

            if same_name:
                category = "DUPLIKAT NAMA"
                priority = 3
            elif score >= 0.90 and same_inst:
                category = "TYPO / DUPLIKAT TINGGI"
                priority = 3
            elif score >= 0.90:
                category = "KEMUNGKINAN TYPO / DUPLIKAT"
                priority = 2
            elif score >= 0.85 and same_inst:
                category = "KEMIRIPAN TINGGI"
                priority = 2
            else:
                continue

            results.append({
                "a": a,
                "b": b,
                "score": score,
                "category": category,
                "priority": priority,
            })

    return sorted(
        results,
        key=lambda x: (
            -x["priority"],
            -x["score"],
        ),
    )


def detect_institution_similarity(data):
    institutions = sorted(
        {
            row["institusi"]
            for row in data
        }
    )

    results = []

    for i in range(len(institutions)):
        for j in range(i + 1, len(institutions)):
            a = institutions[i]
            b = institutions[j]

            score = similarity(a, b)

            if score >= 0.90:
                results.append(
                    (a, b, score)
                )

    return sorted(
        results,
        key=lambda x: -x[2],
    )


def format_row(row):
    return (
        f'{row["no"]} '
        f'{row["id"]} '
        f'{row["nama"]} '
        f'{row["institusi"]} '
        f'{row["status"]}'
    )


def save_rows(path, rows):
    path.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    with open(
        path,
        "w",
        encoding="utf-8",
    ) as f:
        f.write(
            "No ID Nama Atlet Sekolah / Institusi Status Dokumen\n"
        )

        for row in rows:
            f.write(
                format_row(row) + "\n"
            )


def save_raw(path, rows):
    path.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    with open(
        path,
        "w",
        encoding="utf-8",
    ) as f:
        for row in rows:
            f.write(row + "\n")


def save_duplicates(data):
    results = detect_duplicates(data)

    path = (
        OUTPUT_DIR
        / "kandidat_duplikat.txt"
    )

    with open(
        path,
        "w",
        encoding="utf-8",
    ) as f:
        f.write(
            "KANDIDAT DUPLIKAT / TYPO\n"
        )
        f.write("=" * 70 + "\n\n")

        if not results:
            f.write(
                "Tidak ditemukan.\n"
            )
            return 0

        for i, item in enumerate(
            results,
            1,
        ):
            a = item["a"]
            b = item["b"]

            f.write(
                f"[{i}] {item['category']}\n"
            )
            f.write(
                f"Kemiripan: "
                f"{item['score'] * 100:.2f}%\n"
            )
            f.write(
                f"A: {a['no']} | "
                f"{a['id']} | "
                f"{a['nama']} | "
                f"{a['institusi']}\n"
            )
            f.write(
                f"B: {b['no']} | "
                f"{b['id']} | "
                f"{b['nama']} | "
                f"{b['institusi']}\n"
            )
            f.write(
                f"Instansi sama: "
                f"{'YA' if a['institusi'] == b['institusi'] else 'TIDAK'}\n"
            )
            f.write("-" * 70 + "\n\n")

    return len(results)


def save_institution_anomalies(data):
    results = detect_institution_similarity(data)

    path = (
        OUTPUT_DIR
        / "anomali_instansi.txt"
    )

    with open(
        path,
        "w",
        encoding="utf-8",
    ) as f:
        f.write(
            "KEMIRIPAN NAMA INSTANSI\n"
        )
        f.write("=" * 70 + "\n\n")

        if not results:
            f.write(
                "Tidak ditemukan.\n"
            )
            return 0

        for i, (a, b, score) in enumerate(
            results,
            1,
        ):
            f.write(
                f"[{i}] {score * 100:.2f}%\n"
            )
            f.write(f"A: {a}\n")
            f.write(f"B: {b}\n")
            f.write("-" * 70 + "\n")

    return len(results)


def save_outputs(
    data,
    failed,
    excluded,
    anomalies,
):
    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    save_rows(
        OUTPUT_DIR / "hasil_normalisasi.txt",
        data,
    )

    save_rows(
        OUTPUT_DIR / "sort_nama.txt",
        sorted(
            data,
            key=lambda x: (
                x["nama"],
                int(x["no"]),
            ),
        ),
    )

    save_rows(
        OUTPUT_DIR / "sort_instansi.txt",
        sorted(
            data,
            key=lambda x: (
                x["institusi"],
                x["nama"],
            ),
        ),
    )

    status_order = {
        "Sedang Ditinjau": 1,
        "Perlu Revisi": 2,
        "Terverifikasi": 3,
    }

    save_rows(
        OUTPUT_DIR / "sort_status.txt",
        sorted(
            data,
            key=lambda x: (
                status_order.get(
                    x["status"].split(" (")[0],
                    99,
                ),
                x["nama"],
            ),
        ),
    )

    save_rows(
        OUTPUT_DIR / "sort_no.txt",
        sorted(
            data,
            key=lambda x: int(x["no"]),
        ),
    )

    save_rows(
        OUTPUT_DIR / "sort_id.txt",
        sorted(
            data,
            key=lambda x: x["id"],
        ),
    )

    save_raw(
        OUTPUT_DIR / "gagal_normalisasi.txt",
        failed,
    )

    save_raw(
        OUTPUT_DIR / "excluded.txt",
        excluded,
    )

    for key, rows in anomalies.items():
        save_raw(
            OUTPUT_DIR / f"anomali_{key}.txt",
            rows,
        )

    groups = {}

    for row in data:
        groups.setdefault(
            row["institusi"],
            [],
        ).append(row)

    for institution, rows in groups.items():
        filename = re.sub(
            r'[<>:"/\\|?*]+|\s+',
            "_",
            institution,
        ).strip("_")

        save_rows(
            OUTPUT_DIR
            / "per_instansi"
            / f"{filename}.txt",
            sorted(
                rows,
                key=lambda x: x["nama"],
            ),
        )

    return len(groups)


def main():
    input_path = Path(INPUT_FILE)

    if not input_path.exists():
        print(
            f"ERROR: {INPUT_FILE} tidak ditemukan."
        )
        return

    raw = input_path.read_text(
        encoding="utf-8",
    )

    data, failed, excluded, anomalies = parse(raw)

    institution_count = save_outputs(
        data,
        failed,
        excluded,
        anomalies,
    )

    duplicate_count = save_duplicates(data)
    institution_anomaly_count = save_institution_anomalies(data)

    print("=" * 60)
    print("NORMALISASI SELESAI")
    print("=" * 60)
    print(f"Berhasil                  : {len(data)}")
    print(f"Gagal parsing             : {len(failed)}")
    print(f"Excluded                  : {len(excluded)}")
    print(f"Kandidat duplikat         : {duplicate_count}")
    print(f"Instansi mirip            : {institution_anomaly_count}")
    print(f"Anomali nama              : {len(anomalies['nama'])}")
    print(f"Anomali ID                : {len(anomalies['id'])}")
    print(f"Anomali instansi          : {len(anomalies['instansi'])}")
    print(f"Anomali status            : {len(anomalies['status'])}")
    print(f"Anomali identitas         : {len(anomalies['identitas'])}")
    print(f"Jumlah instansi           : {institution_count}")
    print(f"Output                    : {OUTPUT_DIR.resolve()}")
    print("=" * 60)


if __name__ == "__main__":
    main()
