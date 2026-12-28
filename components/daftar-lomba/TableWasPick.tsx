'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import ModalEstafetLomba from './ModalEstafetLomba'
import ModalPickCompetition from './ModalPickCompetition'
import ModalJoinRelayTeam, { LockedJoinAthlete } from './ModalJoinRelayTeam'
import ModalConfirmDownload from './ModalConfirmDownload'
import { RelayTeamDTO } from './relayTypes'
import {
  groupLegacyRelayRegistrations,
  isEstafetCategory,
  LegacyRelayRegistrationInput,
} from './legacyRelayGrouping'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { Icon } from '@iconify/react'
import { TableSkeleton } from '@/components/ui/loading'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

interface RegistrationItem {
  id: string
  category: {
    id: string
    event_number_id?: string | null
    name: string
    stroke: string
  }
  seed_time: string
  status: string
  participation_type?: 'OFFICIAL' | 'SPARING'
  payment: { status: string } | null
  legacyTeamName?: string | null
}

interface AthleteRelayEntry {
  key: string
  teamId: string
  teamName: string
  eventNumber: number
  eventName: string
  participationType: 'OFFICIAL' | 'SPARING'
  teamStatus: RelayTeamDTO['team_status']
  paymentStatus: RelayTeamDTO['payment_status']
  membershipStatus: 'CONFIRMED' | 'PENDING_CONFIRMATION'
  seedTime: string
}

interface AthleteRow {
  id: string
  full_name: string
  gender: 'MALE' | 'FEMALE'
  institution: string
  institution_type?: string
  registrations: RegistrationItem[]
  relayEntries: AthleteRelayEntry[]
}

const ROWS_PER_PAGE = 5

function getInitial(name: string) {
  return (name || 'NA')
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase()
}

function formatSeedDisplay(seedTime: string | undefined): string {
  if (!seedTime) return '—'
  const parts = seedTime.split(':')
  return parts.length === 4 ? parts.slice(1).join(':') : seedTime
}

function paymentStatusChip(status: string | undefined) {
  switch (status) {
    case 'SUCCESS':
    case 'VERIFIED':
    case 'PAID':
      return { label: 'Lunas', cls: 'bg-[#E8F8F0] text-[#1E8449]' }
    case 'PENDING':
    case 'PENDING_VERIFICATION':
      return { label: 'Menunggu', cls: 'bg-[#FFF3CD] text-[#B7791F]' }
    case 'REJECTED':
      return { label: 'Ditolak', cls: 'bg-[#FCE8E6] text-[#E63946]' }
    default:
      return { label: 'Belum Dibayar', cls: 'bg-gray-100 text-gray-500' }
  }
}

function relayEntryStatusChip(entry: AthleteRelayEntry) {
  if (entry.membershipStatus === 'PENDING_CONFIRMATION') {
    return { label: 'Undangan', cls: 'bg-amber-100 text-amber-800' }
  }
  if (entry.teamStatus === 'DRAFT' || entry.teamStatus === 'REJECTED') {
    return { label: 'Draft Tim', cls: 'bg-gray-100 text-gray-600' }
  }
  return paymentStatusChip(entry.paymentStatus)
}

interface TableWasPickProps {
  refreshTrigger?: number
  isRegistrationOpen?: boolean
  pendingInviteCount?: number
  onOpenSummary?: () => void
  onChanged?: () => void
}

