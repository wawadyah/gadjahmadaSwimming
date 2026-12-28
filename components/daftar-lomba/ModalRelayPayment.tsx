'use client'

import React, { useEffect, useState, useRef } from 'react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { notify } from '@/lib/toast'
import { AppDialog } from '@/components/ui/overlays'
import { Skeleton } from '@/components/ui/loading'
import { RelayTeamDTO } from './relayTypes'

interface ModalRelayPaymentProps {
  isOpen: boolean
  team: RelayTeamDTO | null
  onClose: () => void
  onSuccess: () => void
}

const MAX_BYTES = 5 * 1024 * 1024
const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
])

export default function ModalRelayPayment({
  isOpen,
  team,
  onClose,
  onSuccess,
}: ModalRelayPaymentProps) {
  const [officialFee, setOfficialFee] = useState<number | null>(null)
  const [loadingFee, setLoadingFee] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const submitLockRef = useRef(false)

  useEffect(() => {
    if (!isOpen || !team) return
    let active = true
    const teamId = team.id

    async function loadFee() {
      setLoadingFee(true)
      try {
        const res = await fetchWithAuth(`/api/relay-teams/${teamId}/payment`)
        const json = await res.json().catch(() => ({}))
        if (!res.ok) {
          throw new Error(json.message || 'Gagal memuat tagihan tim estafet')
        }
        if (active) {
          setOfficialFee(Number(json.data?.official_fee ?? 0))
          setErrorMsg(null)
        }
      } catch (err: unknown) {
        if (active) {
          const msg = err instanceof Error ? err.message : 'Gagal memuat tagihan'
          setErrorMsg(msg)
          notify.error(msg)
        }
      } finally {
        if (active) setLoadingFee(false)
      }
    }

    loadFee()
    return () => {
      active = false
    }
  }, [isOpen, team])

  if (!team) return null

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null)
    const selected = e.target.files?.[0]
    if (!selected) {
      setFile(null)
      return
    }
    if (!ALLOWED_MIME.has(selected.type)) {
      const msg = 'Format file harus JPEG, PNG, WebP, atau PDF.'
      setErrorMsg(msg)
      notify.warning(msg)
      setFile(null)
      return
    }
    if (selected.size > MAX_BYTES) {
      const msg = 'Ukuran file maksimal 5 MB.'
      setErrorMsg(msg)
      notify.warning(msg)
      setFile(null)
      return
    }
    setFile(selected)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitLockRef.current || submitting) return
    if (!file) {
      const msg = 'Pilih file bukti pembayaran terlebih dahulu.'
      setErrorMsg(msg)
      notify.warning(msg)
      return
    }

    submitLockRef.current = true
    setSubmitting(true)
    setErrorMsg(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('doc_type', 'PAYMENT_PROOF')

      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      const uploadJson = await uploadRes.json().catch(() => ({}))
      if (!uploadRes.ok || !uploadJson.imageUrl) {
        throw new Error(
          uploadJson.message || 'Gagal mengunggah bukti pembayaran'
        )
      }

      const payRes = await fetchWithAuth(`/api/relay-teams/${team.id}/payment`, {
        method: 'POST',
        body: JSON.stringify({
          screenshot_path: uploadJson.imageUrl,
        }),
      })
      const payJson = await payRes.json().catch(() => ({}))
      if (!payRes.ok) {
        throw new Error(payJson.message || 'Gagal menyimpan pembayaran tim')
      }

      notify.success('Bukti pembayaran tim estafet berhasil dikirim!')
      setFile(null)
      onSuccess()
      onClose()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal memproses pembayaran'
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
      title="Pembayaran Tim Estafet"
      description={`${team.team_name} · No. ${team.event_number.event_number}`}
      size="sm"
      disableBackdropDismiss={submitting}
    >
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-y-4"
      >

        <div className="bg-[#E6F3F3]/60 border border-[#b2dddd] rounded-xl p-4 flex items-center justify-between">
          <span className="text-xs font-bold text-[#124747]">
            Tarif Resmi Tim Estafet
          </span>
          <span className="text-base font-black text-[#198182] tabular-nums">
            {loadingFee || officialFee === null
              ? <Skeleton className="h-6 w-28 rounded-lg inline-block align-middle" />
              : `Rp ${officialFee.toLocaleString('id-ID')}`}
          </span>
        </div>

        {team.payment?.rejection_reason && team.payment_status === 'REJECTED' && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-medium px-3 py-2.5 rounded-xl">
            Pembayaran sebelumnya ditolak: {team.payment.rejection_reason}
          </div>
        )}

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-3 py-2.5 rounded-xl">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-col gap-y-1.5">
          <label className="text-xs font-bold text-[#124747]">
            Unggah Bukti Pembayaran (JPEG, PNG, WebP, atau PDF, maks. 5 MB)
          </label>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
            onChange={handleFileChange}
            className="w-full text-xs text-gray-700 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#E6F3F3] file:text-[#198182] hover:file:bg-[#d1ecec] border border-gray-200 rounded-xl p-2"
          />
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="flex-1 min-h-11 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold py-3 px-4 rounded-xl cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting || !file}
            aria-busy={submitting}
            className="flex-1 min-h-11 bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold py-3 px-4 rounded-xl cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'Mengirim Bukti...' : 'Kirim Bukti Pembayaran'}
          </button>
        </div>
      </form>
    </AppDialog>
  )
}
