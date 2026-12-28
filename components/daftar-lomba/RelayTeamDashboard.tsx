'use client'

import React, { useCallback, useEffect, useState, useRef } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { notify } from '@/lib/toast'
import { ConfirmDialog } from '@/components/ui/overlays'
import { CardSkeleton } from '@/components/ui/loading'
import { RelayTeamDTO, RelayTeamMemberDTO } from './relayTypes'
import RelayTeamCard from './RelayTeamCard'
import ModalCreateRelayTeam from './ModalCreateRelayTeam'
import ModalJoinRelayTeam from './ModalJoinRelayTeam'

export default function RelayTeamDashboard() {
  const [teams, setTeams] = useState<RelayTeamDTO[]>([])
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [busyInviteId, setBusyInviteId] = useState<string | null>(null)
  const [declineTargetId, setDeclineTargetId] = useState<string | null>(null)
  const inviteLockRef = useRef(false)

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isJoinOpen, setIsJoinOpen] = useState(false)

  const fetchRelayData = useCallback(async () => {
    setErrorMsg(null)
    try {
      const [meRes, teamsRes] = await Promise.all([
        fetchWithAuth('/api/auth/me'),
        fetchWithAuth('/api/relay-teams'),
      ])

      if (meRes.ok) {
        const meJson = await meRes.json()
        setCurrentUserId(meJson?.data?.id || null)
      }

      if (!teamsRes.ok) {
        const errJson = await teamsRes.json().catch(() => ({}))
        throw new Error(errJson.message || 'Gagal memuat daftar tim estafet')
      }

      const teamsJson = await teamsRes.json()
      setTeams(teamsJson.data || [])
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal memuat data tim estafet'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      fetchWithAuth('/api/auth/me'),
      fetchWithAuth('/api/relay-teams'),
    ])
      .then(async ([meRes, teamsRes]) => {
        if (!active) return
        if (meRes.ok) {
          const meJson = await meRes.json()
          if (active) setCurrentUserId(meJson?.data?.id || null)
        }
        if (!teamsRes.ok) {
          const errJson = await teamsRes.json().catch(() => ({}))
          throw new Error(errJson.message || 'Gagal memuat daftar tim estafet')
        }
        const teamsJson = await teamsRes.json()
        if (active) setTeams(teamsJson.data || [])
      })
      .catch((err: unknown) => {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Gagal memuat data tim estafet'
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const incomingInvitations: Array<{
    team: RelayTeamDTO
    member: RelayTeamMemberDTO
  }> = []

  for (const team of teams) {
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
    setErrorMsg(null)
    try {
      const res = await fetchWithAuth(
        `/api/relay-teams/invitations/${memberId}/${action}`,
        { method: 'POST' }
      )
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(json.message || 'Gagal memproses undangan')
      }
      notify.success(
        action === 'confirm'
          ? 'Undangan tim estafet berhasil diterima!'
          : 'Undangan tim estafet telah ditolak.'
      )
      setDeclineTargetId(null)
      await fetchRelayData()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal memproses undangan'
      setErrorMsg(msg)
      notify.error(msg)
    } finally {
      inviteLockRef.current = false
      setBusyInviteId(null)
    }
  }

  return (
    <section className="w-full gsc-card p-4 sm:p-6 flex flex-col gap-y-5">
      {/* Header & Two Main Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-black text-[#124747]">
            Tim Estafet & Undangan (Kode Tim)
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Buat tim estafet baru (2 Putra + 2 Putri) atau bergabung ke tim lain
            menggunakan kode undangan.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
          <button
            type="button"
            onClick={() => setIsJoinOpen(true)}
            className="min-h-11 bg-white border border-[#198182] text-[#198182] hover:bg-[#E6F3F3] text-xs font-bold px-4 py-2.5 rounded-xl flex items-center justify-center gap-x-2 cursor-pointer transition-colors"
          >
            <Icon icon="mdi:ticket-confirmation-outline" className="text-base" />
            Gabung via Kode Undangan
          </button>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="min-h-11 bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center justify-center gap-x-2 cursor-pointer transition-colors"
          >
            <Icon icon="mdi:plus" className="text-base" />
            Buat Tim Estafet
          </button>
        </div>
      </div>

      {/* Panel Konfirmasi Undangan Masuk */}
      {incomingInvitations.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col gap-y-3">
          <div className="flex items-center gap-x-2 text-xs font-black text-amber-900">
            <Icon icon="mdi:bell-ring-outline" className="text-base" />
            <span>
              {incomingInvitations.length} Undangan Tim Estafet Menunggu
              Konfirmasi Anda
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
                    · Berlaku 24 jam (s/d{' '}
                    {member.expires_at
                      ? new Date(member.expires_at).toLocaleString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '-'}
                    )
                  </div>
                </div>
                <div className="flex items-center gap-x-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyInviteId === member.id}
                    aria-busy={busyInviteId === member.id}
                    onClick={() => setDeclineTargetId(member.id)}
                    className="min-h-11 bg-white border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer disabled:opacity-50"
                  >
                    Tolak
                  </button>
                  <button
                    type="button"
                    disabled={busyInviteId === member.id}
                    aria-busy={busyInviteId === member.id}
                    onClick={() =>
                      handleQuickInvitationAction(member.id, 'confirm')
                    }
                    className="min-h-11 bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer disabled:opacity-50"
                  >
                    Terima Undangan
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-4 py-3 rounded-xl flex items-center justify-between gap-2">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={fetchRelayData}
            className="underline font-bold cursor-pointer shrink-0"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          <CardSkeleton lines={4} showFooter minHeightClass="min-h-[180px]" label="Memuat daftar tim estafet..." />
          <CardSkeleton lines={4} showFooter minHeightClass="min-h-[180px]" label="Memuat daftar tim estafet..." />
        </div>
      ) : teams.length === 0 ? (
        <div className="py-10 bg-[#F4F9F9] border border-dashed border-gray-200 rounded-2xl text-center px-4">
          <p className="text-xs font-bold text-gray-600">
            Belum ada tim estafet yang dibuat atau diikuti.
          </p>
          <p className="text-[11px] text-gray-400 mt-1">
            Klik &ldquo;Buat Tim Estafet&rdquo; untuk membuat kode tim baru atau
            &ldquo;Gabung via Kode Undangan&rdquo;.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-y-4">
          {teams.map((team) => (
            <RelayTeamCard
              key={team.id}
              team={team}
              currentUserId={currentUserId}
              onRefresh={fetchRelayData}
            />
          ))}
        </div>
      )}

      <ModalCreateRelayTeam
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={fetchRelayData}
      />

      <ModalJoinRelayTeam
        isOpen={isJoinOpen}
        onClose={() => setIsJoinOpen(false)}
        onJoined={fetchRelayData}
      />

      <ConfirmDialog
        open={Boolean(declineTargetId)}
        onOpenChange={(open) => {
          if (!open && !busyInviteId) setDeclineTargetId(null)
        }}
        title="Tolak Undangan Tim Estafet?"
        description="Atlet Anda tidak akan dimasukkan ke tim estafet ini. Koordinator perlu mengundang ulang jika ingin bergabung kembali."
        confirmLabel="Tolak Undangan"
        cancelLabel="Batal"
        variant="destructive"
        loading={Boolean(busyInviteId)}
        onConfirm={async () => {
          if (declineTargetId) {
            await handleQuickInvitationAction(declineTargetId, 'decline')
          }
        }}
      />
    </section>
  )
}
