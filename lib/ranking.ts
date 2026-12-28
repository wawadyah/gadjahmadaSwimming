/**
 * Pure, deterministic race ranking engine for Swimming Results.
 *
 * Computes three distinct, clearly separated ranking scopes:
 * 1. `rank_heat`    — ranking strictly within the same heat (`heat_id` or `event_id + heat_number`)
 * 2. `rank_overall` — ranking across all heats in the same event number (regardless of jenjang)
 * 3. `rank_jenjang` — ranking across all heats within the same event, jenjang, and gender
 *
 * Uses integer centiseconds and standard competition ranking (1, 2, 2, 4).
 * CRITICAL INVARIANT: Never reorders or mutates the input row array.
 * Row order (heat_number, lane_number) is strictly preserved.
 */

export type RaceStatusCode = 'NO' | 'DQ' | 'SP' | 'DNS'

export interface RankableRaceRow {
  id?: string
  event_id?: string | number
  heat_id?: string | null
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
  rank_overall: number | null
  rank_jenjang: number | null
  resolved_status: RaceStatusCode
}

const INVALID_TIME_TOKENS = new Set(['', 'NT', 'DNS', 'DQ', 'SP', '-', '<KOSONG>'])

/**
 * Check whether an event stroke/name represents a relay (estafet) event.
 */
export function isRelayCategoryName(
  stroke?: string | null,
  name?: string | null
): boolean {
  const s = (stroke ?? '').toLowerCase()
  const n = (name ?? '').toLowerCase()
  return /estafet|4x|4 x/i.test(s) || /estafet|4x|4 x/i.test(n)
}

/**
 * Parse swimming time string into integer centiseconds.
 * Supports "mm:ss.cc", "hh:mm:ss.cc", "ss.cc", and integer seconds.
 * Rejects invalid minutes/seconds (>= 60), empty tokens, and non-positive times.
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
    if (m >= 60 || s >= 60) return null
    const total = (h * 3600 + m * 60 + s) * 100 + cs
    return total > 0 ? total : null
  }

  match = raw.match(/^(\d+):(\d{2})[.:](\d{2})$/)
  if (match) {
    const m = Number(match[1])
    const s = Number(match[2])
    const cs = Number(match[3])
    if (s >= 60) return null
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
 * Strictly validate referee/admin time input format `mm:ss.cc` (or `mm:ss:cc` before normalization).
 * Requires 00 <= mm < 60, 00 <= ss < 60, 00 <= cc <= 99, and total > 0.
 */
export function isValidSwimTimeFormat(value: string): boolean {
  const trimmed = value.trim()
  const match = trimmed.match(/^(\d{2}):(\d{2})[.:](\d{2})$/)
  if (!match) return false
  const m = Number(match[1])
  const s = Number(match[2])
  const cs = Number(match[3])
  if (m >= 60 || s >= 60) return false
  return (m * 60 + s) * 100 + cs > 0
}

/**
 * Normalize `mm:ss:cc` input to canonical `mm:ss.cc`.
 */
export function normalizeSwimTimeInput(value: string | null | undefined): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed) return null
  return trimmed.replace(/:(\d{2})$/, '.$1')
}

export interface SwimTimeAnomalyResult {
  isAnomalous: boolean
  reason: string | null
}

/**
 * Non-destructive anomaly detector for swimming finish times.
 * Flags implausibly slow (e.g. `23:42.24` on a 4x50m relay) or implausibly fast
 * values so referees/admins can verify potential typos without auto-deleting data.
 */
export function detectAnomalousSwimTime(
  finishTime: string | null | undefined,
  options?: { distanceMeters?: number | null; isRelay?: boolean }
): SwimTimeAnomalyResult {
  const centis = parseSwimTimeToCentiseconds(finishTime)
  if (centis === null) return { isAnomalous: false, reason: null }

  const isRelay = Boolean(options?.isRelay)
  const rawDistance = options?.distanceMeters && options.distanceMeters > 0 ? options.distanceMeters : 50
  const effectiveMeters = isRelay && rawDistance <= 100 ? rawDistance * 4 : rawDistance

  // Upper bound: ~3 minutes per 100m, minimum 5 min (for 50-100m) / 10 min (for 200m / 4x50m relay)
  const maxReasonableCentis = Math.max(30_000, effectiveMeters * 300)
  // Lower bound: well below world-record pace
  const minReasonableCentis = isRelay
    ? (effectiveMeters >= 200 ? 6_000 : 3_000)
    : (effectiveMeters >= 200 ? 9_000 : effectiveMeters >= 100 ? 4_000 : 1_800)

  const eventLabel = isRelay ? `estafet ${effectiveMeters}m` : `${effectiveMeters}m`

  if (centis > maxReasonableCentis) {
    return {
      isAnomalous: true,
      reason: `Waktu ${finishTime?.trim()} tampak terlalu lambat untuk nomor ${eventLabel}. Periksa kemungkinan salah ketik menit/detik.`,
    }
  }

  if (centis < minReasonableCentis) {
    return {
      isAnomalous: true,
      reason: `Waktu ${finishTime?.trim()} tampak terlalu cepat untuk nomor ${eventLabel}. Periksa kembali input waktu.`,
    }
  }

  return { isAnomalous: false, reason: null }
}

/**
 * Canonical unique team key for relay rows.
 * NEVER uses institution name alone so multiple teams from the same institution remain distinct.
 */
