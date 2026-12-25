import * as crypto from 'crypto'

/**
 * Deterministic PRNG (Mulberry32) so every seed run produces identical data.
 */
export function createRng(seed = 20260817) {
  let state = seed >>> 0
  return function next(): number {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Deterministic UUID from a stable string key (e.g., "athlete:001").
 * Guarantees idempotent upserts across repeated seed runs.
 */
export function deterministicUuid(key: string): string {
  const hash = crypto.createHash('sha256').update(`gsc-seed:${key}`).digest('hex')
  const part1 = hash.slice(0, 8)
  const part2 = hash.slice(8, 12)
  const part3 = '4' + hash.slice(13, 16) // UUID v4 version nibble
  const variantNibble = ((parseInt(hash.slice(16, 17), 16) & 0x3) | 0x8).toString(16)
  const part4 = variantNibble + hash.slice(17, 20)
  const part5 = hash.slice(20, 32)
  return `${part1}-${part2}-${part3}-${part4}-${part5}`
}

/**
 * Guard against accidental execution against production databases.
 */
export function assertDevelopmentDatabase(databaseUrl: string | undefined): void {
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'ABORTED: Seeder menolak berjalan ketika NODE_ENV=production.'
    )
  }

  if (!databaseUrl) {
    throw new Error('ABORTED: DATABASE_URL tidak ditemukan di environment.')
  }

  let parsed: URL
  try {
    parsed = new URL(databaseUrl)
  } catch {
    throw new Error('ABORTED: Format DATABASE_URL tidak valid.')
  }

  const host = parsed.hostname.toLowerCase()
  const dbName = parsed.pathname.toLowerCase()
  const isLocalHost =
    host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === 'db'

  if (!isLocalHost && process.env.ALLOW_REMOTE_DEV_SEED !== 'true') {
    throw new Error(
      `ABORTED: Host database "${host}" bukan localhost/docker local. Set ALLOW_REMOTE_DEV_SEED=true jika yakin ini database development.`
    )
  }

  if (dbName.includes('prod') && process.env.ALLOW_REMOTE_DEV_SEED !== 'true') {
    throw new Error(
      `ABORTED: Nama database "${dbName}" mengandung kata "prod". Dibatalkan demi keamanan.`
    )
  }
}

/**
 * Format centiseconds into "mm:ss.cc" (matches /api/referee/results validation).
 */
export function formatSwimTime(totalCentiseconds: number): string {
  const clamped = Math.max(2000, Math.round(totalCentiseconds))
  const minutes = Math.floor(clamped / 6000)
  const seconds = Math.floor((clamped % 6000) / 100)
  const centis = clamped % 100
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(centis).padStart(2, '0')}`
}

/**
 * Baseline realistic swim time in centiseconds by distance and stroke.
 */
export function getBaselineCentiseconds(distance: number, stroke: string): number {
  const s = stroke.toLowerCase()
  let per50 = 2650 // ~26.50s base for 50m freestyle
  if (s.includes('dada')) per50 = 3300
  else if (s.includes('punggung')) per50 = 3050
  else if (s.includes('kupu')) per50 = 2850
  else if (s.includes('ganti')) per50 = 3200

  if (s.includes('estafet')) {
    return 10800 // ~1:48.00 for 4x50m
  }

  if (distance === 50) return per50
  if (distance === 100) return Math.round(per50 * 2.15)
  return Math.round(per50 * 4.55)
}

/**
 * Standard swimming center-out lane order for 8 lanes: [4, 5, 3, 6, 2, 7, 1, 8].
 */
export function getCenterOutLaneOrder(maxLane = 8): number[] {
  const order: number[] = []
  const center = Math.ceil(maxLane / 2)
  let left = center - 1
  let right = center + 1
  order.push(center)
  while (order.length < maxLane) {
    if (right <= maxLane) order.push(right++)
    if (left >= 1 && order.length < maxLane) order.push(left--)
  }
  return order
}

export function daysFromNow(days: number, hour = 9, minute = 0): Date {
  const d = new Date()
  d.setDate(d.getDate() + days)
  d.setHours(hour, minute, 0, 0)
  return d
}
