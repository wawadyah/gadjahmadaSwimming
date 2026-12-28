import { PrismaClient } from '../prisma/generated'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

/**
 * Required Prisma model delegates that must exist on any reused global singleton.
 * If `prisma generate` adds models while a dev server is still running with an older
 * cached `globalThis.prismaGlobal`, this check detects the stale instance and swaps it
 * cleanly without leaking extra PostgreSQL Pool connections.
 */
export const PRISMA_REQUIRED_DELEGATES = [
  'user',
  'athlete',
  'registration',
  'payment',
  'relayTeam',
  'relayPayment',
  'swimmingCategory',
  'raceHeat',
  'raceResult',
  'eventBook',
  'eventConfig',
  'resultAuditLog',
  'publication',
  'publicationVersion',
  'publicationSnapshot',
  'publicationApproval',
  'publicationArtifact',
] as const

export function isPrismaClientCompatible(client: unknown): client is PrismaClient {
  if (!client || typeof client !== 'object') return false
  const record = client as Record<string, unknown>
  return PRISMA_REQUIRED_DELEGATES.every(
    (delegate) => typeof record[delegate] === 'object' && record[delegate] !== null
  )
}

declare global {
  var prismaPoolGlobal: Pool | undefined
  var prismaGlobal: PrismaClient | undefined
}

function getOrCreatePool(): Pool {
  if (globalThis.prismaPoolGlobal) {
    return globalThis.prismaPoolGlobal
  }
  const connectionString = process.env.DATABASE_URL!
  const pool = new Pool({ connectionString })
  globalThis.prismaPoolGlobal = pool
  return pool
}

export function resolvePrismaClient(): PrismaClient {
  const cached: unknown = globalThis.prismaGlobal
  if (isPrismaClientCompatible(cached)) {
    return cached
  }

  // Stale cached singleton (e.g. after `prisma generate` during `next dev` HMR)
  if (
    cached &&
    typeof cached === 'object' &&
    '$disconnect' in cached &&
    typeof (cached as { $disconnect?: unknown }).$disconnect === 'function'
  ) {
    void (cached as { $disconnect: () => Promise<void> }).$disconnect().catch(() => {})
  }

  const adapter = new PrismaPg(getOrCreatePool())
  const fresh = new PrismaClient({ adapter })
  globalThis.prismaGlobal = fresh
  return fresh
}

export const prisma = resolvePrismaClient()
