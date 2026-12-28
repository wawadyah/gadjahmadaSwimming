'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { notify } from '@/lib/toast'
import { AppDialog } from '@/components/ui/overlays'
import { CardSkeleton } from '@/components/ui/loading'
import { RelayEventNumberDTO } from './relayTypes'

export interface LockedJoinAthlete {
  id: string
  full_name: string
  gender: 'MALE' | 'FEMALE'
  institution: string
}

interface ModalJoinRelayTeamProps {
  isOpen: boolean
  athlete?: LockedJoinAthlete | null
  onClose: () => void
  onJoined: () => void
}

interface JoinPreviewTeam {
  id: string
  team_name: string
  invite_code: string
  team_status: string
  participation_type: 'OFFICIAL' | 'SPARING'
  accepting_members: boolean
  event_number: RelayEventNumberDTO
  coordinator: { id: string; name: string }
  slots: {
    total_active: number
    male_active: number
    female_active: number
  }
}

interface EligibleAthlete {
  id: string
  full_name: string
  gender: 'MALE' | 'FEMALE'
  institution: string
  institution_type: string
  eligible: boolean
  unavailable_reason: string | null
}

export default function ModalJoinRelayTeam({
  isOpen,
  athlete = null,
  onClose,
  onJoined,
}: ModalJoinRelayTeamProps) {
  const [inviteCode, setInviteCode] = useState('')
  const [loadingPreview, setLoadingPreview] = useState(false)
  const [joining, setJoining] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [previewTeam, setPreviewTeam] = useState<JoinPreviewTeam | null>(null)
  const [athletes, setAthletes] = useState<EligibleAthlete[]>([])
  const [selectedAthleteId, setSelectedAthleteId] = useState('')
  const lookupLockRef = useRef(false)
  const joinLockRef = useRef(false)

  useEffect(() => {
    if (!isOpen) return
    let cancelled = false
    void Promise.resolve().then(() => {
      if (cancelled) return
      setInviteCode('')
      setPreviewTeam(null)
      setAthletes([])
      setSelectedAthleteId(athlete?.id ?? '')
      setErrorMsg(null)
    })
    return () => {
      cancelled = true
    }
  }, [isOpen, athlete?.id])

  const resetAndClose = () => {
    if (joining) return
    setInviteCode('')
    setPreviewTeam(null)
    setAthletes([])
    setSelectedAthleteId('')
    setErrorMsg(null)
    onClose()
  }

  const lockedAthleteStatus = athlete
    ? athletes.find((a) => a.id === athlete.id) ?? null
    : null

  const canSubmitJoin = Boolean(
    previewTeam &&
      (athlete
        ? lockedAthleteStatus?.eligible
        : selectedAthleteId)
  )

  const handleLookupCode = async (e: React.FormEvent) => {
    e.preventDefault()
    if (lookupLockRef.current || loadingPreview) return
    setErrorMsg(null)
    const cleanCode = inviteCode.trim().toUpperCase()
    if (!cleanCode) {
      const msg = 'Masukkan kode undangan terlebih dahulu.'
      setErrorMsg(msg)
      notify.warning(msg)
      return
    }

    lookupLockRef.current = true
    setLoadingPreview(true)
    setPreviewTeam(null)
    setAthletes([])
    if (!athlete) setSelectedAthleteId('')

    try {
      const res = await fetchWithAuth(
        `/api/relay-teams/join-preview?code=${encodeURIComponent(cleanCode)}`
      )
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(json.message || 'Kode undangan tidak ditemukan')
      }

      setPreviewTeam(json.data.team)
      const list = (json.data.athletes || []) as EligibleAthlete[]
      setAthletes(list)
      if (athlete) {
        const found = list.find((a) => a.id === athlete.id)
        setSelectedAthleteId(found?.eligible ? found.id : '')
      } else {
        const firstEligible = list.find((a) => a.eligible)
        if (firstEligible) setSelectedAthleteId(firstEligible.id)
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal memeriksa kode undangan'
      setErrorMsg(msg)
      notify.error(msg)
    } finally {
      lookupLockRef.current = false
      setLoadingPreview(false)
    }
  }

  const handleJoin = async () => {
    const targetAthleteId = athlete ? athlete.id : selectedAthleteId
    if (!previewTeam || !targetAthleteId || !canSubmitJoin || joinLockRef.current || joining) {
      return
    }
    setErrorMsg(null)
    joinLockRef.current = true
    setJoining(true)

    try {
      const res = await fetchWithAuth('/api/relay-teams/join', {
        method: 'POST',
        body: JSON.stringify({
          invite_code: previewTeam.invite_code,
          athlete_id: targetAthleteId,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(json.message || 'Gagal bergabung ke tim estafet')
      }

      notify.success(
        athlete
          ? `${athlete.full_name} berhasil diajukan ke tim ${previewTeam.team_name}.`
          : 'Permintaan bergabung ke tim estafet berhasil dikirim!'
      )
      onJoined()
      setInviteCode('')
      setPreviewTeam(null)
      setAthletes([])
      setSelectedAthleteId('')
      setErrorMsg(null)
      onClose()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal bergabung ke tim estafet'
      setErrorMsg(msg)
      notify.error(msg)
    } finally {
      joinLockRef.current = false
      setJoining(false)
    }
  }

  return (
    <AppDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) resetAndClose()
      }}
      title="Gabung Tim Estafet via Kode"
      description={
        athlete
          ? `Masukkan kode undangan tim estafet untuk ${athlete.full_name}.`
          : 'Masukkan 8 karakter kode dari koordinator tim estafet.'
      }
      size="md"
      disableBackdropDismiss={joining}
    >
      <div className="flex flex-col gap-y-4">
        {/* Ringkasan atlet terkunci (ketika dipanggil dari kolom Aksi per atlet) */}
        {athlete && (
          <div className="bg-[#E6F3F3]/60 border border-[#b2dddd] rounded-xl px-4 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wide text-[#198182]">
                Atlet Terpilih
              </div>
              <div className="text-xs font-black text-gray-900 truncate mt-0.5">
                {athlete.full_name}
              </div>
              <div className="text-[11px] text-gray-600 truncate">
                {athlete.institution} · {athlete.gender === 'MALE' ? 'Putra' : 'Putri'}
              </div>
            </div>
            <Icon icon="mdi:account-check-outline" className="text-xl text-[#198182] shrink-0" />
          </div>
        )}

        <form onSubmit={handleLookupCode} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            maxLength={16}
            placeholder="Masukkan kode tim (contoh: 7K9P2MAB)"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
            className="flex-1 min-h-11 bg-[#F4F9F9] border border-gray-200 text-gray-900 font-mono font-bold text-sm tracking-wider px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-[#198182]"
          />
          <button
            type="submit"
            disabled={loadingPreview || joining}
            aria-busy={loadingPreview}
            className="min-h-11 bg-[#124747] hover:bg-[#0b2e2e] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-colors disabled:opacity-50 shrink-0"
          >
            {loadingPreview ? 'Mencari...' : 'Cek Kode'}
          </button>
        </form>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-3 py-2.5 rounded-xl">
            {errorMsg}
          </div>
        )}

        {loadingPreview && (
          <CardSkeleton lines={3} minHeightClass="min-h-[140px]" label="Memeriksa kode undangan..." />
        )}

        {previewTeam && (
          <div className="flex flex-col gap-y-4">
            <div className="bg-[#E6F3F3]/60 border border-[#b2dddd] rounded-xl p-4 flex flex-col gap-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold text-[#198182] uppercase">
                    No. {previewTeam.event_number.event_number} —{' '}
                    {previewTeam.event_number.name}
                  </span>
                  <h4 className="text-sm font-black text-gray-900 mt-0.5">
                    {previewTeam.team_name}
                  </h4>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                    previewTeam.participation_type === 'SPARING'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-teal-100 text-[#124747]'
                  }`}
                >
                  {previewTeam.participation_type === 'SPARING'
                    ? 'Sparing'
                    : 'Official'}
                </span>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gray-600 font-medium">
                <span>Koordinator: {previewTeam.coordinator.name}</span>
                <span>Putra: {previewTeam.slots.male_active}/2</span>
                <span>Putri: {previewTeam.slots.female_active}/2</span>
              </div>
            </div>

            {athlete ? (
              lockedAthleteStatus ? (
                lockedAthleteStatus.eligible ? (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex items-center gap-x-2 text-xs font-semibold text-emerald-800">
                    <Icon icon="mdi:check-circle-outline" className="text-base shrink-0" />
                    <span>
                      {athlete.full_name} memenuhi syarat untuk mengisi slot{' '}
                      {athlete.gender === 'MALE' ? 'Putra' : 'Putri'} pada tim ini.
                    </span>
                  </div>
                ) : (
                  <div className="bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 flex items-start gap-x-2 text-xs font-semibold text-red-700">
                    <Icon icon="mdi:alert-circle-outline" className="text-base shrink-0 mt-0.5" />
                    <span>
                      {lockedAthleteStatus.unavailable_reason ||
                        'Atlet tidak dapat bergabung ke tim ini.'}
                    </span>
                  </div>
                )
              ) : (
                <div className="bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-red-700">
                  Anda tidak memiliki akses pengelola (OWNER/MANAGE) untuk atlet ini.
                </div>
              )
            ) : (
              <div className="flex flex-col gap-y-2">
                <label className="text-xs font-bold text-[#124747]">
                  Pilih Atlet yang Anda Kelola
                </label>
                {athletes.length === 0 ? (
                  <div className="text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded-xl p-3">
                    Anda belum memiliki atlet dengan akses pengelola (OWNER/MANAGE).
                  </div>
                ) : (
                  <div className="flex flex-col gap-y-2 max-h-56 overflow-y-auto pr-1">
                    {athletes.map((ath) => (
                      <label
                        key={ath.id}
                        className={`flex items-start justify-between gap-3 p-3 rounded-xl border text-xs transition-colors ${
                          !ath.eligible
                            ? 'bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed'
                            : selectedAthleteId === ath.id
                              ? 'bg-[#E6F3F3] border-[#198182] cursor-pointer'
                              : 'bg-white border-gray-200 hover:border-[#198182]/60 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-start gap-x-2.5 min-w-0">
                          <input
                            type="radio"
                            name="relay-join-athlete"
                            disabled={!ath.eligible}
                            checked={selectedAthleteId === ath.id}
                            onChange={() => setSelectedAthleteId(ath.id)}
                            className="mt-0.5 accent-[#198182]"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-gray-900 truncate">
                              {ath.full_name}
                            </div>
                            <div className="text-[11px] text-gray-500 truncate">
                              {ath.institution} ·{' '}
                              {ath.gender === 'MALE' ? 'Putra' : 'Putri'}
                            </div>
                            {ath.unavailable_reason && (
                              <div className="text-[10px] font-semibold text-red-600 mt-0.5">
                                {ath.unavailable_reason}
                              </div>
                            )}
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={resetAndClose}
                disabled={joining}
                className="flex-1 min-h-11 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold py-3 px-4 rounded-xl cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={joining || !canSubmitJoin}
                aria-busy={joining}
                onClick={handleJoin}
                className="flex-1 min-h-11 bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold py-3 px-4 rounded-xl cursor-pointer disabled:opacity-50"
              >
                {joining ? 'Mengirim...' : 'Gabung Tim Estafet'}
              </button>
            </div>
          </div>
        )}
      </div>
    </AppDialog>
  )
}
