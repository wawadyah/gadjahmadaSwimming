import { getCategoryNumber } from './sortRundown'

export type CanonicalEventStatus = 'ON_GOING' | 'FINISHED' | 'SCHEDULED'

export const EVENT_STATUS_LABELS: Record<CanonicalEventStatus, string> = {
  ON_GOING: 'Sedang Berlangsung',
  FINISHED: 'Selesai',
  SCHEDULED: 'Belum Berlangsung',
}

/**
 * Derive a single consistent status for a category/event from its actual heats.
 * - ON_GOING: any heat is ON_GOING, or heats are partially finished (some FINISHED, some SCHEDULED)
 * - FINISHED: at least 1 heat exists and all heats are FINISHED
 * - SCHEDULED: no heats yet, or all heats are SCHEDULED
 */
export function deriveCategoryEventStatus(
  heats: ReadonlyArray<{ status: string }>
): CanonicalEventStatus {
  if (!heats || heats.length === 0) return 'SCHEDULED'
  const hasOnGoing = heats.some((h) => h.status === 'ON_GOING')
  if (hasOnGoing) return 'ON_GOING'

  const allFinished = heats.every((h) => h.status === 'FINISHED')
  if (allFinished) return 'FINISHED'

  const hasFinished = heats.some((h) => h.status === 'FINISHED')
  if (hasFinished) return 'ON_GOING'

  return 'SCHEDULED'
}

export function resolveEventNumber(item: {
  event_number?: number | null
  distance_meters: number
  stroke: string
  gender: string
}): number {
  if (typeof item.event_number === 'number' && item.event_number > 0) {
    return item.event_number
  }
  return getCategoryNumber(item.distance_meters, item.stroke, item.gender)
}

export function formatMasterEventName(
  distanceMeters: number,
  stroke: string,
  gender: string
): string {
  const genderLabel =
    gender === 'MALE' ? 'Putra' : gender === 'FEMALE' ? 'Putri' : 'Campuran'
  if (stroke.toLowerCase().includes('estafet')) {
    return `${stroke} ${genderLabel}`.replace(/\s+/g, ' ').trim()
  }
  return `${distanceMeters} Meter ${stroke} ${genderLabel}`.replace(/\s+/g, ' ').trim()
}

/**
 * 1. Buku Acara default sort: event_number ASC, then heat_number ASC (if provided).
 */
export function compareBukuAcara<
  T extends {
    event_number?: number | null
    heat_number?: number | null
    distance_meters: number
    stroke: string
    gender: string
  },
>(a: T, b: T): number {
  const numDiff = resolveEventNumber(a) - resolveEventNumber(b)
  if (numDiff !== 0) return numDiff
  return (a.heat_number ?? 0) - (b.heat_number ?? 0)
}

/**
 * 2. Hasil Acara sort: ON_GOING (0) -> FINISHED (1) -> SCHEDULED (2),
 *    then event_number ASC within each status group.
 */
const HASIL_PRIORITY: Record<CanonicalEventStatus, number> = {
  ON_GOING: 0,
  FINISHED: 1,
  SCHEDULED: 2,
}

export function compareHasilAcara<
  T extends {
    event_status: CanonicalEventStatus
    event_number?: number | null
    distance_meters: number
    stroke: string
    gender: string
  },
>(a: T, b: T): number {
  const pDiff = HASIL_PRIORITY[a.event_status] - HASIL_PRIORITY[b.event_status]
  if (pDiff !== 0) return pDiff
  return resolveEventNumber(a) - resolveEventNumber(b)
}

/**
 * 3. Wasit / Input Data sort: ON_GOING (0) -> SCHEDULED (1) -> FINISHED (2),
 *    then event_number ASC, then heat_number ASC.
 */
const WASIT_PRIORITY: Record<CanonicalEventStatus, number> = {
  ON_GOING: 0,
  SCHEDULED: 1,
  FINISHED: 2,
}

export function compareWasitItems<
  T extends {
    event_status: CanonicalEventStatus
    event_number?: number | null
    heat_number?: number | null
    distance_meters: number
    stroke: string
    gender: string
  },
>(a: T, b: T): number {
  const pDiff = WASIT_PRIORITY[a.event_status] - WASIT_PRIORITY[b.event_status]
  if (pDiff !== 0) return pDiff
  const numDiff = resolveEventNumber(a) - resolveEventNumber(b)
  if (numDiff !== 0) return numDiff
  return (a.heat_number ?? 0) - (b.heat_number ?? 0)
}
