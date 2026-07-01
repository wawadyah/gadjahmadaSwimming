# PRODUCTION_CHECKLIST.md — Before Going Live for the Competition

## Infrastructure

- [ ] VPS provisioned, Ubuntu updated (`apt update && apt upgrade -y`)
- [ ] Docker + Docker Compose v2 installed
- [ ] Dockploy installed and reachable
- [ ] Firewall allows 80, 443, and SSH only (`ufw status`)
- [ ] No conflicting web server (Nginx/Apache) bound to 80/443 on the host
- [ ] Domain DNS A/AAAA record points to the VPS (`docs/DOMAIN_SETUP.md`)

## Application configuration

- [ ] `.env` / Dockploy environment variables filled with **real production**
      values (not the placeholders from `.env.production.example`)
- [ ] `JWT_SECRET` is a long random value generated specifically for
      production (`openssl rand -base64 48`), different from any dev secret
- [ ] `POSTGRES_PASSWORD` is strong and unique
- [ ] `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
      point at the **production** Supabase project, not a dev/test project
- [ ] Supabase storage bucket used by `app/api/upload` has appropriate
      access policies (see `docs/SECURITY_GUIDE.md`)

## Database

- [ ] `npx prisma migrate deploy` has been run against the production
      database and completed without errors
- [ ] Seed/test data from development is **not** present in production
      (review `prisma/seed*.ts` — do not run seed scripts against prod
      unless you specifically want that data, e.g. real swim categories)
- [ ] At least one real `SUPER_ADMIN` user exists (create via the app's
      registration/admin-creation flow — do not rely on dev seed users with
      known passwords)
- [ ] First backup taken and verified restorable:
      `./scripts/backup.sh` then test-restore into a scratch DB

## Security

- [ ] Reviewed `docs/SECURITY_GUIDE.md`, especially the note about
      `lib/email.ts` shipping a hardcoded Ethereal test SMTP account
- [ ] Confirmed no `.env` files are committed to git
      (`git log --all --full-history -- .env` should be empty)
- [ ] Confirmed default/known dev credentials from any seed script are not
      active on production accounts

## Networking / TLS

- [ ] HTTPS certificate issued successfully and auto-renewal confirmed
      working (`docs/SSL_SETUP.md`)
- [ ] HTTP → HTTPS redirect verified
- [ ] Site loads correctly on the final production domain end-to-end

## Functional smoke test (run through each role once)

- [ ] Manager: register an athlete, upload documents, submit payment
- [ ] Admin: verify a document, verify a payment
- [ ] Superadmin: create an admin/referee account, configure event settings
- [ ] Referee: view assigned heats, record a race result
- [ ] Public: landing page loads, login works, logout works

## Operational readiness

- [ ] `scripts/backup.sh` scheduled via cron (see comment header in the
      script for the recommended crontab line)
- [ ] Team knows how to view logs (`docs/MONITORING_GUIDE.md`)
- [ ] Team knows the rollback procedure (`docs/DOCKPLOY_SETUP.md` §11)
- [ ] Team knows the disaster recovery procedure
      (`docs/DISASTER_RECOVERY.md`) and where backups are stored
- [ ] A named person is responsible for monitoring the app during the actual
      competition
