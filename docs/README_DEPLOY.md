# README_DEPLOY.md — GSC Production Deployment (Zero to Deployed)

This guide walks through deploying **Gadjah Mada Swimming Competition (GSC)**
to a Hostinger VPS using Docker, Dockploy, and Traefik.

No application source code was modified to build this deployment kit — only
files were added: `Dockerfile`, `.dockerignore`, `docker-compose.production.yml`,
`.env.production.example`, `scripts/`, and `docs/`.

---

## 1. What's in this kit

```
Dockerfile                     # multi-stage production build
.dockerignore
docker-compose.production.yml  # app + postgres, healthchecks, Traefik labels
.env.production.example        # every required env var, documented
scripts/
  deploy.sh                    # build, migrate, start
  backup.sh                    # pg_dump -> gzip, with rotation
  restore.sh                   # restore a backup (destructive, confirms first)
docs/
  DOCKPLOY_SETUP.md
  DOMAIN_SETUP.md
  SSL_SETUP.md
  UPDATE_GUIDE.md
  PRODUCTION_CHECKLIST.md
  DOCKER_ARCHITECTURE.md
  SECURITY_GUIDE.md
  MONITORING_GUIDE.md
  DISASTER_RECOVERY.md
  FOLDER_STRUCTURE.md
```

## 2. Prerequisites

- A Hostinger VPS running Ubuntu 22.04+ with root/sudo SSH access
- A domain name you control (DNS you can edit) — see `docs/DOMAIN_SETUP.md`
- Docker Engine + Docker Compose v2 plugin installed on the VPS
- Dockploy installed on the VPS ([dockploy docs](https://dockploy.com) — the
  installer sets up Docker, Traefik, and the Dockploy dashboard for you)
- A Supabase project (already used by the app for file storage) with its
  URL + publishable/anon key

If Dockploy is not yet installed, install it first (from the VPS, as root):

```bash
curl -sSL https://dockploy.com/install.sh | sh
```

Then open `http://<your-vps-ip>:3000` to finish the Dockploy setup wizard.

## 3. Two ways to deploy

### Option A — Dockploy (recommended for this project)

Dockploy manages Traefik, SSL certificates, environment variables, and
redeploys for you through its UI. Full walkthrough: `docs/DOCKPLOY_SETUP.md`.

Short version:
1. Push this repository (including the files from this kit) to GitHub.
2. In Dockploy: **Create Project → Add Service → Docker Compose**.
3. Connect the GitHub repo, branch `main`, compose file
   `docker-compose.production.yml`.
4. Paste the environment variables from `.env.production.example` (with real
   values) into Dockploy's Environment tab.
5. Set the domain in Dockploy's Domains tab (see `docs/DOMAIN_SETUP.md`).
6. Click **Deploy**. Dockploy builds the image, starts `db` then `app`, and
   Traefik issues an HTTPS certificate automatically.
7. Run migrations once, from the Dockploy service's terminal/shell:
   ```bash
   npx prisma migrate deploy
   ```

### Option B — Manual Docker Compose (no Dockploy)

Use this if you want full manual control instead of the Dockploy UI.

```bash
# 1. SSH into the VPS
ssh root@your-vps-ip

# 2. Clone the repo
git clone <your-repo-url> /var/www/gsc
cd /var/www/gsc

# 3. Create the real .env file
cp .env.production.example .env
nano .env   # fill in real values

# 4. Make scripts executable
chmod +x scripts/*.sh

# 5. Deploy
./scripts/deploy.sh
```

`deploy.sh` will:
- create the external Traefik network if missing
- build the `app` image
- start `db` and wait for it to be healthy
- run `npx prisma migrate deploy`
- start `app`

If you're running your own Traefik (not Dockploy's), also see the note at
the bottom of `docker-compose.production.yml` about swapping the `proxy`
network from `external: true` to a locally-created network.

## 4. First-run checklist

After the stack is up:

- [ ] `docker compose -f docker-compose.production.yml ps` shows `app` and
      `db` both healthy
- [ ] `https://<your-domain>` loads the landing page over HTTPS with a valid
      certificate
- [ ] Login works for at least one seeded role (see `prisma/seed*.ts` in the
      main repo for how test users were created in development — you'll want
      to create real production users instead of relying on seed data)
- [ ] File uploads (athlete documents, payment proof) succeed and appear in
      your Supabase storage bucket
- [ ] `./scripts/backup.sh` produces a non-empty `.sql.gz` file

See `docs/PRODUCTION_CHECKLIST.md` for the full pre-launch checklist.

## 5. Day-2 operations

| Task | Command / doc |
|---|---|
| Deploy a new commit | `git push`, then click **Redeploy** in Dockploy (see `docs/UPDATE_GUIDE.md`) |
| Roll back | `docs/DOCKPLOY_SETUP.md` → Rollback section |
| Backup the database | `./scripts/backup.sh` (or cron it) |
| Restore the database | `./scripts/restore.sh <backup-file>` |
| View logs | `docker compose -f docker-compose.production.yml logs -f app` |
| Check container health | `docker compose -f docker-compose.production.yml ps` |

## 6. About the still-in-progress landing page

The landing page (`app/page.tsx`) is intentionally unfinished in this
repository. Nothing in this deployment kit needs to change when it's
finished — see `docs/UPDATE_GUIDE.md` for why a plain `git push` +
**Redeploy** is all that's required, with zero deployment config changes.