export function getRelayTeamIdentityKey(row: {
  id?: string
  relay_team_id?: string | null
  heat_id?: string | null
  heat_number?: number
  lane_number?: number
}): string {
  if (row.relay_team_id) return `relay:${row.relay_team_id}`
  const heatPart = row.heat_id ? row.heat_id : `H${row.heat_number ?? 0}`
  return `legacy:${heatPart}:L${row.lane_number ?? 0}`
}

/**
 * Deduplicate legacy 4-row-per-lane relay results into strictly 1 row per relay team.
 * When multiple legacy rows share the same (heat_id, lane_number), prefers a row
 * that already has a valid finish_time or explicit non-NO status so stale blank rows
 * never mask recorded data.
 */
export function deduplicateRelayRows<
  T extends {
    id?: string
    relay_team_id?: string | null
    heat_id?: string | null
    heat_number?: number
    lane_number?: number
    finish_time?: string | null
    status?: RaceStatusCode | string | null
    is_disqualified?: boolean
    is_sparing?: boolean
    is_dns?: boolean
  }
>(rows: readonly T[], isRelay: boolean): T[] {
  if (!isRelay) return [...rows]

  const keyOrder: string[] = []
  const byKey = new Map<string, T>()

  const scoreRow = (r: T): number => {
    let score = 0
    if (parseSwimTimeToCentiseconds(r.finish_time) !== null) score += 4
    else if (r.finish_time && r.finish_time.trim()) score += 2
    if (r.is_disqualified || r.is_sparing || r.is_dns) score += 1
    if (typeof r.status === 'string' && r.status.toUpperCase() !== 'NO') score += 1
    return score
  }

  for (const row of rows) {
    const key = getRelayTeamIdentityKey(row)
    const existing = byKey.get(key)
    if (!existing) {
      keyOrder.push(key)
      byKey.set(key, row)
    } else if (scoreRow(row) > scoreRow(existing)) {
      byKey.set(key, row)
    }
  }

  return keyOrder.map((k) => byKey.get(k)!)
}

/**
 * Assign deterministic display labels for relay teams so two teams from the same
 * institution (e.g. UGM Tim A and UGM Tim B) are always distinguishable.
 */
export function buildRelayTeamDisplayLabels<
  T extends {
    id?: string
    relay_team_id?: string | null
    heat_id?: string | null
    heat_number?: number
    lane_number?: number
    team_name?: string | null
    institution?: string | null
  }
>(
  rows: readonly T[],
  normalizeInstitution: (raw: string) => string = (s) => s.trim()
): Map<string, { teamLabel: string; institutionLabel: string }> {
  const labels = new Map<string, { teamLabel: string; institutionLabel: string }>()

  const cleanInst = (raw?: string | null) =>
    normalizeInstitution((raw ?? '').replace(/\s+TIM[-\s]?\d+$/i, '').trim()) || '-'

  // Count how many legacy/unnamed teams share the same normalized institution
  const instTotals = new Map<string, number>()
  const sortedForNumbering = [...rows].sort((a, b) => {
    const hDiff = (a.heat_number ?? 0) - (b.heat_number ?? 0)
    if (hDiff !== 0) return hDiff
    return (a.lane_number ?? 0) - (b.lane_number ?? 0)
  })

  for (const r of sortedForNumbering) {
    if (r.team_name && r.team_name.trim()) continue
    const instKey = cleanInst(r.institution).toUpperCase()
    instTotals.set(instKey, (instTotals.get(instKey) ?? 0) + 1)
  }

  const instSeq = new Map<string, number>()
  for (const r of sortedForNumbering) {
    const teamKey = getRelayTeamIdentityKey(r)
    const baseInst = cleanInst(r.institution)
    if (r.team_name && r.team_name.trim()) {
      labels.set(teamKey, {
        teamLabel: r.team_name.trim(),
        institutionLabel: baseInst,
      })
    } else {
      const instKey = baseInst.toUpperCase()
      const total = instTotals.get(instKey) ?? 1
      if (total > 1) {
        const nextIdx = (instSeq.get(instKey) ?? 0) + 1
        instSeq.set(instKey, nextIdx)
        const numbered = `${baseInst} TIM-${nextIdx}`
        labels.set(teamKey, {
          teamLabel: numbered,
          institutionLabel: numbered,
        })
      } else {
        labels.set(teamKey, {
          teamLabel: baseInst,
          institutionLabel: baseInst,
        })
      }
    }
  }

  return labels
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
 * Compute standard competition rankings (1, 2, 2, 4) per group key without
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
 * Attach `rank_heat`, `rank_overall`, and `rank_jenjang` to each row while preserving
 * the exact original row order.
 */
export function computeRaceRankings<T extends RankableRaceRow>(
  rows: readonly T[]
): Array<RankedRaceRow<T>> {
  const heatRanks = computeGroupRanks(rows, (row) =>
    row.heat_id
      ? `${row.event_id ?? 'EVENT'}::HEAT_ID::${row.heat_id}`
      : `${row.event_id ?? 'EVENT'}::HEAT::${row.heat_number}`
  )

  const overallRanks = computeGroupRanks(
    rows,
    (row) => `${row.event_id ?? 'EVENT'}::OVERALL`
  )

  const jenjangRanks = computeGroupRanks(
    rows,
    (row) =>
      `${row.event_id ?? 'EVENT'}::${normalizeJenjangGroup(row.jenjang)}::${(row.gender ?? 'ALL').toUpperCase()}`
  )

  return rows.map((row, idx) => ({
    ...row,
    rank_heat: heatRanks[idx],
    rank_overall: overallRanks[idx],
    rank_jenjang: jenjangRanks[idx],
    resolved_status: resolveRaceStatus(row),
  }))
}
