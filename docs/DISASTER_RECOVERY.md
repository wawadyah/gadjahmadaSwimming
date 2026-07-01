# DISASTER_RECOVERY.md — Recovery Procedures

## Scenario 1: PostgreSQL data appears corrupted / app throwing DB errors

1. Stop the app to prevent further writes:
   ```bash
   docker compose -f docker-compose.production.yml stop app
   ```
2. Check `db` logs for the actual error:
   ```bash
   docker compose -f docker-compose.production.yml logs db --tail=200
   ```
3. If it's a genuine corruption (not just a transient connection issue),
   restore the most recent good backup:
   ```bash
   ./scripts/restore.sh ./backups/gsc_<db>_<timestamp>.sql.gz
   ```
   (`restore.sh` stops `app`, drops and recreates the database, restores the
   dump, then restarts `app` for you.)
4. If no recent backup exists, check whether the `gsc_db_data` Docker volume
   itself is still intact — Postgres can sometimes recover via its own
   crash-recovery (WAL replay) simply by restarting the container:
   ```bash
   docker compose -f docker-compose.production.yml restart db
   ```
   Only reach for a full restore if the container won't come back healthy.

## Scenario 2: Docker / the app container won't start

1. Check what's actually failing:
   ```bash
   docker compose -f docker-compose.production.yml logs app --tail=200
   docker compose -f docker-compose.production.yml ps
   ```
2. Common causes and fixes:
   - **Bad environment variable** (e.g. malformed `DATABASE_URL`) → fix in
     `.env` / Dockploy Environment tab, then
     `docker compose up -d app`.
   - **Migration mismatch** (app expects a column that isn't there yet) →
     `docker compose run --rm app npx prisma migrate deploy`, then restart.
   - **Out of disk space** on the VPS → `df -h`; clear old images/backups:
     `docker system prune -af` (check what would be removed first — never
     blindly prune volumes, that could delete `gsc_db_data`).
   - **Image build failure** → check the build log in Dockploy, or run
     `docker compose build app` manually to see the full error.
3. If the container list is empty or Docker itself seems broken:
   ```bash
   sudo systemctl status docker
   sudo systemctl restart docker
   ```

## Scenario 3: The entire VPS dies / needs to be rebuilt

This is the "start from nothing" path. As long as you have:
- A copy of this repository (in GitHub, per `docs/DOCKPLOY_SETUP.md`)
- Your `.env` values recorded somewhere secure (a password manager, not in
  git)
- Your most recent `backups/*.sql.gz` file, stored **off** the VPS (see
  "Offsite backups" below — this is the step most teams skip until it's too
  late)

...recovery is:

1. Provision a new VPS (Hostinger, Ubuntu).
2. Install Docker + Dockploy (`docs/README_DEPLOY.md` §2).
3. Point DNS at the new VPS's IP (`docs/DOMAIN_SETUP.md`).
4. Re-create the Dockploy project/service exactly as in
   `docs/DOCKPLOY_SETUP.md`, re-entering the same environment variables.
5. Deploy once (this creates a fresh, empty `db`).
6. Copy your latest backup file onto the new VPS and restore it:
   ```bash
   scp backups/gsc_<db>_<timestamp>.sql.gz root@new-vps-ip:/var/www/gsc/backups/
   ssh root@new-vps-ip
   cd /var/www/gsc
   ./scripts/restore.sh backups/gsc_<db>_<timestamp>.sql.gz
   ```
7. Verify with the smoke test in `docs/PRODUCTION_CHECKLIST.md`.

**Recovery Point Objective (RPO):** equal to your backup frequency. If
`backup.sh` runs nightly via cron, you can lose up to ~24 hours of data in a
full VPS loss. Increase frequency (e.g. every 4-6 hours) in the days
immediately before and during the actual competition, when data changes
fastest.

## Offsite backups (strongly recommended, not automated by this kit)

`scripts/backup.sh` writes to a local `backups/` directory on the same VPS —
if the VPS's disk is lost entirely, local backups are lost too. Mitigate by
periodically syncing the backup directory off-box, for example:

```bash
# Add to cron, after the nightly backup.sh run
rsync -avz /var/www/gsc/backups/ your-user@some-other-host:/backups/gsc/
```

or push to an S3-compatible bucket with `rclone`/`aws s3 sync`. This kit
intentionally doesn't hardcode a specific offsite target since that depends
on what storage the team already has access to — set one up before the
competition, not during a recovery.

## Scenario 4: Accidental destructive migration deployed

1. Stop the app immediately: `docker compose stop app`.
2. Restore from the backup taken just before the deploy
   (`docs/UPDATE_GUIDE.md` recommends always backing up before pushing
   migrations — this is why).
3. Roll back the app container to the previous image via Dockploy's
   Deployments/Rollback UI (`docs/DOCKPLOY_SETUP.md` §11) so the running
   code matches the restored (older) schema.
4. Fix the migration in a new commit, test it against a copy of the restored
   data before redeploying.
