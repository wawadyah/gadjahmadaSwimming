'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import SidebarWasit from '@/components/SidebarWasit'
import { BottomSheet } from '@/components/ui/overlays'
import { CardSkeleton, TableSkeleton } from '@/components/ui/loading'
import { notify } from '@/lib/toast'
import { normalizeInstitutionName } from '@/lib/formatInstitution'
import { toTitleCase } from '@/lib/formatName'
import {
  buildRelayTeamDisplayLabels,
  computeRaceRankings,
  deduplicateRelayRows,
  getRelayTeamIdentityKey,
  isRelayCategoryName,
} from '@/lib/ranking'

// ─── Types ────────────────────────────────────────────────────────────────────

interface HeatItem {
  id: string
  heat_number: number
  event_number?: number
  status: 'SCHEDULED' | 'ON_GOING' | 'FINISHED'
  finished_at: string | null
  category: {
    name: string
    stroke: string
    distance_meters: number
    gender: string
  }
  total_heats_in_category: number
  results: LaneResult[]
}

interface LaneResult {
  id: string
  registration_id: string | null
  relay_team_id?: string | null
  team_name?: string | null
  lane_number: number
  finish_time: string | null
  finish_position: number | null
  is_disqualified: boolean
  is_sparing: boolean
  is_dns?: boolean
  disqualification_reason: string | null
  athlete_name: string
  institution: string
  institution_type?: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

/** Durasi protes setelah heat FINISHED: 15 menit */
const PROTEST_WINDOW_MS = 15 * 60 * 1000

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Sisa detik protes dari waktu finished_at */
function protestSecondsLeft(finishedAt: string | null): number {
  if (!finishedAt) return 0
  const elapsed = Date.now() - new Date(finishedAt).getTime()
  return Math.max(0, Math.floor((PROTEST_WINDOW_MS - elapsed) / 1000))
}

function formatCountdown(seconds: number): string {
  const h = Math.floor(seconds / 3600).toString().padStart(2, '0')
  const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${h} : ${m} : ${s}`
}

type CardStatus = 'waiting_verification' | 'published' | 'scheduled' | 'on_going' | 'finished_protest_over'

function resolveCardStatus(heat: HeatItem): CardStatus {
  if (heat.status === 'SCHEDULED') return 'scheduled'
  if (heat.status === 'ON_GOING')  return 'on_going'
  // FINISHED
  const secs = protestSecondsLeft(heat.finished_at)
  if (secs > 0) return 'waiting_verification'
  return 'published'
}

const CARD_STATUS_CONFIG: Record<CardStatus, { text: string; color: string; icon?: string }> = {
  waiting_verification:  { text: 'Menunggu Verifikasi Admin', color: 'text-[#F59E0B] bg-[#FFFBEB]',  icon: 'mdi:clock-outline' },
  published:             { text: 'Data Telah Publish',        color: 'text-[#198182] bg-[#E8F8F0]',  icon: 'mdi:check-circle-outline' },
  scheduled:             { text: 'Belum Dimulai',             color: 'text-gray-400 bg-gray-100',    icon: undefined },
  on_going:              { text: 'Sedang Berjalan',           color: 'text-blue-500 bg-blue-50',     icon: 'mdi:play-circle-outline' },
  finished_protest_over: { text: 'Data Telah Publish',        color: 'text-[#198182] bg-[#E8F8F0]',  icon: 'mdi:check-circle-outline' },
}

// ─── Sub-component: Countdown Timer ──────────────────────────────────────────

function ProtestCountdown({ finishedAt }: { finishedAt: string | null }) {
  const [secs, setSecs] = useState(() => protestSecondsLeft(finishedAt))

  useEffect(() => {
    if (secs <= 0) return
    const interval = setInterval(() => {
      setSecs(protestSecondsLeft(finishedAt))
    }, 1000)
    return () => clearInterval(interval)
  }, [finishedAt, secs])

  if (secs <= 0) return null

  return (
    <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl px-4 py-3.5 flex items-center gap-x-3">
      <Icon icon="mdi:clock-outline" className="text-[#F59E0B] text-2xl flex-shrink-0" />
      <div className="flex flex-col gap-y-0.5">
        <span className="text-xl font-extrabold text-gray-800 font-mono tracking-widest">
          {formatCountdown(secs)}
        </span>
        <span className="text-[10px] text-gray-500 font-medium">
          Waktu tersisa untuk melakukan protes dan kritik terhadap hasil
        </span>
      </div>
    </div>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function WasitLihatDataPage() {
  const router = useRouter()

  const [heats, setHeats]               = useState<HeatItem[]>([])
  const [selectedHeat, setSelectedHeat] = useState<HeatItem | null>(null)
  const [isLoading, setIsLoading]       = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isHeatSheetOpen, setIsHeatSheetOpen] = useState(false)

  // ── Fetch heats ───────────────────────────────────────────────────────────
  const fetchHeats = useCallback(async (options?: { background?: boolean; preserveSelectionId?: string }) => {
    const isBg = options?.background ?? false
    try {
      if (isBg) {
        setIsRefreshing(true)
      } else {
        setIsLoading(true)
      }
      const res = await fetchWithAuth('/api/referee/heats', { method: 'GET' })
      if (res.status === 401) { localStorage.removeItem('token'); router.push('/login'); return }
      if (!res.ok) throw new Error('Gagal memuat daftar heat')

      const data = await res.json()
      const list: HeatItem[] = data.data ?? []
      setHeats(list)

      const targetId = options?.preserveSelectionId
      const matched = targetId ? list.find(h => h.id === targetId) : null
      const auto = matched ?? list.find(h => h.status === 'FINISHED') ?? list[0] ?? null
      if (auto) setSelectedHeat(auto)
    } catch {
      notify.error('Gagal memuat daftar heat dari server.')
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [router])

  useEffect(() => { fetchHeats() }, [fetchHeats])

  const isEstafetSelected = selectedHeat
    ? isRelayCategoryName(selectedHeat.category.stroke, selectedHeat.category.name)
    : false

  const { viewRows, viewRanksById, viewTeamLabels } = React.useMemo(() => {
    const ranks = new Map<
      string,
      { rank_heat: number | null; rank_overall: number | null; rank_jenjang: number | null }
    >()
    if (!selectedHeat) {
      return {
        viewRows: [] as LaneResult[],
        viewRanksById: ranks,
        viewTeamLabels: new Map<string, { teamLabel: string; institutionLabel: string }>(),
      }
    }

    const eventKey = `${selectedHeat.category.distance_meters}-${selectedHeat.category.stroke}-${selectedHeat.category.gender}`
    const eventHeats = heats.filter(
      (h) => `${h.category.distance_meters}-${h.category.stroke}-${h.category.gender}` === eventKey
    )

    const dedupedAll = eventHeats.flatMap((h) => {
      const canonical = deduplicateRelayRows(
        h.results.map((r) => ({ ...r, heat_id: h.id, heat_number: h.heat_number })),
        isEstafetSelected
      )
      return canonical.map((r) => ({
        ...r,
        event_id: eventKey,
        heat_id: h.id,
        heat_number: h.heat_number,
        jenjang: r.institution_type ?? 'SMA',
        gender: h.category.gender,
      }))
    })

    const labels = isEstafetSelected
      ? buildRelayTeamDisplayLabels(dedupedAll, normalizeInstitutionName)
      : new Map<string, { teamLabel: string; institutionLabel: string }>()

    const ranked = computeRaceRankings(dedupedAll)
    for (const r of ranked) {
      ranks.set(r.id, {
        rank_heat: r.rank_heat,
        rank_overall: r.rank_overall,
        rank_jenjang: r.rank_jenjang,
      })
    }

    const currentRows = deduplicateRelayRows(
      selectedHeat.results.map((r) => ({ ...r, heat_id: selectedHeat.id, heat_number: selectedHeat.heat_number })),
      isEstafetSelected
    ).sort((a, b) => a.lane_number - b.lane_number)

    return { viewRows: currentRows, viewRanksById: ranks, viewTeamLabels: labels }
  }, [heats, selectedHeat, isEstafetSelected])

  const renderHeatListItems = (onPicked?: () => void) => (
    <div className="flex flex-col gap-y-2">
      {heats.map((heat) => {
        const cardStatus = resolveCardStatus(heat)
        const cfg        = CARD_STATUS_CONFIG[cardStatus]
        const active     = selectedHeat?.id === heat.id
        return (
          <button
            key={heat.id}
            type="button"
            onClick={() => {
              setSelectedHeat(heat)
              onPicked?.()
            }}
            className={`w-full min-h-12 text-left bg-white rounded-xl border px-3.5 py-3 flex items-center justify-between gap-x-2 transition-all focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer
              ${active
                ? 'border-[#198182] shadow-sm ring-1 ring-[#198182]/20'
                : 'border-gray-100 hover:border-[#198182]/40 hover:shadow-sm'}`}
          >
            <div className="flex flex-col gap-y-1 min-w-0">
              <span className="text-xs font-bold text-gray-800 leading-tight truncate">
                {heat.event_number != null && (
                  <span className="text-[#198182] font-black mr-1.5 tabular-nums">
                    #{heat.event_number}
                  </span>
                )}
                {heat.category.distance_meters}m {heat.category.name}
              </span>
              <span className="text-[11px] text-gray-400 font-medium">
                Heat {heat.heat_number} dari {heat.total_heats_in_category}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md w-fit mt-0.5 flex items-center gap-x-1 ${cfg.color}`}>
                {cfg.icon && <Icon icon={cfg.icon} className="text-[10px]" />}
                {cfg.text}
              </span>
            </div>
            <Icon icon="mdi:chevron-right" className="text-gray-300 text-lg flex-shrink-0" />
          </button>
        )
      })}
    </div>
  )

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="flex min-h-screen bg-[#F4F9F9]">
      <SidebarWasit />

      <main className="pt-16 md:pt-0 md:pl-[290px] w-full min-w-0 min-h-screen flex flex-col pb-[max(1.5rem,env(safe-area-inset-bottom))]">

        {/* Header */}
        <header className="px-4 md:px-8 pt-6 md:pt-7 pb-3 flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-[#198182] tracking-tight">
              Halo, Wasit!
            </h1>
            <p className="text-[11px] text-gray-500 font-medium mt-0.5">
              Pantau hasil pertandingan dan status verifikasi admin.
            </p>
          </div>
          <Image src="/logo_gsc.png" alt="Logo" width={59} height={59} className="object-contain shrink-0" />
        </header>

        {/* Mobile Heat Picker Bar */}
        <div className="px-4 pb-3 flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setIsHeatSheetOpen(true)}
            aria-label="Pilih nomor lomba dan heat"
            className="flex-1 min-h-12 px-4 py-2.5 rounded-xl bg-white border border-blue-gsc/25 text-left flex items-center justify-between gap-2 shadow-sm focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer"
          >
            <div className="min-w-0">
              <span className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wide">
                Heat Dipilih
              </span>
              <span className="block text-xs font-bold text-hijau-tua truncate">
                {selectedHeat
                  ? `${selectedHeat.event_number != null ? `#${selectedHeat.event_number} ` : ''}${selectedHeat.category.distance_meters}m ${selectedHeat.category.name} · Heat ${selectedHeat.heat_number}`
                  : 'Pilih Heat'}
              </span>
            </div>
            <Icon icon="mdi:chevron-down" className="text-xl text-blue-gsc shrink-0" />
          </button>
          <button
            type="button"
            onClick={() => fetchHeats({ background: heats.length > 0, preserveSelectionId: selectedHeat?.id })}
            disabled={isRefreshing}
            aria-label="Muat ulang daftar heat"
            className="min-h-12 min-w-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-blue-gsc hover:bg-abu focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer disabled:opacity-50"
          >
            <Icon icon="mdi:refresh" className={`text-xl ${isRefreshing ? 'animate-spin motion-reduce:animate-none' : ''}`} />
          </button>
        </div>

        {/* Body 2-col */}
        <div className="flex flex-col lg:flex-row flex-1 gap-5 px-4 md:px-8 pb-8 pt-2 min-w-0">

          {/* ── Left: Daftar Heat (Desktop) ──────────────────────────────── */}
          <div className="hidden lg:flex w-[250px] flex-shrink-0 flex-col gap-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-extrabold text-gray-700">Daftar Heat Hari Ini</h2>
              <button
                type="button"
                aria-label="Muat ulang daftar heat"
                onClick={() => fetchHeats({ background: heats.length > 0, preserveSelectionId: selectedHeat?.id })}
                disabled={isRefreshing}
                title="Refresh"
                className="min-h-9 min-w-9 rounded-lg flex items-center justify-center text-gray-500 hover:text-[#198182] hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer disabled:opacity-50"
              >
                <Icon icon="mdi:refresh" className={`text-base ${isRefreshing ? 'animate-spin motion-reduce:animate-none' : ''}`} />
              </button>
            </div>

            {isLoading && heats.length === 0 ? (
              <div className="flex flex-col gap-y-2.5">
                <CardSkeleton minHeightClass="min-h-[84px]" lines={1} label="Memuat daftar heat..." />
                <CardSkeleton minHeightClass="min-h-[84px]" lines={1} label="Memuat daftar heat..." />
                <CardSkeleton minHeightClass="min-h-[84px]" lines={1} label="Memuat daftar heat..." />
              </div>
            ) : heats.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-6 bg-white rounded-xl border border-gray-100">Belum ada heat yang ditugaskan.</p>
            ) : (
              renderHeatListItems()
            )}
          </div>

          {/* ── Right: Detail hasil ──────────────────────────────────────── */}
          <div className="flex-1 min-w-0 flex flex-col gap-y-4">
            {isLoading && heats.length === 0 ? (
              <TableSkeleton rows={5} columns={4} label="Memuat hasil pertandingan..." />
            ) : !selectedHeat ? (
              <div className="flex-1 flex items-center justify-center bg-white rounded-2xl border border-gray-100 p-8 text-xs text-gray-400">
                Pilih heat dari daftar di sebelah kiri.
              </div>
            ) : (
              <>
                {/* Title bar */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base md:text-lg font-extrabold text-gray-900">
                    {selectedHeat.event_number != null && (
                      <span className="text-[#198182] font-black mr-2 tabular-nums">
                        #{selectedHeat.event_number}
                      </span>
                    )}
                    {selectedHeat.category.distance_meters}m {selectedHeat.category.name}
                  </h2>
                  <span className="bg-[#E8F8F0] text-[#198182] text-xs font-extrabold px-4 py-1.5 rounded-full tabular-nums">
                    Heat {selectedHeat.heat_number} dari {selectedHeat.total_heats_in_category}
                  </span>
                </div>

                {/* Info banner protes */}
                {selectedHeat.status === 'FINISHED' && protestSecondsLeft(selectedHeat.finished_at) > 0 && (
                  <div className="bg-[#E8F8F0] border border-[#B2DFDB] rounded-xl px-4 py-2.5 flex items-center gap-x-2.5">
                    <Icon icon="mdi:information-outline" className="text-[#198182] text-base flex-shrink-0" />
                    <p className="text-[11px] text-[#198182] font-medium">
                      Kritik dan protes terhadap hasil yang telah di-publish hanya akan berlaku selama{' '}
                      <span className="font-extrabold">15 menit</span>
                    </p>
                  </div>
                )}

                {/* Info banner belum ada data */}
                {selectedHeat.status === 'SCHEDULED' && (
                  <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 flex items-center gap-x-2.5">
                    <Icon icon="mdi:information-outline" className="text-gray-400 text-base flex-shrink-0" />
                    <p className="text-[11px] text-gray-400 font-medium">
                      Heat ini belum dimulai. Data akan tersedia setelah heat berjalan.
                    </p>
                  </div>
                )}

                {/* Tabel hasil (read-only) — Mobile Cards + Desktop Table */}
                <div className="flex flex-col gap-2.5 md:hidden">
                  {viewRows.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-gray-100 py-8 text-center text-xs text-gray-400">
                      {selectedHeat.status === 'SCHEDULED'
                        ? 'Heat belum dimulai.'
                        : 'Belum ada data hasil untuk heat ini.'}
                    </div>
                  ) : (
                    viewRows.map((result) => {
                      const tKey = getRelayTeamIdentityKey({
                        id: result.id,
                        relay_team_id: result.relay_team_id,
                        heat_id: selectedHeat.id,
                        heat_number: selectedHeat.heat_number,
                        lane_number: result.lane_number,
                      })
                      const label = viewTeamLabels.get(tKey)
                      const primaryName = isEstafetSelected
                        ? (result.team_name?.trim() || label?.teamLabel || normalizeInstitutionName(result.institution))
                        : toTitleCase(result.athlete_name)
                      const instText = isEstafetSelected
                        ? (result.team_name?.trim() ? normalizeInstitutionName(result.institution) : (label?.institutionLabel || normalizeInstitutionName(result.institution)))
                        : normalizeInstitutionName(result.institution)
                      const rRank = viewRanksById.get(result.id)
                      return (
                        <div key={result.id} className="gsc-card p-4 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="h-10 w-10 rounded-xl bg-[#E8F8F0] text-[#198182] text-sm font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                              L{result.lane_number}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-gray-900 truncate">{primaryName}</p>
                              {instText !== primaryName && (
                                <p className="text-[11px] text-gray-500 truncate">{instText}</p>
                              )}
                              <div className="flex items-center gap-1 mt-1 text-[10px] font-bold">
                                <span className="px-1.5 py-0.5 rounded bg-abu text-blue-gsc tabular-nums">H:{rRank?.rank_heat ?? '-'}</span>
                                <span className="px-1.5 py-0.5 rounded bg-hijau-muda text-hijau-tua tabular-nums">J:{rRank?.rank_jenjang ?? '-'}</span>
                              </div>
                            </div>
                          </div>
                          <div className="shrink-0">
                            {result.is_disqualified ? (
                              <span className="text-[11px] font-bold text-red-500 bg-red-50 px-3 py-1.5 rounded-lg">DQ</span>
                            ) : result.is_dns ? (
                              <span className="text-[11px] font-bold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-lg">DNS</span>
                            ) : result.is_sparing ? (
                              <span className="text-[11px] font-bold text-orange-500 bg-orange-50 px-3 py-1.5 rounded-lg">Sparing</span>
                            ) : result.finish_time ? (
                              <span className="text-xs font-extrabold text-[#198182] bg-[#E8F8F0] px-3 py-1.5 rounded-lg font-mono tabular-nums">{result.finish_time}</span>
                            ) : (
                              <span className="text-xs text-gray-300 font-mono">—</span>
                            )}
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>

                <div className="hidden md:block gsc-card overflow-x-auto">
                  <table className="w-full min-w-[680px] text-sm border-collapse">
                    <thead>
                      <tr className="bg-[#F4F9F9] border-b border-gray-100 text-[11px] font-bold text-gray-600">
                        <th className="py-3.5 px-4 text-center w-16">Lane</th>
                        {!isEstafetSelected && <th className="py-3.5 px-4 text-left">Atlet</th>}
                        <th className="py-3.5 px-4 text-left">{isEstafetSelected ? 'Tim / Asal Institusi' : 'Asal Institusi'}</th>
                        <th className="py-3.5 px-4 text-center w-32">Waktu</th>
                        <th className="py-3.5 px-3 text-center w-20">Rank Heat</th>
                        <th className="py-3.5 px-3 text-center w-24">Rank Jenjang</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {viewRows.length === 0 ? (
                        <tr>
                          <td colSpan={isEstafetSelected ? 5 : 6} className="py-8 text-center text-xs text-gray-400">
                            {selectedHeat.status === 'SCHEDULED'
                              ? 'Heat belum dimulai.'
                              : 'Belum ada data hasil untuk heat ini.'}
                          </td>
                        </tr>
                      ) : (
                        viewRows.map((result) => {
                          const tKey = getRelayTeamIdentityKey({
                            id: result.id,
                            relay_team_id: result.relay_team_id,
                            heat_id: selectedHeat.id,
                            heat_number: selectedHeat.heat_number,
                            lane_number: result.lane_number,
                          })
                          const label = viewTeamLabels.get(tKey)
                          const primaryName = isEstafetSelected
                            ? (result.team_name?.trim() || label?.teamLabel || normalizeInstitutionName(result.institution))
                            : toTitleCase(result.athlete_name)
                          const instText = isEstafetSelected
                            ? (result.team_name?.trim() ? normalizeInstitutionName(result.institution) : (label?.institutionLabel || normalizeInstitutionName(result.institution)))
                            : normalizeInstitutionName(result.institution)
                          const rRank = viewRanksById.get(result.id)
                          return (
                            <tr key={result.id} className="hover:bg-gray-50/50 transition-colors">
                              <td className="py-3 px-4 text-center text-xs font-bold text-gray-700 tabular-nums">
                                {result.lane_number}
                              </td>
                              {!isEstafetSelected && (
                                <td className="py-3 px-4">
                                  <span className="text-xs font-semibold text-gray-800">{primaryName}</span>
                                </td>
                              )}
                              <td className="py-3 px-4 text-xs text-gray-600">
                                {isEstafetSelected ? (
                                  <div className="flex flex-col">
                                    <span className="font-semibold text-gray-800">{primaryName}</span>
                                    {instText !== primaryName && (
                                      <span className="text-[11px] text-gray-500">{instText}</span>
                                    )}
                                  </div>
                                ) : (
                                  instText
                                )}
                              </td>
                              <td className="py-3 px-4 text-center">
                                {result.is_disqualified ? (
                                  <span className="text-[10px] font-bold text-red-500 bg-red-50 px-3 py-1.5 rounded-lg">
                                    DQ
                                  </span>
                                ) : result.is_dns ? (
                                  <span className="text-[10px] font-bold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-lg">
                                    DNS
                                  </span>
                                ) : result.is_sparing ? (
                                  <span className="text-[10px] font-bold text-orange-500 bg-orange-50 px-3 py-1.5 rounded-lg">
                                    SP
                                  </span>
                                ) : result.finish_time ? (
                                  <span className="text-[11px] font-extrabold text-[#198182] bg-[#E8F8F0] px-3 py-1.5 rounded-lg font-mono tabular-nums">
                                    {result.finish_time}
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-gray-300 font-mono">—</span>
                                )}
                              </td>
                              <td className="py-3 px-3 text-center text-xs font-bold text-[#198182] tabular-nums">
                                {rRank?.rank_heat ?? '-'}
                              </td>
                              <td className="py-3 px-3 text-center text-xs font-bold text-[#2ECC71] tabular-nums">
                                {rRank?.rank_jenjang ?? '-'}
                              </td>
                            </tr>
                          )
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Countdown protes */}
                {selectedHeat.status === 'FINISHED' && (
                  <ProtestCountdown finishedAt={selectedHeat.finished_at} />
                )}
              </>
            )}
          </div>
        </div>
      </main>

      <BottomSheet
        open={isHeatSheetOpen}
        onOpenChange={setIsHeatSheetOpen}
        title="Pilih Nomor Lomba & Heat"
        description="Pilih heat untuk melihat rincian hasil dan status verifikasi."
      >
        {heats.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-6">Belum ada heat yang ditugaskan.</p>
        ) : (
          renderHeatListItems(() => setIsHeatSheetOpen(false))
        )}
      </BottomSheet>
    </div>
  )
}