export default function TableWasPick({
  refreshTrigger = 0,
  isRegistrationOpen = true,
  pendingInviteCount = 0,
  onOpenSummary,
  onChanged,
}: TableWasPickProps = {}) {
  const [atletList, setAtletList] = useState<AthleteRow[]>([])
  const [relayTeamsCount, setRelayTeamsCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  // Modal Estafet (Daftar Tim + Buat Tim Estafet 1 Manager / Kode Tim)
  const [isEstafetOpen, setIsEstafetOpen] = useState(false)

  // Modal Individu (+ Tambah Individu)
  const [isIndividuOpen, setIsIndividuOpen] = useState(false)
  const [selectedAthlete, setSelectedAthlete] = useState<AthleteRow | null>(null)

  // Modal Gabung via Kode (terkunci ke atlet pada baris yang diklik)
  const [joinTargetAthlete, setJoinTargetAthlete] = useState<LockedJoinAthlete | null>(null)

  // Modal Confirm Download PDF
  const [isDownloadOpen, setIsDownloadOpen] = useState(false)

  const fetchRegisteredData = useCallback(async () => {
    try {
      setLoading(true)
      const [resReg, resRelay] = await Promise.all([
        fetchWithAuth('/api/registrations', { method: 'GET' }),
        fetchWithAuth('/api/relay-teams', { method: 'GET' }),
      ])

      const map: Record<string, AthleteRow> = {}
      let legacyTeamCount = 0
      let modernTeamCount = 0

      if (resReg.ok) {
        const result = await resReg.json()
        const rawRegs = (result.data || []) as LegacyRelayRegistrationInput[]
        const { teams: legacyTeams, teamNameByRegId } =
          groupLegacyRelayRegistrations(rawRegs)
        legacyTeamCount = legacyTeams.length

        rawRegs.forEach((reg) => {
          if (!reg.athlete) return
          const aid = reg.athlete.id
          if (!map[aid]) {
            map[aid] = {
              id: aid,
              full_name: reg.athlete.full_name,
              gender: reg.athlete.gender,
              institution: reg.athlete.institution,
              institution_type: reg.athlete.institution_type,
              registrations: [],
              relayEntries: [],
            }
          }
          map[aid].registrations.push({
            id: reg.id,
            category: reg.category,
            seed_time: reg.seed_time,
            status: reg.status,
            participation_type: reg.participation_type,
            payment: reg.payment,
            legacyTeamName: teamNameByRegId[reg.id] ?? null,
          })
        })
      }

      if (resRelay.ok) {
        const relayJson = await resRelay.json().catch(() => ({}))
        const teams = (relayJson.data || []) as RelayTeamDTO[]
        modernTeamCount = teams.length

        const nowMs = Date.now()
        for (const team of teams) {
          for (const member of team.members) {
            // Tampilkan hanya atlet yang dikelola manager ini
            if (!member.can_manage || !member.athlete?.id) continue

            const isPendingValid =
              member.membership_status === 'PENDING_CONFIRMATION' &&
              (!member.expires_at || new Date(member.expires_at).getTime() >= nowMs)
            const isConfirmed = member.membership_status === 'CONFIRMED'
            if (!isConfirmed && !isPendingValid) continue

            const aid = member.athlete.id
            if (!map[aid]) {
              map[aid] = {
                id: aid,
                full_name: member.athlete.full_name,
                gender: member.athlete.gender === 'FEMALE' ? 'FEMALE' : 'MALE',
                institution: member.athlete.institution,
                institution_type: member.athlete.institution_type,
                registrations: [],
                relayEntries: [],
              }
            }

            map[aid].relayEntries.push({
              key: `${team.id}-${member.id}`,
              teamId: team.id,
              teamName: team.team_name,
              eventNumber: team.event_number.event_number,
              eventName: team.event_number.name,
              participationType: team.participation_type,
              teamStatus: team.team_status,
              paymentStatus: team.payment_status,
              membershipStatus: isConfirmed ? 'CONFIRMED' : 'PENDING_CONFIRMATION',
              seedTime: team.seed_time,
            })
          }
        }
      }

      setRelayTeamsCount(modernTeamCount + legacyTeamCount)
      setAtletList(Object.values(map))
    } catch (error) {
      console.error('Gagal memuat daftar atlet terdaftar:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(() => fetchRegisteredData())
  }, [fetchRegisteredData, refreshTrigger])

  const filteredAthletes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return atletList
    return atletList.filter((atlet) => {
      const matchName = atlet.full_name?.toLowerCase().includes(q)
      const matchInst = atlet.institution?.toLowerCase().includes(q)
      const matchReg = atlet.registrations.some((r) =>
        r.category?.name?.toLowerCase().includes(q)
      )
      const matchRelay = atlet.relayEntries.some(
        (re) =>
          re.eventName.toLowerCase().includes(q) ||
          re.teamName.toLowerCase().includes(q) ||
          String(re.eventNumber).includes(q)
      )
      return matchName || matchInst || matchReg || matchRelay
    })
  }, [atletList, searchQuery])

  const totalPages = Math.max(1, Math.ceil(filteredAthletes.length / ROWS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const startIdx = (safePage - 1) * ROWS_PER_PAGE
  const paginatedAthletes = filteredAthletes.slice(startIdx, startIdx + ROWS_PER_PAGE)

  const handleTambahIndividu = (atlet: AthleteRow) => {
    if (!isRegistrationOpen) return
    setSelectedAthlete(atlet)
    setIsIndividuOpen(true)
  }

  const handleJoinByCode = (atlet: AthleteRow) => {
    if (!isRegistrationOpen) return
    setJoinTargetAthlete({
      id: atlet.id,
      full_name: atlet.full_name,
      gender: atlet.gender,
      institution: atlet.institution,
    })
  }

  const currentRegisteredIds = useMemo(() => {
    if (!selectedAthlete) return []
    return selectedAthlete.registrations
      .map((r) => r.category?.id)
      .filter(Boolean) as string[]
  }, [selectedAthlete])

  const currentRegisteredEventNumberIds = useMemo(() => {
    if (!selectedAthlete) return []
    return selectedAthlete.registrations
      .map((r) => r.category?.event_number_id)
      .filter((id): id is string => Boolean(id))
  }, [selectedAthlete])

  const handleGeneratePDF = () => {
    const doc = new jsPDF()
    doc.setFontSize(14)
    doc.setFont('helvetica', 'bold')
    doc.text('LAPORAN PENDAFTARAN LOMBA ATLET', 14, 20)

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(`Tanggal Ekspor: ${new Date().toLocaleDateString('id-ID')}`, 14, 26)
    doc.text('Kategori Status: Semua (Individu & Estafet)', 14, 31)

    const tableData: Array<[string, string, string, string, string]> = []
    const athleteStartRowIndexes = new Set<number>()

    filteredAthletes.forEach((atlet, index) => {
      const items: Array<{ label: string; seed: string }> = []

      atlet.registrations.forEach((r) => {
        let displayName = r.category?.name || '—'
        if (displayName.includes('(')) displayName = displayName.split('(')[0].trim()
        const label = r.legacyTeamName
          ? `${displayName} (${r.legacyTeamName})`
          : displayName
        items.push({ label, seed: formatSeedDisplay(r.seed_time) })
      })

      atlet.relayEntries.forEach((re) => {
        items.push({
          label: `No. ${re.eventNumber} ${re.eventName} (${re.teamName})`,
          seed: formatSeedDisplay(re.seedTime),
        })
      })

      if (items.length === 0) {
        athleteStartRowIndexes.add(tableData.length)
        tableData.push([
          (index + 1).toString(),
          atlet.id.substring(0, 8).toUpperCase(),
          atlet.full_name,
          '—',
          '—',
        ])
        return
      }

      items.forEach((item, itemIdx) => {
        if (itemIdx === 0) athleteStartRowIndexes.add(tableData.length)
        tableData.push([
          itemIdx === 0 ? (index + 1).toString() : '',
          itemIdx === 0 ? atlet.id.substring(0, 8).toUpperCase() : '',
          itemIdx === 0 ? atlet.full_name : '',
          item.label,
          item.seed,
        ])
      })
    })

    autoTable(doc, {
      startY: 38,
      head: [['No', 'ID', 'Nama Atlet', 'Nomor Lomba', 'Seed Time']],
      body: tableData,
      theme: 'plain',
      rowPageBreak: 'avoid',
      styles: { fontSize: 8.5, cellPadding: { top: 2.2, bottom: 2.2, left: 2.5, right: 2.5 } },
      headStyles: {
        fontStyle: 'bold',
        lineWidth: { top: 0.5, bottom: 0.5 },
        lineColor: [0, 0, 0],
      },
      bodyStyles: { valign: 'top' },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 22 },
        2: { cellWidth: 38 },
        3: { cellWidth: 'auto' },
        4: { cellWidth: 24, halign: 'center' },
      },
      didParseCell: (hookData) => {
        if (
          hookData.section === 'body' &&
          hookData.row.index > 0 &&
          athleteStartRowIndexes.has(hookData.row.index)
        ) {
          hookData.cell.styles.lineWidth = { top: 0.2 }
          hookData.cell.styles.lineColor = [215, 222, 224]
        }
      },
    })

    doc.save('Laporan_Pendaftaran_Lomba.pdf')
  }

  return (
    <div className="w-full gsc-card p-5 sm:p-6 flex flex-col gap-y-4">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h3 className="text-[15px] font-bold text-gray-900">
            Daftar Atlet <span className="text-[#2ECC71]">Telah</span> Memilih Nomor Lomba
          </h3>
          <span className="bg-[#E8F8F0] text-[#1E8449] text-[11px] font-bold px-2.5 py-1 rounded-full tabular-nums">
            {atletList.length} Atlet
          </span>
          {relayTeamsCount > 0 && (
            <button
              type="button"
              onClick={() => setIsEstafetOpen(true)}
              className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold px-2.5 py-1 rounded-full tabular-nums cursor-pointer transition-colors"
            >
              {relayTeamsCount} Tim Estafet
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full lg:w-auto">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Download PDF */}
            <button
              type="button"
              onClick={() => setIsDownloadOpen(true)}
              title="Unduh Laporan PDF"
              aria-label="Unduh Laporan Pendaftaran PDF"
              className="h-10 w-10 border border-gray-200 rounded-xl text-gray-600 hover:text-[#198182] hover:border-[#198182] transition-colors flex items-center justify-center cursor-pointer flex-shrink-0"
            >
              <Icon icon="mdi:file-pdf-box" className="text-xl" />
            </button>

            {/* Search */}
            <div className="relative flex-1 sm:flex-none">
              <Icon
                icon="mdi:magnify"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#198182] font-bold text-lg"
              />
              <input
                type="text"
                placeholder="Cari atlet, nomor lomba, atau tim..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setCurrentPage(1)
                }}
                className="h-10 border border-gray-200 rounded-xl pl-9 pr-4 text-xs font-medium focus:outline-none focus:border-[#198182] w-full sm:w-60 placeholder:text-gray-400"
              />
            </div>
          </div>

          {/* Tombol Estafet — membuka Modal Tim Estafet (Buat Tim 1 Manager / Kode Tim & Kelola Tim) */}
          <button
            type="button"
            onClick={() => setIsEstafetOpen(true)}
            className="min-h-10 bg-[#124747] hover:bg-[#0a2e2e] text-white text-xs font-bold px-5 py-2.5 rounded-lg transition-colors cursor-pointer flex justify-center items-center gap-x-2 w-full sm:w-auto relative shrink-0"
          >
            <span>Daftar Estafet Lomba</span>
            <span>+</span>
            {pendingInviteCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 text-[10px] rounded-full bg-amber-400 text-amber-950 font-black">
                {pendingInviteCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Banner Undangan Estafet Masuk */}
      {pendingInviteCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-x-2 text-xs font-bold text-amber-900">
            <Icon icon="mdi:bell-ring-outline" className="text-base shrink-0" />
            <span>
              Ada {pendingInviteCount} undangan tim estafet menunggu konfirmasi Anda.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsEstafetOpen(true)}
            className="min-h-9 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg cursor-pointer transition-colors w-fit shrink-0"
          >
            Tinjau Undangan
          </button>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : filteredAthletes.length === 0 ? (
        <div className="py-10 text-center text-xs font-medium text-gray-400 bg-[#F4F9F9]/60 rounded-xl border border-dashed border-gray-200">
          {searchQuery
            ? 'Tidak ada atlet yang cocok dengan pencarian.'
            : 'Belum ada atlet yang memilih nomor lomba individu maupun tim estafet.'}
        </div>
      ) : (
        <>
          {/* Mobile Card View */}
          <div className="flex flex-col gap-3 md:hidden">
            {paginatedAthletes.map((atlet) => (
              <div
                key={atlet.id}
                className="bg-[#F4F9F9]/60 border border-gray-200/80 rounded-xl p-4 flex flex-col gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-[#E8F8F0] text-[#198182] font-bold text-xs rounded-full flex items-center justify-center shrink-0">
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

                <div className="flex flex-col gap-2">
                  {atlet.registrations.map((reg) => {
                    const isEstafet = isEstafetCategory(reg.category)
                    let displayName = reg.category?.name || '—'
                    if (displayName.includes('(')) {
                      displayName = displayName.split('(')[0].trim()
                    }
                    const payChip = paymentStatusChip(reg.payment?.status)
                    return (
                      <div
                        key={reg.id}
                        className="bg-white border border-gray-100 rounded-lg px-3 py-2 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div
                            className={`text-[11px] font-bold truncate ${
                              isEstafet ? 'text-blue-700' : 'text-[#124747]'
                            }`}
                          >
                            {displayName}
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                            {reg.legacyTeamName && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                                {reg.legacyTeamName}
                              </span>
                            )}
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                                reg.participation_type === 'SPARING'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-teal-50 text-[#198182]'
                              }`}
                            >
                              {reg.participation_type === 'SPARING' ? 'Sparing' : 'Official'}
                            </span>
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${payChip.cls}`}>
                              {payChip.label}
                            </span>
                          </div>
                        </div>
                        <span className="text-[11px] font-mono font-bold text-gray-700 shrink-0 tabular-nums">
                          {formatSeedDisplay(reg.seed_time)}
                        </span>
                      </div>
                    )
                  })}

                  {atlet.relayEntries.map((re) => {
                    const stChip = relayEntryStatusChip(re)
                    return (
                      <button
                        key={re.key}
                        type="button"
                        onClick={() => setIsEstafetOpen(true)}
                        className="w-full text-left bg-white border border-blue-100 hover:border-blue-300 rounded-lg px-3 py-2 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-blue-700 truncate">
                            #{re.eventNumber} {re.eventName}
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                              Tim: {re.teamName}
                            </span>
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                                re.participationType === 'SPARING'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-teal-50 text-[#198182]'
                              }`}
                            >
                              {re.participationType === 'SPARING' ? 'Sparing' : 'Official'}
                            </span>
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${stChip.cls}`}>
                              {stChip.label}
                            </span>
                          </div>
                        </div>
                        <span className="text-[11px] font-mono font-bold text-gray-700 shrink-0 tabular-nums">
                          {formatSeedDisplay(re.seedTime)}
                        </span>
                      </button>
                    )
                  })}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={!isRegistrationOpen}
                    onClick={() => handleTambahIndividu(atlet)}
                    className="min-h-10 bg-[#124747] hover:bg-[#0a2e2e] disabled:opacity-45 disabled:cursor-not-allowed text-white text-[11px] font-bold px-3 py-2 rounded-lg inline-flex items-center justify-center gap-x-1.5 cursor-pointer"
                  >
                    <span>+ Tambah Individu</span>
                  </button>
                  <button
                    type="button"
                    disabled={!isRegistrationOpen}
                    onClick={() => handleJoinByCode(atlet)}
                    className="min-h-10 bg-white border border-[#198182] text-[#198182] hover:bg-[#E6F3F3] disabled:opacity-45 disabled:cursor-not-allowed text-[11px] font-bold px-3 py-2 rounded-lg inline-flex items-center justify-center gap-x-1.5 cursor-pointer"
                  >
                    <Icon icon="mdi:ticket-confirmation-outline" className="text-sm shrink-0" />
                    <span>Gabung Kode</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block w-full overflow-x-auto">
            <table className="w-full min-w-[820px] text-left border-collapse">
              <thead>
                <tr className="bg-[#f0f9f4] text-[#124747] text-xs font-bold border-b border-gray-100">
                  <th className="py-3.5 px-4 rounded-l-xl w-12 text-center">No.</th>
                  <th className="py-3.5 px-4 w-[24%]">Nama Atlet</th>
                  <th className="py-3.5 px-4 w-[9%]">Kategori</th>
                  <th className="py-3.5 px-4 w-[45%]">Nomor Lomba &amp; Seed Time</th>
                  <th className="py-3.5 px-4 rounded-r-xl text-center w-44">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100/70">
                {paginatedAthletes.map((atlet, index) => (
                  <tr
                    key={atlet.id}
                    className="hover:bg-gray-50/60 transition-colors align-middle"
                  >
                    <td className="py-4 px-4 text-xs font-bold text-gray-700 text-center tabular-nums">
                      {startIdx + index + 1}
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center gap-x-3">
                        <div className="w-9 h-9 bg-[#E8F8F0] text-[#198182] font-bold text-xs rounded-full flex items-center justify-center flex-shrink-0">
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

                    <td className="py-4 px-4 text-xs font-semibold text-gray-700">
                      {atlet.gender === 'MALE' ? 'Putra' : 'Putri'}
                    </td>

                    {/* Unified list: individual registrations + relay teams on the same athlete row */}
                    <td className="py-4 px-4">
                      <div className="flex flex-col gap-y-1.5">
                        {atlet.registrations.map((reg) => {
                          const isEstafet = isEstafetCategory(reg.category)
                          let displayName = reg.category?.name || '—'
                          if (displayName.includes('(')) {
                            displayName = displayName.split('(')[0].trim()
                          }
                          const payChip = paymentStatusChip(reg.payment?.status)
                          return (
                            <div
                              key={reg.id}
                              className="flex items-center justify-between gap-3 bg-[#F4F9F9]/80 border border-gray-100 rounded-lg px-3 py-1.5"
                            >
                              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                <span
                                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                                    isEstafet
                                      ? 'bg-blue-100 text-blue-700'
                                      : 'bg-[#e2f5eb] text-[#124747]'
                                  }`}
                                >
                                  {displayName}
                                </span>
                                {reg.legacyTeamName && (
                                  <span className="text-[10px] font-bold text-gray-600">
                                    ({reg.legacyTeamName})
                                  </span>
                                )}
                                <span
                                  className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                                    reg.participation_type === 'SPARING'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-teal-50 text-[#198182]'
                                  }`}
                                >
                                  {reg.participation_type === 'SPARING' ? 'Sparing' : 'Official'}
                                </span>
                                <span
                                  className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${payChip.cls}`}
                                >
                                  {payChip.label}
                                </span>
                              </div>
                              <span className="text-[11px] font-mono font-bold text-gray-700 tabular-nums shrink-0">
                                {formatSeedDisplay(reg.seed_time)}
                              </span>
                            </div>
                          )
                        })}

                        {atlet.relayEntries.map((re) => {
                          const stChip = relayEntryStatusChip(re)
                          return (
                            <button
                              key={re.key}
                              type="button"
                              onClick={() => setIsEstafetOpen(true)}
                              title="Klik untuk melihat detail atau mengelola tim estafet"
                              className="w-full text-left flex items-center justify-between gap-3 bg-blue-50/40 hover:bg-blue-50/80 border border-blue-100 rounded-lg px-3 py-1.5 cursor-pointer transition-colors"
                            >
                              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700">
                                  #{re.eventNumber} {re.eventName}
                                </span>
                                <span className="text-[10px] font-bold text-gray-600">
                                  ({re.teamName})
                                </span>
                                <span
                                  className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                                    re.participationType === 'SPARING'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-teal-50 text-[#198182]'
                                  }`}
                                >
                                  {re.participationType === 'SPARING' ? 'Sparing' : 'Official'}
                                </span>
                                <span
                                  className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${stChip.cls}`}
                                >
                                  {stChip.label}
                                </span>
                              </div>
                              <span className="text-[11px] font-mono font-bold text-gray-700 tabular-nums shrink-0">
                                {formatSeedDisplay(re.seedTime)}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </td>

                    <td className="py-4 px-4 text-center">
                      <div className="flex flex-col items-center gap-1.5">
                        <button
                          type="button"
                          disabled={!isRegistrationOpen}
                          onClick={() => handleTambahIndividu(atlet)}
                          className="min-h-9 bg-[#124747] hover:bg-[#0a2e2e] disabled:opacity-45 disabled:cursor-not-allowed text-white transition-all text-[11px] font-bold px-3.5 py-2 rounded-lg inline-flex items-center justify-center gap-x-1.5 cursor-pointer w-full max-w-[165px]"
                        >
                          <span>+ Tambah Individu</span>
                        </button>
                        <button
                          type="button"
                          disabled={!isRegistrationOpen}
                          onClick={() => handleJoinByCode(atlet)}
                          className="min-h-9 bg-white border border-[#198182] text-[#198182] hover:bg-[#E6F3F3] disabled:opacity-45 disabled:cursor-not-allowed transition-all text-[11px] font-bold px-3.5 py-1.5 rounded-lg inline-flex items-center justify-center gap-x-1.5 cursor-pointer w-full max-w-[165px]"
                        >
                          <Icon icon="mdi:ticket-confirmation-outline" className="text-sm shrink-0" />
                          <span>Gabung Kode</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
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
                className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-[#E6F3F3] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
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
                      : 'border-gray-200 text-gray-600 hover:bg-[#E6F3F3]'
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
                className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-[#E6F3F3] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <Icon icon="mdi:chevron-right" className="text-base" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Modal Tim Estafet (Buat Tim 1 Manager / Kode Tim + Kelola Tim) */}
      <ModalEstafetLomba
        isOpen={isEstafetOpen}
        isRegistrationOpen={isRegistrationOpen}
        onClose={() => setIsEstafetOpen(false)}
        onChanged={() => {
          fetchRegisteredData()
          onChanged?.()
        }}
        onOpenSummary={onOpenSummary}
      />

      {/* Modal Gabung via Kode Undangan (terkunci ke atlet pada baris yang diklik) */}
      <ModalJoinRelayTeam
        isOpen={Boolean(joinTargetAthlete)}
        athlete={joinTargetAthlete}
        onClose={() => setJoinTargetAthlete(null)}
        onJoined={() => {
          fetchRegisteredData()
          onChanged?.()
        }}
      />

      {/* Modal Pilihan Individu */}
      {selectedAthlete && (
        <ModalPickCompetition
          isOpen={isIndividuOpen}
          athlete={{
            id: selectedAthlete.id,
            full_name: selectedAthlete.full_name,
            gender: selectedAthlete.gender,
            institution: selectedAthlete.institution,
            institution_type: selectedAthlete.institution_type,
          }}
          registeredCategoryIds={currentRegisteredIds}
          registeredEventNumberIds={currentRegisteredEventNumberIds}
          onClose={() => {
            setIsIndividuOpen(false)
            setSelectedAthlete(null)
          }}
          onSuccess={() => {
            fetchRegisteredData()
            onChanged?.()
          }}
        />
      )}

      <ModalConfirmDownload
        isOpen={isDownloadOpen}
        onClose={() => setIsDownloadOpen(false)}
        onConfirm={handleGeneratePDF}
      />
    </div>
  )
}
