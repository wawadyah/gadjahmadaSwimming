# MONITORING_GUIDE.md — Healthchecks, Logs, Restart Policy

## Healthchecks

Both containers define healthchecks:

- **app**: `curl -f http://127.0.0.1:3000/` every 30s (30s start grace
  period, 3 retries) — defined in both `Dockerfile` (image-level) and
  `docker-compose.production.yml` (compose-level, takes precedence).
- **db**: `pg_isready -U $POSTGRES_USER -d $POSTGRES_DB` every 10s.

Check current status:

```bash
docker compose -f docker-compose.production.yml ps
```

Or inspect a single container in detail:

```bash
docker inspect --format='{{json .State.Health}}' gsc_app | jq
docker inspect --format='{{json .State.Health}}' gsc_db | jq
```

`deploy.sh` also polls `db`'s health status directly before running
migrations, so a broken database won't silently let migrations run against
a not-yet-ready Postgres instance.

## Logs

```bash
# Follow app logs
docker compose -f docker-compose.production.yml logs -f app

# Follow db logs
docker compose -f docker-compose.production.yml logs -f db

# Last 200 lines, both services
docker compose -f docker-compose.production.yml logs --tail=200

# With timestamps
docker compose -f docker-compose.production.yml logs -f -t app
```

In Dockploy, the same logs are available in the service's **Logs** tab in
the dashboard — useful for viewing without SSH access.

## Restart policy

Both `app` and `db` are set to `restart: unless-stopped` in
`docker-compose.production.yml`. This means:

- If a container crashes, Docker restarts it automatically.
- If the VPS reboots, Docker restarts both containers automatically (as
  long as the Docker daemon itself is set to start on boot, which is the
  default on most installs — verify with `sudo systemctl is-enabled docker`).
- If you intentionally run `docker compose stop`, it stays stopped until you
  explicitly `start` it again (that's what `unless-stopped` means, as
  opposed to `always`).

## Resource usage

Quick live view of CPU/memory per container:

```bash
docker stats gsc_app gsc_db
```

Useful during the actual competition to watch for memory pressure under
concurrent load (many managers registering athletes, referees entering
results simultaneously).

## What to watch during a live competition

- `docker compose ps` — both services `healthy`
- `docker stats` — memory not climbing unbounded (would suggest a leak)
- `docker compose logs -f app` — watch for repeated `5xx` responses or
  unhandled exceptions, especially around result entry and payment
  verification endpoints
- Disk space on the VPS (`df -h`) — Postgres data + accumulating backups
  under `scripts/backup.sh`'s `BACKUP_DIR`

## Alerting (optional, not included by default)

This kit does not wire up external alerting (e.g. Uptime Kuma, Better
Uptime, Healthchecks.io) since none was specified as a requirement. If
desired, the simplest addition is an external uptime monitor pinging
`https://<APP_DOMAIN>/` every minute — no application changes needed since
it's just hitting the public landing page.
