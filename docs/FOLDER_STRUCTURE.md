# FOLDER_STRUCTURE.md — Deployment Kit Layout

This deployment kit adds the following to the repository root. Nothing
inside the app's existing source folders (`app/`, `components/`, `lib/`,
`prisma/`, `public/`, `proxy.ts`, `package.json`, etc.) was modified.

```
gadjahmadaSwimming-main/
├── app/                          # UNCHANGED — existing Next.js app router source
├── components/                   # UNCHANGED
├── lib/                          # UNCHANGED
├── prisma/                       # UNCHANGED (schema, migrations, seeds)
├── public/                       # UNCHANGED
├── package.json                  # UNCHANGED
├── next.config.mjs               # UNCHANGED
├── proxy.ts                      # UNCHANGED
├── docker-compose.yaml           # UNCHANGED — existing dev-only Postgres compose
│
├── Dockerfile                    # ADDED — production multi-stage image build
├── .dockerignore                 # ADDED — build context exclusions
├── docker-compose.production.yml # ADDED — production app + db stack (Traefik-ready)
├── .env.production.example       # ADDED — documented env var template
│
├── scripts/                      # ADDED
│   ├── deploy.sh                 #   build, migrate, start (idempotent)
│   ├── backup.sh                 #   pg_dump -> gzip, with retention pruning
│   └── restore.sh                #   restore a backup (destructive, confirms first)
│
├── docs/                         # ADDED
│   ├── README_DEPLOY.md          #   start here — zero to deployed
│   ├── DOCKPLOY_SETUP.md         #   Dockploy project/service/domain/rollback setup
│   ├── DOMAIN_SETUP.md           #   Hostinger DNS -> VPS
│   ├── SSL_SETUP.md              #   Let's Encrypt / Traefik TLS
│   ├── UPDATE_GUIDE.md           #   git push -> redeploy workflow
│   ├── PRODUCTION_CHECKLIST.md   #   pre-launch checklist
│   ├── DOCKER_ARCHITECTURE.md    #   diagrams + design rationale
│   ├── SECURITY_GUIDE.md         #   infra mitigations + source-level findings
│   ├── MONITORING_GUIDE.md       #   healthchecks, logs, restart policy
│   ├── DISASTER_RECOVERY.md      #   VPS/DB/Docker failure recovery procedures
│   └── FOLDER_STRUCTURE.md       #   this file
│
└── backups/                      # CREATED AT RUNTIME by scripts/backup.sh
                                   #   (gitignored — see note below)
```

## Notes

- **`backups/`** is created the first time `scripts/backup.sh` runs. It is
  not committed to the kit and should be added to `.gitignore` (or better,
  synced offsite and excluded from git entirely — database dumps should
  never live in a git repository) if it isn't covered by the existing
  `.env*` ignore pattern already in the repo's `.gitignore`.
- **`docker-compose.yaml`** (no `.production` in the name) is the
  pre-existing development-only file that ships a bare Postgres container
  for local `npm run dev` work. It's untouched and still works exactly as
  before; `docker-compose.production.yml` is a separate, additional file
  used only for the production stack.
- Everything under `docs/` and `scripts/` is plain Markdown/Bash — no build
  step, no dependency on the Next.js toolchain — so it can be read or run
  independent of whether the app itself is currently deployed.
