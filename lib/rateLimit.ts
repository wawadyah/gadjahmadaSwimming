import { NextRequest, NextResponse } from 'next/server'

interface RateLimitEntry {
  count: number
  resetAt: number
}

const MAX_RATE_LIMIT_ENTRIES = 10_000
const store = new Map<string, RateLimitEntry>()

function pruneExpiredEntries(now: number): void {
  for (const [entryKey, entry] of store.entries()) {
    if (entry.resetAt <= now) {
      store.delete(entryKey)
    }
  }
}

/**
 * Clears all rate-limit entries (intended for isolated test suites).
 */
export function clearRateLimitStore(): void {
  store.clear()
}

/**
 * Extracts a client identifier for rate limiting.
 * Only trusts proxy IP headers when TRUST_PROXY=true is explicitly configured
 * behind a reverse proxy that strips/overwrites client-supplied forwarding headers.
 */
export function getClientIpKey(req: NextRequest | Request): string {
  if (process.env.TRUST_PROXY === 'true') {
    const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    if (forwarded) return `ip:${forwarded.slice(0, 128)}`
    const realIp = req.headers.get('x-real-ip')?.trim()
    if (realIp) return `ip:${realIp.slice(0, 128)}`
  }
  return 'ip:local'
}

/**
 * Lightweight fixed-window rate limiter with bounded in-memory cleanup.
 * Note: In-memory store protects single-instance deployments; for multi-instance
 * horizontal scaling, back this helper with Redis/Upstash.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now()

  if (store.size >= MAX_RATE_LIMIT_ENTRIES) {
    pruneExpiredEntries(now)
    if (store.size >= MAX_RATE_LIMIT_ENTRIES) {
      const oldestKey = store.keys().next().value
      if (oldestKey !== undefined) {
        store.delete(oldestKey)
      }
    }
  }

  const existing = store.get(key)

  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, remaining: Math.max(0, limit - 1), retryAfterSeconds: 0 }
  }

  if (existing.count >= limit) {
    const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000))
    return { allowed: false, remaining: 0, retryAfterSeconds }
  }

  existing.count += 1
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    retryAfterSeconds: 0,
  }
}

export function rateLimitExceededResponse(retryAfterSeconds: number) {
  return NextResponse.json(
    { message: 'Terlalu banyak permintaan. Silakan coba lagi beberapa saat lagi.' },
    {
      status: 429,
      headers: {
        'Retry-After': String(retryAfterSeconds),
      },
    }
  )
}
