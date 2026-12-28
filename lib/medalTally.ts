import { normalizeInstitutionName } from '@/lib/formatInstitution'
import { toTitleCase } from '@/lib/formatName'
import {
  mapRaceResultParticipant,
  type RaceResultParticipantInput,
} from '@/lib/raceResultMapper'
import {
  normalizeJenjangGroup,
  parseSwimTimeToCentiseconds,
} from '@/lib/ranking'

export type MedalType = 'emas' | 'silver' | 'perunggu'

export interface MedalResultRow extends RaceResultParticipantInput {
  id: string
  heat_id: string
  lane_number: number
  relay_team_id?: string | null
  finish_time: string | null
  is_disqualified: boolean
  is_sparing: boolean
  is_dns: boolean
}

export interface MedalCategoryInput {
  id: string
  event_number?: number | null
  name: string
  stroke: string
  distance_meters?: number
  gender?: 'MALE' | 'FEMALE' | 'MIXED' | string
  results: MedalResultRow[]
}

export interface MedalTallyOptions {
  quorumEnabled?: boolean
  minValidParticipants?: number
  includeDqInQuorum?: boolean
}

export interface IndividualMedalAchievement {
  categoryId: string
  eventNumber: number | null
  eventName: string
  medal: MedalType
  athleteId: string
  athleteName: string
  institution: string
  jenjang: 'SMA' | 'PERGURUAN TINGGI'
  gender: 'MALE' | 'FEMALE'
  finishTime: string
}

export interface RelayMedalAchievement {
  categoryId: string
  eventNumber: number | null
  eventName: string
  medal: MedalType
  teamName: string
  institution: string
  jenjang: 'SMA' | 'PERGURUAN TINGGI'
  finishTime: string
  members: string[]
}

export interface RankedInstitutionRow extends InstitutionMedalEntry {
  rank: number
  jenjang: 'SMA' | 'PERGURUAN TINGGI' | 'ALL'
  individualMedals: { emas: number; silver: number; perunggu: number; total: number }
  relayMedals: { emas: number; silver: number; perunggu: number; total: number }
}

export interface RankedIndividualRow extends SwimmerMedalEntry {
  rank: number
  athleteId: string
  jenjang: 'SMA' | 'PERGURUAN TINGGI'
  gender: 'MALE' | 'FEMALE'
  achievements: IndividualMedalAchievement[]
}

export interface RankedRelayRow extends InstitutionMedalEntry {
  rank: number
  jenjang: 'SMA' | 'PERGURUAN TINGGI' | 'ALL'
  events: RelayMedalAchievement[]
}

export interface ContingentDetail {
  institution: string
  jenjangList: Array<'SMA' | 'PERGURUAN TINGGI'>
  rank: number
  emas: number
  silver: number
  perunggu: number
  total: number
  individual: {
    emas: IndividualMedalAchievement[]
    silver: IndividualMedalAchievement[]
    perunggu: IndividualMedalAchievement[]
  }
  relay: {
    emas: RelayMedalAchievement[]
    silver: RelayMedalAchievement[]
    perunggu: RelayMedalAchievement[]
  }
}

export interface DetailedStandingsResult {
  institutions: RankedInstitutionRow[]
  institutionsByJenjang: Record<'SMA' | 'PERGURUAN TINGGI', RankedInstitutionRow[]>
  individuals: RankedIndividualRow[]
  relays: RankedRelayRow[]
  contingents: Record<string, ContingentDetail>
}

export interface InstitutionMedalEntry {
  name: string
  emas: number
  silver: number
  perunggu: number
  total: number
}

export interface SwimmerMedalEntry extends InstitutionMedalEntry {
  institution: string
}

export interface MedalTallyResult {
  bestSwimmer: Record<'SMA' | 'PERGURUAN TINGGI', Record<'MALE' | 'FEMALE', Record<string, SwimmerMedalEntry>>>
  bestInstitution: Record<'SMA' | 'PERGURUAN TINGGI', Record<string, InstitutionMedalEntry>>
}

export function isEstafetCategory(stroke: string, name: string): boolean {
  const s = stroke.toLowerCase()
  const n = name.toLowerCase()
  return s.includes('estafet') || n.includes('estafet') || s.includes('4x') || s.includes('4 x')
}

