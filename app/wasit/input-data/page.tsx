'use client'

import React, { useState, useEffect, useCallback, useRef, useOptimistic, startTransition } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import SidebarWasit from '@/components/SidebarWasit'
import { BottomSheet } from '@/components/ui/overlays'
import { CardSkeleton, TableSkeleton } from '@/components/ui/loading'
import { notify } from '@/lib/toast'
import { compareWasitItems, deriveCategoryEventStatus, EVENT_STATUS_LABELS, type CanonicalEventStatus } from '@/lib/eventStatus'
import { normalizeInstitutionName } from '@/lib/formatInstitution'
import { toTitleCase } from '@/lib/formatName'
import {
  buildRelayTeamDisplayLabels,
  computeRaceRankings,
  deduplicateRelayRows,
  detectAnomalousSwimTime,
  getRelayTeamIdentityKey,
  isRelayCategoryName,
  isValidSwimTimeFormat,
  normalizeSwimTimeInput,
} from '@/lib/ranking'

// ─── Types ────────────────────────────────────────────────────────────────────

interface HeatItem {
  id: string
  heat_number: number
  status: 'SCHEDULED' | 'ON_GOING' | 'FINISHED'
  event_status?: CanonicalEventStatus
  event_number?: number
  category: {
    id?: string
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
  is_disqualified: boolean
  is_sparing: boolean
  is_dns?: boolean
  athlete_name: string
  institution: string
  institution_type?: string
}

function getRowKey(r: LaneResult): string {
  return r.registration_id ?? r.relay_team_id ?? r.id
}

interface HeatDraft {
  times: Record<string, string>
  statuses: Record<string, string>
}

const WASIT_DRAFT_STORAGE_KEY = 'gsc_wasit_input_drafts_v1'

function loadAllDraftsFromStorage(): Record<string, HeatDraft> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.sessionStorage.getItem(WASIT_DRAFT_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, HeatDraft>) : {}
  } catch {
    return {}
  }
}

