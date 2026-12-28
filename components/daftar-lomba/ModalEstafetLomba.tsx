'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { notify } from '@/lib/toast'
import { AppDialog } from '@/components/ui/overlays'
import { CardSkeleton, Skeleton } from '@/components/ui/loading'
import { RelayEventNumberDTO, RelayTeamDTO, RelayTeamMemberDTO } from './relayTypes'
import {
  groupLegacyRelayRegistrations,
  LegacyRelayRegistrationInput,
  LegacyRelayTeamGroup,
} from './legacyRelayGrouping'
import RelayTeamCard from './RelayTeamCard'

type ModalView = 'LIST' | 'CREATE'

interface ManagedAthleteOption {
  id: string
  full_name: string
  gender: 'MALE' | 'FEMALE'
  institution: string
  institution_type?: string
  registrations?: Array<{
    id: string
    category?: {
      id: string
      event_number_id?: string | null
      name?: string
      stroke?: string
    } | null
  }>
}

interface ModalEstafetLombaProps {
  isOpen: boolean
  initialView?: ModalView
  isRegistrationOpen?: boolean
  onClose: () => void
  onChanged?: () => void
  onOpenSummary?: () => void
}

const EMPTY_DIGITS = ['', '', '', '', '', '']

function digitsToSeedTime(digits: string[]): string {
  const d = digits.map((x) => x || '0')
  return `00:${d[0] + d[1]}:${d[2] + d[3]}:${d[4] + d[5]}`
}