/**
 * Builds the canonical deduplication key for a RaceResult row.
 * - New RelayTeam: `relay:<relay_team_id>`
 * - Legacy estafet (4 registration rows in same heat+lane): `legacy:<heat_id>:<lane_number>`
 * - Individual event: `row:<id>`
 */
export function getParticipantDedupeKey(
  row: Pick<MedalResultRow, 'id' | 'heat_id' | 'lane_number' | 'relay_team_id'>,
  isEstafet: boolean
): string {
  if (!isEstafet) return `row:${row.id}`
  if (row.relay_team_id) return `relay:${row.relay_team_id}`
  return `legacy:${row.heat_id}:${row.lane_number}`
}

/**
 * Deduplicates estafet RaceResult rows BEFORE ranking or medal slicing.
 * When multiple legacy swimmer rows share the same (heat_id, lane_number),
 * prefers a row that has a valid finish_time or explicit status so stale
 * blank siblings never mask recorded results.
 * Individual events pass through 1-to-1.
 */
export function deduplicateParticipantResults<
  T extends Pick<MedalResultRow, 'id' | 'heat_id' | 'lane_number' | 'relay_team_id'> &
    Partial<Pick<MedalResultRow, 'finish_time' | 'is_disqualified' | 'is_sparing' | 'is_dns'>>
>(rows: readonly T[], isEstafet: boolean): T[] {
  if (!isEstafet) return [...rows]
  const keyOrder: string[] = []
  const byKey = new Map<string, T>()

  const scoreRow = (r: T): number => {
    let score = 0
    if (parseSwimTimeToCentiseconds(r.finish_time) !== null) score += 4
    else if (r.finish_time && r.finish_time.trim()) score += 2
    if (r.is_disqualified || r.is_sparing || r.is_dns) score += 1
    return score
  }

  for (const r of rows) {
    const key = getParticipantDedupeKey(r, true)
    const existing = byKey.get(key)
    if (!existing) {
      keyOrder.push(key)
      byKey.set(key, r)
    } else if (scoreRow(r) > scoreRow(existing)) {
      byKey.set(key, r)
    }
  }
  return keyOrder.map((k) => byKey.get(k)!)
}

const MEDAL_BY_RANK: Record<number, MedalType> = {
  1: 'emas',
  2: 'silver',
  3: 'perunggu',
}

/**
 * Computes Best Swimmer (individual only) and Best Institution (individual + estafet)
 * with estafet deduplication, sparing exclusion, >3 valid participant rule, and
 * shared ranking (standard competition 1, 1, 3) on identical finish times.
 */
