# UPDATE_GUIDE.md — Shipping Updates to Production

## The core workflow

```
developer edits code (e.g. finishes the landing page)
        │
        ▼
   git push origin main
        │
        ▼
Dockploy detects the push (webhook, if Auto Deploy is enabled)
        │
        ▼
   Redeploy (automatic, or manual click in Dockploy UI)
        │
        ▼
Dockploy rebuilds the image from Dockerfile, rolling-restarts `app`
        │
        ▼
   New version is live
```

**No deployment files need to change** for ordinary application changes —
UI updates, new pages, new components, styling, bug fixes, finishing the
landing page, etc. `Dockerfile` and `docker-compose.production.yml` build
and run whatever is in `app/`, `components/`, `public/`, and the rest of the
source tree at build time; they don't hardcode a list of pages or routes.

## When you DO need to touch deployment files

Only in these specific cases:

| Change | What to update |
|---|---|
| New/renamed environment variable read via `process.env` in the code | Add it to `.env.production.example` (docs) and to Dockploy's Environment tab (real value) |
| New Prisma migration | Nothing to change — `prisma migrate deploy` picks up new migration folders automatically. Just make sure it's run (either manually or via the Dockploy Pre-Deploy Command from `docs/DOCKPLOY_SETUP.md` §10) |
| New runtime dependency added to `package.json` | Nothing to change — `npm ci` in the Dockerfile's `deps` stage picks it up automatically on the next build |
| Changing the app's listening port | Update `PORT`/`EXPOSE` in `Dockerfile` and the `loadbalancer.server.port` label in `docker-compose.production.yml` |
| Adding a second domain (e.g. an API subdomain) | Add another Traefik router block in `docker-compose.production.yml` |

## Standard update procedure (manual Compose, non-Dockploy)

```bash
ssh root@your-vps-ip
cd /var/www/gsc
git pull origin main
docker compose -f docker-compose.production.yml build app
docker compose -f docker-compose.production.yml run --rm app npx prisma migrate deploy
docker compose -f docker-compose.production.yml up -d app
docker image prune -f
```

## Zero-downtime notes

- `docker compose up -d app` recreates only the `app` container; `db` is
  untouched and keeps serving connections throughout.
- There will be a brief gap (typically a few seconds) between the old
  container stopping and the new one passing its healthcheck, during which
  Traefik has no healthy backend. For a swim meet with real-time score
  entry, schedule updates outside of active competition windows where
  possible, or ask about adding a second `app` replica + Traefik load
  balancing if true zero-downtime becomes a hard requirement.
- Always run `prisma migrate deploy` **before** starting the new `app`
  container if the update includes a migration that the new code depends on
  (this is what `deploy.sh` and the Dockploy Pre-Deploy Command both do).

## Before pushing to production

- [ ] Test the change locally or in a staging environment first
- [ ] Check `prisma/migrations/` for any new migration folders and confirm
      they're additive/safe (avoid dropping columns still read by old code
      during the brief cutover window)
- [ ] Take a fresh backup: `./scripts/backup.sh`