export default function ModalEstafetLomba({
  isOpen,
  initialView = 'LIST',
  isRegistrationOpen = true,
  onClose,
  onChanged,
  onOpenSummary,
}: ModalEstafetLombaProps) {
  const [view, setView] = useState<ModalView>(initialView)
  const [teams, setTeams] = useState<RelayTeamDTO[]>([])
  const [legacyTeams, setLegacyTeams] = useState<LegacyRelayTeamGroup[]>([])
  const [teamsFetchedAtMs, setTeamsFetchedAtMs] = useState<number>(0)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [loadingTeams, setLoadingTeams] = useState(true)
  const [listError, setListError] = useState<string | null>(null)
  const [busyInviteId, setBusyInviteId] = useState<string | null>(null)
  const [confirmDeclineId, setConfirmDeclineId] = useState<string | null>(null)

  // Create Team form state (1 manager direct 4-athlete picker OR invite code)
  const [events, setEvents] = useState<RelayEventNumberDTO[]>([])
  const [loadingEvents, setLoadingEvents] = useState(false)
  const [managedAthletes, setManagedAthletes] = useState<ManagedAthleteOption[]>([])
  const [loadingAthletes, setLoadingAthletes] = useState(false)
  const [eventNumberId, setEventNumberId] = useState('')
  const [teamName, setTeamName] = useState('')
  const [seedDigits, setSeedDigits] = useState<string[]>([...EMPTY_DIGITS])
  const [selectedAthleteIds, setSelectedAthleteIds] = useState<string[]>([])
  const [athleteSearch, setAthleteSearch] = useState('')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)

  const inviteLockRef = useRef(false)
  const createLockRef = useRef(false)

  const fetchRelayData = useCallback(async () => {
    setListError(null)
    setLoadingTeams(true)
    try {
      const [meRes, teamsRes, regRes] = await Promise.all([
        fetchWithAuth('/api/auth/me'),
        fetchWithAuth('/api/relay-teams'),
        fetchWithAuth('/api/registrations'),
      ])
      if (meRes.ok) {
        const meJson = await resJsonSafe(meRes)
        setCurrentUserId(meJson?.data?.id || null)
      }
      if (!teamsRes.ok) {
        const errJson = await resJsonSafe(teamsRes)
        throw new Error(errJson?.message || 'Gagal memuat daftar tim estafet')
      }
      const teamsJson = await resJsonSafe(teamsRes)
      setTeams((teamsJson?.data || []) as RelayTeamDTO[])
      setTeamsFetchedAtMs(Date.now())

      if (regRes.ok) {
        const regJson = await resJsonSafe(regRes)
        const rawRegs = (regJson?.data || []) as LegacyRelayRegistrationInput[]
        const grouped = groupLegacyRelayRegistrations(rawRegs)
        setLegacyTeams(grouped.teams)
      } else {
        setLegacyTeams([])
      }
    } catch (err: unknown) {
      setListError(
        err instanceof Error ? err.message : 'Gagal memuat data tim estafet'
      )
    } finally {
      setLoadingTeams(false)
    }
  }, [])

  const loadCreateResources = useCallback(async () => {
    setLoadingEvents(true)
    setLoadingAthletes(true)
    setCreateError(null)
    try {
      const [resEvents, resAthletes] = await Promise.all([
        fetchWithAuth('/api/master-nomor-lomba'),
        fetchWithAuth('/api/athletes?limit=1000'),
      ])

      if (resEvents.ok) {
        const json = await resJsonSafe(resEvents)
        const relayEvents = ((json?.data || []) as RelayEventNumberDTO[]).filter(
          (ev) =>
            ev.stroke.toLowerCase().includes('estafet') ||
            ev.name.toLowerCase().includes('estafet')
        )
        setEvents(relayEvents)
        if (relayEvents.length > 0) {
          setEventNumberId((prev) => prev || relayEvents[0].id)
        }
      } else {
        throw new Error('Gagal memuat daftar nomor lomba estafet')
      }

      if (resAthletes.ok) {
        const athJson = await resJsonSafe(resAthletes)
        setManagedAthletes((athJson?.data || []) as ManagedAthleteOption[])
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Gagal memuat data estafet'
      setCreateError(msg)
    } finally {
      setLoadingEvents(false)
      setLoadingAthletes(false)
    }
  }, [])

  useEffect(() => {
    if (!isOpen) return
    void Promise.resolve().then(() => {
      setView(initialView)
      fetchRelayData()
    })
  }, [isOpen, initialView, fetchRelayData])

  useEffect(() => {
    if (isOpen && view === 'CREATE') {
      void Promise.resolve().then(() => loadCreateResources())
    }
  }, [isOpen, view, loadCreateResources])

  // Kumpulkan ID atlet yang sudah punya slot pada eventNumberId yang sedang dipilih
  // (baik di RelayTeam aktif maupun Registration legacy)
  const blockedAthleteIdsForSelectedEvent = useMemo(() => {
    const blocked = new Set<string>()
    if (!eventNumberId) return blocked

    for (const team of teams) {
      if (team.event_number_id !== eventNumberId) continue
      for (const m of team.members) {
        const isPendingValid =
          m.membership_status === 'PENDING_CONFIRMATION' &&
          (!m.expires_at ||
            teamsFetchedAtMs === 0 ||
            new Date(m.expires_at).getTime() >= teamsFetchedAtMs)
        if (m.membership_status === 'CONFIRMED' || isPendingValid) {
          blocked.add(m.athlete.id)
        }
      }
    }

    for (const ath of managedAthletes) {
      const hasLegacySameEvent = (ath.registrations || []).some(
        (r) => r.category?.event_number_id === eventNumberId
      )
      if (hasLegacySameEvent) {
        blocked.add(ath.id)
      }
    }

    return blocked
  }, [eventNumberId, teams, teamsFetchedAtMs, managedAthletes])

  const selectedAthleteObjs = useMemo(
    () =>
      selectedAthleteIds
        .map((id) => managedAthletes.find((a) => a.id === id))
        .filter((a): a is ManagedAthleteOption => Boolean(a)),
    [selectedAthleteIds, managedAthletes]
  )

  const selectedMaleCount = selectedAthleteObjs.filter(
    (a) => a.gender === 'MALE'
  ).length
  const selectedFemaleCount = selectedAthleteObjs.filter(
    (a) => a.gender === 'FEMALE'
  ).length
  const isCompleteFour =
    selectedAthleteObjs.length === 4 &&
    selectedMaleCount === 2 &&
    selectedFemaleCount === 2

  const previewParticipation = useMemo<'OFFICIAL' | 'SPARING' | null>(() => {
    if (selectedAthleteObjs.length === 0) return null
    const uniqueInst = new Set(
      selectedAthleteObjs.map((a) => a.institution.trim().toUpperCase())
    )
    return uniqueInst.size === 1 ? 'OFFICIAL' : 'SPARING'
  }, [selectedAthleteObjs])

  const filteredManagedAthletes = useMemo(() => {
    const q = athleteSearch.trim().toLowerCase()
    return managedAthletes.filter((a) => {
      if (!q) return true
      return (
        a.full_name.toLowerCase().includes(q) ||
        a.institution.toLowerCase().includes(q)
      )
    })
  }, [managedAthletes, athleteSearch])

  const incomingInvitations: Array<{
    team: RelayTeamDTO
    member: RelayTeamMemberDTO
  }> = []

  for (const team of teams) {
    if (team.team_status !== 'DRAFT' && team.team_status !== 'REJECTED') continue
    for (const member of team.members) {
      if (
        member.membership_status === 'PENDING_CONFIRMATION' &&
        member.can_manage
      ) {
        incomingInvitations.push({ team, member })
      }
    }
  }

  const handleQuickInvitationAction = async (
    memberId: string,
    action: 'confirm' | 'decline'
  ) => {
    if (inviteLockRef.current || busyInviteId) return
    inviteLockRef.current = true
    setBusyInviteId(memberId)
    setListError(null)
    try {
      const res = await fetchWithAuth(
        `/api/relay-teams/invitations/${memberId}/${action}`,
        { method: 'POST' }
      )
      const json = await resJsonSafe(res)
      if (!res.ok) {
        throw new Error(json?.message || 'Gagal memproses undangan')
      }
      notify.success(
        action === 'confirm'
          ? 'Undangan tim estafet berhasil diterima!'
          : 'Undangan tim estafet ditolak.'
      )
      setConfirmDeclineId(null)
      await fetchRelayData()
      onChanged?.()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal memproses undangan'
      setListError(msg)
      notify.error(msg)
    } finally {
      inviteLockRef.current = false
      setBusyInviteId(null)
    }
  }

  const handleDigitChange = (index: number, rawValue: string) => {
    const numeric = rawValue.replace(/[^0-9]/g, '')
    const digit = numeric.length > 0 ? numeric[numeric.length - 1] : ''
    const next = [...seedDigits]
    next[index] = digit
    setSeedDigits(next)
    if (digit !== '' && index < 5) {
      document.getElementById(`estafet-modal-seed-${index + 1}`)?.focus()
    }
  }

  const handleSeedKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === 'Backspace' && !seedDigits[index] && index > 0) {
      document.getElementById(`estafet-modal-seed-${index - 1}`)?.focus()
    }
  }

  const toggleAthleteSelection = (athlete: ManagedAthleteOption) => {
    const alreadyPicked = selectedAthleteIds.includes(athlete.id)
    if (alreadyPicked) {
      setSelectedAthleteIds((prev) => prev.filter((id) => id !== athlete.id))
      return
    }
    if (blockedAthleteIdsForSelectedEvent.has(athlete.id)) {
      notify.warning(
        `${athlete.full_name} sudah terdaftar pada nomor estafet ini (maksimal 1 slot per nomor).`
      )
      return
    }
    if (selectedAthleteIds.length >= 4) {
      notify.warning('Tim estafet maksimal berisi 4 atlet (2 Putra + 2 Putri).')
      return
    }
    if (athlete.gender === 'MALE' && selectedMaleCount >= 2) {
      notify.warning('Slot Putra maksimal 2 atlet.')
      return
    }
    if (athlete.gender === 'FEMALE' && selectedFemaleCount >= 2) {
      notify.warning('Slot Putri maksimal 2 atlet.')
      return
    }
    setSelectedAthleteIds((prev) => [...prev, athlete.id])
  }

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    if (createLockRef.current || creating) return
    setCreateError(null)

    if (!eventNumberId) {
      const msg = 'Pilih nomor lomba estafet terlebih dahulu.'
      setCreateError(msg)
      notify.warning(msg)
      return
    }
    if (!teamName.trim()) {
      const msg = 'Nama tim wajib diisi.'
      setCreateError(msg)
      notify.warning(msg)
      return
    }

    const mm = parseInt((seedDigits[0] || '0') + (seedDigits[1] || '0'), 10)
    const ss = parseInt((seedDigits[2] || '0') + (seedDigits[3] || '0'), 10)
    if (mm > 59 || ss > 59) {
      const msg = 'Format seed time tidak valid (menit & detik maksimal 59).'
      setCreateError(msg)
      notify.warning(msg)
      return
    }

    createLockRef.current = true
    setCreating(true)
    try {
      const payload: Record<string, unknown> = {
        event_number_id: eventNumberId,
        team_name: teamName.trim(),
        seed_time: digitsToSeedTime(seedDigits),
      }
      if (selectedAthleteIds.length > 0) {
        payload.member_athlete_ids = selectedAthleteIds
        if (isCompleteFour) {
          payload.auto_lock = true
        }
      }

      const res = await fetchWithAuth('/api/relay-teams', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      const json = await resJsonSafe(res)
      if (!res.ok) {
        throw new Error(json?.message || 'Gagal membuat tim estafet')
      }

      notify.success(
        isCompleteFour
          ? 'Tim estafet (4 atlet) berhasil didaftarkan dan dikunci. Lanjutkan pembayaran di Tinjau Pendaftaran.'
          : 'Tim estafet berhasil dibuat! Bagikan kode undangan ke anggota tim.'
      )
      setTeamName('')
      setSeedDigits([...EMPTY_DIGITS])
      setSelectedAthleteIds([])
      setAthleteSearch('')
      setView('LIST')
      await fetchRelayData()
      onChanged?.()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal membuat tim estafet'
      setCreateError(msg)
      notify.error(msg)
    } finally {
      createLockRef.current = false
      setCreating(false)
    }
  }

  const isBusy = creating || Boolean(busyInviteId)

  const handleTriggerSummary = () => {
    onClose()
    onOpenSummary?.()
  }

  return (
    <AppDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isBusy) onClose()
      }}
      title="Tim Estafet & Undangan"
      description="Pilih 4 atlet kelolaan Anda langsung (tanpa kode) atau buat kode undangan untuk tim lintas manager."
      size="xl"
      disableBackdropDismiss={isBusy}
    >
      <div className="flex flex-col gap-y-4">
        {!isRegistrationOpen && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-3.5 py-2.5 rounded-xl flex items-center gap-x-2">
            <Icon icon="mdi:lock-outline" className="text-base shrink-0" />
            <span>Pendaftaran telah ditutup. Pembuatan tim, undangan baru, dan penguncian tim dinonaktifkan.</span>
          </div>
        )}

        {/* Navigation Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setView('LIST')}
              className={`min-h-10 px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-x-1.5 cursor-pointer transition-colors ${
                view === 'LIST'
                  ? 'bg-[#124747] text-white'
                  : 'bg-[#F4F9F9] text-gray-700 hover:bg-[#E6F3F3]'
              }`}
            >
              <Icon icon="mdi:account-group-outline" className="text-base" />
              <span>Daftar Tim ({teams.length + legacyTeams.length})</span>
              {incomingInvitations.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-amber-400 text-amber-950 font-black">
                  {incomingInvitations.length}
                </span>
              )}
            </button>

            <button
              type="button"
              disabled={!isRegistrationOpen}
              onClick={() => setView('CREATE')}
              className={`min-h-10 px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-x-1.5 cursor-pointer transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${
                view === 'CREATE'
                  ? 'bg-[#198182] text-white'
                  : 'bg-[#E6F3F3] text-[#124747] hover:bg-[#d5ecec]'
              }`}
            >
              <Icon icon="mdi:plus" className="text-base" />
              <span>Buat Tim Estafet</span>
            </button>
          </div>

          <span className="text-[11px] text-gray-500 font-medium">
            Ingin gabung via kode? Gunakan tombol <strong>Gabung Kode</strong> di kolom Aksi atlet.
          </span>
        </div>

        {/* VIEW: LIST */}
        {view === 'LIST' && (
          <div className="flex flex-col gap-y-4 max-h-[65vh] overflow-y-auto pr-1 custom-scrollbar">
            {incomingInvitations.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col gap-y-3">
                <div className="flex items-center gap-x-2 text-xs font-black text-amber-900">
                  <Icon icon="mdi:bell-ring-outline" className="text-base" />
                  <span>
                    {incomingInvitations.length} Undangan Tim Estafet Menunggu Konfirmasi Anda
                  </span>
                </div>
                <div className="flex flex-col gap-y-2">
                  {incomingInvitations.map(({ team, member }) => (
                    <div
                      key={member.id}
                      className="bg-white border border-amber-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="text-xs">
                        <div className="font-bold text-gray-900">
                          {member.athlete.full_name} diundang ke{' '}
                          <span className="text-[#198182]">{team.team_name}</span>
                        </div>
                        <div className="text-[11px] text-gray-500 mt-0.5">
                          No. {team.event_number.event_number} {team.event_number.name}{' '}
                          · Berlaku s/d{' '}
                          {member.expires_at
                            ? new Date(member.expires_at).toLocaleString('id-ID', {
                                day: '2-digit',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : '-'}
                        </div>
                      </div>
                      {confirmDeclineId === member.id ? (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={busyInviteId === member.id}
                            onClick={() => setConfirmDeclineId(null)}
                            className="min-h-9 bg-gray-100 text-gray-700 text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            disabled={busyInviteId === member.id}
                            onClick={() =>
                              handleQuickInvitationAction(member.id, 'decline')
                            }
                            className="min-h-9 bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer disabled:opacity-50"
                          >
                            Konfirmasi Tolak
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-x-2 shrink-0">
                          <button
                            type="button"
                            disabled={busyInviteId === member.id || !isRegistrationOpen}
                            onClick={() => setConfirmDeclineId(member.id)}
                            className="min-h-10 bg-white border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer disabled:opacity-50"
                          >
                            Tolak
                          </button>
                          <button
                            type="button"
                            disabled={busyInviteId === member.id || !isRegistrationOpen}
                            onClick={() =>
                              handleQuickInvitationAction(member.id, 'confirm')
                            }
                            className="min-h-10 bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer disabled:opacity-50"
                          >
                            Terima Undangan
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {listError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-4 py-3 rounded-xl flex items-center justify-between gap-2">
                <span>{listError}</span>
                <button
                  type="button"
                  onClick={fetchRelayData}
                  className="underline font-bold cursor-pointer shrink-0"
                >
                  Coba Lagi
                </button>
              </div>
            )}

            {loadingTeams ? (
              <div className="space-y-3">
                <CardSkeleton lines={4} showFooter minHeightClass="min-h-[160px]" label="Memuat daftar tim estafet..." />
              </div>
            ) : teams.length === 0 && legacyTeams.length === 0 ? (
              <div className="py-10 bg-[#F4F9F9] border border-dashed border-gray-200 rounded-2xl text-center px-4 flex flex-col items-center gap-y-3">
                <p className="text-xs font-bold text-gray-700">
                  Belum ada tim estafet yang dibuat atau diikuti.
                </p>
                <p className="text-[11px] text-gray-500 max-w-md">
                  Buat tim baru dengan memilih langsung 4 atlet yang Anda kelola, atau buat kode undangan untuk bergabung dengan atlet dari manager lain.
                </p>
                {isRegistrationOpen && (
                  <button
                    type="button"
                    onClick={() => setView('CREATE')}
                    className="min-h-10 bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
                  >
                    + Buat Tim Estafet
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-y-4">
                {teams.map((team) => (
                  <RelayTeamCard
                    key={team.id}
                    team={team}
                    currentUserId={currentUserId}
                    isRegistrationOpen={isRegistrationOpen}
                    onRefresh={() => {
                      fetchRelayData()
                      onChanged?.()
                    }}
                    onOpenSummary={handleTriggerSummary}
                  />
                ))}

                {legacyTeams.length > 0 && (
                  <div className="flex flex-col gap-y-3 pt-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black text-[#124747] uppercase tracking-wide">
                        Tim Estafet Kontingen Terdaftar ({legacyTeams.length})
                      </h4>
                      <span className="text-[11px] text-gray-500 font-medium">
                        Terdaftar langsung oleh manager institusi
                      </span>
                    </div>
                    {legacyTeams.map((lt) => {
                      const payLabel =
                        lt.paymentStatus === 'PAID'
                          ? { text: 'Lunas', cls: 'bg-emerald-100 text-emerald-800' }
                          : lt.paymentStatus === 'PENDING'
                            ? { text: 'Menunggu', cls: 'bg-amber-100 text-amber-800' }
                            : lt.paymentStatus === 'REJECTED'
                              ? { text: 'Ditolak', cls: 'bg-red-100 text-red-700' }
                              : { text: 'Belum Dibayar', cls: 'bg-gray-100 text-gray-600' }
                      return (
                        <div
                          key={lt.key}
                          className="bg-white border border-gray-200/90 rounded-2xl p-4 flex flex-col gap-y-3"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-[11px] font-bold text-[#198182] uppercase tracking-wide">
                                {lt.eventName}
                              </div>
                              <h5 className="text-sm font-black text-gray-900 mt-0.5 truncate">
                                {lt.teamName}
                              </h5>
                              <p className="text-[11px] text-gray-500 mt-0.5">
                                Seed Time:{' '}
                                <span className="font-mono font-semibold">
                                  {lt.seedTime}
                                </span>{' '}
                                · {lt.members.length} Atlet
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                              <span
                                className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                                  lt.participationType === 'SPARING'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-teal-100 text-[#124747]'
                                }`}
                              >
                                {lt.participationType === 'SPARING'
                                  ? 'Sparing Partner'
                                  : 'Official'}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${payLabel.cls}`}
                              >
                                {payLabel.text}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {lt.members.map((m) => (
                              <div
                                key={m.registrationId}
                                className="bg-[#F4F9F9] border border-[#D1F2DF] rounded-xl px-3 py-2 flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-gray-900 truncate">
                                    {m.fullName}
                                  </div>
                                  <div className="text-[10px] text-gray-500 truncate">
                                    {m.institution} ·{' '}
                                    {m.gender === 'MALE' ? 'Putra' : 'Putri'}
                                  </div>
                                </div>
                                <span className="text-[10px] font-mono font-semibold text-gray-600 shrink-0 tabular-nums">
                                  {m.seedTime}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* VIEW: CREATE (1 Manager Direct 4-Athlete Picker + Optional Invite Code Flow) */}
        {view === 'CREATE' && (
          <form onSubmit={handleCreateTeam} className="flex flex-col gap-y-4 max-h-[68vh] overflow-y-auto pr-1 custom-scrollbar">
            {createError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-3 py-2.5 rounded-xl">
                {createError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-y-1.5">
                <label className="text-xs font-bold text-[#124747]">
                  Nomor Lomba Estafet
                </label>
                {loadingEvents ? (
                  <Skeleton className="h-11 w-full rounded-xl" />
                ) : (
                  <select
                    value={eventNumberId}
                    onChange={(e) => {
                      setEventNumberId(e.target.value)
                      setSelectedAthleteIds([])
                    }}
                    className="w-full bg-[#F4F9F9] border border-gray-200 text-gray-800 text-xs font-bold px-3.5 py-3 rounded-xl focus:outline-none focus:border-[#198182]"
                  >
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        No. {ev.event_number} — {ev.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="flex flex-col gap-y-1.5">
                <label className="text-xs font-bold text-[#124747]">Nama Tim</label>
                <input
                  type="text"
                  maxLength={100}
                  placeholder="Contoh: Tim Estafet UGM Alpha"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full bg-white border border-gray-200 text-gray-800 text-xs font-semibold px-3.5 py-3 rounded-xl focus:outline-none focus:border-[#198182]"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="flex flex-col gap-y-1.5">
                <label className="text-xs font-bold text-[#124747]">
                  Seed Time Tim{' '}
                  <span className="font-normal text-gray-400">(mm:ss:ms)</span>
                </label>
                <div className="flex items-center gap-x-1.5 bg-[#F4F9F9] border border-gray-200 rounded-xl p-2 w-fit">
                  {[0, 1, 2, 3, 4, 5].map((idx) => (
                    <React.Fragment key={idx}>
                      <input
                        id={`estafet-modal-seed-${idx}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={seedDigits[idx]}
                        onChange={(e) => handleDigitChange(idx, e.target.value)}
                        onKeyDown={(e) => handleSeedKeyDown(e, idx)}
                        className="w-8 h-9 bg-white text-gray-800 rounded-lg text-center font-bold text-sm border border-gray-200 focus:outline-none focus:border-[#198182]"
                      />
                      {(idx === 1 || idx === 3) && (
                        <span className="text-[#198182] font-black text-xs">:</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {previewParticipation && (
                <div className="flex items-center gap-2 bg-[#F4F9F9] border border-gray-200 rounded-xl px-3 py-2">
                  <span className="text-[11px] font-semibold text-gray-600">
                    Status Otomatis:
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      previewParticipation === 'SPARING'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-teal-100 text-[#124747]'
                    }`}
                  >
                    {previewParticipation === 'SPARING'
                      ? 'Sparing Partner'
                      : 'Official'}
                  </span>
                </div>
              )}
            </div>

            {/* Picker Atlet 1 Manager (langsung pilih 4 atlet tanpa kode, atau 0-3 atlet lalu bagikan kode) */}
            <div className="bg-[#F4F9F9] border border-[#D1F2DF] rounded-2xl p-4 flex flex-col gap-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-black text-[#124747]">
                    Pilih Atlet yang Anda Kelola{' '}
                    <span className="font-normal text-gray-500">
                      (opsional jika ingin undang manager lain via kode)
                    </span>
                  </h4>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Pilih langsung <strong>4 atlet (2 Putra + 2 Putri)</strong> untuk mendaftarkan tim tanpa kode undangan, atau pilih 0–3 atlet lalu bagikan kode ke manager lain.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white border border-gray-200 text-[#124747] tabular-nums">
                    Putra {selectedMaleCount}/2
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white border border-gray-200 text-[#124747] tabular-nums">
                    Putri {selectedFemaleCount}/2
                  </span>
                  <span
                    className={`text-[10px] font-black px-2.5 py-1 rounded-full tabular-nums ${
                      isCompleteFour
                        ? 'bg-[#198182] text-white'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {selectedAthleteIds.length}/4
                  </span>
                </div>
              </div>

              {/* Search atlet */}
              <div className="relative">
                <Icon
                  icon="mdi:magnify"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#198182] text-base"
                />
                <input
                  type="text"
                  placeholder="Cari nama atlet atau institusi..."
                  value={athleteSearch}
                  onChange={(e) => setAthleteSearch(e.target.value)}
                  className="w-full h-9 bg-white border border-gray-200 rounded-xl pl-9 pr-3 text-xs font-medium focus:outline-none focus:border-[#198182]"
                />
              </div>

              {loadingAthletes ? (
                <Skeleton className="h-28 w-full rounded-xl" />
              ) : filteredManagedAthletes.length === 0 ? (
                <div className="bg-white border border-dashed border-gray-200 rounded-xl py-5 text-center text-xs text-gray-400">
                  {managedAthletes.length === 0
                    ? 'Anda belum memiliki atlet terdaftar.'
                    : 'Tidak ada atlet yang cocok dengan pencarian.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1 custom-scrollbar">
                  {filteredManagedAthletes.map((ath) => {
                    const isChecked = selectedAthleteIds.includes(ath.id)
                    const isDuplicateEvent = blockedAthleteIdsForSelectedEvent.has(
                      ath.id
                    )
                    const genderFull =
                      !isChecked &&
                      ((ath.gender === 'MALE' && selectedMaleCount >= 2) ||
                        (ath.gender === 'FEMALE' && selectedFemaleCount >= 2))
                    const isFull = !isChecked && selectedAthleteIds.length >= 4
                    const disabled = isDuplicateEvent || genderFull || isFull

                    let reason: string | null = null
                    if (isDuplicateEvent) {
                      reason = 'Sudah terdaftar di nomor ini (maks. 1 slot)'
                    } else if (genderFull) {
                      reason = `Slot ${ath.gender === 'MALE' ? 'Putra' : 'Putri'} penuh`
                    }

                    return (
                      <label
                        key={ath.id}
                        className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs transition-colors ${
                          isChecked
                            ? 'bg-[#E6F3F3] border-[#198182] cursor-pointer'
                            : disabled
                              ? 'bg-gray-50 border-gray-200 opacity-55 cursor-not-allowed'
                              : 'bg-white border-gray-200 hover:border-[#198182]/60 cursor-pointer'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={disabled}
                          onChange={() => toggleAthleteSelection(ath)}
                          className="mt-0.5 accent-[#198182] shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold text-gray-900 truncate">
                              {ath.full_name}
                            </span>
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                                ath.gender === 'MALE'
                                  ? 'bg-blue-50 text-blue-700'
                                  : 'bg-pink-50 text-pink-700'
                              }`}
                            >
                              {ath.gender === 'MALE' ? 'Putra' : 'Putri'}
                            </span>
                          </div>
                          <div className="text-[10px] text-gray-500 truncate">
                            {ath.institution}
                          </div>
                          {reason && (
                            <div className="text-[10px] font-semibold text-red-600 mt-0.5">
                              {reason}
                            </div>
                          )}
                        </div>
                      </label>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="bg-[#E6F3F3]/60 border border-[#b2dddd]/60 rounded-xl p-3 text-[11px] text-[#124747] font-medium">
              {isCompleteFour ? (
                <>
                  <strong>Mode 1 Manager Aktif (4/4 atlet lengkap):</strong> Tim langsung dikunci tanpa perlu kode undangan dan masuk ke <strong>Tinjau Pendaftaran</strong> untuk pembayaran.
                </>
              ) : (
                <>
                  Komposisi wajib <strong>2 Putra + 2 Putri</strong>. Kategori{' '}
                  <strong>Official</strong> atau <strong>Sparing Partner</strong>{' '}
                  dihitung otomatis dari institusi keempat anggota, dan satu atlet hanya dapat mengikuti 1 slot per nomor lomba.
                </>
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setView('LIST')}
                disabled={creating}
                className="flex-1 min-h-11 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold py-3 px-4 rounded-xl cursor-pointer transition-colors disabled:opacity-50"
              >
                Kembali ke Daftar Tim
              </button>
              <button
                type="submit"
                disabled={creating || loadingEvents || !eventNumberId || !isRegistrationOpen}
                aria-busy={creating}
                className="flex-1 min-h-11 bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold py-3 px-4 rounded-xl cursor-pointer transition-colors disabled:opacity-50"
              >
                {creating
                  ? 'Menyimpan Tim...'
                  : isCompleteFour
                    ? 'Daftarkan & Kunci Tim (4 Atlet)'
                    : 'Simpan & Buat Kode Tim'}
              </button>
            </div>
          </form>
        )}
      </div>
    </AppDialog>
  )
}

async function resJsonSafe(res: Response) {
  try {
    return await res.json()
  } catch {
    return null
  }
}