export function computeMedalTally(
  categories: readonly MedalCategoryInput[],
  options: MedalTallyOptions = {}
): MedalTallyResult {
  const quorumEnabled = options.quorumEnabled ?? true
  const minValidParticipants = options.minValidParticipants ?? 4
  const includeDqInQuorum = options.includeDqInQuorum ?? true

  const bestSwimmer: MedalTallyResult['bestSwimmer'] = {
    SMA: { MALE: {}, FEMALE: {} },
    'PERGURUAN TINGGI': { MALE: {}, FEMALE: {} },
  }

  const bestInstitution: MedalTallyResult['bestInstitution'] = {
    SMA: {},
    'PERGURUAN TINGGI': {},
  }

  for (const category of categories) {
    const isEstafet = isEstafetCategory(category.stroke, category.name)
    const dedupedResults = deduplicateParticipantResults(category.results, isEstafet)

    const jenjangMap = new Map<'SMA' | 'PERGURUAN TINGGI', MedalResultRow[]>()
    for (const r of dedupedResults) {
      const p = mapRaceResultParticipant(r)
      const jenjang = normalizeJenjangGroup(p.institution_type)
      if (jenjang !== 'SMA' && jenjang !== 'PERGURUAN TINGGI') continue
      const list = jenjangMap.get(jenjang) ?? []
      list.push(r)
      jenjangMap.set(jenjang, list)
    }

    for (const [jenjang, results] of jenjangMap.entries()) {
      // SP and DNS are always excluded from quorum & medals; DQ follows `includeDqInQuorum`
      const quorumParticipants = results.filter(
        (r) => !r.is_sparing && !r.is_dns && (includeDqInQuorum || !r.is_disqualified)
      )
      if (quorumEnabled && quorumParticipants.length < minValidParticipants) continue

      const timedResults = results
        .filter((r) => !r.is_sparing && !r.is_dns && !r.is_disqualified)
        .map((r) => ({
          row: r,
          centis: parseSwimTimeToCentiseconds(r.finish_time),
        }))
        .filter((x): x is { row: MedalResultRow; centis: number } => x.centis !== null)
        .sort((a, b) => a.centis - b.centis)

      let prevCentis: number | null = null
      let currentRank = 0

      for (let pos = 0; pos < timedResults.length; pos++) {
        const entry = timedResults[pos]
        if (prevCentis === null || entry.centis !== prevCentis) {
          currentRank = pos + 1
          prevCentis = entry.centis
        }
        if (currentRank > 3) break

        const medalType = MEDAL_BY_RANK[currentRank]
        if (!medalType) continue

        const p = mapRaceResultParticipant(entry.row)
        const inst = normalizeInstitutionName(p.institution) || 'Unknown'

        if (!bestInstitution[jenjang][inst]) {
          bestInstitution[jenjang][inst] = {
            name: inst,
            emas: 0,
            silver: 0,
            perunggu: 0,
            total: 0,
          }
        }
        bestInstitution[jenjang][inst][medalType]++
        bestInstitution[jenjang][inst].total++

        if (!isEstafet && p.athlete_id) {
          const gender = p.gender === 'MALE' ? 'MALE' : 'FEMALE'
          if (!bestSwimmer[jenjang][gender][p.athlete_id]) {
            bestSwimmer[jenjang][gender][p.athlete_id] = {
              name: toTitleCase(p.athlete_name),
              institution: inst,
              emas: 0,
              silver: 0,
              perunggu: 0,
              total: 0,
            }
          }
          bestSwimmer[jenjang][gender][p.athlete_id][medalType]++
          bestSwimmer[jenjang][gender][p.athlete_id].total++
        }
      }
    }
  }

  return { bestSwimmer, bestInstitution }
}

/**
 * Official medal comparator: Gold DESC -> Silver DESC -> Bronze DESC -> Name ASC.
 * Never prioritizes total medals over gold/silver/bronze.
 */
export function compareMedalEntries(
  a: Pick<InstitutionMedalEntry, 'name' | 'emas' | 'silver' | 'perunggu'>,
  b: Pick<InstitutionMedalEntry, 'name' | 'emas' | 'silver' | 'perunggu'>
): number {
  if (b.emas !== a.emas) return b.emas - a.emas
  if (b.silver !== a.silver) return b.silver - a.silver
  if (b.perunggu !== a.perunggu) return b.perunggu - a.perunggu
  return a.name.localeCompare(b.name, 'id-ID')
}

/**
 * Assigns standard competition standings rank (1, 1, 3) on medal counts (Gold, Silver, Bronze).
 */
export function assignStandingsRanks<
  T extends Pick<InstitutionMedalEntry, 'name' | 'emas' | 'silver' | 'perunggu'>
>(entries: readonly T[]): Array<T & { rank: number }> {
  const sorted = [...entries].sort(compareMedalEntries)
  let prevKey: string | null = null
  let currentRank = 0
  return sorted.map((entry, idx) => {
    const key = `${entry.emas}:${entry.silver}:${entry.perunggu}`
    if (key !== prevKey) {
      currentRank = idx + 1
      prevKey = key
    }
    return { ...entry, rank: currentRank }
  })
}

function formatEventDisplayName(category: MedalCategoryInput): string {
  const cleanedName = category.name
    .replace(/\s*\((SMA|PERGURUAN TINGGI|PERGURUAN_TINGGI)\)\s*/gi, '')
    .trim()
  if (category.distance_meters && !cleanedName.toLowerCase().includes(`${category.distance_meters}m`) && !cleanedName.toLowerCase().includes(`${category.distance_meters} m`)) {
    const genderLabel =
      category.gender === 'MALE'
        ? 'Putra'
        : category.gender === 'FEMALE'
        ? 'Putri'
        : category.gender === 'MIXED'
        ? 'Campuran'
        : ''
    return `${category.distance_meters} Meter ${category.stroke}${genderLabel ? ` ${genderLabel}` : ''}`.trim()
  }
  return cleanedName
}

