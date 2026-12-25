/**
 * Pure, deterministic race ranking engine for Swimming Results.
 *
 * Computes:
 * 1. `rank_heat`    — ranking within the same event & heat
 * 2. `rank_jenjang` — ranking within the same event, jenjang, and gender
 *
 * CRITICAL INVARIANT: Never reorders or mutates the input row array.
 * Row order (heat_number, lane_number) is strictly preserved.
 */

export type RaceStatusCode = 'NO' | 'DQ' | 'SP' | 'DNS'

export interface RankableRaceRow {
  id?: string
  event_id?: string | number
  heat_number: number
  lane_number?: number
  jenjang?: string | null
  gender?: string | null
  finish_time?: string | null
  status?: RaceStatusCode | string | null
  is_disqualified?: boolean
  is_sparing?: boolean
  is_dns?: boolean
}

export type RankedRaceRow<T extends RankableRaceRow> = T & {
  rank_heat: number | null
  rank_jenjang: number | null
  resolved_status: RaceStatusCode
}

const INVALID_TIME_TOKENS = new Set(['', 'NT', 'DNS', 'DQ', 'SP', '-', '<KOSONG>'])

/**
 * Parse swimming time string into integer centiseconds.
 * Supports "mm:ss.cc", "hh:mm:ss.cc", "ss.cc", and integer seconds.
 * Returns null for empty, non-competitive tokens, or non-positive/invalid values.
 */
export function parseSwimTimeToCentiseconds(value: unknown): number | null {
  if (typeof value !== 'string') return null
  const raw = value.trim().toUpperCase()
  if (!raw || INVALID_TIME_TOKENS.has(raw)) return null

  let match = raw.match(/^(\d+):(\d{2}):(\d{2})[.:](\d{2})$/)
  if (match) {
    const h = Number(match[1])
    const m = Number(match[2])
    const s = Number(match[3])
    const cs = Number(match[4])
    const total = (h * 3600 + m * 60 + s) * 100 + cs
    return total > 0 ? total : null
  }

  match = raw.match(/^(\d+):(\d{2})[.:](\d{2})$/)
  if (match) {
    const m = Number(match[1])
    const s = Number(match[2])
    const cs = Number(match[3])
    const total = (m * 60 + s) * 100 + cs
    return total > 0 ? total : null
  }

  match = raw.match(/^(\d+)[.,](\d{2})$/)
  if (match) {
    const s = Number(match[1])
    const cs = Number(match[2])
    const total = s * 100 + cs
    return total > 0 ? total : null
  }

  if (/^\d+$/.test(raw)) {
    const total = Number(raw) * 100
    return total > 0 ? total : null
  }

  return null
}

/**
 * Resolve effective status from explicit status code or boolean flags.
 */
export function resolveRaceStatus(row: RankableRaceRow): RaceStatusCode {
  if (typeof row.status === 'string') {
    const upper = row.status.trim().toUpperCase()
    if (upper === 'DQ' || upper === 'SP' || upper === 'DNS' || upper === 'NO') {
      return upper
    }
  }
  if (row.is_dns) return 'DNS'
  if (row.is_disqualified) return 'DQ'
  if (row.is_sparing) return 'SP'
  return 'NO'
}

/**
 * Normalize jenjang label so "SMA" / "SMA SEDERAJAT" and "PT" / "PERGURUAN TINGGI"
 * group consistently without conflating distinct education levels.
 */
export function normalizeJenjangGroup(jenjang: string | null | undefined): string {
  const upper = (jenjang ?? '').trim().toUpperCase()
  if (!upper) return 'LAINNYA'
  if (upper === 'SMA' || upper === 'SMA SEDERAJAT') return 'SMA'
  if (upper === 'PT' || upper === 'PERGURUAN TINGGI' || upper === 'PERGURUAN TINGGI SEDERAJAT') {
    return 'PERGURUAN TINGGI'
  }
  return upper
}

/**
 * Compute standard competition rankings (1, 1, 3) per group key without
 * reordering the input array.
 */
function computeGroupRanks<T extends RankableRaceRow>(
  rows: readonly T[],
  getGroupKey: (row: T) => string
): Array<number | null> {
  const ranks = new Array<number | null>(rows.length).fill(null)
  const groups = new Map<string, Array<{ index: number; centis: number }>>()

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    const status = resolveRaceStatus(row)
    if (status !== 'NO') continue

    const centis = parseSwimTimeToCentiseconds(row.finish_time)
    if (centis === null) continue

    const key = getGroupKey(row)
    let list = groups.get(key)
    if (!list) {
      list = []
      groups.set(key, list)
    }
    list.push({ index: i, centis })
  }

  for (const entries of groups.values()) {
    entries.sort((a, b) => a.centis - b.centis)
    let prevCentis: number | null = null
    let currentRank = 0

    for (let pos = 0; pos < entries.length; pos++) {
      const entry = entries[pos]
      if (prevCentis === null || entry.centis !== prevCentis) {
        currentRank = pos + 1
        prevCentis = entry.centis
      }
      ranks[entry.index] = currentRank
    }
  }

  return ranks
}

/**
 * Attach `rank_heat` and `rank_jenjang` to each row while preserving
 * the exact original row order.
 */
export function computeRaceRankings<T extends RankableRaceRow>(
  rows: readonly T[]
): Array<RankedRaceRow<T>> {
  const heatRanks = computeGroupRanks(
    rows,
    (row) => `${row.event_id ?? 'EVENT'}::HEAT::${row.heat_number}`
  )

  const jenjangRanks = computeGroupRanks(
    rows,
    (row) =>
      `${row.event_id ?? 'EVENT'}::${normalizeJenjangGroup(row.jenjang)}::${(row.gender ?? 'ALL').toUpperCase()}`
  )

  return rows.map((row, idx) => ({
    ...row,
    rank_heat: heatRanks[idx],
    rank_jenjang: jenjangRanks[idx],
    resolved_status: resolveRaceStatus(row),
  }))
}
