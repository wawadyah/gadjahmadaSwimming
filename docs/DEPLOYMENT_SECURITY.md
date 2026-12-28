# Deployment Security & Environment Readiness (GSC 2026)

## 1. JWT Secret Management
- `JWT_SECRET` is mandatory for all runtime signing and verification (`lib/jwt.ts`).
- Production server startup (`instrumentation.ts`) fails fast if `JWT_SECRET` is missing or empty while static `next build` remains unaffected.
- Generate distinct random secrets (at least 32–48 bytes) per environment:
  ```bash
  openssl rand -base64 48
  ```
- Keep **staging** and **production** `JWT_SECRET` values strictly isolated.
- Never log `JWT_SECRET` or commit `.env` files to Git.
- **Rotation Plan**: Do not rotate an active production `JWT_SECRET` without scheduling a maintenance window, because all existing `auth_token` cookies and Bearer tokens become invalid immediately upon rotation.

## 2. Reverse Proxy & Rate Limiter (`lib/rateLimit.ts`)
- Set `TRUST_PROXY=true` **only** when traffic passes through a trusted reverse proxy (Nginx, Cloudflare, Vercel, Caddy) that overwrites client-supplied `X-Forwarded-For` and `X-Real-IP` headers.
- Current rate limiting uses a bounded in-memory `Map` (`MAX_RATE_LIMIT_ENTRIES = 10000`) with automatic expired-entry pruning.
- **Limitation**: In-memory state protects a single Node.js instance and is not shared across horizontally scaled instances or serverless workers.
- **Redis Migration Backlog**: Replace `store` in `lib/rateLimit.ts` with atomic Redis `INCR` + `EXPIRE` (or Upstash Ratelimit) while preserving the `checkRateLimit(key, limit, windowMs)` and `rateLimitExceededResponse` contract.

## 3. Security Headers & Staged CSP (`next.config.mjs`)
- Enforced headers on all routes: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- `Content-Security-Policy-Report-Only` is enabled first so hydration scripts, Tailwind styles, `blob:`/`data:` PDF and proof previews, Iconify API, and Supabase Storage can be observed in browser reports before switching to enforcing `Content-Security-Policy`.
