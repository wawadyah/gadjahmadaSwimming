'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import ModalPickCompetition from './ModalPickCompetition'
import { RelayTeamDTO } from './relayTypes'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { Icon } from '@iconify/react'
import { TableSkeleton } from '@/components/ui/loading'

interface AthleteData {
  id: string
  student_id?: string | null
  full_name: string
  institution: string
  institution_type: string
  gender: 'MALE' | 'FEMALE'
  registrations: Array<{
    id: string
    category?: {
      id: string
      event_number_id?: string | null
    } | null
    payment?: { status?: string } | null
  }>
}

type StatusFilter = 'ALL' | 'UNPICKED' | 'UNPAID' | 'PENDING' | 'VERIFIED'

const ROWS_PER_PAGE = 5

interface TableNotPickProps {
  refreshTrigger?: number
  isRegistrationOpen?: boolean
  onOpenSummary?: () => void
  onChanged?: () => void
}

function resolveAthleteStatus(
  atlet: AthleteData,
  relayStatuses: Array<{ teamStatus: string; paymentStatus: string }>
) {
  const hasIndiv = atlet.registrations && atlet.registrations.length > 0
  const hasLockedRelay = relayStatuses.some(
    (r) => r.teamStatus === 'APPROVED_LOCKED' || r.teamStatus === 'SUBMITTED'
  )

  if (!hasIndiv && !hasLockedRelay) {
    return {
      key: 'UNPICKED' as const,
      label: 'Belum memilih nomor',
      badge: 'bg-[#FCE8E6] text-[#E63946]',
      icon: 'mdi:alert-circle',
      actionLabel: 'Pilih Nomor Lomba',
      actionType: 'PICK' as const,
    }
  }

  const hasRejected =
    atlet.registrations.some((r) => r.payment?.status === 'REJECTED') ||
    relayStatuses.some((r) => r.paymentStatus === 'REJECTED')
  const hasUnpaid =
    atlet.registrations.some((r) => !r.payment) ||
    relayStatuses.some(
      (r) =>
        (r.teamStatus === 'APPROVED_LOCKED' || r.teamStatus === 'SUBMITTED') &&
        r.paymentStatus === 'UNPAID'
    )
  const hasPending =
    atlet.registrations.some((r) => r.payment?.status === 'PENDING') ||
    relayStatuses.some((r) => r.paymentStatus === 'PENDING_VERIFICATION')
  const hasSuccess =
    atlet.registrations.some(
      (r) => r.payment?.status === 'SUCCESS' || r.payment?.status === 'VERIFIED'
    ) || relayStatuses.some((r) => r.paymentStatus === 'PAID')

  if (hasRejected) {
    return {
      key: 'PENDING' as const,
      label: 'Pembayaran ditolak',
      badge: 'bg-[#FCE8E6] text-[#E63946]',
      icon: 'mdi:close-circle',
      actionLabel: 'Perbaiki Pembayaran',
      actionType: 'REVIEW_PAYMENTS' as const,
    }
  }
  if (hasUnpaid) {
    return {
      key: 'UNPAID' as const,
      label: 'Belum dibayar',
      badge: 'bg-blue-50 text-[#1A40C4]',
      icon: 'mdi:cart-outline',
      actionLabel: 'Bayar Sekarang',
      actionType: 'OPEN_SUMMARY' as const,
    }
  }
  if (hasPending) {
    return {
      key: 'PENDING' as const,
      label: 'Menunggu verifikasi',
      badge: 'bg-[#FFF3CD] text-[#B7791F]',
      icon: 'mdi:clock-outline',
      actionLabel: 'Lihat Pembayaran',
      actionType: 'REVIEW_PAYMENTS' as const,
    }
  }
  if (hasSuccess) {
    return {
      key: 'VERIFIED' as const,
      label: 'Pembayaran lunas',
      badge: 'bg-[#E8F8F0] text-[#1E8449]',
      icon: 'mdi:check-circle',
      actionLabel: 'Lihat Pembayaran',
      actionType: 'REVIEW_PAYMENTS' as const,
    }
  }

  return {
    key: 'UNPAID' as const,
    label: 'Belum dibayar',
    badge: 'bg-blue-50 text-[#1A40C4]',
    icon: 'mdi:cart-outline',
    actionLabel: 'Bayar Sekarang',
    actionType: 'OPEN_SUMMARY' as const,
  }
}

