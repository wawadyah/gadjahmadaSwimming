#!/usr/bin/env bash
# ============================================================================
# GSC 2026 — scripts/backup.sh
#
# Creates a verified, gzip-compressed PostgreSQL backup with SHA-256 checksum
# from the running PostgreSQL container (default: gsc-postgres).
#
# Usage:
#   ./scripts/backup.sh
#   CONTAINER_NAME=gsc-postgres BACKUP_DIR=/mnt/backups ./scripts/backup.sh
#
# Recommended production cron (every 60 min on competition days + daily 02:00):
#   0 * * * * /path/to/project/scripts/backup.sh >> /var/log/gsc-backup.log 2>&1
# ============================================================================
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

ENV_FILE="${ENV_FILE:-.env}"
DOCKER_BIN="${DOCKER_BIN:-docker}"
CONTAINER_NAME="${CONTAINER_NAME:-gsc-postgres}"
BACKUP_DIR="${BACKUP_DIR:-$PROJECT_ROOT/backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
TIMESTAMP="$(date -u +%Y%m%d_%H%M%SZ)"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "ERROR: $ENV_FILE not found." >&2
  exit 1
fi

# Parse POSTGRES_USER, POSTGRES_DB, POSTGRES_PASSWORD safely without shell-sourcing .env
eval "$(
  python3 - "$ENV_FILE" <<'PY'
import re, shlex, sys, urllib.parse as u

env_path = sys.argv[1]
vals = {}
with open(env_path, "r", encoding="utf-8", errors="ignore") as f:
    for line in f:
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k = k.strip()
        v = v.strip()
        if v.startswith('"'):
            m = re.match(r'^"([^"]*)"', v)
            v = m.group(1) if m else v.strip('"')
        elif v.startswith("'"):
            m = re.match(r"^'([^']*)'", v)
            v = m.group(1) if m else v.strip("'")
        else:
            v = v.split()[0] if v else ""
        if k in ("POSTGRES_USER", "POSTGRES_DB", "POSTGRES_PASSWORD", "DATABASE_URL"):
            vals[k] = v

pg_user = ""
pg_db = ""
pg_pass = ""

# Prefer DATABASE_URL (same authoritative connection string used by Prisma/Next.js)
if vals.get("DATABASE_URL"):
    p = u.urlparse(vals["DATABASE_URL"])
    if p.username:
        pg_user = p.username
    if p.path:
        pg_db = p.path.lstrip("/").split("?")[0]
    if p.password:
        pg_pass = p.password

if not pg_user and vals.get("POSTGRES_USER") and "=" not in vals["POSTGRES_USER"]:
    pg_user = vals["POSTGRES_USER"]
if not pg_db and vals.get("POSTGRES_DB") and "=" not in vals["POSTGRES_DB"]:
    pg_db = vals["POSTGRES_DB"]
if not pg_pass and vals.get("POSTGRES_PASSWORD"):
    pg_pass = vals["POSTGRES_PASSWORD"]

print(f"PARSED_PG_USER={shlex.quote(pg_user or 'postgres')}")
print(f"PARSED_PG_DB={shlex.quote(pg_db or 'gsc_database')}")
print(f"PARSED_PG_PASS={shlex.quote(pg_pass)}")
PY
)"

POSTGRES_USER="${POSTGRES_USER:-$PARSED_PG_USER}"
POSTGRES_DB="${POSTGRES_DB:-$PARSED_PG_DB}"
POSTGRES_PASSWORD="${POSTGRES_PASSWORD:-$PARSED_PG_PASS}"

# 1. Validate container is running
if ! "$DOCKER_BIN" ps --format '{{.Names}}' | grep -qx "$CONTAINER_NAME"; then
  echo "ERROR: PostgreSQL container '$CONTAINER_NAME' is not running." >&2
  exit 1
fi

# 2. Validate PostgreSQL database is ready
if ! "$DOCKER_BIN" exec "$CONTAINER_NAME" pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB" >/dev/null 2>&1; then
  echo "ERROR: PostgreSQL database '$POSTGRES_DB' in '$CONTAINER_NAME' is not reachable." >&2
  exit 1
fi

mkdir -p "$BACKUP_DIR"
BACKUP_FILE="$BACKUP_DIR/gsc_${POSTGRES_DB}_${TIMESTAMP}.sql.gz"
CHECKSUM_FILE="${BACKUP_FILE}.sha256"
TMP_FILE="${BACKUP_FILE}.tmp"

cleanup_partial() {
  rm -f "$TMP_FILE"
}
trap cleanup_partial ERR

echo "==> Backing up database '${POSTGRES_DB}' from container '${CONTAINER_NAME}'"

if [[ -n "${POSTGRES_PASSWORD:-}" ]]; then
  "$DOCKER_BIN" exec -e PGPASSWORD="${POSTGRES_PASSWORD}" "$CONTAINER_NAME" \
    pg_dump -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" --format=plain --no-owner --no-privileges \
    | gzip -9 > "$TMP_FILE"
else
  "$DOCKER_BIN" exec "$CONTAINER_NAME" \
    pg_dump -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" --format=plain --no-owner --no-privileges \
    | gzip -9 > "$TMP_FILE"
fi

# 3. Validate non-empty, valid gzip stream, and valid PostgreSQL dump contents
if [[ ! -s "$TMP_FILE" ]]; then
  echo "ERROR: backup file is empty." >&2
  rm -f "$TMP_FILE"
  exit 1
fi

if ! gzip -t "$TMP_FILE"; then
  echo "ERROR: backup file failed gzip integrity test." >&2
  rm -f "$TMP_FILE"
  exit 1
fi

COPY_TABLES="$(zgrep -c '^COPY public\.' "$TMP_FILE" || true)"
if [[ "${COPY_TABLES:-0}" -lt 1 ]]; then
  echo "ERROR: backup file does not contain expected PostgreSQL table data (COPY public.*)." >&2
  rm -f "$TMP_FILE"
  exit 1
fi

mv "$TMP_FILE" "$BACKUP_FILE"
trap - ERR

# 4. Generate and verify SHA-256 checksum sidecar
(
  cd "$BACKUP_DIR"
  sha256sum "$(basename "$BACKUP_FILE")" > "$(basename "$CHECKSUM_FILE")"
  sha256sum -c "$(basename "$CHECKSUM_FILE")" >/dev/null
)

SHA256="$(awk '{print $1}' "$CHECKSUM_FILE")"
SIZE_HUMAN="$(du -h "$BACKUP_FILE" | cut -f1)"
SIZE_BYTES="$(stat -c%s "$BACKUP_FILE")"

echo "==> Backup complete: $BACKUP_FILE"
echo "    Size      : $SIZE_HUMAN ($SIZE_BYTES bytes)"
echo "    Tables    : $COPY_TABLES COPY public.* blocks"
echo "    SHA-256   : $SHA256"
echo "    Checksum  : $CHECKSUM_FILE (verified)"

# 5. Prune expired backups (only gsc_*.sql.gz and matching .sha256 older than retention)
if [[ "${RETENTION_DAYS}" =~ ^[0-9]+$ && "${RETENTION_DAYS}" -gt 0 ]]; then
  echo "==> Pruning backups older than ${RETENTION_DAYS} days"
  find "$BACKUP_DIR" -maxdepth 1 \( -name 'gsc_*.sql.gz' -o -name 'gsc_*.sql.gz.sha256' \) -type f -mtime +"${RETENTION_DAYS}" -print -delete
fi
