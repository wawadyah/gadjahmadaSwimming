'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { TableSkeleton, ProgressIndicator } from '@/components/ui/loading'
import {
  assignStandingsRanks,
  type ContingentDetail,
  type DetailedStandingsResult,
  type RankedIndividualRow,
  type RankedRelayRow,
} from '@/lib/medalTally'
import {
  ContingentDetailDrawer,
  type StandingsDrawerSelection,
} from './ContingentDetailDrawer'

type StandingsSubTab = 'INSTANSI' | 'INDIVIDU' | 'ESTAFET'
type JenjangTab = 'SMA' | 'PERGURUAN TINGGI'
type GenderFilter = 'ALL' | 'MALE' | 'FEMALE'

interface StandingsApiResponse {
  lastUpdated: string
  finalizedCategoriesCount: number
  totalCategoriesCount: number
  snapshotHash: string
  standings: DetailedStandingsResult
}

interface KlasemenPanelProps {
  defaultTab?: StandingsSubTab
  canForceRefresh?: boolean
  snapshotOverride?: {
    lastUpdated: string
    finalizedCategoriesCount: number
    totalCategoriesCount?: number
    standings: DetailedStandingsResult
  } | null
}

function getRankAccentClass(rank: number): string {
  if (rank === 1) return 'bg-[#F59E0B]'
  if (rank === 2) return 'bg-slate-400'
  if (rank === 3) return 'bg-amber-600'
  return 'bg-[#198182]/25'
}

function getRankRowBg(rank: number): string {
  if (rank === 1) return 'bg-[#FFFDF5] hover:bg-[#FEF9E7]'
  if (rank === 2) return 'bg-slate-50/70 hover:bg-slate-100/70'
  if (rank === 3) return 'bg-amber-50/40 hover:bg-amber-50/80'
  return 'bg-white hover:bg-[#F4F9F9]'
}

