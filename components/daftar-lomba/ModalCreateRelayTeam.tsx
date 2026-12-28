'use client'

import React, { useEffect, useState, useRef } from 'react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { notify } from '@/lib/toast'
import { AppDialog } from '@/components/ui/overlays'
import { Skeleton } from '@/components/ui/loading'
import { RelayEventNumberDTO } from './relayTypes'

interface ModalCreateRelayTeamProps {
  isOpen: boolean
  onClose: () => void
  onCreated: () => void
}

const EMPTY_DIGITS = ['', '', '', '', '', '']

function digitsToSeedTime(digits: string[]): string {
  const d = digits.map((x) => x || '0')
  return `00:${d[0] + d[1]}:${d[2] + d[3]}:${d[4] + d[5]}`
}

export default function ModalCreateRelayTeam({
  isOpen,
  onClose,
  onCreated,
}: ModalCreateRelayTeamProps) {
  const [events, setEvents] = useState<RelayEventNumberDTO[]>([])
  const [loadingEvents, setLoadingEvents] = useState(false)
  const [eventNumberId, setEventNumberId] = useState('')
  const [teamName, setTeamName] = useState('')
  const [seedDigits, setSeedDigits] = useState<string[]>([...EMPTY_DIGITS])
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const submitLockRef = useRef(false)

  useEffect(() => {
    if (!isOpen) return
    let cancelled = false

    async function loadRelayEvents() {
      setLoadingEvents(true)
      setErrorMsg(null)
      try {
        const res = await fetchWithAuth('/api/master-nomor-lomba')
        if (!res.ok) throw new Error('Gagal memuat daftar nomor lomba estafet')
        const json = await res.json()
        const relayEvents = ((json.data || []) as RelayEventNumberDTO[]).filter(
          (ev) =>
            ev.stroke.toLowerCase().includes('estafet') ||
            ev.name.toLowerCase().includes('estafet')
        )
        if (!cancelled) {
          setEvents(relayEvents)
          if (relayEvents.length > 0) {
            setEventNumberId((prev) => prev || relayEvents[0].id)
          }
        }
      } catch (err: unknown) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Gagal memuat nomor estafet'
          setErrorMsg(msg)
          notify.error(msg)
        }
      } finally {
        if (!cancelled) setLoadingEvents(false)
      }
    }

    loadRelayEvents()
    return () => {
      cancelled = true
    }
  }, [isOpen])

  const handleDigitChange = (index: number, rawValue: string) => {
    const numeric = rawValue.replace(/[^0-9]/g, '')
    const digit = numeric.length > 0 ? numeric[numeric.length - 1] : ''
    const next = [...seedDigits]
    next[index] = digit
    setSeedDigits(next)

    if (digit !== '' && index < 5) {
      document.getElementById(`relay-create-seed-${index + 1}`)?.focus()
    }
  }

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === 'Backspace' && !seedDigits[index] && index > 0) {
      document.getElementById(`relay-create-seed-${index - 1}`)?.focus()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitLockRef.current || submitting) return
    setErrorMsg(null)

    if (!eventNumberId) {
      const msg = 'Pilih nomor lomba estafet terlebih dahulu.'
      setErrorMsg(msg)
      notify.warning(msg)
      return
    }
    if (!teamName.trim()) {
      const msg = 'Nama tim wajib diisi.'
      setErrorMsg(msg)
      notify.warning(msg)
      return
    }

    const mm = parseInt((seedDigits[0] || '0') + (seedDigits[1] || '0'), 10)
    const ss = parseInt((seedDigits[2] || '0') + (seedDigits[3] || '0'), 10)
    if (mm > 59 || ss > 59) {
      const msg = 'Format seed time tidak valid (menit & detik maksimal 59).'
      setErrorMsg(msg)
      notify.warning(msg)
      return
    }

    submitLockRef.current = true
    setSubmitting(true)
    try {
      const res = await fetchWithAuth('/api/relay-teams', {
        method: 'POST',
        body: JSON.stringify({
          event_number_id: eventNumberId,
          team_name: teamName.trim(),
          seed_time: digitsToSeedTime(seedDigits),
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(json.message || 'Gagal membuat tim estafet')
      }

      notify.success('Tim estafet berhasil dibuat! Bagikan kode undangan ke anggota tim.')
      setTeamName('')
      setSeedDigits([...EMPTY_DIGITS])
      onCreated()
      onClose()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal membuat tim estafet'
      setErrorMsg(msg)
      notify.error(msg)
    } finally {
      submitLockRef.current = false
      setSubmitting(false)
    }
  }

  return (
    <AppDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !submitting) onClose()
      }}
      title="Buat Tim Estafet Baru"
      description="Kode undangan unik akan dibuat otomatis untuk dibagikan ke anggota."
      size="sm"
      disableBackdropDismiss={submitting}
    >
      <div className="flex flex-col gap-y-4">

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-3 py-2.5 rounded-xl">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-y-4">
          <div className="flex flex-col gap-y-1.5">
            <label className="text-xs font-bold text-[#124747]">
              Nomor Lomba Estafet
            </label>
            {loadingEvents ? (
              <Skeleton className="h-11 w-full rounded-xl" />
            ) : (
              <select
                value={eventNumberId}
                onChange={(e) => setEventNumberId(e.target.value)}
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

          <div className="flex flex-col gap-y-1.5">
            <label className="text-xs font-bold text-[#124747]">
              Seed Time Tim{' '}
              <span className="font-normal text-gray-400">(mm:ss:ms)</span>
            </label>
            <div className="flex items-center gap-x-1.5 bg-[#F4F9F9] border border-gray-200 rounded-xl p-2 w-fit">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <React.Fragment key={idx}>
                  <input
                    id={`relay-create-seed-${idx}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={seedDigits[idx]}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    className="w-8 h-9 bg-white text-gray-800 rounded-lg text-center font-bold text-sm border border-gray-200 focus:outline-none focus:border-[#198182]"
                  />
                  {(idx === 1 || idx === 3) && (
                    <span className="text-[#198182] font-black text-xs">:</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="bg-[#E6F3F3]/60 border border-[#b2dddd]/60 rounded-xl p-3 text-[11px] text-[#124747] font-medium">
            Komposisi wajib <strong>2 Putra + 2 Putri</strong>. Kategori{' '}
            <strong>Official</strong> atau <strong>Sparing Partner</strong>{' '}
            ditentukan otomatis dari institusi keempat anggota.
          </div>

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex-1 min-h-11 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold py-3 px-4 rounded-xl cursor-pointer transition-colors disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting || loadingEvents || !eventNumberId}
              aria-busy={submitting}
              className="flex-1 min-h-11 bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold py-3 px-4 rounded-xl cursor-pointer transition-colors disabled:opacity-50"
            >
              {submitting ? 'Membuat Tim...' : 'Buat Tim Estafet'}
            </button>
          </div>
        </form>
      </div>
    </AppDialog>
  )
}