/**
 * Shared single-source-of-truth standings engine for Website Klasemen, Side Drawer,
 * and Buku Hasil PDF. Uses the exact same deduplication, centisecond parsing,
 * sparing/DNS/DQ exclusion, and standard competition (1, 1, 3) ranking rules as
 * `computeMedalTally`.
 */
export function computeDetailedStandings(
  categories: readonly MedalCategoryInput[],
  options: MedalTallyOptions = {}
): DetailedStandingsResult {
  const quorumEnabled = options.quorumEnabled ?? true
  const minValidParticipants = options.minValidParticipants ?? 4
  const includeDqInQuorum = options.includeDqInQuorum ?? true

  const instOverallMap = new Map<
    string,
    {
      name: string
      emas: number
      silver: number
      perunggu: number
      total: number
      individualMedals: { emas: number; silver: number; perunggu: number; total: number }
      relayMedals: { emas: number; silver: number; perunggu: number; total: number }
      jenjangSet: Set<'SMA' | 'PERGURUAN TINGGI'>
    }
  >()

  const instByJenjangMap: Record<
    'SMA' | 'PERGURUAN TINGGI',
    Map<
      string,
      {
        name: string
        emas: number
        silver: number
        perunggu: number
        total: number
        individualMedals: { emas: number; silver: number; perunggu: number; total: number }
        relayMedals: { emas: number; silver: number; perunggu: number; total: number }
      }
    >
  > = {
    SMA: new Map(),
    'PERGURUAN TINGGI': new Map(),
  }

  const individualMap = new Map<
    string,
    {
      athleteId: string
      name: string
      institution: string
      jenjang: 'SMA' | 'PERGURUAN TINGGI'
      gender: 'MALE' | 'FEMALE'
      emas: number
      silver: number
      perunggu: number
      total: number
      achievements: IndividualMedalAchievement[]
    }
  >()

  const relayMap = new Map<
    string,
    {
      name: string
      jenjangSet: Set<'SMA' | 'PERGURUAN TINGGI'>
      emas: number
      silver: number
      perunggu: number
      total: number
      events: RelayMedalAchievement[]
    }
  >()

  const contingentMap = new Map<
    string,
    {
      institution: string
      jenjangSet: Set<'SMA' | 'PERGURUAN TINGGI'>
      emas: number
      silver: number
      perunggu: number
      total: number
      individual: {
        emas: IndividualMedalAchievement[]
        silver: IndividualMedalAchievement[]
        perunggu: IndividualMedalAchievement[]
      }
      relay: {
        emas: RelayMedalAchievement[]
        silver: RelayMedalAchievement[]
        perunggu: RelayMedalAchievement[]
      }
    }
  >()

  const ensureContingent = (inst: string, jenjang: 'SMA' | 'PERGURUAN TINGGI') => {
    let c = contingentMap.get(inst)
    if (!c) {
      c = {
        institution: inst,
        jenjangSet: new Set(),
        emas: 0,
        silver: 0,
        perunggu: 0,
        total: 0,
        individual: { emas: [], silver: [], perunggu: [] },
        relay: { emas: [], silver: [], perunggu: [] },
      }
      contingentMap.set(inst, c)
    }
    c.jenjangSet.add(jenjang)
    return c
  }

  for (const category of categories) {
    const isEstafet = isEstafetCategory(category.stroke, category.name)

    // Collect ALL athlete names per relay team key BEFORE deduplication so legacy
    // 4-row estafet lanes always preserve every swimmer's name (never collapsing to 1 name).
    const relayMembersByKey = new Map<string, string[]>()
    if (isEstafet) {
      for (const rawRow of category.results) {
        const key = getParticipantDedupeKey(rawRow, true)
        const p = mapRaceResultParticipant(rawRow)
        const list = relayMembersByKey.get(key) ?? []
        const namesToAdd =
          p.relay_members && p.relay_members.length > 0
            ? p.relay_members.map((m) => toTitleCase(m.full_name))
            : [toTitleCase(p.athlete_name)]
        for (const n of namesToAdd) {
          if (n && n !== '-' && !list.includes(n)) {
            list.push(n)
          }
        }
        relayMembersByKey.set(key, list)
      }
    }

    const dedupedResults = deduplicateParticipantResults(category.results, isEstafet)
    const eventName = formatEventDisplayName(category)

    const jenjangMap = new Map<'SMA' | 'PERGURUAN TINGGI', MedalResultRow[]>()
    for (const r of dedupedResults) {
      const p = mapRaceResultParticipant(r)
      const jenjang = normalizeJenjangGroup(p.institution_type)
      if (jenjang !== 'SMA' && jenjang !== 'PERGURUAN TINGGI') continue
      const list = jenjangMap.get(jenjang) ?? []
      list.push(r)
      jenjangMap.set(jenjang, list)
    }

    for (const [jenjang, results] of jenjangMap.entries()) {
      const quorumParticipants = results.filter(
        (r) => !r.is_sparing && !r.is_dns && (includeDqInQuorum || !r.is_disqualified)
      )
      if (quorumEnabled && quorumParticipants.length < minValidParticipants) continue

      const timedResults = results
        .filter((r) => !r.is_sparing && !r.is_dns && !r.is_disqualified)
        .map((r) => ({
          row: r,
          centis: parseSwimTimeToCentiseconds(r.finish_time),
        }))
        .filter((x): x is { row: MedalResultRow; centis: number } => x.centis !== null)
        .sort((a, b) => a.centis - b.centis)

      let prevCentis: number | null = null
      let currentRank = 0

      for (let pos = 0; pos < timedResults.length; pos++) {
        const entry = timedResults[pos]
        if (prevCentis === null || entry.centis !== prevCentis) {
          currentRank = pos + 1
          prevCentis = entry.centis
        }
        if (currentRank > 3) break

        const medalType = MEDAL_BY_RANK[currentRank]
        if (!medalType) continue

        const p = mapRaceResultParticipant(entry.row)
        const inst = normalizeInstitutionName(p.institution) || 'Unknown'
        const finishTime = entry.row.finish_time ?? '-'

        // 1. Institution overall (individual + relay combined, 1 relay team = 1 medal)
        let instOverall = instOverallMap.get(inst)
        if (!instOverall) {
          instOverall = {
            name: inst,
            emas: 0,
            silver: 0,
            perunggu: 0,
            total: 0,
            individualMedals: { emas: 0, silver: 0, perunggu: 0, total: 0 },
            relayMedals: { emas: 0, silver: 0, perunggu: 0, total: 0 },
            jenjangSet: new Set(),
          }
          instOverallMap.set(inst, instOverall)
        }
        instOverall.jenjangSet.add(jenjang)
        instOverall[medalType]++
        instOverall.total++
        if (isEstafet) {
          instOverall.relayMedals[medalType]++
          instOverall.relayMedals.total++
        } else {
          instOverall.individualMedals[medalType]++
          instOverall.individualMedals.total++
        }

        // 2. Institution per jenjang
        const jMap = instByJenjangMap[jenjang]
        let instJenjang = jMap.get(inst)
        if (!instJenjang) {
          instJenjang = {
            name: inst,
            emas: 0,
            silver: 0,
            perunggu: 0,
            total: 0,
            individualMedals: { emas: 0, silver: 0, perunggu: 0, total: 0 },
            relayMedals: { emas: 0, silver: 0, perunggu: 0, total: 0 },
          }
          jMap.set(inst, instJenjang)
        }
        instJenjang[medalType]++
        instJenjang.total++
        if (isEstafet) {
          instJenjang.relayMedals[medalType]++
          instJenjang.relayMedals.total++
        } else {
          instJenjang.individualMedals[medalType]++
          instJenjang.individualMedals.total++
        }

        // 3. Contingent detail (side drawer)
        const contingent = ensureContingent(inst, jenjang)
        contingent[medalType]++
        contingent.total++

        if (isEstafet) {
          // Relay standings & detail (1 team = 1 medal; keep all 4 athlete names)
          const dedupeKey = getParticipantDedupeKey(entry.row, true)
          const collectedNames = relayMembersByKey.get(dedupeKey)
          const memberNames =
            collectedNames && collectedNames.length > 0
              ? collectedNames
              : p.relay_members && p.relay_members.length > 0
              ? p.relay_members.map((m) => toTitleCase(m.full_name))
              : [toTitleCase(p.athlete_name)]
          const relayAchievement: RelayMedalAchievement = {
            categoryId: category.id,
            eventNumber: category.event_number ?? null,
            eventName,
            medal: medalType,
            teamName: p.team_name || inst,
            institution: inst,
            jenjang,
            finishTime,
            members: memberNames,
          }
          contingent.relay[medalType].push(relayAchievement)

          let relayEntry = relayMap.get(inst)
          if (!relayEntry) {
            relayEntry = {
              name: inst,
              jenjangSet: new Set(),
              emas: 0,
              silver: 0,
              perunggu: 0,
              total: 0,
              events: [],
            }
            relayMap.set(inst, relayEntry)
          }
          relayEntry.jenjangSet.add(jenjang)
          relayEntry[medalType]++
          relayEntry.total++
          relayEntry.events.push(relayAchievement)
        } else if (p.athlete_id) {
          // Individual standings & detail (strictly excludes relay)
          const gender: 'MALE' | 'FEMALE' = p.gender === 'FEMALE' ? 'FEMALE' : 'MALE'
          const athleteName = toTitleCase(p.athlete_name)
          const indAchievement: IndividualMedalAchievement = {
            categoryId: category.id,
            eventNumber: category.event_number ?? null,
            eventName,
            medal: medalType,
            athleteId: p.athlete_id,
            athleteName,
            institution: inst,
            jenjang,
            gender,
            finishTime,
          }
          contingent.individual[medalType].push(indAchievement)

          let indEntry = individualMap.get(p.athlete_id)
          if (!indEntry) {
            indEntry = {
              athleteId: p.athlete_id,
              name: athleteName,
              institution: inst,
              jenjang,
              gender,
              emas: 0,
              silver: 0,
              perunggu: 0,
              total: 0,
              achievements: [],
            }
            individualMap.set(p.athlete_id, indEntry)
          }
          indEntry[medalType]++
          indEntry.total++
          indEntry.achievements.push(indAchievement)
        }
      }
    }
  }

  const institutions: RankedInstitutionRow[] = assignStandingsRanks(
    Array.from(instOverallMap.values()).map((item) => ({
      name: item.name,
      emas: item.emas,
      silver: item.silver,
      perunggu: item.perunggu,
      total: item.total,
      jenjang:
        item.jenjangSet.size === 1
          ? Array.from(item.jenjangSet)[0]
          : ('ALL' as const),
      individualMedals: item.individualMedals,
      relayMedals: item.relayMedals,
    }))
  )

  const institutionsByJenjang: DetailedStandingsResult['institutionsByJenjang'] = {
    SMA: assignStandingsRanks(
      Array.from(instByJenjangMap.SMA.values()).map((item) => ({
        ...item,
        jenjang: 'SMA' as const,
      }))
    ),
    'PERGURUAN TINGGI': assignStandingsRanks(
      Array.from(instByJenjangMap['PERGURUAN TINGGI'].values()).map((item) => ({
        ...item,
        jenjang: 'PERGURUAN TINGGI' as const,
      }))
    ),
  }

  const individuals: RankedIndividualRow[] = assignStandingsRanks(
    Array.from(individualMap.values())
  )

  const relays: RankedRelayRow[] = assignStandingsRanks(
    Array.from(relayMap.values()).map((item) => ({
      name: item.name,
      emas: item.emas,
      silver: item.silver,
      perunggu: item.perunggu,
      total: item.total,
      jenjang:
        item.jenjangSet.size === 1
          ? Array.from(item.jenjangSet)[0]
          : ('ALL' as const),
      events: item.events,
    }))
  )

  const rankByInst = new Map(institutions.map((i) => [i.name, i.rank]))
  const contingents: Record<string, ContingentDetail> = {}
  for (const [inst, c] of contingentMap.entries()) {
    contingents[inst] = {
      institution: c.institution,
      jenjangList: Array.from(c.jenjangSet),
      rank: rankByInst.get(inst) ?? 0,
      emas: c.emas,
      silver: c.silver,
      perunggu: c.perunggu,
      total: c.total,
      individual: c.individual,
      relay: c.relay,
    }
  }

  return {
    institutions,
    institutionsByJenjang,
    individuals,
    relays,
    contingents,
  }
}
