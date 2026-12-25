'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import SidebarWasit from '@/components/SidebarWasit'

// ─── Types ────────────────────────────────────────────────────────────────────

interface HeatItem {
  id: string
  heat_number: number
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
  registration_id: string
  lane_number: number
  finish_time: string | null
  finish_position: number | null
  is_disqualified: boolean
  is_sparing: boolean
  disqualification_reason: string | null
  athlete_name: string
  institution: string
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

  // ── Fetch heats ───────────────────────────────────────────────────────────
  const fetchHeats = useCallback(async () => {
    try {
      setIsLoading(true)
      const res = await fetchWithAuth('/api/referee/heats', { method: 'GET' })
      if (res.status === 401) { localStorage.removeItem('token'); router.push('/login'); return }

      const data = await res.json()
      const list: HeatItem[] = data.data ?? []
      setHeats(list)

      // Auto-select: FINISHED pertama, fallback ke heat pertama
      const auto = list.find(h => h.status === 'FINISHED') ?? list[0] ?? null
      if (auto) setSelectedHeat(auto)
    } catch {
      /* silent */
    } finally {
      setIsLoading(false)
    }
  }, [router])

  useEffect(() => { fetchHeats() }, [fetchHeats])

  // ─── Render ───────────────────────────────────────────────────────────────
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

          {/* ── Left: Daftar Heat ────────────────────────────────────────── */}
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
                {heats.map((heat) => {
                  const cardStatus = resolveCardStatus(heat)
                  const cfg        = CARD_STATUS_CONFIG[cardStatus]
                  const active     = selectedHeat?.id === heat.id
                  return (
                    <button
                      key={heat.id}
                      onClick={() => setSelectedHeat(heat)}
                      className={`w-full text-left bg-white rounded-xl border px-3 py-3 flex items-center justify-between gap-x-2 transition-all cursor-pointer
                        ${active
                          ? 'border-[#198182] shadow-sm ring-1 ring-[#198182]/20'
                          : 'border-gray-100 hover:border-[#198182]/40 hover:shadow-sm'}`}
                    >
                      <div className="flex flex-col gap-y-1 min-w-0">
                        <span className="text-[11px] font-bold text-gray-800 leading-tight truncate">
                          {heat.category.distance_meters}m {heat.category.name}
                        </span>
                        <span className="text-[9px] text-gray-400 font-medium">
                          Heat {heat.heat_number} dari {heat.total_heats_in_category}
                        </span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md w-fit mt-0.5 flex items-center gap-x-1 ${cfg.color}`}>
                          {cfg.icon && <Icon icon={cfg.icon} className="text-[10px]" />}
                          {cfg.text}
                        </span>
                      </div>
                      <Icon icon="mdi:chevron-right" className="text-gray-300 text-lg flex-shrink-0" />
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* ── Right: Detail hasil ──────────────────────────────────────── */}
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
                    {selectedHeat.category.distance_meters}m {selectedHeat.category.name}
                  </h2>
                  <span className="bg-[#E8F8F0] text-[#198182] text-[11px] font-extrabold px-4 py-1.5 rounded-full">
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

                {/* Tabel hasil (read-only) */}
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-[#F4F9F9] border-b border-gray-100 text-[11px] font-bold text-gray-600">
                        <th className="py-3.5 px-4 text-center w-16">Lane</th>
                        <th className="py-3.5 px-4 text-left">Atlet</th>
                        <th className="py-3.5 px-4 text-left">Asal Institusi</th>
                        <th className="py-3.5 px-4 text-center w-36">Waktu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {selectedHeat.results.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-xs text-gray-400">
                            {selectedHeat.status === 'SCHEDULED'
                              ? 'Heat belum dimulai.'
                              : 'Belum ada data hasil untuk heat ini.'}
                          </td>
                        </tr>
                      ) : (
                        [...selectedHeat.results]
                          .sort((a, b) => a.lane_number - b.lane_number)
                          .map((result) => (
                            <tr key={result.registration_id} className="hover:bg-gray-50/50 transition-colors">
                              <td className="py-3 px-4 text-center text-xs font-bold text-gray-700">
                                {result.lane_number}
                              </td>
                              <td className="py-3 px-4">
                                <span className="text-xs font-semibold text-gray-800">
                                  {result.athlete_name}
                                </span>
                                {result.is_disqualified && (
                                  <span className="ml-2 text-[9px] font-bold text-red-500 bg-red-50 px-1.5 py-0.5 rounded">
                                    DQ
                                  </span>
                                )}
                                {result.is_sparing && (
                                  <span className="ml-2 text-[9px] font-bold text-orange-500 bg-orange-50 px-1.5 py-0.5 rounded">
                                    SP
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-xs text-gray-500">
                                {result.institution}
                              </td>
                              <td className="py-3 px-4 text-center">
                                {result.is_disqualified ? (
                                  <span className="text-[10px] font-bold text-red-400 bg-red-50 px-3 py-1.5 rounded-lg">
                                    Diskualifikasi
                                  </span>
                                ) : result.is_sparing ? (
                                  <span className="text-[10px] font-bold text-orange-400 bg-orange-50 px-3 py-1.5 rounded-lg">
                                    Sparing
                                  </span>
                                ) : result.finish_time ? (
                                  <span className="text-[11px] font-extrabold text-[#198182] bg-[#E8F8F0] px-3 py-1.5 rounded-lg font-mono">
                                    {result.finish_time}
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-gray-300 font-mono">—</span>
                                )}
                              </td>
                            </tr>
                          ))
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
    </div>
  )
}

