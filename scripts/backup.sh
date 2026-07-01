#!/usr/bin/env bash
# ============================================================================
# GSC — backup.sh
#
# Dumps the production PostgreSQL database (running in the gsc_db container)
# to a timestamped, gzip-compressed .sql.gz file.
#
# Usage:
#   ./scripts/backup.sh                # writes to ./backups
#   BACKUP_DIR=/mnt/backups ./scripts/backup.sh
#
# Recommended: schedule via cron, e.g. daily at 2am:
#   0 2 * * * /path/to/project/scripts/backup.sh >> /var/log/gsc-backup.log 2>&1
# ============================================================================
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

ENV_FILE=".env"
CONTAINER_NAME="gsc_db"
BACKUP_DIR="${BACKUP_DIR:-$PROJECT_ROOT/backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "ERROR: $ENV_FILE not found." >&2
  exit 1
fi

set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

if ! docker ps --format '{{.Names}}' | grep -qx "$CONTAINER_NAME"; then
  echo "ERROR: container '$CONTAINER_NAME' is not running." >&2
  exit 1
fi

mkdir -p "$BACKUP_DIR"
BACKUP_FILE="$BACKUP_DIR/gsc_${POSTGRES_DB}_${TIMESTAMP}.sql.gz"

echo "==> Backing up database '${POSTGRES_DB}' from container '${CONTAINER_NAME}'"
docker exec -e PGPASSWORD="${POSTGRES_PASSWORD}" "$CONTAINER_NAME" \
  pg_dump -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" --format=plain --no-owner --no-privileges \
  | gzip -9 > "$BACKUP_FILE"

if [[ -s "$BACKUP_FILE" ]]; then
  SIZE="$(du -h "$BACKUP_FILE" | cut -f1)"
  echo "==> Backup complete: $BACKUP_FILE ($SIZE)"
else
  echo "ERROR: backup file is empty — something went wrong." >&2
  rm -f "$BACKUP_FILE"
  exit 1
fi

echo "==> Pruning backups older than ${RETENTION_DAYS} days"
find "$BACKUP_DIR" -name 'gsc_*.sql.gz' -type f -mtime +"${RETENTION_DAYS}" -print -delete

echo "==> Current backups:"
ls -lh "$BACKUP_DIR" | grep 'gsc_' || echo "  (none yet)"
