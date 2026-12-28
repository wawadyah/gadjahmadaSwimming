import { assignStandingsRanks, type DetailedStandingsResult } from '@/lib/medalTally'
import type { CompetitionRules } from '@/lib/competitionRules'

/**
 * Builds deterministic AOA (Array-of-Arrays) matrix for Admin Excel standings export
 * strictly from the server-computed `DetailedStandingsResult` snapshot.
 * Zero client-side medal recalculation or alternative quorum logic.
 */
export function buildStandingsExcelRows(
  standings: DetailedStandingsResult,
  options?: {
    rules?: Pick<
      CompetitionRules,
      'quorum_enabled' | 'quorum_min_participants' | 'include_dq_in_quorum'
    >
    generatedAt?: string
  }
): (string | number)[][] {
  const wsData: (string | number)[][] = []

  wsData.push(['REKAP KLASEMEN RESMI — GADJAH MADA SWIMMING CHAMPIONSHIP 2026'])
  if (options?.generatedAt) {
    wsData.push(['Snapshot Dibuat', options.generatedAt])
  }
  if (options?.rules) {
    const r = options.rules
    wsData.push([
      'Aturan Kuorum',
      r.quorum_enabled
        ? `Aktif (Min. ${r.quorum_min_participants} peserta, DQ ${r.include_dq_in_quorum ? 'dihitung' : 'tidak dihitung'})`
        : 'Nonaktif',
    ])
  }
  wsData.push([])

  const appendInstitutionSection = (
    title: string,
    rows: DetailedStandingsResult['institutions']
  ) => {
    wsData.push([title.toUpperCase()])
    wsData.push(['Peringkat', 'Nama Sekolah / Institusi', 'Medali Emas', 'Perak', 'Perunggu', 'Total'])
    for (const r of rows) {
      wsData.push([r.rank, r.name, r.emas, r.silver, r.perunggu, r.total])
    }
    wsData.push([])
    wsData.push([])
  }

  const appendIndividualSection = (
    title: string,
    jenjang: 'SMA' | 'PERGURUAN TINGGI',
    gender: 'MALE' | 'FEMALE'
  ) => {
    const filtered = standings.individuals.filter(
      (x) => x.jenjang === jenjang && x.gender === gender
    )
    wsData.push([title.toUpperCase()])
    wsData.push(['Peringkat', 'Nama Atlet', 'Institusi', 'Medali Emas', 'Perak', 'Perunggu', 'Total'])
    let prevKey: string | null = null
    let currentRank = 0
    filtered.forEach((r, idx) => {
      const key = `${r.emas}:${r.silver}:${r.perunggu}`
      if (key !== prevKey) {
        currentRank = idx + 1
        prevKey = key
      }
      wsData.push([currentRank, r.name, r.institution, r.emas, r.silver, r.perunggu, r.total])
    })
    wsData.push([])
    wsData.push([])
  }

  appendIndividualSection('Perenang Terbaik SMA Putra', 'SMA', 'MALE')
  appendIndividualSection('Perenang Terbaik SMA Putri', 'SMA', 'FEMALE')
  appendIndividualSection('Perenang Terbaik Perguruan Tinggi Putra', 'PERGURUAN TINGGI', 'MALE')
  appendIndividualSection('Perenang Terbaik Perguruan Tinggi Putri', 'PERGURUAN TINGGI', 'FEMALE')
  appendInstitutionSection('Institusi Terbaik SMA', standings.institutionsByJenjang.SMA)
  appendInstitutionSection(
    'Institusi Terbaik Perguruan Tinggi',
    standings.institutionsByJenjang['PERGURUAN TINGGI']
  )

  const appendRelaySection = (title: string, jenjang: 'SMA' | 'PERGURUAN TINGGI') => {
    const scoped = standings.relays
      .map((r) => {
        const evs = r.events.filter((e) => e.jenjang === jenjang)
        if (evs.length === 0) return null
        const emas = evs.filter((e) => e.medal === 'emas').length
        const silver = evs.filter((e) => e.medal === 'silver').length
        const perunggu = evs.filter((e) => e.medal === 'perunggu').length
        return { ...r, emas, silver, perunggu, total: emas + silver + perunggu }
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
    const ranked = assignStandingsRanks(scoped)
    wsData.push([title.toUpperCase()])
    wsData.push(['Peringkat', 'Kontingen', 'Medali Emas', 'Perak', 'Perunggu', 'Total'])
    for (const r of ranked) {
      wsData.push([r.rank, r.name, r.emas, r.silver, r.perunggu, r.total])
    }
    wsData.push([])
    wsData.push([])
  }

  appendRelaySection('Klasemen Estafet SMA (1 Tim = 1 Medali)', 'SMA')
  appendRelaySection('Klasemen Estafet Perguruan Tinggi (1 Tim = 1 Medali)', 'PERGURUAN TINGGI')

  return wsData
}
