import 'dotenv/config'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { AthletePermission, AthleteRelationType, PrismaClient } from './generated'

export interface BackfillResult {
  totalAthletes: number
  invalidManagerCount: number
  beforeCount: number
  afterCount: number
  createdCount: number
}

/**
 * Idempotently creates AthleteRelationship (MANAGER / OWNER / is_active=true)
 * for every Athlete row that has a valid manager_id.
 */
export async function backfillAthleteRelationships(
  prisma: PrismaClient
): Promise<BackfillResult> {
  return prisma.$transaction(async (tx) => {
    const beforeCount = await tx.athleteRelationship.count()

    const athletes = await tx.athlete.findMany({
      select: { id: true, manager_id: true },
    })

    const managerIds = Array.from(new Set(athletes.map((a) => a.manager_id)))
    const validUsers = await tx.user.findMany({
      where: { id: { in: managerIds } },
      select: { id: true },
    })
    const validUserSet = new Set(validUsers.map((u) => u.id))

    const validRows = athletes.filter((a) => validUserSet.has(a.manager_id))
    const invalidManagerCount = athletes.length - validRows.length

    let createdCount = 0
    if (validRows.length > 0) {
      const result = await tx.athleteRelationship.createMany({
        data: validRows.map((a) => ({
          athlete_id: a.id,
          user_id: a.manager_id,
          relationship_type: AthleteRelationType.MANAGER,
          permission: AthletePermission.OWNER,
          is_active: true,
        })),
        skipDuplicates: true,
      })
      createdCount = result.count
    }

    const afterCount = await tx.athleteRelationship.count()

    return {
      totalAthletes: athletes.length,
      invalidManagerCount,
      beforeCount,
      afterCount,
      createdCount,
    }
  })
}

async function main() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL tidak ditemukan di environment.')
  }

  const pool = new Pool({ connectionString })
  const adapter = new PrismaPg(pool)
  const prisma = new PrismaClient({ adapter })

  try {
    const res = await backfillAthleteRelationships(prisma)
    console.log('Backfill AthleteRelationship selesai:', res)
  } finally {
    await prisma.$disconnect()
    await pool.end()
  }
}

const isDirectRun =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1]?.includes('backfill-athlete-relationships')

if (isDirectRun) {
  main().catch((err) => {
    console.error('Backfill gagal:', err)
    process.exit(1)
  })
}
