# Production Release Checklist — GSC 2026

## 1. Required Environment Variables
Set the following variables in the target hosting environment (never commit `.env` or real secrets):

- `DATABASE_URL`: PostgreSQL connection string for the production database.
- `JWT_SECRET`: Cryptographically random secret (32–48+ bytes, generated via `openssl rand -base64 48`). Must differ from staging.
- `TRUST_PROXY`: Set `"true"` only behind a trusted reverse proxy that strips/overwrites client `X-Forwarded-For` and `X-Real-IP`; otherwise `"false"`.
- `NEXT_PUBLIC_SUPABASE_URL`: Production Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: Production Supabase publishable/anon key.
- `GMAIL_USER` / `GMAIL_APP_PASSWORD`: Gmail SMTP credentials used by `lib/email.ts` for OTP delivery.

## 2. Build & Database Migration Procedure
1. Verify clean workspace and install dependencies:
   ```bash
   npm ci
   ```
2. Back up the production PostgreSQL database before applying any schema changes.
3. Apply pending Prisma migrations:
   ```bash
   npx prisma migrate deploy
   ```
4. Build the production bundle:
   ```bash
   npm run build
   ```
5. Start the production server (`instrumentation.ts` enforces fail-fast `JWT_SECRET` validation on Node.js startup):
   ```bash
   npm run start
   ```

## 3. Rollback Plan
- **Application**: Re-deploy the previous immutable release artifact/commit and restart `next start`.
- **Database**: Restore the pre-deploy database snapshot if a migration must be reverted; avoid rotating `JWT_SECRET` during rollback unless an emergency key compromise occurred.

## 4. Security Headers & Rate Limiter Notes
- Verify response headers on `/` and `/api/auth/me`: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy-Report-Only`.
- Monitor browser CSP reports before promoting `Content-Security-Policy-Report-Only` to enforcing `Content-Security-Policy`.
- `lib/rateLimit.ts` uses a bounded in-memory `Map` (`10,000` max entries) suitable for single-instance deployment; plan Redis/Upstash migration if horizontally scaling across multiple Node instances.

## 5. Post-Deployment Smoke Tests
1. Confirm unauthenticated `GET /api/admin/dashboard` returns `401`.
2. Confirm `MANAGER` session receives `403` on `/api/admin/dashboard` and `/api/export/medals`.
3. Verify login, OTP flow (no OTP printed to production logs), athlete registration, relay team creation/join, and admin buku-acara/hasil-acara pages load cleanly.
4. Confirm security headers are present and no CSP violations block Next.js hydration, Supabase Storage images, or PDF exports.

## 6. Monitoring
- Alert on spikes in HTTP `401`, `403`, `429`, and `500` responses across `/api/auth/*`, `/api/upload`, and `/api/admin/*`.
- Monitor server startup logs for `JWT_SECRET environment variable is required`.

## 7. Staging Acceptance Matrix (Pre-Release Baseline)
Status legend: `Verified locally` | `Verified on staging` | `Not executed` | `Blocked by infrastructure`

| Area / Role | Local Status | Staging Status | Notes |
| --- | --- | --- | --- |
| Database connectivity | Verified locally | Blocked by infrastructure | Local PostgreSQL verified via integration suites; remote staging DB unavailable |
| Prisma migration status | Verified locally | Blocked by infrastructure | Schema unchanged since Fase 6.2; run `npx prisma migrate deploy` on staging |
| JWT authentication | Verified locally | Not executed | Fail-closed `lib/jwt.ts` & startup check (`13/13` security tests PASS) |
| Role-based authorization | Verified locally | Not executed | `ADMIN`, `SUPER_ADMIN`, `MANAGER`, `REFEREE` guards verified locally |
| SMTP (`GMAIL_USER` / `GMAIL_APP_PASSWORD`) | Verified locally (config) | Blocked by infrastructure | Env vars aligned with `lib/email.ts`; live SMTP delivery requires staging creds |
| Supabase Storage | Verified locally (build/mock) | Blocked by infrastructure | Requires staging `NEXT_PUBLIC_SUPABASE_URL` & publishable key |
| `TRUST_PROXY` | Verified locally | Not executed | Unit-tested `true`/`false`; verify behind staging reverse proxy |
| Security headers | Verified locally | Not executed | `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` verified in Playwright |
| CSP reporting (`Report-Only`) | Verified locally | Not executed | Active in `next.config.mjs`; monitor browser reports on staging |
| Rate limiting | Verified locally | Not executed | Bounded in-memory `Map` (`429` + `Retry-After`) verified locally |
| `ADMIN` workflows | Verified locally | Not executed | Dashboard, verif-docs/payment/estafet, nomor-lomba, buku/hasil-acara |
| `SUPER_ADMIN` workflows | Verified locally (build/UI) | Not executed | `waktu-pertandingan` & `kelola-admin` |
| `MANAGER` workflows | Verified locally | Not executed | `AthleteRelationship`, registration, payment, relay, buku/hasil-acara |
| `REFEREE` workflows | Verified locally | Not executed | `input-data`, `lihat-data`, human-readable activity log |
| Registration (`OFFICIAL`/`SPARING`) | Verified locally | Not executed | `4/4` `registrationParticipation.test.ts` PASS |
| Payment & `RelayPayment` | Verified locally | Not executed | `2/2` `relayPayment.test.ts` PASS |
| Relay (`RelayTeam`) | Verified locally | Not executed | `6/6` `relayTeam.test.ts` + `1/1` `adminRelayApproval.test.ts` PASS |
| Race results (`RaceResult`) | Verified locally | Not executed | `3/3` `fase6BukuAcara.test.ts` PASS (`registration_id` XOR `relay_team_id`) |
| Medal tally | Verified locally | Not executed | `4/4` `medalDeduplication.test.ts` PASS |
