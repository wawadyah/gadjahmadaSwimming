#!/usr/bin/env bash
# ============================================================================
# GSC — restore.sh
#
# Restores a .sql.gz backup (produced by backup.sh) into the running
# PostgreSQL container. DESTRUCTIVE: drops and recreates the target database.
#
# Usage:
#   ./scripts/restore.sh ./backups/gsc_gsc_production_20260701_020000.sql.gz
# ============================================================================
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

ENV_FILE=".env"
CONTAINER_NAME="gsc_db"

if [[ $# -ne 1 ]]; then
  echo "Usage: $0 <path-to-backup.sql.gz>" >&2
  exit 1
fi

BACKUP_FILE="$1"

if [[ ! -f "$BACKUP_FILE" ]]; then
  echo "ERROR: backup file not found: $BACKUP_FILE" >&2
  exit 1
fi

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

echo "############################################################"
echo "# WARNING: This will DROP and RECREATE database '${POSTGRES_DB}'"
echo "# on container '${CONTAINER_NAME}', destroying its current contents,"
echo "# then restore from:"
echo "#   $BACKUP_FILE"
echo "############################################################"
read -r -p "Type the database name (${POSTGRES_DB}) to confirm: " CONFIRM
if [[ "$CONFIRM" != "${POSTGRES_DB}" ]]; then
  echo "Confirmation did not match. Aborting — nothing was changed." >&2
  exit 1
fi

echo "==> Stopping the app so it doesn't write during restore"
docker compose -f docker-compose.production.yml stop app || true

echo "==> Terminating active connections to '${POSTGRES_DB}'"
docker exec -e PGPASSWORD="${POSTGRES_PASSWORD}" "$CONTAINER_NAME" \
  psql -U "${POSTGRES_USER}" -d postgres -c \
  "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '${POSTGRES_DB}' AND pid <> pg_backend_pid();"

echo "==> Dropping and recreating database"
docker exec -e PGPASSWORD="${POSTGRES_PASSWORD}" "$CONTAINER_NAME" \
  psql -U "${POSTGRES_USER}" -d postgres -c "DROP DATABASE IF EXISTS \"${POSTGRES_DB}\";"
docker exec -e PGPASSWORD="${POSTGRES_PASSWORD}" "$CONTAINER_NAME" \
  psql -U "${POSTGRES_USER}" -d postgres -c "CREATE DATABASE \"${POSTGRES_DB}\" OWNER \"${POSTGRES_USER}\";"

echo "==> Restoring backup"
gunzip -c "$BACKUP_FILE" | docker exec -i -e PGPASSWORD="${POSTGRES_PASSWORD}" "$CONTAINER_NAME" \
  psql -U "${POSTGRES_USER}" -d "${POSTGRES_DB}"

echo "==> Restarting app"
docker compose -f docker-compose.production.yml up -d app

echo "==> Restore complete. Tail logs with:"
echo "    docker compose -f docker-compose.production.yml logs -f app"
