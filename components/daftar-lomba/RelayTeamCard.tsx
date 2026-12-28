'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { notify } from '@/lib/toast'
import { RelayTeamDTO, RelayTeamMemberDTO } from './relayTypes'

interface RelayTeamCardProps {
  team: RelayTeamDTO
  currentUserId: string | null
  isRegistrationOpen?: boolean
  onRefresh: () => void
  onOpenSummary?: () => void
}

function teamStatusBadge(status: RelayTeamDTO['team_status']) {
  switch (status) {
    case 'DRAFT':
      return { label: 'Draft', cls: 'bg-gray-100 text-gray-700' }
    case 'SUBMITTED':
    case 'APPROVED_LOCKED':
      return { label: 'Terkunci', cls: 'bg-emerald-100 text-emerald-800' }
    case 'REJECTED':
      return { label: 'Perlu Perbaikan', cls: 'bg-red-100 text-red-700' }
    case 'REPLACEMENT_REQUESTED':
      return { label: 'Pengajuan Ganti', cls: 'bg-amber-100 text-amber-800' }
  }
}

function paymentStatusBadge(status: RelayTeamDTO['payment_status']) {
  switch (status) {
    case 'UNPAID':
      return { label: 'Belum Dibayar', cls: 'bg-gray-100 text-gray-600' }
    case 'PENDING_VERIFICATION':
      return { label: 'Menunggu Verifikasi', cls: 'bg-amber-100 text-amber-800' }
    case 'PAID':
      return { label: 'Lunas', cls: 'bg-emerald-100 text-emerald-800' }
    case 'REJECTED':
      return { label: 'Bayar Ditolak', cls: 'bg-red-100 text-red-700' }
  }
}