export default function TableNotPick({
  refreshTrigger = 0,
  isRegistrationOpen = true,
  onOpenSummary,
  onChanged,
}: TableNotPickProps = {}) {
  const router = useRouter()
  const [athletes, setAthletes] = useState<AthleteData[]>([])
  const [relayByAthlete, setRelayByAthlete] = useState<
    Record<string, Array<{ teamStatus: string; paymentStatus: string }>>
  >({})
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedAthlete, setSelectedAthlete] = useState<AthleteData | null>(null)
  const [isLombaOpen, setIsLombaOpen] = useState(false)

  const fetchNotPickedAthletes = useCallback(async () => {
    try {
      setLoading(true)
      const [res, resRelay] = await Promise.all([
        fetchWithAuth('/api/athletes?limit=1000', { method: 'GET' }),
        fetchWithAuth('/api/relay-teams', { method: 'GET' }),
      ])
      if (!res.ok) throw new Error('Gagal mengambil data peserta')
      const result = await res.json()
      setAthletes(result.data || [])

      if (resRelay.ok) {
        const relayJson = await resRelay.json().catch(() => ({}))
        const teams = (relayJson.data || []) as RelayTeamDTO[]
        const nextMap: Record<
          string,
          Array<{ teamStatus: string; paymentStatus: string }>
        > = {}
        for (const team of teams) {
          for (const m of team.members) {
            if (m.membership_status !== 'CONFIRMED' || !m.athlete?.id) continue
            if (!nextMap[m.athlete.id]) nextMap[m.athlete.id] = []
            nextMap[m.athlete.id].push({
              teamStatus: team.team_status,
              paymentStatus: team.payment_status,
            })
          }
        }
        setRelayByAthlete(nextMap)
      }
    } catch (error) {
      console.error('Error fetching table not pick:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(() => fetchNotPickedAthletes())
  }, [fetchNotPickedAthletes, refreshTrigger])

  const getInitial = (name: string) =>
    name
      ? name
          .split(' ')
          .filter(Boolean)
          .map((n) => n[0])
          .slice(0, 2)
          .join('')
          .toUpperCase()
      : '??'

  const filteredAthletes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return athletes.filter((atlet) => {
      const st = resolveAthleteStatus(atlet, relayByAthlete[atlet.id] || [])
      if (statusFilter !== 'ALL' && st.key !== statusFilter) return false
      if (!q) return true
      return (
        atlet.full_name?.toLowerCase().includes(q) ||
        atlet.institution?.toLowerCase().includes(q) ||
        (atlet.student_id || '').toLowerCase().includes(q)
      )
    })
  }, [athletes, relayByAthlete, searchQuery, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filteredAthletes.length / ROWS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const startIdx = (safePage - 1) * ROWS_PER_PAGE
  const paginatedData = filteredAthletes.slice(startIdx, startIdx + ROWS_PER_PAGE)

  const handleRowAction = (
    atlet: AthleteData,
    actionType: 'PICK' | 'OPEN_SUMMARY' | 'REVIEW_PAYMENTS'
  ) => {
    if (actionType === 'PICK') {
      if (!isRegistrationOpen) return
      setSelectedAthlete(atlet)
      setIsLombaOpen(true)
    } else if (actionType === 'OPEN_SUMMARY') {
      onOpenSummary?.()
    } else {
      router.push('/ringkasan-pembayaran')
    }
  }

  const selectedRegisteredCategoryIds = useMemo(() => {
    if (!selectedAthlete) return []
    return selectedAthlete.registrations
      .map((r) => r.category?.id)
      .filter((id): id is string => Boolean(id))
  }, [selectedAthlete])

  const selectedRegisteredEventNumberIds = useMemo(() => {
    if (!selectedAthlete) return []
    return selectedAthlete.registrations
      .map((r) => r.category?.event_number_id)
      .filter((id): id is string => Boolean(id))
  }, [selectedAthlete])

  return (
    <div className="w-full gsc-card p-5 sm:p-6 flex flex-col gap-y-4">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h3 className="text-[15px] font-bold text-gray-900">
            Status Pendaftaran &amp; Pembayaran Atlet
          </h3>
          <span className="bg-[#E6F3F3] text-[#198182] text-[11px] font-bold px-2.5 py-1 rounded-full tabular-nums">
            {athletes.length} Atlet
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full lg:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Icon
              icon="mdi:magnify"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#198182] text-lg"
            />
            <input
              type="text"
              placeholder="Cari nama atlet atau institusi..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              className="h-10 border border-gray-200 rounded-xl pl-9 pr-3.5 text-xs font-medium focus:outline-none focus:border-[#198182] w-full sm:w-60 placeholder:text-gray-400"
            />
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {(
          [
            { key: 'ALL', label: 'Semua' },
            { key: 'UNPICKED', label: 'Belum Pilih' },
            { key: 'UNPAID', label: 'Belum Bayar' },
            { key: 'PENDING', label: 'Menunggu' },
            { key: 'VERIFIED', label: 'Lunas' },
          ] as Array<{ key: StatusFilter; label: string }>
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setStatusFilter(tab.key)
              setCurrentPage(1)
            }}
            className={`min-h-9 px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
              statusFilter === tab.key
                ? 'bg-[#198182] text-white'
                : 'bg-[#F4F9F9] text-gray-600 hover:bg-[#E6F3F3]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <TableSkeleton rows={5} columns={6} />
      ) : filteredAthletes.length === 0 ? (
        <div className="py-10 text-center text-xs text-gray-400 font-medium bg-[#F4F9F9]/60 rounded-xl border border-dashed border-gray-200">
          {searchQuery || statusFilter !== 'ALL'
            ? 'Tidak ada atlet yang cocok dengan filter saat ini.'
            : 'Belum ada data atlet pada kontingen Anda.'}
        </div>
      ) : (
        <>
          {/* Mobile Card View */}
          <div className="flex flex-col gap-3 md:hidden">
            {paginatedData.map((atlet) => {
              const st = resolveAthleteStatus(atlet, relayByAthlete[atlet.id] || [])
              const isPickDisabled = st.actionType === 'PICK' && !isRegistrationOpen
              return (
                <div
                  key={atlet.id}
                  className="bg-[#F4F9F9]/60 border border-gray-200/80 rounded-xl p-4 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 bg-[#E6F3F3] text-[#198182] font-bold text-xs rounded-full flex items-center justify-center shrink-0">
                        {getInitial(atlet.full_name)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-gray-900 truncate">
                          {atlet.full_name}
                        </div>
                        <div className="text-[11px] text-gray-500 truncate">
                          {atlet.institution} · {atlet.gender === 'MALE' ? 'Putra' : 'Putri'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div
                      className={`inline-flex items-center gap-x-1.5 px-2.5 py-1 rounded-md ${st.badge}`}
                    >
                      <Icon icon={st.icon} className="text-sm" />
                      <span className="text-[10px] font-bold">{st.label}</span>
                    </div>
                    <span className="text-[10px] font-mono text-gray-500">
                      ID: {atlet.student_id || '-'}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={isPickDisabled}
                    onClick={() => handleRowAction(atlet, st.actionType)}
                    className={`w-full min-h-10 text-xs font-bold px-4 py-2 rounded-lg inline-flex items-center justify-center gap-x-2 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      st.actionType === 'OPEN_SUMMARY'
                        ? 'bg-[#1A40C4] hover:bg-[#122FA3] text-white'
                        : 'bg-[#124747] hover:bg-[#0a2e2e] text-white'
                    }`}
                  >
                    <span>{st.actionLabel}</span>
                    <Icon icon="lucide:arrow-right" className="w-3.5 h-3.5" />
                  </button>
                </div>
              )
            })}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block w-full overflow-x-auto">
            <table className="w-full min-w-[780px] text-left border-collapse">
              <thead>
                <tr className="bg-[#E6F3F3]/60 text-[#124747] text-xs font-bold border-b border-gray-100">
                  <th className="py-3.5 px-4 rounded-l-xl w-12 text-center">No.</th>
                  <th className="py-3.5 px-4 w-[32%]">Nama Atlet</th>
                  <th className="py-3.5 px-4 w-32">NISN / NIM</th>
                  <th className="py-3.5 px-4 w-24">Kategori</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 rounded-r-xl text-center w-52">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100/70">
                {paginatedData.map((atlet, index) => {
                  const st = resolveAthleteStatus(atlet, relayByAthlete[atlet.id] || [])
                  const isPickDisabled = st.actionType === 'PICK' && !isRegistrationOpen
                  return (
                    <tr
                      key={atlet.id}
                      className="hover:bg-gray-50/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 text-xs font-bold text-gray-700 text-center tabular-nums">
                        {startIdx + index + 1}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-x-3">
                          <div className="w-9 h-9 bg-[#E6F3F3] text-[#198182] font-bold text-xs rounded-full flex items-center justify-center flex-shrink-0">
                            {getInitial(atlet.full_name)}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-xs font-bold text-gray-900 truncate">
                              {atlet.full_name}
                            </span>
                            <span className="text-[11px] font-medium text-gray-400 truncate">
                              {atlet.institution}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-gray-700 font-mono">
                        {atlet.student_id || '-'}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-gray-600">
                        {atlet.gender === 'MALE' ? 'Putra' : 'Putri'}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div
                          className={`inline-flex items-center gap-x-1.5 px-3 py-1.5 rounded-lg ${st.badge}`}
                        >
                          <Icon icon={st.icon} className="text-[14px]" />
                          <span className="text-[11px] font-bold">{st.label}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          disabled={isPickDisabled}
                          onClick={() => handleRowAction(atlet, st.actionType)}
                          className={`min-h-10 transition-all text-[11px] font-bold px-4 py-2 rounded-lg inline-flex items-center justify-center gap-x-1.5 cursor-pointer w-full max-w-[175px] disabled:opacity-45 disabled:cursor-not-allowed ${
                            st.actionType === 'OPEN_SUMMARY'
                              ? 'bg-[#1A40C4] hover:bg-[#122FA3] text-white'
                              : 'bg-[#124747] hover:bg-[#0a2e2e] text-white'
                          }`}
                        >
                          <span>{st.actionLabel}</span>
                          <Icon icon="lucide:arrow-right" className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Footer pagination */}
      {!loading && filteredAthletes.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
          <span className="text-[11px] text-gray-500 font-medium tabular-nums">
            Menampilkan {startIdx + 1}–{Math.min(startIdx + ROWS_PER_PAGE, filteredAthletes.length)} dari {filteredAthletes.length} atlet
          </span>

          <div className="flex items-center gap-x-1">
            <button
              type="button"
              aria-label="Halaman sebelumnya"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-[#E6F3F3] hover:border-[#198182] hover:text-[#198182] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Icon icon="mdi:chevron-left" className="text-base" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                aria-current={page === safePage ? 'page' : undefined}
                onClick={() => setCurrentPage(page)}
                className={`w-9 h-9 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer tabular-nums ${
                  page === safePage
                    ? 'bg-[#198182] border-[#198182] text-white'
                    : 'border-gray-200 text-gray-600 hover:bg-[#E6F3F3] hover:border-[#198182] hover:text-[#198182]'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              aria-label="Halaman berikutnya"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-[#E6F3F3] hover:border-[#198182] hover:text-[#198182] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Icon icon="mdi:chevron-right" className="text-base" />
            </button>
          </div>
        </div>
      )}

      {/* Modal Pilihan Nomor Lomba Individu */}
      <ModalPickCompetition
        isOpen={isLombaOpen}
        onClose={() => setIsLombaOpen(false)}
        athlete={selectedAthlete}
        registeredCategoryIds={selectedRegisteredCategoryIds}
        registeredEventNumberIds={selectedRegisteredEventNumberIds}
        onSuccess={() => {
          fetchNotPickedAthletes()
          onChanged?.()
        }}
      />
    </div>
  )
}
