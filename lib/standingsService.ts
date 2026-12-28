import crypto from 'node:crypto'
import { revalidateTag } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { RACE_RESULT_PARTICIPANT_INCLUDE } from '@/lib/raceResultMapper'
import {
  computeDetailedStandings,
  type DetailedStandingsResult,
  type MedalTallyOptions,
} from '@/lib/medalTally'
import {
  getCompetitionRules,
  toMedalTallyOptions,
  type CompetitionRules,
} from '@/lib/competitionRules'
import { mergeSiblingCategoriesWithHeats } from '@/lib/eventSiblings'

export const STANDINGS_CACHE_TAG = 'gsc-standings'
const CACHE_TTL_MS = 30_000

export interface OperationalStandingsPayload {
  lastUpdated: string
  finalizedCategoriesCount: number
  totalCategoriesCount: number
  snapshotHash: string
  rules: CompetitionRules
  standings: DetailedStandingsResult
}

let cachedEntry: {
  expiresAt: number
  payload: OperationalStandingsPayload
} | null = null

export function invalidateStandingsCache(): void {
  cachedEntry = null
  try {
    revalidateTag(STANDINGS_CACHE_TAG, 'max')
  } catch {
    // Safe no-op outside Next.js request/runtime context (e.g. node:test)
  }
}

export async function getOperationalStandings(options?: {
  bypassCache?: boolean
  tallyOptions?: MedalTallyOptions
}): Promise<OperationalStandingsPayload> {
  const bypass = Boolean(options?.bypassCache || options?.tallyOptions)
  if (!bypass && cachedEntry && Date.now() < cachedEntry.expiresAt) {
    return cachedEntry.payload
  }

  const [finalCategories, totalCategoriesCount, rules] = await Promise.all([
    prisma.swimmingCategory.findMany({
      where: {
        event_books: {
          some: {
            type: 'RESULT_BOOK',
            is_final: true,
          },
        },
      },
      include: {
        event_number: {
          select: { event_number: true, name: true },
        },
        race_heats: {
          include: {
            results: {
              include: RACE_RESULT_PARTICIPANT_INCLUDE,
            },
          },
        },
      },
      orderBy: [{ distance_meters: 'asc' }, { gender: 'asc' }],
    }),
    prisma.swimmingCategory.count(),
    getCompetitionRules(),
  ])

  const effectiveTallyOptions = options?.tallyOptions ?? toMedalTallyOptions(rules)
  const mergedFinalCategories = mergeSiblingCategoriesWithHeats(finalCategories)

  const standings = computeDetailedStandings(
    mergedFinalCategories.map((cat) => ({
      id: cat.id,
      event_number: cat.event_number?.event_number ?? null,
      name: cat.event_number?.name ?? cat.name,
      stroke: cat.stroke,
      distance_meters: cat.distance_meters,
      gender: cat.gender,
      results: cat.race_heats.flatMap((h) => h.results),
    })),
    effectiveTallyOptions
  )

  const snapshotHash = crypto
    .createHash('sha256')
    .update(JSON.stringify({ rules: effectiveTallyOptions, standings }))
    .digest('hex')

  const payload: OperationalStandingsPayload = {
    lastUpdated: new Date().toISOString(),
    finalizedCategoriesCount: mergedFinalCategories.length,
    totalCategoriesCount,
    snapshotHash,
    rules,
    standings,
  }

  if (!bypass) {
    cachedEntry = {
      expiresAt: Date.now() + CACHE_TTL_MS,
      payload,
    }
  }

  return payload
}
