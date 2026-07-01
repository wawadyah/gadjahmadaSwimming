# SECURITY_GUIDE.md — Security Notes for GSC Production

This deployment kit only adds infrastructure files; it does not (and per the
project constraints, cannot) change application code. The items below are
split into **infrastructure-level mitigations applied by this kit** and
**source-level findings that a developer should address**, since they can't
be fixed without touching source code.

## Infrastructure-level mitigations (already applied in this kit)

- **Postgres is not exposed to the host or internet.** No `ports:` mapping
  on `db` in `docker-compose.production.yml`; only `app` can reach it, over
  the private `gsc_internal` network.
- **Non-root container user.** The runtime image (`Dockerfile`, stage 3)
  creates and runs as an unprivileged `nextjs` user (uid 1001), not root.
- **Secrets stay out of the image.** `.env` is excluded via `.dockerignore`.
  Real secrets are injected at container runtime via environment variables
  (Dockploy's Environment tab, or a local `.env` read by Compose) — never
  baked into image layers.
- **TLS everywhere.** Traefik labels enforce HTTPS with automatic HTTP→HTTPS
  redirection (`docs/SSL_SETUP.md`).
- **Basic security headers at the edge**, via Traefik middleware in
  `docker-compose.production.yml`: HSTS (`Strict-Transport-Security`),
  `X-Frame-Options: DENY` equivalent (`frameDeny`), and
  `X-Content-Type-Options: nosniff`.
- **Minimal image surface.** Multi-stage build means dev dependencies,
  build tools, and source-only files (tests, scripts) present in earlier
  stages aren't in the final runtime image.

## Source-level findings (need a developer, not infra changes)

### 1. Hardcoded SMTP credentials in `lib/email.ts`

`lib/email.ts` ships with a hardcoded Ethereal (fake/test) SMTP account
committed directly in source:

```ts
const transporter = nodemailer.createTransport({
  host: 'smtp.ethereal.email',
  auth: { user: 'pdbuh4x5m6tnlf3m@ethereal.email', pass: 'qUftBn8eykDRbzzQ3R' }
});
```

**Impact:** OTP verification emails currently go to a throwaway Ethereal
inbox, not real user inboxes, regardless of environment. This is a
functional problem for production (users won't receive real OTP emails) as
well as a minor secrets-hygiene issue (a credential committed to source,
even a low-value test one). A developer should update this file to read
real SMTP credentials from environment variables (e.g. `SMTP_HOST`,
`SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` — already stubbed as commented
placeholders in `.env.production.example`).

### 2. JWT secret blast radius

`lib/jwt.ts` signs tokens containing `{ id, role }` with a single shared
`JWT_SECRET` and no token revocation/blocklist mechanism. Anyone who obtains
`JWT_SECRET` can mint a valid `SUPER_ADMIN` token. This is standard for a
JWT-based auth system, but reinforces why `JWT_SECRET` must be treated as
critical (see `.env.production.example`) — rotate it if you ever suspect
exposure, which will invalidate all existing sessions.

### 3. Supabase key exposure

`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are
`NEXT_PUBLIC_*` variables, meaning Next.js bundles them into
client-side JavaScript by design — this is expected for anon/publishable
keys and is safe **as long as**:
- Only the anon/publishable key is used here (never a `service_role` key)
- Supabase Row Level Security (RLS) policies on the storage bucket used by
  `app/api/upload` and `app/api/payments/[id]/re-upload` properly restrict
  who can read/write which files

This is a Supabase dashboard configuration task, not something this
deployment kit can verify from the repository alone — confirm RLS policies
before launch.

### 4. Legacy `public/uploads` directory

The repo includes a `public/uploads/` folder with a few pre-existing files.
Since `public/` is served statically by Next.js, anything placed there is
publicly readable by URL with no access control. Current upload routes use
Supabase instead, so this mainly matters if a developer later reintroduces
local file writes — flagging it here so it isn't done without an access
control review.

## General Docker/Prisma/Next.js hardening already reflected in this kit

- Prisma client generated fresh inside the build (not committed/reused),
  reducing drift risk between schema and generated client.
- `npm ci` (not `npm install`) used throughout, for reproducible,
  lockfile-pinned installs.
- `NODE_ENV=production` set explicitly at runtime.
- Healthchecks on both containers so Dockploy/Traefik won't route traffic to
  an unready `app` container.

## Recommended, not automated by this kit

- Enable automatic OS security updates on the VPS (`unattended-upgrades`).
- Restrict SSH to key-based auth only, disable password login.
- Consider fail2ban for SSH.
- Rotate `JWT_SECRET` and `POSTGRES_PASSWORD` periodically and after any
  suspected exposure (e.g. an accidental `.env` commit).
