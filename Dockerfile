# syntax=docker/dockerfile:1.7
# ============================================================================
# Gadjah Mada Swimming Competition (GSC) — Production Dockerfile
#
# Stack: Next.js 16 / React 19 / TypeScript / Prisma 7 (driver adapter: pg)
#
# IMPORTANT: This Dockerfile does NOT use `output: "standalone"` because
# next.config.mjs is application source code and was intentionally left
# untouched. Instead it ships a pruned production node_modules + the full
# .next build output. This is slightly larger than a standalone image but
# requires zero source changes. See docs/DOCKER_ARCHITECTURE.md for details
# and for the optional one-line change that would enable standalone mode.
# ============================================================================

ARG NODE_VERSION=22-slim

# ---------------------------------------------------------------------------
# Stage 1: deps — install full dependency tree (dev + prod) for building
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS deps
WORKDIR /app

# openssl is required by Prisma's CLI/engine tooling during `prisma generate`
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json* ./
RUN npm ci

# ---------------------------------------------------------------------------
# Stage 2: builder — generate Prisma client and build the Next.js app
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS builder
WORKDIR /app

RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build-time placeholders. Real secrets are supplied at RUNTIME via
# docker-compose env vars / Dockploy environment variables. Next.js only
# needs *some* value present at build time so module-scope code (e.g.
# lib/prisma.ts, lib/jwt.ts) doesn't throw while the bundler evaluates it.
ARG DATABASE_URL="postgresql://build:build@localhost:5432/build"
ARG JWT_SECRET="build-time-placeholder-secret"
ARG NEXT_PUBLIC_SUPABASE_URL="https://build-placeholder.supabase.co"
ARG NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="build-time-placeholder-key"
ENV DATABASE_URL=${DATABASE_URL} \
    JWT_SECRET=${JWT_SECRET} \
    NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL} \
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY} \
    NEXT_TELEMETRY_DISABLED=1 \
    NODE_ENV=production

# Generate the Prisma client into prisma/generated (per schema.prisma output path)
RUN npx prisma generate

# Build the Next.js application
RUN npm run build

# Remove dev dependencies now that the build artifacts exist, leaving only
# what's needed at runtime (next start, prisma client, pg driver, etc.)
RUN npm prune --omit=dev

# ---------------------------------------------------------------------------
# Stage 3: runner — minimal runtime image
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS runner
WORKDIR /app

RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system --gid 1001 nodejs \
    && useradd --system --uid 1001 --gid nodejs nextjs

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# Runtime artifacts only — no source maps of the dev toolchain, no test files
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nextjs:nodejs /app/package.json ./package.json
COPY --from=builder --chown=nextjs:nodejs /app/next.config.mjs ./next.config.mjs
COPY --from=builder --chown=nextjs:nodejs /app/prisma.config.ts ./prisma.config.ts

# Persisted, writable at runtime if the app ever writes local files
# (e.g. legacy public/uploads seed assets). Not required for Supabase-backed
# uploads, but kept for parity/safety.
RUN mkdir -p /app/public/uploads && chown -R nextjs:nodejs /app/public/uploads

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD curl -f http://127.0.0.1:3000/ || exit 1

CMD ["npm", "start"]
