# DOCKER_ARCHITECTURE.md — How the Pieces Fit Together

## Overview

Two application containers (`app`, `db`) sit behind Traefik, which is
managed by Dockploy and handles TLS termination and routing. File uploads
(athlete documents, payment proofs) go directly from the browser/API route
to Supabase's storage, not to local disk — so the app container is
effectively stateless aside from the small legacy `public/uploads` volume.

```mermaid
flowchart LR
    subgraph Internet
        User["Browser"]
    end

    subgraph VPS["Hostinger VPS (Ubuntu + Docker)"]
        Traefik["Traefik: TLS termination, routing, managed by Dockploy"]

        subgraph Compose["docker-compose.production.yml"]
            App["app container: Next.js 16 / React 19, port 3000"]
            DB[("db container: PostgreSQL 16, volume gsc_db_data")]
        end
    end

    subgraph Supabase["Supabase (external)"]
        Storage["Storage bucket: athlete docs, payment proofs"]
    end

    User -- "HTTPS 443" --> Traefik
    Traefik -- "HTTP 3000 over proxy network" --> App
    App -- "SQL over gsc_internal network" --> DB
    App -- "HTTPS API calls" --> Storage
    User -. "direct upload via signed request" .-> Storage
```

## Build-time vs runtime

```mermaid
flowchart TD
    S1["Stage 1 deps: npm ci full deps"]
    S2["Stage 2 builder: prisma generate, npm run build, npm prune --omit=dev"]
    S3["Stage 3 runner: copy .next, public, prisma, pruned node_modules, non-root user"]
    S1 --> S2 --> S3
    S3 --> Image["gsc-app:latest image"]
    Image --> Run["docker compose up -d app (runtime container)"]
```

## Why no `output: "standalone"`

Next.js's `standalone` output mode produces a minimal, self-contained
`.next/standalone` folder that's ideal for small Docker images. Enabling it
requires a one-line addition to `next.config.mjs`:

```js
const nextConfig = {
  output: "standalone",
};
```

This deployment kit was built under a strict "add files only, never modify
existing source" constraint, so `next.config.mjs` was left untouched and the
Dockerfile instead ships a pruned `node_modules` + full `.next` build
output. The app behaves identically either way; the only difference is image
size (roughly 150-250MB larger without standalone, depending on
dependencies). If a developer is comfortable adding that one line to
`next.config.mjs`, the `builder`/`runner` stages in `Dockerfile` can be
simplified accordingly — treat this as a follow-up optimization, not a
launch blocker.

## Networks

- **gsc_internal** — private bridge network. Only `app` and `db` are on it.
  `db` has no ports published to the host, so it's unreachable from outside
  the Docker host entirely.
- **proxy** (external, `dokploy-network` by default) — shared network
  Traefik uses to reach any Dockploy-managed service, including `app`.

## Volumes

| Volume | Mounted at | Purpose | Loss impact |
|---|---|---|---|
| `gsc_db_data` | `/var/lib/postgresql/data` in `db` | All application data: users, athletes, registrations, payments, results | Critical — this is the entire database |
| `gsc_uploads` | `/app/public/uploads` in `app` | Legacy local-upload path (present in the repo but not actively written to by current upload routes, which use Supabase) | Low — kept for parity/safety only |

## Why Postgres isn't exposed on port 5432

The development `docker-compose.yaml` (already in the repo, unmodified)
publishes `5432:5432` for local convenience. The production compose file
intentionally does **not** publish that port — the database is reachable
only from the `app` container over the internal network, reducing the
attack surface. Use `docker exec` (as the backup/restore scripts do) or a
temporary SSH tunnel if you need direct `psql` access for debugging.
