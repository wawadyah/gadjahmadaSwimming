#!/usr/bin/env bash
# ============================================================================
# GSC — deploy.sh
#
# Builds the app image, brings up db + app, and runs Prisma migrations.
# Safe to re-run: `prisma migrate deploy` is idempotent (only applies
# migrations that haven't run yet).
#
# Usage:
#   ./scripts/deploy.sh
#
# Requirements:
#   - Docker + Docker Compose v2 plugin installed
#   - .env file present in the project root (copy from .env.production.example)
# ============================================================================
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

COMPOSE_FILE="docker-compose.production.yml"
ENV_FILE=".env"

echo "==> GSC Production Deployment"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "ERROR: $ENV_FILE not found. Copy .env.production.example to .env and fill in real values first." >&2
  exit 1
fi

if ! command -v docker >/dev/null 2>&1; then
  echo "ERROR: docker is not installed or not on PATH." >&2
  exit 1
fi

if ! docker compose version >/dev/null 2>&1; then
  echo "ERROR: 'docker compose' (v2 plugin) is not available." >&2
  exit 1
fi

# Load env vars for the checks below (docker compose loads .env itself too)
set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

echo "==> Ensuring external Traefik/Dockploy network '${DOKPLOY_NETWORK:-dokploy-network}' exists"
docker network inspect "${DOKPLOY_NETWORK:-dokploy-network}" >/dev/null 2>&1 || \
  docker network create "${DOKPLOY_NETWORK:-dokploy-network}"

echo "==> Building app image"
docker compose -f "$COMPOSE_FILE" build app

echo "==> Starting database"
docker compose -f "$COMPOSE_FILE" up -d db

echo "==> Waiting for database to become healthy"
until [[ "$(docker inspect -f '{{.State.Health.Status}}' gsc_db 2>/dev/null)" == "healthy" ]]; do
  printf '.'
  sleep 2
done
echo " ok"

echo "==> Running Prisma migrations (prisma migrate deploy)"
docker compose -f "$COMPOSE_FILE" run --rm \
  -e DATABASE_URL="${DATABASE_URL}" \
  app npx prisma migrate deploy

echo "==> Starting app"
docker compose -f "$COMPOSE_FILE" up -d app

echo "==> Cleaning up dangling images"
docker image prune -f >/dev/null 2>&1 || true

echo "==> Deployment complete."
echo "    App:      https://${APP_DOMAIN:-<APP_DOMAIN not set>}"
echo "    Logs:     docker compose -f $COMPOSE_FILE logs -f app"
echo "    Status:   docker compose -f $COMPOSE_FILE ps"
