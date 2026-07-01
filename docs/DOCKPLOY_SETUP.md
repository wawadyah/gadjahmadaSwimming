# DOCKPLOY_SETUP.md — Configuring GSC in Dockploy

This assumes Dockploy is already installed on your Hostinger VPS and you can
reach its dashboard (default: `http://<vps-ip>:3000`, or your configured
admin domain).

## 1. Create the Project

1. Dockploy dashboard → **Projects → Create Project**.
2. Name it `gsc` (or `gsc-production`).
3. Open the new project.

## 2. Create the Compose Service

1. Inside the project → **Create Service → Compose**.
2. **Name**: `gsc-app`.
3. **Source**: choose **GitHub** (see step 3 below to connect it first if you
   haven't).
4. **Repository**: select your GSC repository.
5. **Branch**: `main` (or whatever your production branch is called).
6. **Compose Path**: `docker-compose.production.yml` (the file at the repo
   root added by this deployment kit).
7. **Build Type**: Dockerfile / Compose build (Dockploy will use the `build:`
   block already defined in the compose file — no extra config needed).

## 3. Connect GitHub

1. Dockploy → **Settings → Git Providers → GitHub → Connect**.
2. Authorize the Dockploy GitHub App and grant it access to the GSC
   repository (only, not all repos, if you prefer least-privilege).
3. Return to your service's **Source** tab and select the now-connected repo.

## 4. Configure Environment Variables

1. In the `gsc-app` service → **Environment** tab.
2. Paste in the contents of `.env.production.example`, replacing every
   placeholder with a real value:
   - `APP_DOMAIN`
   - `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
   - `DATABASE_URL` (must match the Postgres values above, host = `db`)
   - `JWT_SECRET`
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `DOKPLOY_NETWORK` — check **Settings → Server → Docker Network** in
     Dockploy for the exact network name if it isn't `dokploy-network`
3. Save.

## 5. Configure the Domain

1. Service → **Domains** tab → **Add Domain**.
2. Enter your domain, e.g. `gsc.yourdomain.com`.
3. Set **Container Port**: `3000` (the port the Next.js app listens on
   inside the container — matches `EXPOSE 3000` in the Dockerfile and
   `traefik.http.services.gsc-app.loadbalancer.server.port=3000` in the
   compose file).
4. Enable **HTTPS** and select **Let's Encrypt** as the certificate
   provider. Dockploy/Traefik will issue and renew the certificate
   automatically once DNS is pointed correctly (see `docs/DOMAIN_SETUP.md`).

> Note: `docker-compose.production.yml` already includes Traefik labels for
> routing and HTTPS redirection. Dockploy's own Domain UI can either use
> those labels directly, or Dockploy may add its own — either path works;
> just make sure the container port matches (`3000`).

## 6. Configure Healthcheck

Dockploy reads the `HEALTHCHECK` instruction baked into the image (from the
Dockerfile) and the `healthcheck:` block on the `app` service in
`docker-compose.production.yml` automatically. Nothing extra to configure —
confirm it under the service's **Advanced → Health Check** tab if you want
to see the current status.

## 7. Configure Volumes

`docker-compose.production.yml` already declares two named volumes:

- `gsc_db_data` — PostgreSQL data directory (critical, must never be deleted
  outside of an intentional reset)
- `gsc_uploads` — `/app/public/uploads` inside the app container (legacy
  local-upload path; primary file storage is Supabase, see
  `docs/SECURITY_GUIDE.md`)

Dockploy will create and mount these automatically the first time you
deploy. You can inspect them under **Volumes** in the Dockploy UI.

## 8. Deploy

1. Click **Deploy**.
2. Watch the build logs in Dockploy's UI. On first deploy this will:
   - build the `app` image (multi-stage Docker build)
   - pull `postgres:16-alpine` for `db`
   - start `db`, wait for its healthcheck
   - start `app`
3. Once both services show **Running/Healthy**, open a shell into the `app`
   container (Dockploy → service → **Terminal**) and run migrations once:
   ```bash
   npx prisma migrate deploy
   ```
   (Subsequent deploys handle this automatically if you wire it into a
   Dockploy **Pre-Deploy Command** — see step 10.)

## 9. Redeploy (after future code changes)

1. Developer pushes to `main` (e.g. once the landing page is finished).
2. Dockploy service → **Redeploy** (or enable **Auto Deploy on Push** under
   the service's Git settings so this happens automatically).
3. Dockploy rebuilds the image from the latest commit and performs a rolling
   restart. No changes to compose files, Dockerfile, or environment
   variables are needed for ordinary app/UI changes — see
   `docs/UPDATE_GUIDE.md`.

## 10. (Recommended) Automate migrations on deploy

In the service's **Advanced → Pre-Deploy Command** (or **Deploy Hooks**,
depending on your Dockploy version), set:

```bash
docker compose -f docker-compose.production.yml run --rm app npx prisma migrate deploy
```

This ensures every deploy that includes new Prisma migrations applies them
automatically, before traffic is routed to the new container.

## 11. Rollback

Dockploy keeps a history of previous deployments per service:

1. Service → **Deployments** tab.
2. Find the last known-good deployment.
3. Click **Rollback** (or **Redeploy this version**, depending on UI
   wording).
4. Dockploy re-runs the container from that image; the running `db`
   container and its volume are untouched.

**Database rollback is separate from app rollback.** If the failed deploy
included a destructive migration, rolling back the app container will NOT
undo the schema change. See `docs/DISASTER_RECOVERY.md` and use
`scripts/restore.sh` with a pre-deploy backup if needed.
