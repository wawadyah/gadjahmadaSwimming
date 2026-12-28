#!/usr/bin/env bash
# ============================================================================
# GSC 2026 — scripts/restore-verify.sh
#
# Verifies a PostgreSQL backup (.sql.gz + .sha256) by restoring it into an
# ISOLATED temporary database and validating schema & row counts.
# NEVER modifies or touches the active production/development database.
#
# Usage:
#   ./scripts/restore-verify.sh backups/gsc_gsc_database_20261227_170000Z.sql.gz
# ============================================================================
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <backup_file.sql.gz> [checksum_file.sha256]" >&2
  exit 1
fi

BACKUP_FILE="$(realpath "$1")"
CHECKSUM_FILE="${2:-${BACKUP_FILE}.sha256}"

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

ENV_FILE="${ENV_FILE:-.env}"
DOCKER_BIN="${DOCKER_BIN:-docker}"
CONTAINER_NAME="${CONTAINER_NAME:-gsc-postgres}"

if [[ ! -f "$BACKUP_FILE" ]]; then
  echo "ERROR: Backup file not found: $BACKUP_FILE" >&2
  exit 1
fi

if [[ ! -f "$CHECKSUM_FILE" ]]; then
  echo "ERROR: Checksum file not found: $CHECKSUM_FILE" >&2
  exit 1
fi

# 1. Verify SHA-256 checksum BEFORE touching PostgreSQL
echo "==> Verifying SHA-256 checksum: $CHECKSUM_FILE"
(
  cd "$(dirname "$BACKUP_FILE")"
  sha256sum -c "$CHECKSUM_FILE"
)

# 2. Verify gzip archive integrity
echo "==> Verifying gzip archive integrity"
gzip -t "$BACKUP_FILE"

if [[ -f "$ENV_FILE" ]]; then
  eval "$(
    python3 - "$ENV_FILE" <<'PY'
import re, shlex, sys, urllib.parse as u

vals = {}
with open(sys.argv[1], "r", encoding="utf-8", errors="ignore") as f:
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
        if k in ("POSTGRES_USER", "DATABASE_URL"):
            vals[k] = v

pg_user = ""
if vals.get("DATABASE_URL"):
    p = u.urlparse(vals["DATABASE_URL"])
    if p.username:
        pg_user = p.username
if not pg_user and vals.get("POSTGRES_USER") and "=" not in vals["POSTGRES_USER"]:
    pg_user = vals["POSTGRES_USER"]

print(f"PARSED_PG_USER={shlex.quote(pg_user or 'postgres')}")
PY
  )"
fi
POSTGRES_USER="${POSTGRES_USER:-${PARSED_PG_USER:-postgres}}"

if ! "$DOCKER_BIN" ps --format '{{.Names}}' | grep -qx "$CONTAINER_NAME"; then
  echo "ERROR: PostgreSQL container '$CONTAINER_NAME' is not running." >&2
  exit 1
fi

TMP_DB="gsc_restore_verify_$(date -u +%Y%m%d_%H%M%S)_$$"

cleanup_tmp_db() {
  echo "==> Cleaning up isolated temporary database '${TMP_DB}'"
  "$DOCKER_BIN" exec "$CONTAINER_NAME" psql -U "$POSTGRES_USER" -d postgres -v ON_ERROR_STOP=1 \
    -c "DROP DATABASE IF EXISTS \"${TMP_DB}\" WITH (FORCE);" >/dev/null 2>&1 || true
}
trap cleanup_tmp_db EXIT

echo "==> Creating isolated temporary database '${TMP_DB}'"
"$DOCKER_BIN" exec "$CONTAINER_NAME" psql -U "$POSTGRES_USER" -d postgres -v ON_ERROR_STOP=1 \
  -c "CREATE DATABASE \"${TMP_DB}\";" >/dev/null

echo "==> Restoring backup into '${TMP_DB}' (active database is untouched)"
gunzip -c "$BACKUP_FILE" | "$DOCKER_BIN" exec -i "$CONTAINER_NAME" \
  psql -U "$POSTGRES_USER" -d "$TMP_DB" -v ON_ERROR_STOP=1 >/dev/null

echo "==> Verifying restored table row counts in '${TMP_DB}':"
"$DOCKER_BIN" exec "$CONTAINER_NAME" psql -U "$POSTGRES_USER" -d "$TMP_DB" -v ON_ERROR_STOP=1 -At -F '=' -c '
  SELECT '\''User'\'', COUNT(*) FROM "User"
  UNION ALL SELECT '\''Athlete'\'', COUNT(*) FROM "Athlete"
  UNION ALL SELECT '\''Registration'\'', COUNT(*) FROM "Registration"
  UNION ALL SELECT '\''Payment'\'', COUNT(*) FROM "Payment"
  UNION ALL SELECT '\''RelayTeam'\'', COUNT(*) FROM "RelayTeam"
  UNION ALL SELECT '\''SwimmingCategory'\'', COUNT(*) FROM "SwimmingCategory"
  UNION ALL SELECT '\''RaceHeat'\'', COUNT(*) FROM "RaceHeat"
  UNION ALL SELECT '\''RaceResult'\'', COUNT(*) FROM "RaceResult"
  UNION ALL SELECT '\''EventBook'\'', COUNT(*) FROM "EventBook"
  UNION ALL SELECT '\''ResultAuditLog'\'', COUNT(*) FROM "ResultAuditLog"
  UNION ALL SELECT '\''event_config'\'', COUNT(*) FROM "event_config";
'

echo "==> RESTORE_VERIFY_OK=true"