function saveAllDraftsToStorage(drafts: Record<string, HeatDraft>) {
  if (typeof window === 'undefined') return
  try {
    if (Object.keys(drafts).length === 0) {
      window.sessionStorage.removeItem(WASIT_DRAFT_STORAGE_KEY)
    } else {
      window.sessionStorage.setItem(WASIT_DRAFT_STORAGE_KEY, JSON.stringify(drafts))
    }
  } catch {
    // Ignore storage quota errors
  }
}

  // ─── Helpers ──────────────────────────────────────────────────────────────────

  const genderLabel = (g: string) => {
    if (g === 'MALE') return 'Putra'
    if (g === 'FEMALE') return 'Putri'
    return 'Campuran'
  }

  function isValidTime(val: string): boolean {
    return isValidSwimTimeFormat(val)
  }

  function statusLabel(status: HeatItem['status']) {
    switch (status) {
      case 'ON_GOING': return { text: EVENT_STATUS_LABELS.ON_GOING,  color: 'bg-[#E8F8F0] text-[#198182]' }
      case 'FINISHED': return { text: EVENT_STATUS_LABELS.FINISHED,  color: 'bg-gray-100 text-gray-400' }
      default:         return { text: EVENT_STATUS_LABELS.SCHEDULED, color: 'bg-gray-100 text-gray-500' }
    }
  }

  // ─── Component ────────────────────────────────────────────────────────────────

  export default function WasitInputDataPage() {
    const router = useRouter()

    const [heats, setHeats]               = useState<HeatItem[]>([])
    const [selectedHeat, setSelectedHeat] = useState<HeatItem | null>(null)
    const [times, setTimes]               = useState<Record<string, string>>({})
    const [statuses, setStatuses]         = useState<Record<string, string>>({})
    const [errors, setErrors]             = useState<Record<string, boolean>>({})
    const [isLoading, setIsLoading]       = useState(true)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [submitError, setSubmitError]   = useState<string | null>(null)
    const [isHeatSheetOpen, setIsHeatSheetOpen] = useState(false)
    const [draftHeatIds, setDraftHeatIds] = useState<string[]>([])
    const draftsRef = useRef<Record<string, HeatDraft>>({})
    const submitLockRef = useRef(false)

    const syncDraftHeatIds = useCallback(() => {
      setDraftHeatIds(Object.keys(draftsRef.current))
    }, [])

    const persistDraftForHeat = useCallback((heatId: string, nextTimes: Record<string, string>, nextStatuses: Record<string, string>) => {
      draftsRef.current = {
        ...draftsRef.current,
        [heatId]: { times: { ...nextTimes }, statuses: { ...nextStatuses } },
      }
      saveAllDraftsToStorage(draftsRef.current)
      syncDraftHeatIds()
    }, [syncDraftHeatIds])

    const clearDraftForHeat = useCallback((heatId: string) => {
      if (!(heatId in draftsRef.current)) return
      const next = { ...draftsRef.current }
      delete next[heatId]
      draftsRef.current = next
      saveAllDraftsToStorage(next)
      syncDraftHeatIds()
    }, [syncDraftHeatIds])

    useEffect(() => {
      draftsRef.current = loadAllDraftsFromStorage()
      syncDraftHeatIds()
    }, [syncDraftHeatIds])

    const [optimisticPendingHeatId, setOptimisticPendingHeatId] = useOptimistic<string | null, string | null>(
      null,
      (_current, nextId) => nextId
    )

    const groupedHeats = React.useMemo(() => {
      const groups: Record<string, HeatItem[]> = {}
      heats.forEach(h => {
        const key = `${h.category.distance_meters}-${h.category.stroke}-${h.category.gender}`
        if (!groups[key]) groups[key] = []
        groups[key].push(h)
      })
      const result = Object.values(groups)
      result.forEach(group => {
        group.sort((a, b) => a.heat_number - b.heat_number)
      })
      return result.sort((a, b) =>
        compareWasitItems(
          {
            event_status: deriveCategoryEventStatus(a),
            event_number: a[0].event_number,
            heat_number: a[0].heat_number,
            distance_meters: a[0].category.distance_meters,
            stroke: a[0].category.stroke,
            gender: a[0].category.gender,
          },
          {
            event_status: deriveCategoryEventStatus(b),
            event_number: b[0].event_number,
            heat_number: b[0].heat_number,
            distance_meters: b[0].category.distance_meters,
            stroke: b[0].category.stroke,
            gender: b[0].category.gender,
          }
        )
      )
    }, [heats])

    const handlePrevHeat = () => {
      if (!selectedHeat) return
      const group = groupedHeats.find(g => g.some(h => h.id === selectedHeat.id))
      if (!group) return
      const idx = group.findIndex(h => h.id === selectedHeat.id)
      if (idx > 0) selectHeat(group[idx - 1])
    }

    const handleNextHeat = () => {
      if (!selectedHeat) return
      const group = groupedHeats.find(g => g.some(h => h.id === selectedHeat.id))
      if (!group) return
      const idx = group.findIndex(h => h.id === selectedHeat.id)
      if (idx < group.length - 1) selectHeat(group[idx + 1])
    }

    const hasPrev = selectedHeat ? groupedHeats.some(g => {
      const idx = g.findIndex(h => h.id === selectedHeat.id)
      return idx > 0
    }) : false

    const hasNext = selectedHeat ? groupedHeats.some(g => {
      const idx = g.findIndex(h => h.id === selectedHeat.id)
      return idx > -1 && idx < g.length - 1
    }) : false

    // ── Fetch daftar heat ──────────────────────────────────────────────────────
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
        if (!res.ok) {
          throw new Error('Gagal memuat daftar heat')
        }

        const data = await res.json()
        const list: HeatItem[] = data.data ?? []
        setHeats(list)

        const targetId = options?.preserveSelectionId
        const matched = targetId ? list.find(h => h.id === targetId) : null
        const auto = matched ?? list.find(h => h.status === 'ON_GOING') ?? list[0] ?? null
        if (auto) selectHeat(auto)
      } catch {
        notify.error('Gagal memuat daftar heat dari server.')
      } finally {
        setIsLoading(false)
        setIsRefreshing(false)
      }
    }, [router])

    useEffect(() => { fetchHeats() }, [fetchHeats])

    // ── Pilih heat ─────────────────────────────────────────────────────────────
    function selectHeat(heat: HeatItem) {
      setSelectedHeat(heat)
      setSubmitError(null)
      const isRelay = isRelayCategoryName(heat.category.stroke, heat.category.name)
      const canonicalRows = deduplicateRelayRows(
        heat.results.map((r) => ({ ...r, heat_id: heat.id, heat_number: heat.heat_number })),
        isRelay
      )
      const initTimes: Record<string, string> = {}
      const initStatuses: Record<string, string> = {}
      canonicalRows.forEach(r => {
        const key = getRowKey(r)
        initTimes[key] = r.finish_time ?? ''
        initStatuses[key] = r.is_dns ? 'DNS' : r.is_disqualified ? 'DQ' : (r.is_sparing ? 'SP' : 'No')
      })

      if (heat.status === 'FINISHED') {
        clearDraftForHeat(heat.id)
      } else {
        // Pulihkan draft lokal dari cache jika wasit sempat mengisi sebelum pindah heat/halaman
        const savedDraft = draftsRef.current[heat.id] ?? loadAllDraftsFromStorage()[heat.id]
        if (savedDraft) {
          draftsRef.current[heat.id] = savedDraft
          canonicalRows.forEach(r => {
            const key = getRowKey(r)
            if (typeof savedDraft.times?.[key] === 'string') {
              initTimes[key] = savedDraft.times[key]
            }
            if (typeof savedDraft.statuses?.[key] === 'string') {
              initStatuses[key] = savedDraft.statuses[key]
            }
          })
        }
      }

      setTimes(initTimes)
      setStatuses(initStatuses)
      setErrors({})
    }

    // ── Input waktu per lane ───────────────────────────────────────────────────
    function handleTimeChange(regId: string, val: string) {
      // Auto-format ke mm:ss.cc
      let digits = val.replace(/\D/g, '').slice(0, 6)
      
      // Cegah menit >= 60 (puluhan menit tidak boleh 6-9)
      if (digits.length >= 1 && parseInt(digits[0], 10) >= 6) {
        digits = '5' + digits.slice(1)
      }

      // Cegah detik >= 60 (puluhan detik tidak boleh 6-9)
      if (digits.length >= 3 && parseInt(digits[2], 10) >= 6) {
        digits = digits.slice(0, 2) + '5' + digits.slice(3)
      }

      let formatted = ''
      
      if (digits.length > 0) {
        formatted += digits.slice(0, 2)
      }
      if (digits.length > 2) {
        formatted += ':' + digits.slice(2, 4)
      }
      if (digits.length > 4) {
        formatted += '.' + digits.slice(4, 6)
      }

      setTimes(prev => {
        const nextTimes = { ...prev, [regId]: formatted }
        if (selectedHeat && selectedHeat.status !== 'FINISHED') {
          persistDraftForHeat(selectedHeat.id, nextTimes, statuses)
        }
        return nextTimes
      })
      setErrors(prev => ({ ...prev, [regId]: false }))
    }

    function handleStatusChange(regId: string, nextStatus: string) {
      setStatuses(prev => {
        const nextStatuses = { ...prev, [regId]: nextStatus }
        if (selectedHeat && selectedHeat.status !== 'FINISHED') {
          persistDraftForHeat(selectedHeat.id, times, nextStatuses)
        }
        return nextStatuses
      })
    }

    // ── Submit hasil dan tandai heat selesai ─────────────────────────────────
    async function handleSubmit() {
      if (!selectedHeat || isSubmitting || submitLockRef.current) return

      const isEstafet = isRelayCategoryName(selectedHeat.category.stroke, selectedHeat.category.name)
      const canonicalRows = deduplicateRelayRows(
        selectedHeat.results.map((r) => ({ ...r, heat_id: selectedHeat.id, heat_number: selectedHeat.heat_number })),
        isEstafet
      )
      const groupedByTeamKey = new Map<string, string>()
      canonicalRows.forEach((r) => {
        const tKey = getRelayTeamIdentityKey({
          id: r.id,
          relay_team_id: r.relay_team_id,
          heat_id: selectedHeat.id,
          heat_number: selectedHeat.heat_number,
          lane_number: r.lane_number,
        })
        groupedByTeamKey.set(tKey, getRowKey(r))
      })

      const newErrors: Record<string, boolean> = {}
      let hasError = false
      canonicalRows.forEach(r => {
        const repId = getRowKey(r)
        const val = times[repId] ?? ''
        const st = statuses[repId] || 'No'
        if (st === 'No' && val && !isValidTime(val)) { newErrors[repId] = true; hasError = true }
      })
      if (hasError) {
        setErrors(newErrors)
        setSubmitError('Periksa format waktu pada lane yang ditandai merah (gunakan mm:ss.cc, contoh: 00:27.15).')
        notify.warning('Format waktu belum valid. Periksa lane yang ditandai merah.')
        return
      }

      submitLockRef.current = true
      setSubmitError(null)
      setIsSubmitting(true)

      const heatId = selectedHeat.id

      try {
        await new Promise<void>((resolve, reject) => {
          startTransition(async () => {
            setOptimisticPendingHeatId(heatId)
            try {
              const res = await fetchWithAuth('/api/referee/results', {
                method: 'POST',
                body: JSON.stringify({
                  heat_id: heatId,
                  results: selectedHeat.results.map(r => {
                    const tKey = getRelayTeamIdentityKey({
                      id: r.id,
                      relay_team_id: r.relay_team_id,
                      heat_id: heatId,
                      heat_number: selectedHeat.heat_number,
                      lane_number: r.lane_number,
                    })
                    const repId = isEstafet ? (groupedByTeamKey.get(tKey) ?? getRowKey(r)) : getRowKey(r)
                    return {
                      result_id: r.id,
                      registration_id: r.registration_id,
                      relay_team_id: r.relay_team_id ?? null,
                      finish_time: normalizeSwimTimeInput(times[repId]),
                      is_disqualified: statuses[repId] === 'DQ',
                      is_sparing: statuses[repId] === 'SP',
                      is_dns: statuses[repId] === 'DNS'
                    };
                  }),
                }),
              })

              if (res.status === 401) {
                localStorage.removeItem('token')
                router.push('/login')
                resolve()
                return
              }

              const result = await res.json().catch(() => ({}))
              if (!res.ok) {
                const msg = result.message || 'Gagal mengirim data hasil lomba.'
                setSubmitError(msg)
                notify.error(msg)
                reject(new Error(msg))
                return
              }

              // Automatically finish heat after saving results
              const resFinish = await fetchWithAuth(`/api/referee/heats/${heatId}/finish`, {
                method: 'PATCH',
              })
              if (!resFinish.ok) {
                const finishErr = await resFinish.json().catch(() => ({}))
                const warnMsg = finishErr.message || 'Waktu tersimpan, tetapi heat belum dapat ditandai selesai.'
                setSubmitError(warnMsg)
                notify.warning(warnMsg)
                resolve()
                return
              }

              clearDraftForHeat(heatId)
              notify.success('Data hasil heat berhasil dikirim ke Admin!')
              await fetchHeats({ background: true, preserveSelectionId: heatId })
              resolve()
            } catch (err) {
              const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat mengirim data.'
              setSubmitError(msg)
              notify.error(msg)
              reject(err)
            }
          })
        })
      } catch {
        // Optimistic pending indicator rolled back; user input preserved for retry.
      } finally {
        submitLockRef.current = false
        setIsSubmitting(false)
      }
    }

    // ─── Render ───────────────────────────────────────────────────────────────
    const isEstafetRender = selectedHeat
      ? isRelayCategoryName(selectedHeat.category.stroke, selectedHeat.category.name)
      : false

    const { liveRanksByRegId, relayTeamLabels } = React.useMemo(() => {
      const rankMap = new Map<
        string,
        { rank_heat: number | null; rank_overall: number | null; rank_jenjang: number | null }
      >()
      if (!selectedHeat) {
        return {
          liveRanksByRegId: rankMap,
          relayTeamLabels: new Map<string, { teamLabel: string; institutionLabel: string }>(),
        }
      }

      const eventKey = `${selectedHeat.category.distance_meters}-${selectedHeat.category.stroke}-${selectedHeat.category.gender}`
      const eventHeats = heats.filter(
        (h) => `${h.category.distance_meters}-${h.category.stroke}-${h.category.gender}` === eventKey
      )

      // Deduplicate each heat's estafet rows BEFORE ranking so legacy 4-swimmer lanes
      // count strictly as 1 team per lane and NEVER inflate rank_heat/rank_overall/rank_jenjang.
      const dedupedEventRows = eventHeats.flatMap((h) => {
        const isCurrent = h.id === selectedHeat.id
        const otherDraft = !isCurrent && h.status !== 'FINISHED' ? draftsRef.current[h.id] : undefined
        const canonical = deduplicateRelayRows(
          h.results.map((r) => ({ ...r, heat_id: h.id, heat_number: h.heat_number })),
          isEstafetRender
        )
        return canonical.map((r) => {
          const rowKey = getRowKey(r)
          const rawStatus = isCurrent
            ? (statuses[rowKey] || 'No')
            : (otherDraft?.statuses?.[rowKey] ?? (r.is_dns ? 'DNS' : r.is_disqualified ? 'DQ' : r.is_sparing ? 'SP' : 'NO'))
          const rawTime = isCurrent
            ? (times[rowKey] ?? '')
            : (otherDraft?.times?.[rowKey] ?? r.finish_time)
          return {
            id: rowKey,
            event_id: eventKey,
            heat_id: h.id,
            heat_number: h.heat_number,
            lane_number: r.lane_number,
            relay_team_id: r.relay_team_id ?? null,
            team_name: r.team_name ?? null,
            institution: r.institution,
            jenjang: r.institution_type ?? 'SMA',
            gender: h.category.gender,
            finish_time: rawTime,
            status: rawStatus.toUpperCase() === 'NO' ? 'NO' : rawStatus.toUpperCase(),
          }
        })
      })

      const labels = isEstafetRender
        ? buildRelayTeamDisplayLabels(dedupedEventRows, normalizeInstitutionName)
        : new Map<string, { teamLabel: string; institutionLabel: string }>()

      const ranked = computeRaceRankings(dedupedEventRows)
      for (const row of ranked) {
        if (row.id) {
          rankMap.set(row.id, {
            rank_heat: row.rank_heat,
            rank_overall: row.rank_overall,
            rank_jenjang: row.rank_jenjang,
          })
        }
      }
      return { liveRanksByRegId: rankMap, relayTeamLabels: labels }
    }, [heats, selectedHeat, times, statuses, isEstafetRender])

    const displayResults = React.useMemo(() => {
      if (!selectedHeat) return []
      const canonical = deduplicateRelayRows(
        selectedHeat.results.map((r) => ({ ...r, heat_id: selectedHeat.id, heat_number: selectedHeat.heat_number })),
        isEstafetRender
      )
      return canonical.sort((a, b) => a.lane_number - b.lane_number)
    }, [selectedHeat, isEstafetRender])

    const anomaliesByKey = React.useMemo(() => {
      const map = new Map<string, string>()
      if (!selectedHeat) return map
      for (const r of displayResults) {
        const key = getRowKey(r)
        const st = statuses[key] || 'No'
        if (st !== 'No') continue
        const val = times[key] ?? ''
        if (!val || !isValidSwimTimeFormat(val)) continue
        const check = detectAnomalousSwimTime(val, {
          distanceMeters: selectedHeat.category.distance_meters,
          isRelay: isEstafetRender,
        })
        if (check.isAnomalous && check.reason) {
          map.set(key, check.reason)
        }
      }
      return map
    }, [selectedHeat, displayResults, times, statuses, isEstafetRender])
    const isOptimisticPending = Boolean(selectedHeat && optimisticPendingHeatId === selectedHeat.id)

    const renderHeatListItems = (onPicked?: () => void) => (
      <div className="flex flex-col gap-y-2">
        {groupedHeats.map((group) => {
          const firstHeat = group[0]
          const active = group.some(h => h.id === selectedHeat?.id)
          const anyOnGoing = group.some(h => h.status === 'ON_GOING')
          const allFinished = group.every(h => h.status === 'FINISHED')
          const sl = anyOnGoing ? statusLabel('ON_GOING') : (allFinished ? statusLabel('FINISHED') : statusLabel('SCHEDULED'))

          return (
            <button
              key={firstHeat.id}
              type="button"
              onClick={() => {
                const target = group.find(h => h.status === 'ON_GOING') || group.find(h => h.status === 'SCHEDULED') || group[0]
                selectHeat(target)
                onPicked?.()
              }}
              className={`w-full min-h-12 text-left bg-white rounded-xl border px-3.5 py-3 flex items-center justify-between gap-x-2 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-gsc
                ${active
                  ? 'border-[#198182] shadow-sm ring-1 ring-[#198182]/20'
                  : 'border-gray-100 hover:border-[#198182]/40 hover:shadow-sm'}`}
            >
              <div className="flex flex-col gap-y-1 min-w-0">
                <span className="text-xs font-bold text-gray-800 leading-tight truncate">
                  {firstHeat.event_number != null && (
                    <span className="text-[#198182] font-black mr-1.5 tabular-nums">
                      #{firstHeat.event_number}
                    </span>
                  )}
                  {firstHeat.category.distance_meters}m {firstHeat.category.stroke} ({genderLabel(firstHeat.category.gender)})
                </span>
                <span className="text-[11px] text-gray-400 font-medium">
                  {group.length} Heat
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md w-fit mt-0.5 ${sl.color}`}>
                  {sl.text}
                  {anyOnGoing && (
                    <Icon icon="mdi:clock-fast" className="inline ml-1 text-[10px]" />
                  )}
                </span>
              </div>
              <Icon icon="mdi:chevron-right" className="text-gray-300 text-lg flex-shrink-0" />
            </button>
          )
        })}
      </div>
    )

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
                Inputkan waktu dan status lintasan dengan akurat.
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
                  Nomor Lomba Aktif
                </span>
                <span className="block text-xs font-bold text-hijau-tua truncate">
                  {selectedHeat
                    ? `${selectedHeat.event_number != null ? `#${selectedHeat.event_number} ` : ''}${selectedHeat.category.distance_meters}m ${selectedHeat.category.stroke} (${genderLabel(selectedHeat.category.gender)})`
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

            {/* ── Left: Daftar Heat (Desktop) ────────────────────────────────── */}
            <div className="hidden lg:flex w-[250px] flex-shrink-0 flex-col gap-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-extrabold text-gray-700">Daftar Heat Hari Ini</h2>
                <button
                  type="button"
                  onClick={() => fetchHeats({ background: heats.length > 0, preserveSelectionId: selectedHeat?.id })}
                  disabled={isRefreshing}
                  aria-label="Muat ulang daftar heat"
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

            {/* ── Right: Detail Heat & Form ──────────────────────────────────── */}
            <div className="flex-1 min-w-0 flex flex-col gap-y-4">
              {isLoading && heats.length === 0 ? (
                <TableSkeleton rows={6} columns={6} showToolbar label="Memuat tabel lintasan..." />
              ) : !selectedHeat ? (
                <div className="flex-1 flex items-center justify-center bg-white rounded-2xl border border-gray-100 p-8 text-xs text-gray-400">
                  Pilih heat dari daftar di sebelah kiri.
                </div>
              ) : (
                <>
                  {/* Title bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base md:text-lg font-extrabold text-gray-900">
                        {selectedHeat.event_number != null && (
                          <span className="text-[#198182] font-black mr-2 tabular-nums">
                            #{selectedHeat.event_number}
                          </span>
                        )}
                        {selectedHeat.category.distance_meters}m {selectedHeat.category.stroke} ({genderLabel(selectedHeat.category.gender)})
                      </h2>
                      {(isSubmitting || isOptimisticPending) && (
                        <span role="status" className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-notification/40 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                          <Icon icon="mdi:loading" className="animate-spin motion-reduce:animate-none text-sm" />
                          Menyimpan ke server...
                        </span>
                      )}
                      {!isSubmitting && selectedHeat.status !== 'FINISHED' && draftHeatIds.includes(selectedHeat.id) && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F8F0] border border-[#B2DFDB] px-2.5 py-1 text-[10px] font-bold text-[#198182]">
                          <Icon icon="mdi:content-save-check-outline" className="text-xs" />
                          Draft tersimpan lokal
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between sm:justify-end gap-x-2">
                      <button 
                        type="button"
                        onClick={handlePrevHeat} 
                        disabled={!hasPrev} 
                        aria-label="Heat sebelumnya"
                        className="min-h-12 min-w-12 flex items-center justify-center rounded-xl border border-[#198182]/20 bg-white text-[#198182] hover:bg-[#E8F8F0] disabled:opacity-30 disabled:cursor-not-allowed transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer"
                      >
                        <Icon icon="mdi:chevron-left" className="text-xl" />
                      </button>
                      
                      <span className="bg-[#E8F8F0] text-[#198182] text-xs font-extrabold px-4 py-2.5 rounded-xl tabular-nums">
                        Heat {selectedHeat.heat_number} dari {selectedHeat.total_heats_in_category}
                      </span>
                      
                      <button 
                        type="button"
                        onClick={handleNextHeat} 
                        disabled={!hasNext} 
                        aria-label="Heat berikutnya"
                        className="min-h-12 min-w-12 flex items-center justify-center rounded-xl border border-[#198182]/20 bg-white text-[#198182] hover:bg-[#E8F8F0] disabled:opacity-30 disabled:cursor-not-allowed transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer"
                      >
                        <Icon icon="mdi:chevron-right" className="text-xl" />
                      </button>
                    </div>
                  </div>

                {/* Info banner */}
                <div className="bg-[#E8F8F0] border border-[#B2DFDB] rounded-xl px-4 py-2.5 flex items-center gap-x-2.5">
                  <Icon icon="mdi:information-outline" className="text-[#198182] text-base flex-shrink-0" />
                  <p className="text-[11px] text-[#198182] font-medium">
                    Masukkan hasil waktu setiap lane dengan format{' '}
                    <span className="font-extrabold">mm:ss.cc</span>{' '}
                    <span className="text-gray-600">(contoh: 00:27.15)</span>
                  </p>
                </div>

                {submitError && (
                  <div role="alert" className="bg-red-50 border border-merah/30 rounded-xl px-4 py-3 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 text-merah">
                      <Icon icon="mdi:alert-circle-outline" className="text-lg shrink-0 mt-0.5" />
                      <p className="text-xs font-semibold leading-relaxed">{submitError}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSubmitError(null)}
                      aria-label="Tutup pesan error"
                      className="min-h-8 min-w-8 flex items-center justify-center text-merah/70 hover:text-merah cursor-pointer"
                    >
                      <Icon icon="mdi:close" className="text-base" />
                    </button>
                  </div>
                )}

                {/* Tabel lane (Desktop) + Kartu lane (Mobile) */}
                {(() => {
                  const isFinished = selectedHeat.status === 'FINISHED'

                  const resolveDisplayInfo = (result: LaneResult) => {
                    const tKey = getRelayTeamIdentityKey({
                      id: result.id,
                      relay_team_id: result.relay_team_id,
                      heat_id: selectedHeat.id,
                      heat_number: selectedHeat.heat_number,
                      lane_number: result.lane_number,
                    })
                    const label = relayTeamLabels.get(tKey)
                    if (isEstafetRender) {
                      const primary = result.team_name?.trim() || label?.teamLabel || normalizeInstitutionName(result.institution)
                      const secondary = result.team_name?.trim()
                        ? normalizeInstitutionName(result.institution)
                        : (label?.institutionLabel || normalizeInstitutionName(result.institution))
                      return { primary, secondary }
                    }
                    return {
                      primary: toTitleCase(result.athlete_name),
                      secondary: normalizeInstitutionName(result.institution),
                    }
                  }

                  return (
                    <>
                      {/* Mobile Stacked Cards */}
                      <div className="flex flex-col gap-3 md:hidden">
                        {displayResults.length === 0 ? (
                          <div className="bg-white rounded-2xl border border-gray-100 py-8 text-center text-xs text-gray-400">
                            Belum ada atlet dalam heat ini.
                          </div>
                        ) : (
                          displayResults.map((result) => {
                            const rowKey = getRowKey(result)
                            const hasError = errors[rowKey]
                            const anomalyWarning = anomaliesByKey.get(rowKey)
                            const { primary, secondary } = resolveDisplayInfo(result)
                            const liveRank = liveRanksByRegId.get(rowKey)
                            const st = statuses[rowKey] || 'No'

                            return (
                              <div
                                key={rowKey}
                                className={`gsc-card p-4 flex flex-col gap-3 ${
                                  hasError
                                    ? '!border-merah/50 !bg-red-50/30'
                                    : anomalyWarning
                                    ? '!border-amber-300 !bg-amber-50/30'
                                    : ''
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-center gap-3 min-w-0">
                                    <span className="h-10 w-10 rounded-xl bg-[#E8F8F0] text-[#198182] text-sm font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                                      L{result.lane_number}
                                    </span>
                                    <div className="min-w-0">
                                      <p className="text-sm font-bold text-gray-900 truncate">{primary}</p>
                                      {secondary !== primary && (
                                        <p className="text-[11px] text-gray-500 truncate">{secondary}</p>
                                      )}
                                      <p className="text-[10px] font-semibold text-gray-400">{result.institution_type || '-'}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1 shrink-0 text-[10px] font-bold">
                                    <span title="Rank Heat" className="px-1.5 py-0.5 rounded bg-abu text-blue-gsc tabular-nums">
                                      H: {liveRank?.rank_heat ?? '-'}
                                    </span>
                                    <span title="Rank Jenjang" className="px-1.5 py-0.5 rounded bg-hijau-muda text-hijau-tua tabular-nums">
                                      J: {liveRank?.rank_jenjang ?? '-'}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    inputMode="numeric"
                                    aria-label={`Waktu lane ${result.lane_number} ${primary}`}
                                    value={times[rowKey] ?? ''}
                                    onChange={(e) => handleTimeChange(rowKey, e.target.value)}
                                    placeholder="mm:ss.cc"
                                    maxLength={8}
                                    disabled={isFinished || isSubmitting}
                                    className={`flex-1 min-h-12 text-center text-sm font-mono font-bold px-3 border rounded-xl focus-visible:outline-2 focus-visible:outline-blue-gsc transition-colors tabular-nums
                                      ${hasError
                                        ? 'border-red-500 bg-red-50 text-red-700'
                                        : anomalyWarning
                                        ? 'border-amber-400 bg-amber-50 text-amber-800'
                                        : 'border-gray-200 bg-white text-gray-900 placeholder:text-gray-400'}
                                      ${isFinished || isSubmitting ? 'bg-gray-50 text-gray-400 cursor-not-allowed' : ''}`}
                                  />
                                  <select
                                    aria-label={`Status lane ${result.lane_number} ${primary}`}
                                    value={st}
                                    onChange={(e) => handleStatusChange(rowKey, e.target.value)}
                                    disabled={isFinished || isSubmitting}
                                    className={`w-24 min-h-12 text-xs font-bold px-2.5 border rounded-xl focus-visible:outline-2 focus-visible:outline-blue-gsc transition-colors
                                      ${st === 'DQ' || st === 'SP' || st === 'DNS' ? 'border-red-400 text-red-600' : 'border-gray-200 text-gray-700'}
                                      ${isFinished || isSubmitting ? 'bg-gray-50 cursor-not-allowed' : 'bg-white cursor-pointer'}`}
                                  >
                                    <option value="No">Normal</option>
                                    <option value="DQ">DQ</option>
                                    <option value="SP">SP</option>
                                    <option value="DNS">DNS</option>
                                  </select>
                                </div>

                                {hasError && (
                                  <p className="text-[11px] font-semibold text-merah flex items-center gap-1">
                                    <Icon icon="mdi:alert-circle" className="text-sm shrink-0" />
                                    Format harus mm:ss.cc (contoh 00:27.15)
                                  </p>
                                )}
                                {!hasError && anomalyWarning && (
                                  <p className="text-[11px] font-semibold text-amber-700 flex items-start gap-1">
                                    <Icon icon="mdi:alert-outline" className="text-sm shrink-0 mt-0.5" />
                                    <span>{anomalyWarning}</span>
                                  </p>
                                )}
                              </div>
                            )
                          })
                        )}
                      </div>

                      {/* Desktop Table */}
                      <div className="hidden md:block gsc-card overflow-x-auto">
                        <table className="w-full min-w-[760px] text-sm border-collapse">
                          <thead>
                            <tr className="bg-[#F4F9F9] border-b border-gray-100 text-[11px] font-bold text-gray-600">
                              <th className="py-3.5 px-4 text-center w-16">Lane</th>
                              {!isEstafetRender && <th className="py-3.5 px-4 text-left">Atlet</th>}
                              <th className="py-3.5 px-4 text-left">
                                {isEstafetRender ? 'Tim / Asal Institusi' : 'Asal Institusi'}
                              </th>
                              <th className="py-3.5 px-3 text-center w-28">Jenjang</th>
                              <th className="py-3.5 px-4 text-center w-56">Waktu</th>
                              <th className="py-3.5 px-3 text-center w-24" title="Peringkat dalam heat ini saja">
                                Rank Heat
                              </th>
                              <th className="py-3.5 px-3 text-center w-24" title="Peringkat lintas heat dalam jenjang yang sama">
                                Rank Jenjang
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50">
                            {displayResults.length === 0 ? (
                              <tr>
                                <td colSpan={isEstafetRender ? 6 : 7} className="py-8 text-center text-xs text-gray-400">
                                  Belum ada atlet dalam heat ini.
                                </td>
                              </tr>
                            ) : (
                              displayResults.map((result) => {
                                const rowKey = getRowKey(result)
                                const hasError = errors[rowKey]
                                const anomalyWarning = anomaliesByKey.get(rowKey)
                                const { primary, secondary } = resolveDisplayInfo(result)
                                const liveRank = liveRanksByRegId.get(rowKey)
                                const st = statuses[rowKey] || 'No'

                                return (
                                  <tr
                                    key={rowKey}
                                    className={`hover:bg-gray-50/50 transition-colors ${anomalyWarning ? 'bg-amber-50/30' : ''}`}
                                  >
                                    <td className="py-3 px-4 text-center text-xs font-bold text-gray-700 tabular-nums">
                                      {result.lane_number}
                                    </td>
                                    {!isEstafetRender && (
                                      <td className="py-3 px-4 text-xs font-semibold text-gray-800">{primary}</td>
                                    )}
                                    <td className="py-3 px-4 text-xs text-gray-600">
                                      {isEstafetRender ? (
                                        <div className="flex flex-col">
                                          <span className="font-semibold text-gray-800">{primary}</span>
                                          {secondary !== primary && (
                                            <span className="text-[11px] text-gray-500">{secondary}</span>
                                          )}
                                        </div>
                                      ) : (
                                        secondary
                                      )}
                                    </td>
                                    <td className="py-3 px-3 text-center text-[11px] font-medium text-gray-600">
                                      {result.institution_type || '-'}
                                    </td>
                                    <td className="py-3 px-4">
                                      <div className="flex items-center justify-center gap-x-2">
                                        <input
                                          type="text"
                                          inputMode="numeric"
                                          aria-label={`Waktu lane ${result.lane_number} ${primary}`}
                                          value={times[rowKey] ?? ''}
                                          onChange={(e) => handleTimeChange(rowKey, e.target.value)}
                                          placeholder="mm:ss.cc"
                                          maxLength={8}
                                          disabled={isFinished || isSubmitting}
                                          className={`w-28 min-h-12 text-center text-xs font-mono px-2.5 border rounded-xl focus-visible:outline-2 focus-visible:outline-blue-gsc transition-colors tabular-nums
                                            ${hasError
                                              ? 'border-red-400 bg-red-50 text-red-600'
                                              : anomalyWarning
                                              ? 'border-amber-400 bg-amber-50 text-amber-800'
                                              : 'border-gray-200 bg-white text-gray-800 placeholder:text-gray-400'}
                                            ${isFinished || isSubmitting ? 'bg-gray-50 text-gray-400 cursor-not-allowed' : ''}`}
                                        />
                                        <select
                                          aria-label={`Status lane ${result.lane_number} ${primary}`}
                                          value={st}
                                          onChange={(e) => handleStatusChange(rowKey, e.target.value)}
                                          disabled={isFinished || isSubmitting}
                                          className={`w-20 min-h-12 text-xs px-1.5 border rounded-xl focus-visible:outline-2 focus-visible:outline-blue-gsc transition-colors
                                            ${(st === 'DQ' || st === 'SP' || st === 'DNS') ? 'border-red-400 text-red-600 font-bold' : 'border-gray-200 text-gray-600'}
                                            ${isFinished || isSubmitting ? 'bg-gray-50 cursor-not-allowed' : 'bg-white cursor-pointer hover:border-[#198182]'}`}
                                        >
                                          <option value="No">No</option>
                                          <option value="DQ">DQ</option>
                                          <option value="SP">SP</option>
                                          <option value="DNS">DNS</option>
                                        </select>
                                        {hasError && (
                                          <span title="Format waktu harus mm:ss.cc" className="inline-flex">
                                            <Icon
                                              icon="mdi:alert-circle"
                                              className="text-red-500 text-base flex-shrink-0"
                                            />
                                          </span>
                                        )}
                                        {!hasError && anomalyWarning && (
                                          <span title={anomalyWarning} className="inline-flex">
                                            <Icon
                                              icon="mdi:alert-outline"
                                              className="text-amber-500 text-base flex-shrink-0"
                                            />
                                          </span>
                                        )}
                                      </div>
                                    </td>
                                    <td className="py-3 px-3 text-center text-xs font-bold text-[#198182] tabular-nums">
                                      {liveRank?.rank_heat ?? '-'}
                                    </td>
                                    <td className="py-3 px-3 text-center text-xs font-bold text-[#2ECC71] tabular-nums">
                                      {liveRank?.rank_jenjang ?? '-'}
                                    </td>
                                  </tr>
                                )
                              })
                            )}
                          </tbody>
                        </table>
                      </div>

                      {anomaliesByKey.size > 0 && (
                        <div
                          role="status"
                          className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-2.5"
                        >
                          <Icon icon="mdi:alert-outline" className="text-amber-600 text-lg shrink-0 mt-0.5" />
                          <div className="text-[11px] text-amber-900 space-y-0.5">
                            <p className="font-bold">
                              Peringatan anomali waktu ({anomaliesByKey.size} lintasan)
                            </p>
                            {Array.from(anomaliesByKey.values()).map((msg, i) => (
                              <p key={i}>{msg}</p>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )
                })()}

                {/* Warning box + tombol — hanya jika bukan FINISHED */}
                {selectedHeat.status !== 'FINISHED' && (
                  <>
                    <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl px-4 py-3.5 flex items-start gap-x-3">
                      <div className="flex flex-col gap-y-1">
                        <ul className="text-[11px] text-gray-800 list-disc list-inside space-y-0.5">
                          <li>Setelah dikirim, data akan menunggu kurasi admin</li>
                        </ul>
                        <p className="text-[10px] text-gray-600 font-medium">*Data yang sudah dikirim tidak dapat diubah. Jika ada kesalahan, hubungi admin.</p>
                      </div>
                    </div>

                    <div className="flex justify-end gap-x-3">
                      <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isSubmitting || selectedHeat.results.length === 0}
                        aria-busy={isSubmitting}
                        className="w-full sm:w-auto min-h-12 bg-[#198182] hover:bg-[#124747] disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-bold px-7 py-3 rounded-xl flex items-center justify-center gap-x-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-gsc cursor-pointer shadow-sm"
                      >
                        {isSubmitting
                          ? <><Icon icon="mdi:loading" className="animate-spin motion-reduce:animate-none text-base" /> Mengirim...</>
                          : <><span>Kirim ke Admin</span><Icon icon="mdi:send" className="text-base" /></>
                        }
                      </button>
                    </div>
                  </>
                )}

                {selectedHeat.status === 'FINISHED' && (
                  <div className="flex justify-end">
                    <span className="bg-gray-100 text-gray-500 text-xs font-bold px-6 py-3 rounded-xl flex items-center gap-x-1.5">
                      <Icon icon="mdi:check-circle" className="text-sm text-[#2ECC71]" />
                      Heat ini sudah selesai
                    </span>
                  </div>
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
        description="Pilih nomor lomba untuk menginput waktu atau status lintasan."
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