export function KlasemenPanel({
  defaultTab = 'INSTANSI',
  canForceRefresh = false,
  snapshotOverride = null,
}: KlasemenPanelProps) {
  const isSnapshotMode = Boolean(snapshotOverride)
  const [subTab, setSubTab] = useState<StandingsSubTab>(defaultTab)
  const [selectedJenjang, setSelectedJenjang] = useState<JenjangTab | null>(null)
  const [genderFilter, setGenderFilter] = useState<GenderFilter>('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  const [fetchedPayload, setFetchedPayload] = useState<StandingsApiResponse | null>(null)
  const [loading, setLoading] = useState(!isSnapshotMode)
  const [refreshing, setRefreshing] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const [drawerSelection, setDrawerSelection] =
    useState<StandingsDrawerSelection | null>(null)

  const payload: StandingsApiResponse | null = useMemo(() => {
    if (snapshotOverride) {
      return {
        lastUpdated: snapshotOverride.lastUpdated,
        finalizedCategoriesCount: snapshotOverride.finalizedCategoriesCount,
        totalCategoriesCount:
          snapshotOverride.totalCategoriesCount ?? snapshotOverride.finalizedCategoriesCount,
        snapshotHash: 'published-snapshot',
        standings: snapshotOverride.standings,
      }
    }
    return fetchedPayload
  }, [snapshotOverride, fetchedPayload])

  const fetchStandingsPayload = useCallback(
    async (force = false): Promise<StandingsApiResponse> => {
      const url = force && canForceRefresh ? '/api/standings?refresh=1' : '/api/standings'
      const res = await fetchWithAuth(url, { method: 'GET' })
      if (!res.ok) throw new Error('Gagal memuat data klasemen.')
      const json = await res.json()
      if (!json.success || !json.data) throw new Error('Format data klasemen tidak valid.')
      return json.data as StandingsApiResponse
    },
    [canForceRefresh]
  )

  const handleRefresh = useCallback(async () => {
    if (isSnapshotMode) return
    try {
      setErrorMsg(null)
      setRefreshing(true)
      const data = await fetchStandingsPayload(true)
      setFetchedPayload(data)
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat klasemen.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [fetchStandingsPayload, isSnapshotMode])

  useEffect(() => {
    if (isSnapshotMode) return
    let cancelled = false
    const run = async () => {
      try {
        const data = await fetchStandingsPayload(false)
        if (!cancelled) {
          setErrorMsg(null)
          setFetchedPayload(data)
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat klasemen.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [fetchStandingsPayload, isSnapshotMode])

  const activeJenjang: JenjangTab = useMemo(() => {
    if (selectedJenjang) return selectedJenjang
    if (!payload) return 'SMA'
    const hasSma =
      payload.standings.institutionsByJenjang.SMA.length > 0 ||
      payload.standings.individuals.some((r) => r.jenjang === 'SMA') ||
      payload.standings.relays.some((r) => r.events.some((e) => e.jenjang === 'SMA'))
    if (hasSma) return 'SMA'
    const hasPt =
      payload.standings.institutionsByJenjang['PERGURUAN TINGGI'].length > 0 ||
      payload.standings.individuals.some((r) => r.jenjang === 'PERGURUAN TINGGI') ||
      payload.standings.relays.some((r) =>
        r.events.some((e) => e.jenjang === 'PERGURUAN TINGGI')
      )
    return hasPt ? 'PERGURUAN TINGGI' : 'SMA'
  }, [selectedJenjang, payload])

  const openInstansiDrawer = (institutionName: string) => {
    if (!payload) return
    const instRow = payload.standings.institutionsByJenjang[activeJenjang].find(
      (r) => r.name === institutionName
    )
    const rawContingent = payload.standings.contingents[institutionName]
    const filterInd = (items: ContingentDetail['individual']['emas']) =>
      items.filter((x) => x.jenjang === activeJenjang)
    const filterRel = (items: ContingentDetail['relay']['emas']) =>
      items.filter((x) => x.jenjang === activeJenjang)

    const indEmas = rawContingent ? filterInd(rawContingent.individual.emas) : []
    const indSilver = rawContingent ? filterInd(rawContingent.individual.silver) : []
    const indPerunggu = rawContingent ? filterInd(rawContingent.individual.perunggu) : []
    const relEmas = rawContingent ? filterRel(rawContingent.relay.emas) : []
    const relSilver = rawContingent ? filterRel(rawContingent.relay.silver) : []
    const relPerunggu = rawContingent ? filterRel(rawContingent.relay.perunggu) : []

    const emas = instRow?.emas ?? indEmas.length + relEmas.length
    const silver = instRow?.silver ?? indSilver.length + relSilver.length
    const perunggu = instRow?.perunggu ?? indPerunggu.length + relPerunggu.length

    const contingent: ContingentDetail = {
      institution: institutionName,
      jenjangList: [activeJenjang],
      rank: instRow?.rank ?? 0,
      emas,
      silver,
      perunggu,
      total: emas + silver + perunggu,
      individual: { emas: indEmas, silver: indSilver, perunggu: indPerunggu },
      relay: { emas: relEmas, silver: relSilver, perunggu: relPerunggu },
    }
    setDrawerSelection({ mode: 'INSTANSI', contingent })
  }

  const openIndividuDrawer = (athlete: RankedIndividualRow) => {
    setDrawerSelection({ mode: 'INDIVIDU', athlete })
  }

  const openEstafetDrawer = (relay: RankedRelayRow) => {
    setDrawerSelection({ mode: 'ESTAFET', relay })
  }

  const q = searchQuery.trim().toLowerCase()

  const filteredInstitutions = useMemo(() => {
    if (!payload) return []
    const source = payload.standings.institutionsByJenjang[activeJenjang]
    if (!q) return source
    return source.filter((row) => row.name.toLowerCase().includes(q))
  }, [payload, activeJenjang, q])

  const filteredIndividuals = useMemo(() => {
    if (!payload) return []
    // Rank strictly within the selected Jenjang (+ gender filter if chosen) BEFORE search filtering
    const scoped = payload.standings.individuals.filter((row) => {
      if (row.jenjang !== activeJenjang) return false
      if (genderFilter !== 'ALL' && row.gender !== genderFilter) return false
      return true
    })
    const reranked = assignStandingsRanks(scoped)
    if (!q) return reranked
    return reranked.filter(
      (row) =>
        row.name.toLowerCase().includes(q) ||
        row.institution.toLowerCase().includes(q)
    )
  }, [payload, activeJenjang, genderFilter, q])

  const filteredRelays = useMemo(() => {
    if (!payload) return []
    // Filter relay events strictly to activeJenjang and recompute jenjang-scoped relay ranks
    const scoped: RankedRelayRow[] = []
    for (const row of payload.standings.relays) {
      const jenjangEvents = row.events.filter((ev) => ev.jenjang === activeJenjang)
      if (jenjangEvents.length === 0) continue
      const emas = jenjangEvents.filter((e) => e.medal === 'emas').length
      const silver = jenjangEvents.filter((e) => e.medal === 'silver').length
      const perunggu = jenjangEvents.filter((e) => e.medal === 'perunggu').length
      scoped.push({
        ...row,
        jenjang: activeJenjang,
        emas,
        silver,
        perunggu,
        total: emas + silver + perunggu,
        events: jenjangEvents,
      })
    }
    const reranked = assignStandingsRanks(scoped)
    if (!q) return reranked
    return reranked.filter((row) => {
      const matchInst = row.name.toLowerCase().includes(q)
      const matchEventOrMember = row.events.some(
        (ev) =>
          ev.eventName.toLowerCase().includes(q) ||
          ev.members.some((m) => m.toLowerCase().includes(q))
      )
      return matchInst || matchEventOrMember
    })
  }, [payload, activeJenjang, q])

  const formattedUpdated = payload?.lastUpdated
    ? new Date(payload.lastUpdated).toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null

  return (
    <div className="flex flex-col gap-5">
      {/* Header & Rule Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#124747] tracking-tight">
            Klasemen Perolehan Medali
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Peringkat resmi mengikuti urutan <span className="font-bold text-gray-700">Emas → Perak → Perunggu</span> dari hasil yang telah difinalisasi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {payload && (
            <span className="text-[11px] font-semibold text-[#198182] bg-[#E6F3F3] px-3 py-1.5 rounded-lg tabular-nums">
              {payload.finalizedCategoriesCount}/{payload.totalCategoriesCount} Nomor Final
            </span>
          )}
          {formattedUpdated && (
            <span className="text-[11px] text-gray-500 font-medium tabular-nums">
              Diperbarui: {formattedUpdated}
            </span>
          )}
          {!isSnapshotMode && (
            <button
              type="button"
              onClick={() => handleRefresh()}
              disabled={loading || refreshing}
              className="h-9 px-3 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-700 hover:border-[#198182] hover:text-[#198182] inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Icon
                icon="mdi:refresh"
                className={`text-base ${refreshing ? 'animate-spin motion-reduce:animate-none' : ''}`}
              />
              <span>Muat Ulang</span>
            </button>
          )}
        </div>
      </div>

      {/* Jenjang Switcher (SMA & Perguruan Tinggi Terpisah) + Subtabs + Filter Bar */}
      <div className="flex flex-col gap-3 border-b border-gray-100 pb-4">
        {/* Baris 1: Pemisah Jenjang SMA vs Perguruan Tinggi */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Jenjang klasemen"
            className="inline-flex items-center gap-1.5 bg-[#E6F3F3]/70 p-1 rounded-xl border border-[#b2dddd]/60 w-fit"
          >
            {(
              [
                {
                  key: 'SMA' as const,
                  label: 'SMA',
                  count: payload?.standings.institutionsByJenjang.SMA.length ?? 0,
                },
                {
                  key: 'PERGURUAN TINGGI' as const,
                  label: 'Perguruan Tinggi',
                  count:
                    payload?.standings.institutionsByJenjang['PERGURUAN TINGGI'].length ?? 0,
                },
              ] as const
            ).map((j) => (
              <button
                key={j.key}
                type="button"
                role="tab"
                aria-selected={activeJenjang === j.key}
                onClick={() => {
                  setSelectedJenjang(j.key)
                  setDrawerSelection(null)
                }}
                className={`h-9 px-4 rounded-lg text-xs font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                  activeJenjang === j.key
                    ? 'bg-[#124747] text-white shadow-xs'
                    : 'text-[#124747] hover:bg-white/80'
                }`}
              >
                <span>{j.label}</span>
                {payload && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full tabular-nums ${
                      activeJenjang === j.key
                        ? 'bg-white/20 text-white'
                        : 'bg-white text-[#198182]'
                    }`}
                  >
                    {j.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          <span className="text-[11px] font-semibold text-gray-500">
            Menampilkan klasemen khusus jenjang{' '}
            <strong className="text-[#124747]">
              {activeJenjang === 'PERGURUAN TINGGI' ? 'Perguruan Tinggi' : 'SMA'}
            </strong>
          </span>
        </div>

        {/* Baris 2: Subtabs Instansi / Individu / Estafet + Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Kategori klasemen"
            className="inline-flex items-center gap-1.5 bg-[#F4F9F9] p-1 rounded-xl border border-gray-200/80 w-fit"
          >
            {(
              [
                { key: 'INSTANSI', label: 'Instansi', icon: 'mdi:school-outline' },
                { key: 'INDIVIDU', label: 'Individu', icon: 'mdi:swim' },
                { key: 'ESTAFET', label: 'Estafet', icon: 'mdi:account-group-outline' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={subTab === tab.key}
                onClick={() => setSubTab(tab.key)}
                className={`h-9 px-3.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  subTab === tab.key
                    ? 'bg-[#198182] text-white'
                    : 'text-gray-600 hover:text-[#124747] hover:bg-white/80'
                }`}
              >
                <Icon icon={tab.icon} className="text-sm" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-1 lg:justify-end">
            <div className="relative flex-1 sm:flex-initial sm:w-64">
              <Icon
                icon="mdi:magnify"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg pointer-events-none"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  subTab === 'INDIVIDU'
                    ? 'Cari atlet atau kontingen...'
                    : 'Cari kontingen...'
                }
                className="w-full h-10 pl-9 pr-3 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder:text-gray-400 bg-white focus:outline-none focus:border-[#198182]"
              />
            </div>

            {subTab === 'INDIVIDU' && (
              <select
                aria-label="Filter gender"
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value as GenderFilter)}
                className="h-10 px-3 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 bg-white focus:outline-none focus:border-[#198182] cursor-pointer"
              >
                <option value="ALL">Semua Gender</option>
                <option value="MALE">Putra</option>
                <option value="FEMALE">Putri</option>
              </select>
            )}
          </div>
        </div>
      </div>

      {refreshing && <ProgressIndicator label="Memperbarui klasemen..." />}

      {errorMsg && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-4 py-3 rounded-xl flex items-center justify-between gap-3"
        >
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => handleRefresh()}
            className="underline font-bold cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Content */}
      {loading && !payload ? (
        <TableSkeleton rows={6} columns={6} label="Memuat klasemen medali..." />
      ) : subTab === 'INSTANSI' ? (
        filteredInstitutions.length === 0 ? (
          <div className="py-12 text-center text-gray-400 flex flex-col items-center gap-2">
            <Icon icon="mdi:trophy-outline" className="text-4xl text-gray-300" />
            <p className="text-xs font-semibold text-gray-500">
              Belum ada klasemen instansi dari hasil final pada filter ini.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {/* Header Grid */}
            <div className="grid grid-cols-[2.75rem_minmax(0,1fr)_8.5rem_3.25rem_1.75rem] md:grid-cols-[4rem_minmax(0,1fr)_13.5rem_4.5rem_2.25rem] items-center gap-2 px-3 md:px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-gray-500">
              <span className="text-center">Rank</span>
              <span>Kontingen</span>
              <div className="grid grid-cols-3 text-center">
                <span className="text-[#B45309]">Emas</span>
                <span className="text-slate-600">Perak</span>
                <span className="text-amber-700">Perunggu</span>
              </div>
              <span className="text-center">Total</span>
              <span aria-hidden="true" />
            </div>

            {filteredInstitutions.map((row) => (
              <button
                key={`${row.jenjang}-${row.name}`}
                type="button"
                onClick={() => openInstansiDrawer(row.name)}
                className={`relative w-full text-left grid grid-cols-[2.75rem_minmax(0,1fr)_8.5rem_3.25rem_1.75rem] md:grid-cols-[4rem_minmax(0,1fr)_13.5rem_4.5rem_2.25rem] items-center gap-2 overflow-hidden rounded-xl border border-gray-100 py-3.5 pl-4 pr-3 md:px-4 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#198182] ${getRankRowBg(
                  row.rank
                )}`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 w-1.5 md:w-2 ${getRankAccentClass(row.rank)}`}
                />
                <span className="text-center text-xs md:text-sm font-extrabold text-[#124747] tabular-nums">
                  {String(row.rank).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <p className="text-xs md:text-sm font-extrabold text-gray-900 truncate">
                    {row.name}
                  </p>
                  <p className="text-[10px] text-gray-500 mt-0.5 tabular-nums">
                    Individu {row.individualMedals.total} · Estafet {row.relayMedals.total}
                  </p>
                </div>
                <div className="grid grid-cols-3 text-center text-xs md:text-sm font-bold tabular-nums">
                  <span className="text-[#B45309]">{row.emas}</span>
                  <span className="text-slate-600">{row.silver}</span>
                  <span className="text-amber-700">{row.perunggu}</span>
                </div>
                <span className="text-center text-xs md:text-sm font-extrabold text-[#198182] tabular-nums">
                  {row.total}
                </span>
                <span className="flex items-center justify-center text-[#198182]">
                  <Icon icon="mdi:chevron-right" className="text-lg" />
                </span>
              </button>
            ))}
          </div>
        )
      ) : subTab === 'INDIVIDU' ? (
        filteredIndividuals.length === 0 ? (
          <div className="py-12 text-center text-gray-400 flex flex-col items-center gap-2">
            <Icon icon="mdi:swim" className="text-4xl text-gray-300" />
            <p className="text-xs font-semibold text-gray-500">
              Belum ada perolehan medali individu pada filter ini.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <div className="grid grid-cols-[2.75rem_minmax(0,1fr)_8.5rem_3.25rem_1.75rem] md:grid-cols-[4rem_minmax(0,1fr)_13.5rem_4.5rem_2.25rem] items-center gap-2 px-3 md:px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-gray-500">
              <span className="text-center">Rank</span>
              <span>Atlet & Kontingen</span>
              <div className="grid grid-cols-3 text-center">
                <span className="text-[#B45309]">Emas</span>
                <span className="text-slate-600">Perak</span>
                <span className="text-amber-700">Perunggu</span>
              </div>
              <span className="text-center">Total</span>
              <span aria-hidden="true" />
            </div>

            {filteredIndividuals.map((row) => (
              <button
                key={row.athleteId}
                type="button"
                onClick={() => openIndividuDrawer(row)}
                className={`relative w-full text-left grid grid-cols-[2.75rem_minmax(0,1fr)_8.5rem_3.25rem_1.75rem] md:grid-cols-[4rem_minmax(0,1fr)_13.5rem_4.5rem_2.25rem] items-center gap-2 overflow-hidden rounded-xl border border-gray-100 py-3.5 pl-4 pr-3 md:px-4 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#198182] ${getRankRowBg(
                  row.rank
                )}`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 w-1.5 md:w-2 ${getRankAccentClass(row.rank)}`}
                />
                <span className="text-center text-xs md:text-sm font-extrabold text-[#124747] tabular-nums">
                  {String(row.rank).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <p className="text-xs md:text-sm font-extrabold text-gray-900 truncate">
                    {row.name}
                  </p>
                  <p className="text-[11px] text-[#198182] font-semibold truncate">
                    {row.institution}{' '}
                    <span className="text-gray-400 font-normal">
                      · {row.jenjang === 'PERGURUAN TINGGI' ? 'PT' : 'SMA'} ·{' '}
                      {row.gender === 'MALE' ? 'Putra' : 'Putri'}
                    </span>
                  </p>
                </div>
                <div className="grid grid-cols-3 text-center text-xs md:text-sm font-bold tabular-nums">
                  <span className="text-[#B45309]">{row.emas}</span>
                  <span className="text-slate-600">{row.silver}</span>
                  <span className="text-amber-700">{row.perunggu}</span>
                </div>
                <span className="text-center text-xs md:text-sm font-extrabold text-[#198182] tabular-nums">
                  {row.total}
                </span>
                <span className="flex items-center justify-center text-[#198182]">
                  <Icon icon="mdi:chevron-right" className="text-lg" />
                </span>
              </button>
            ))}
          </div>
        )
      ) : filteredRelays.length === 0 ? (
        <div className="py-12 text-center text-gray-400 flex flex-col items-center gap-2">
          <Icon icon="mdi:account-group-outline" className="text-4xl text-gray-300" />
          <p className="text-xs font-semibold text-gray-500">
            Belum ada perolehan medali estafet pada filter ini.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-[2.75rem_minmax(0,1fr)_8.5rem_3.25rem_1.75rem] md:grid-cols-[4rem_minmax(0,1fr)_13.5rem_4.5rem_2.25rem] items-center gap-2 px-3 md:px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-gray-500">
            <span className="text-center">Rank</span>
            <span>Kontingen & Nomor Estafet</span>
            <div className="grid grid-cols-3 text-center">
              <span className="text-[#B45309]">Emas</span>
              <span className="text-slate-600">Perak</span>
              <span className="text-amber-700">Perunggu</span>
            </div>
            <span className="text-center">Total</span>
            <span aria-hidden="true" />
          </div>

          {filteredRelays.map((row) => (
            <button
              key={row.name}
              type="button"
              onClick={() => openEstafetDrawer(row)}
              className={`relative w-full text-left flex flex-col gap-2.5 overflow-hidden rounded-xl border border-gray-100 py-3.5 pl-4 pr-3 md:px-4 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#198182] ${getRankRowBg(
                row.rank
              )}`}
            >
              <span
                aria-hidden="true"
                className={`absolute inset-y-0 left-0 w-1.5 md:w-2 ${getRankAccentClass(row.rank)}`}
              />
              <div className="grid grid-cols-[2.75rem_minmax(0,1fr)_8.5rem_3.25rem_1.75rem] md:grid-cols-[4rem_minmax(0,1fr)_13.5rem_4.5rem_2.25rem] items-center gap-2 w-full">
                <span className="text-center text-xs md:text-sm font-extrabold text-[#124747] tabular-nums">
                  {String(row.rank).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <p className="text-xs md:text-sm font-extrabold text-gray-900 truncate">
                    {row.name}
                  </p>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    {row.events.length} medali nomor estafet · klik untuk rincian anggota
                  </p>
                </div>
                <div className="grid grid-cols-3 text-center text-xs md:text-sm font-bold tabular-nums">
                  <span className="text-[#B45309]">{row.emas}</span>
                  <span className="text-slate-600">{row.silver}</span>
                  <span className="text-amber-700">{row.perunggu}</span>
                </div>
                <span className="text-center text-xs md:text-sm font-extrabold text-[#198182] tabular-nums">
                  {row.total}
                </span>
                <span className="flex items-center justify-center text-[#198182]">
                  <Icon icon="mdi:chevron-right" className="text-lg" />
                </span>
              </div>

              {/* Ringkasan Nomor Estafet & Anggota */}
              <div className="pl-11 md:pl-16 flex flex-wrap gap-1.5">
                {row.events.map((ev, idx) => (
                  <span
                    key={`${ev.categoryId}-${idx}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-[10px] font-semibold text-gray-700"
                  >
                    <span
                      className={`font-extrabold ${
                        ev.medal === 'emas'
                          ? 'text-[#B45309]'
                          : ev.medal === 'silver'
                          ? 'text-slate-600'
                          : 'text-amber-700'
                      }`}
                    >
                      {ev.medal === 'emas' ? 'Emas' : ev.medal === 'silver' ? 'Perak' : 'Perunggu'}
                    </span>
                    <span>{ev.eventName}</span>
                    <span className="text-gray-400">({ev.members.join(', ')})</span>
                  </span>
                ))}
              </div>
            </button>
          ))}
        </div>
      )}

      <ContingentDetailDrawer
        open={Boolean(drawerSelection)}
        onOpenChange={(open) => {
          if (!open) setDrawerSelection(null)
        }}
        selection={drawerSelection}
      />
    </div>
  )
}
