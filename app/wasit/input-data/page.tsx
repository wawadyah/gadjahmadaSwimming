'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import SidebarWasit from '@/components/SidebarWasit'
import { compareWasitItems, deriveCategoryEventStatus, EVENT_STATUS_LABELS, type CanonicalEventStatus } from '@/lib/eventStatus'
import { normalizeInstitutionName } from '@/lib/formatInstitution'
import { toTitleCase } from '@/lib/formatName'
import { computeRaceRankings } from '@/lib/ranking'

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
  registration_id: string
  lane_number: number
  finish_time: string | null
  is_disqualified: boolean
  is_sparing: boolean
  is_dns?: boolean
  athlete_name: string
  institution: string
  institution_type?: string
}

  // ─── Helpers ──────────────────────────────────────────────────────────────────

  const genderLabel = (g: string) => {
    if (g === 'MALE') return 'Putra'
    if (g === 'FEMALE') return 'Putri'
    return 'Campuran'
  }

  function isValidTime(val: string): boolean {
    const match = val.trim().match(/^(\d{2}):(\d{2})[\.:](\d{2})$/)
    if (!match) return false
    const minutes = parseInt(match[1], 10)
    const seconds = parseInt(match[2], 10)
    return minutes < 60 && seconds < 60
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
    const [isSubmitting, setIsSubmitting] = useState(false)

    const groupedHeats = React.useMemo(() => {
      const groups: Record<string, HeatItem[]> = {}
      heats.forEach(h => {
        const key = `${h.category.distance_meters}-${h.category.stroke}-${h.category.gender}`
        if (!groups[key]) groups[key] = []
        groups[key].push(h)
      })
      const result = Object.values(groups)
      result.forEach(group => {
        group.sort((a, b) =>
          compareWasitItems(
            {
              event_status: a.status,
              event_number: a.event_number,
              heat_number: a.heat_number,
              distance_meters: a.category.distance_meters,
              stroke: a.category.stroke,
              gender: a.category.gender,
            },
            {
              event_status: b.status,
              event_number: b.event_number,
              heat_number: b.heat_number,
              distance_meters: b.category.distance_meters,
              stroke: b.category.stroke,
              gender: b.category.gender,
            }
          )
        )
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
    const fetchHeats = useCallback(async () => {
      try {
        setIsLoading(true)
        const res = await fetchWithAuth('/api/referee/heats', { method: 'GET' })
        if (res.status === 401) { localStorage.removeItem('token'); router.push('/login'); return }

        const data = await res.json()
        const list: HeatItem[] = data.data ?? []
        setHeats(list)

        const auto = list.find(h => h.status === 'ON_GOING') ?? list[0] ?? null
        if (auto) selectHeat(auto)
      } catch {
        /* silent */
      } finally {
        setIsLoading(false)
      }
    }, [router]) // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => { fetchHeats() }, [fetchHeats])

    // ── Pilih heat ─────────────────────────────────────────────────────────────
    function selectHeat(heat: HeatItem) {
      setSelectedHeat(heat)
      const initTimes: Record<string, string> = {}
      const initStatuses: Record<string, string> = {}
      heat.results.forEach(r => {
        initTimes[r.registration_id] = r.finish_time ?? ''
        initStatuses[r.registration_id] = r.is_dns ? 'DNS' : r.is_disqualified ? 'DQ' : (r.is_sparing ? 'SP' : 'No')
      })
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

      setTimes(prev => ({ ...prev, [regId]: formatted }))
      setErrors(prev => ({ ...prev, [regId]: false }))
    }

    // ── Submit hasil (tidak mengubah status heat) ──────────────────────────────
    async function handleSubmit() {
      if (!selectedHeat) return
  
      const isEstafet = (selectedHeat.category.stroke.toLowerCase().match(/estafet|4x|4 x/i) || selectedHeat.category.name.toLowerCase().match(/estafet|4x|4 x/i));
      const groupedByLane = new Map<number, string>();
      selectedHeat.results.forEach(r => {
         if (!groupedByLane.has(r.lane_number)) groupedByLane.set(r.lane_number, r.registration_id);
      });

      const newErrors: Record<string, boolean> = {}
      let hasError = false
      selectedHeat.results.forEach(r => {
        const repId = isEstafet ? groupedByLane.get(r.lane_number)! : r.registration_id;
        const val = times[repId] ?? ''
        const st = statuses[repId] || 'No'
        if (st === 'No' && val && !isValidTime(val)) { newErrors[repId] = true; hasError = true }
      })
      if (hasError) { setErrors(newErrors); return }
  
      try {
        setIsSubmitting(true)
        const res = await fetchWithAuth('/api/referee/results', {
          method: 'POST',
          body: JSON.stringify({
            heat_id: selectedHeat.id,
            results: selectedHeat.results.map(r => {
              const repId = isEstafet ? groupedByLane.get(r.lane_number)! : r.registration_id;
              return {
                registration_id: r.registration_id,
                finish_time: times[repId]?.trim().replace(/:(\d{2})$/, '.$1') || null,
                is_disqualified: statuses[repId] === 'DQ',
                is_sparing: statuses[repId] === 'SP',
                is_dns: statuses[repId] === 'DNS'
              };
            }),
          }),
        })
        if (res.status === 401) { localStorage.removeItem('token'); router.push('/login'); return }
        const result = await res.json()
        if (!res.ok) { alert(result.message || 'Gagal mengirim data'); return }

        // Automatically finish heat after saving results
        const resFinish = await fetchWithAuth(`/api/referee/heats/${selectedHeat.id}/finish`, {
          method: 'PATCH',
        })
        if (!resFinish.ok) {
           alert('Berhasil menyimpan, tetapi gagal menandai heat selesai.')
           return
        }

        alert('Data berhasil dikirim ke Admin!')
        fetchHeats()
      } catch {
        alert('Terjadi kesalahan saat mengirim data.')
      } finally {
        setIsSubmitting(false)
      }
    }

    // ─── Render ───────────────────────────────────────────────────────────────
    const isEstafetRender = selectedHeat ? (selectedHeat.category.stroke.toLowerCase().match(/estafet|4x|4 x/i) || selectedHeat.category.name.toLowerCase().match(/estafet|4x|4 x/i)) : false;

    const liveRanksByRegId = React.useMemo(() => {
      const map = new Map<string, { rank_heat: number | null; rank_jenjang: number | null }>()
      if (!selectedHeat) return map

      const eventKey = `${selectedHeat.category.distance_meters}-${selectedHeat.category.stroke}-${selectedHeat.category.gender}`
      const eventHeats = heats.filter(
        (h) => `${h.category.distance_meters}-${h.category.stroke}-${h.category.gender}` === eventKey
      )

      const allEventRows = eventHeats.flatMap((h) => {
        const isCurrent = h.id === selectedHeat.id
        return h.results.map((r) => {
          const rawStatus = isCurrent
            ? (statuses[r.registration_id] || 'No')
            : (r.is_dns ? 'DNS' : r.is_disqualified ? 'DQ' : r.is_sparing ? 'SP' : 'NO')
          const rawTime = isCurrent
            ? (times[r.registration_id] ?? '')
            : r.finish_time
          return {
            id: r.registration_id,
            event_id: eventKey,
            heat_number: h.heat_number,
            lane_number: r.lane_number,
            jenjang: r.institution_type ?? 'SMA',
            gender: h.category.gender,
            finish_time: rawTime,
            status: rawStatus.toUpperCase() === 'NO' ? 'NO' : rawStatus.toUpperCase(),
          }
        })
      })

      const ranked = computeRaceRankings(allEventRows)
      for (const row of ranked) {
        if (row.id) {
          map.set(row.id, { rank_heat: row.rank_heat, rank_jenjang: row.rank_jenjang })
        }
      }
      return map
    }, [heats, selectedHeat, times, statuses])
    return (
      <div className="flex min-h-screen bg-[#F4F9F9]">
        <SidebarWasit />

        <main className="pt-16 md:pt-0 md:pl-[290px] w-full min-h-screen flex flex-col">

          {/* Header */}
          <header className="px-8 pt-7 pb-3 flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-extrabold text-[#198182] tracking-tight">
                Halo, Wasit!
              </h1>
              <p className="text-[11px] text-gray-400 font-medium mt-0.5">
                Inputkan data dengan sepenuh hati untuk hasil yang mungkin!
              </p>
            </div>
            <Image src="/logo_gsc.png" alt="Logo" width={59} height={59} className="object-contain" />
          </header>

          {/* Body 2-col */}
          <div className="flex flex-1 gap-x-5 px-8 pb-8 pt-2">

            {/* ── Left: Daftar Heat ──────────────────────────────────────────── */}
            <div className="w-[240px] flex-shrink-0 flex flex-col gap-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-extrabold text-gray-700">Daftar Heat Hari Ini</h2>
                <button
                  onClick={fetchHeats}
                  title="Refresh"
                  className="text-gray-400 hover:text-[#198182] transition-colors cursor-pointer"
                >
                  <Icon icon="mdi:refresh" className="text-base" />
                </button>
              </div>

              {isLoading ? (
                <p className="text-[10px] text-gray-400 text-center py-6">Memuat heat...</p>
              ) : heats.length === 0 ? (
                <p className="text-[10px] text-gray-400 text-center py-6">Belum ada heat yang ditugaskan.</p>
              ) : (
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
                        onClick={() => {
                          const target = group.find(h => h.status === 'ON_GOING') || group.find(h => h.status === 'SCHEDULED') || group[0]
                          selectHeat(target)
                        }}
                        className={`w-full text-left bg-white rounded-xl border px-3 py-3 flex items-center justify-between gap-x-2 transition-all cursor-pointer
                          ${active
                            ? 'border-[#198182] shadow-sm ring-1 ring-[#198182]/20'
                            : 'border-gray-100 hover:border-[#198182]/40 hover:shadow-sm'}`}
                      >
                        <div className="flex flex-col gap-y-1 min-w-0">
                          <span className="text-[11px] font-bold text-gray-800 leading-tight truncate">
                            {firstHeat.category.distance_meters}m {firstHeat.category.stroke} ({genderLabel(firstHeat.category.gender)})
                          </span>
                          <span className="text-[9px] text-gray-400 font-medium">
                            {group.length} Heat
                          </span>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md w-fit mt-0.5 ${sl.color}`}>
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
              )}
            </div>

            {/* ── Right: Detail Heat & Form ──────────────────────────────────── */}
            <div className="flex-1 flex flex-col gap-y-4">
              {!selectedHeat ? (
                <div className="flex-1 flex items-center justify-center bg-white rounded-2xl border border-gray-100 text-xs text-gray-400">
                  Pilih heat dari daftar di sebelah kiri.
                </div>
              ) : (
                <>
                  {/* Title bar */}
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold text-gray-900">
                      {selectedHeat.category.distance_meters}m {selectedHeat.category.stroke} ({genderLabel(selectedHeat.category.gender)})
                    </h2>
                    
                    <div className="flex items-center gap-x-2">
                      <button 
                        onClick={handlePrevHeat} 
                        disabled={!hasPrev} 
                        className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#198182]/20 text-[#198182] hover:bg-[#E8F8F0] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <Icon icon="mdi:chevron-left" className="text-lg" />
                      </button>
                      
                      <span className="bg-[#E8F8F0] text-[#198182] text-[11px] font-extrabold px-4 py-1.5 rounded-lg">
                        Heat {selectedHeat.heat_number} dari {selectedHeat.total_heats_in_category}
                      </span>
                      
                      <button 
                        onClick={handleNextHeat} 
                        disabled={!hasNext} 
                        className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#198182]/20 text-[#198182] hover:bg-[#E8F8F0] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <Icon icon="mdi:chevron-right" className="text-lg" />
                      </button>
                    </div>
                  </div>

                {/* Info banner */}
                <div className="bg-[#E8F8F0] border border-[#B2DFDB] rounded-xl px-4 py-2.5 flex items-center gap-x-2.5">
                  <Icon icon="mdi:information-outline" className="text-[#198182] text-base flex-shrink-0" />
                  <p className="text-[11px] text-[#198182] font-medium">
                    Masukkan hasil waktu setiap lane dengan format{' '}
                    <span className="font-extrabold">mm:ss.cc</span>{' '}
                    <span className="text-gray-500">(contoh: 00:27.15)</span>
                  </p>
                </div>

                {/* Tabel lane */}
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-[#F4F9F9] border-b border-gray-100 text-[11px] font-bold text-gray-600">
                        <th className="py-3.5 px-4 text-center w-16">Lane</th>
                        {!isEstafetRender && <th className="py-3.5 px-4 text-left">Atlet</th>}
                        <th className="py-3.5 px-4 text-left">Asal Institusi</th>
                        <th className="py-3.5 px-3 text-center w-28">Jenjang</th>
                        <th className="py-3.5 px-4 text-center w-44">Waktu</th>
                        <th className="py-3.5 px-3 text-center w-24">Rank Heat</th>
                        <th className="py-3.5 px-3 text-center w-24">Rank Jenjang</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {selectedHeat.results.length === 0 ? (
                        <tr>
                          <td colSpan={isEstafetRender ? 6 : 7} className="py-8 text-center text-xs text-gray-400">
                            Belum ada atlet dalam heat ini.
                          </td>
                        </tr>
                      ) : (
                        (() => {
                          const isEstafet = (selectedHeat.category.stroke.toLowerCase().match(/estafet|4x|4 x/i) || selectedHeat.category.name.toLowerCase().match(/estafet|4x|4 x/i));
                          let displayResults = [...selectedHeat.results].sort((a, b) => a.lane_number - b.lane_number);

                          if (isEstafet) {
                            const uniqueLanes = new Map<number, typeof selectedHeat.results[0]>();
                            displayResults.forEach(r => {
                              if (!uniqueLanes.has(r.lane_number)) uniqueLanes.set(r.lane_number, r);
                            });
                            displayResults = Array.from(uniqueLanes.values());

                            const counts = new Map<string, number>();
                            displayResults.forEach(r => {
                              const inst = normalizeInstitutionName(r.institution);
                              counts.set(inst, (counts.get(inst) || 0) + 1);
                            });
                            const currentCounts = new Map<string, number>();
                            displayResults.forEach(r => {
                              const inst = normalizeInstitutionName(r.institution);
                              if ((counts.get(inst) || 0) > 1) {
                                const idx = (currentCounts.get(inst) || 0) + 1;
                                currentCounts.set(inst, idx);
                                (r as any)._teamName = `${inst} TIM-${idx}`;
                              } else {
                                (r as any)._teamName = inst;
                              }
                            });
                          }

                          return displayResults.map((result) => {
                            const hasError = errors[result.registration_id]
                            const isFinished = selectedHeat.status === 'FINISHED'
                            const athleteName = isEstafet ? ((result as any)._teamName) : toTitleCase(result.athlete_name);
                            const liveRank = liveRanksByRegId.get(result.registration_id);

                            return (
                              <tr key={result.registration_id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="py-3 px-4 text-center text-xs font-bold text-gray-700">
                                  {result.lane_number}
                                </td>
                                {!isEstafetRender && <td className="py-3 px-4 text-xs font-semibold text-gray-800">{athleteName}</td>}
                                <td className="py-3 px-4 text-xs text-gray-500">
                                  {normalizeInstitutionName(result.institution)}
                                </td>
                                <td className="py-3 px-3 text-center text-[11px] font-medium text-gray-600">
                                  {result.institution_type || '-'}
                                </td>
                                <td className="py-3 px-4">
                                  <div className="flex items-center justify-center gap-x-2">
                                    <input
                                      type="text"
                                      value={times[result.registration_id] ?? ''}
                                      onChange={(e) => handleTimeChange(result.registration_id, e.target.value)}
                                      placeholder="mm:ss.cc"
                                      maxLength={8}
                                      disabled={isFinished}
                                      className={`w-24 text-center text-xs font-mono px-2 py-1.5 border rounded-lg focus:outline-none transition-colors
                                        ${hasError
                                          ? 'border-red-400 bg-red-50 text-red-600 focus:border-red-500'
                                          : 'border-gray-200 focus:border-[#198182] bg-white text-gray-800 placeholder:text-gray-400'}
                                        ${isFinished ? 'bg-gray-50 text-gray-400 cursor-not-allowed' : ''}`}
                                    />
                                    <select
                                      value={statuses[result.registration_id] || 'No'}
                                      onChange={(e) => setStatuses(prev => ({ ...prev, [result.registration_id]: e.target.value }))}
                                      disabled={isFinished}
                                      className={`w-16 text-xs px-1 py-1.5 border rounded-lg focus:outline-none transition-colors
                                        ${(statuses[result.registration_id] === 'DQ' || statuses[result.registration_id] === 'SP' || statuses[result.registration_id] === 'DNS') ? 'border-red-400 text-red-600 font-bold' : 'border-gray-200 text-gray-600'}
                                        ${isFinished ? 'bg-gray-50 cursor-not-allowed' : 'bg-white cursor-pointer hover:border-[#198182]'}`}
                                    >
                                      <option value="No">No</option>
                                      <option value="DQ">DQ</option>
                                      <option value="SP">SP</option>
                                      <option value="DNS">DNS</option>
                                    </select>
                                    {hasError && (
                                      <Icon
                                        icon="mdi:alert-circle"
                                        className="text-red-500 text-base flex-shrink-0"
                                      />
                                    )}
                                  </div>
                                </td>
                                <td className="py-3 px-3 text-center text-xs font-bold text-[#198182]">
                                  {liveRank?.rank_heat ?? '-'}
                                </td>
                                <td className="py-3 px-3 text-center text-xs font-bold text-[#2ECC71]">
                                  {liveRank?.rank_jenjang ?? '-'}
                                </td>
                              </tr>
                            )
                          })
                        })()
                      )}
                    </tbody>
                  </table>
                </div>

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
                        onClick={handleSubmit}
                        disabled={isSubmitting || selectedHeat.results.length === 0}
                        className="bg-[#198182] hover:bg-[#124747] disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-bold px-7 py-3 rounded-xl flex items-center gap-x-2 transition-colors cursor-pointer shadow-sm"
                      >
                        {isSubmitting
                          ? <><Icon icon="mdi:loading" className="animate-spin text-base" /> Mengirim...</>
                          : <><span>Kirim ke Admin</span><Icon icon="mdi:send" className="text-base" /></>
                        }
                      </button>
                    </div>
                  </>
                )}

                {selectedHeat.status === 'FINISHED' && (
                  <div className="flex justify-end">
                    <span className="bg-gray-100 text-gray-400 text-xs font-bold px-6 py-3 rounded-xl flex items-center gap-x-1.5">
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
    </div>
  )
}