function formatExpiry(expiresAt: string | null): string {
  if (!expiresAt) return '24 jam'
  const date = new Date(expiresAt)
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function RelayTeamCard({
  team,
  currentUserId,
  isRegistrationOpen = true,
  onRefresh,
  onOpenSummary,
}: RelayTeamCardProps) {
  const [copied, setCopied] = useState(false)
  const [busyAction, setBusyAction] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [confirmingSubmit, setConfirmingSubmit] = useState(false)

  const isCoordinator =
    Boolean(currentUserId) && team.coordinator_user_id === currentUserId
  const canEditTeam =
    isRegistrationOpen &&
    (team.team_status === 'DRAFT' || team.team_status === 'REJECTED')
  const isLocked =
    team.team_status === 'APPROVED_LOCKED' || team.team_status === 'SUBMITTED'

  const activeMembers = team.members.filter(
    (m) =>
      m.membership_status === 'CONFIRMED' ||
      m.membership_status === 'PENDING_CONFIRMATION'
  )

  const maleMembers = activeMembers.filter((m) => m.gender_snapshot === 'MALE')
  const femaleMembers = activeMembers.filter(
    (m) => m.gender_snapshot === 'FEMALE'
  )

  const maleConfirmed = maleMembers.filter(
    (m) => m.membership_status === 'CONFIRMED'
  ).length
  const femaleConfirmed = femaleMembers.filter(
    (m) => m.membership_status === 'CONFIRMED'
  ).length

  const canSubmit =
    isCoordinator && canEditTeam && maleConfirmed === 2 && femaleConfirmed === 2

  const tStatus = teamStatusBadge(team.team_status)
  const pStatus = paymentStatusBadge(team.payment_status)

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(team.invite_code)
      setCopied(true)
      notify.success('Kode undangan tim disalin.')
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const runMemberAction = async (
    memberId: string,
    action: 'confirm' | 'decline' | 'remove'
  ) => {
    setActionError(null)
    setBusyAction(`${action}:${memberId}`)
    try {
      let res: Response
      if (action === 'remove') {
        res = await fetchWithAuth(
          `/api/relay-teams/${team.id}/members/${memberId}`,
          { method: 'DELETE' }
        )
      } else {
        res = await fetchWithAuth(
          `/api/relay-teams/invitations/${memberId}/${action}`,
          { method: 'POST' }
        )
      }
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(json.message || 'Gagal memproses aksi anggota')
      }
      notify.success(
        action === 'confirm'
          ? 'Anggota tim estafet berhasil dikonfirmasi.'
          : action === 'decline'
            ? 'Undangan anggota ditolak.'
            : 'Anggota dikeluarkan dari tim.'
      )
      onRefresh()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal memproses aksi'
      setActionError(msg)
      notify.error(msg)
    } finally {
      setBusyAction(null)
    }
  }

  const handleSubmitTeam = async () => {
    if (!canSubmit) return
    setActionError(null)
    setBusyAction('submit')
    try {
      const res = await fetchWithAuth(`/api/relay-teams/${team.id}/submit`, {
        method: 'POST',
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(json.message || 'Gagal mengunci pendaftaran tim')
      }
      setConfirmingSubmit(false)
      notify.success(
        'Tim estafet dikunci. Lanjutkan pembayaran lewat tombol Tinjau Pendaftaran.'
      )
      onRefresh()
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Gagal mengunci pendaftaran tim'
      setActionError(msg)
      notify.error(msg)
    } finally {
      setBusyAction(null)
    }
  }

  const renderSlot = (
    slotIdx: number,
    member: RelayTeamMemberDTO | undefined,
    genderLabel: string
  ) => {
    if (!member) {
      return (
        <div
          key={`${genderLabel}-empty-${slotIdx}`}
          className="border border-dashed border-gray-200 rounded-xl px-3 py-2.5 text-[11px] text-gray-400 flex items-center justify-between"
        >
          <span>
            Slot {genderLabel} #{slotIdx + 1} kosong
          </span>
          <span>Menunggu</span>
        </div>
      )
    }

    const isPending = member.membership_status === 'PENDING_CONFIRMATION'
    const canRemove =
      canEditTeam && (isCoordinator || Boolean(member.can_manage))

    return (
      <div
        key={member.id}
        className={`rounded-xl border px-3 py-2.5 flex flex-col gap-y-2 ${
          isPending
            ? 'bg-amber-50/70 border-amber-200'
            : 'bg-[#F4F9F9] border-[#D1F2DF]'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-bold text-gray-900 truncate">
              {member.athlete.full_name}
            </div>
            <div className="text-[10px] text-gray-500 truncate">
              {member.athlete.institution}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                isPending
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {isPending ? 'Menunggu Konfirmasi' : 'Terkonfirmasi'}
            </span>
            {canRemove && (
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => runMemberAction(member.id, 'remove')}
                title="Keluarkan anggota"
                aria-label={`Keluarkan ${member.athlete.full_name}`}
                className="text-gray-400 hover:text-red-600 p-0.5 cursor-pointer disabled:opacity-40"
              >
                <Icon icon="mdi:close-circle-outline" className="text-sm" />
              </button>
            )}
          </div>
        </div>

        {isPending && canEditTeam && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-amber-200/70">
            <span className="text-[10px] text-amber-800 font-medium">
              Berlaku s/d {formatExpiry(member.expires_at)}
            </span>
            {member.can_manage && (
              <div className="flex items-center gap-x-1.5">
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => runMemberAction(member.id, 'decline')}
                  className="bg-white border border-red-200 text-red-600 hover:bg-red-50 text-[10px] font-bold px-2.5 py-1 rounded-lg cursor-pointer disabled:opacity-50"
                >
                  Tolak
                </button>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => runMemberAction(member.id, 'confirm')}
                  className="bg-[#198182] hover:bg-[#124747] text-white text-[10px] font-bold px-2.5 py-1 rounded-lg cursor-pointer disabled:opacity-50"
                >
                  Terima
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-200/90 rounded-2xl p-4 sm:p-5 flex flex-col gap-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-bold text-[#198182] uppercase tracking-wide">
            No. {team.event_number.event_number} — {team.event_number.name}
          </div>
          <h4 className="text-base font-black text-gray-900 mt-0.5 truncate">
            {team.team_name}
          </h4>
          <p className="text-[11px] text-gray-500 mt-0.5">
            Koordinator: <span className="font-semibold">{team.coordinator.name}</span> · Seed:{' '}
            <span className="font-mono font-semibold">{team.seed_time}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <span
            className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
              team.participation_type === 'SPARING'
                ? 'bg-amber-100 text-amber-800'
                : 'bg-teal-100 text-[#124747]'
            }`}
          >
            {team.participation_type === 'SPARING'
              ? 'Sparing Partner'
              : 'Official'}
          </span>
          <span
            className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${tStatus.cls}`}
          >
            {tStatus.label}
          </span>
          <span
            className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${pStatus.cls}`}
          >
            {pStatus.label}
          </span>
        </div>
      </div>

      {/* Invite code — only relevant while team is still open for members */}
      {!isLocked && (
        <div className="bg-[#F4F9F9] border border-gray-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold text-gray-500 block">
              Kode Undangan Tim
            </span>
            <span className="font-mono text-sm font-black text-[#124747] tracking-widest">
              {team.invite_code}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="min-h-9 bg-white border border-gray-200 hover:border-[#198182] text-[#198182] text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-x-1.5 cursor-pointer transition-colors"
          >
            <Icon icon={copied ? 'mdi:check' : 'mdi:content-copy'} />
            {copied ? 'Tersalin' : 'Salin Kode'}
          </button>
        </div>
      )}

      {/* 2 Putra + 2 Putri Slots */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[#124747]">
            <span>Slot Putra</span>
            <span className="tabular-nums">{maleConfirmed}/2 Terkonfirmasi</span>
          </div>
          {[0, 1].map((idx) => renderSlot(idx, maleMembers[idx], 'Putra'))}
        </div>

        <div className="flex flex-col gap-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[#124747]">
            <span>Slot Putri</span>
            <span className="tabular-nums">{femaleConfirmed}/2 Terkonfirmasi</span>
          </div>
          {[0, 1].map((idx) => renderSlot(idx, femaleMembers[idx], 'Putri'))}
        </div>
      </div>

      {actionError && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-3 py-2 rounded-xl">
          {actionError}
        </div>
      )}

      {/* Coordinator submit & lock */}
      {isCoordinator && canEditTeam && (
        <div className="pt-2 border-t border-gray-100 flex flex-col gap-y-2.5">
          {confirmingSubmit ? (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-[11px] font-semibold text-amber-900 leading-snug">
                Setelah dikirim, susunan 4 atlet langsung terkunci dan tidak dapat diubah lagi. Lanjutkan ke pembayaran?
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => setConfirmingSubmit(false)}
                  className="min-h-9 bg-white border border-gray-200 text-gray-700 text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={handleSubmitTeam}
                  className="min-h-9 bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold px-3.5 py-1.5 rounded-lg cursor-pointer disabled:opacity-50"
                >
                  {busyAction === 'submit' ? 'Mengunci...' : 'Ya, Kirim & Kunci'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-[11px] text-gray-500">
                {canSubmit
                  ? 'Susunan 2 Putra + 2 Putri lengkap. Tekan kirim untuk mengunci tim dan lanjut ke pembayaran.'
                  : 'Lengkapi 2 Putra + 2 Putri terkonfirmasi sebelum mengirim tim.'}
              </span>
              <button
                type="button"
                disabled={!canSubmit || busyAction !== null}
                onClick={() => setConfirmingSubmit(true)}
                className="min-h-10 bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                Kirim &amp; Kunci Tim
              </button>
            </div>
          )}
        </div>
      )}

      {/* Invoice details if payment exists */}
      {team.payment && (
        <div className="bg-[#F4F9F9] border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs flex flex-col gap-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono font-bold text-[#124747]">
              Invoice: {team.payment.invoice_number}
            </span>
            <span className="font-bold text-gray-800 tabular-nums">
              Rp {Number(team.payment.amount).toLocaleString('id-ID')}
            </span>
          </div>
          {team.payment.rejection_reason && team.payment_status === 'REJECTED' && (
            <span className="text-[11px] text-red-600 font-semibold">
              Alasan penolakan bayar: {team.payment.rejection_reason}
            </span>
          )}
        </div>
      )}

      {/* Locked & Payment Status Footer */}
      {isLocked && (
        <div className="pt-2 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {team.payment_status === 'PAID' ? (
            <div className="flex items-center gap-x-2 text-xs font-bold text-emerald-700">
              <Icon icon="mdi:lock-check" className="text-base shrink-0" />
              <span>Pembayaran lunas. Data tim terkunci dan terdaftar resmi di lomba.</span>
            </div>
          ) : team.payment_status === 'PENDING_VERIFICATION' ? (
            <>
              <div className="flex items-center gap-x-2 text-xs font-semibold text-amber-700">
                <Icon icon="mdi:clock-outline" className="text-base shrink-0" />
                <span>Bukti transfer sedang diverifikasi panitia.</span>
              </div>
              <Link
                href="/ringkasan-pembayaran"
                className="text-xs font-bold text-[#198182] hover:underline shrink-0"
              >
                Lihat Ringkasan Pembayaran →
              </Link>
            </>
          ) : isCoordinator ? (
            <>
              <span className="text-[11px] text-gray-600">
                {team.payment_status === 'REJECTED'
                  ? 'Pembayaran sebelumnya ditolak. Unggah ulang bukti bayar lewat Tinjau Pendaftaran.'
                  : 'Tim sudah terkunci. Selesaikan pembayaran lewat tombol Tinjau Pendaftaran.'}
              </span>
              {onOpenSummary && (
                <button
                  type="button"
                  disabled={!isRegistrationOpen && team.payment_status === 'UNPAID'}
                  onClick={onOpenSummary}
                  className="min-h-10 bg-[#1A40C4] hover:bg-[#122FA3] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0 inline-flex items-center justify-center gap-x-1.5"
                >
                  <span>
                    {team.payment_status === 'REJECTED'
                      ? 'Bayar Ulang di Tinjau Pendaftaran'
                      : 'Bayar di Tinjau Pendaftaran'}
                  </span>
                  <Icon icon="lucide:arrow-right" className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          ) : (
            <span className="text-[11px] text-gray-500">
              Tim sudah terkunci. Pembayaran dilakukan oleh koordinator tim ({team.coordinator.name}).
            </span>
          )}
        </div>
      )}
    </div>
  )
}
