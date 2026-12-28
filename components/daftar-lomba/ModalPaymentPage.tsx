'use client'

import React, { useRef, useState } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { notify } from '@/lib/toast'
import { AppDialog } from '@/components/ui/overlays'

interface ModalPaymentPageProps {
  isOpen: boolean
  onClose: () => void
  onVerifySuccess: () => void
  grandTotal: number
  totalAthletes: number
  registrationIds?: string[]
  relayTeamIds?: string[]
  individualAmount?: number
}

export default function ModalPaymentPage({
  isOpen,
  onClose,
  onVerifySuccess,
  grandTotal,
  totalAthletes,
  registrationIds = [],
  relayTeamIds = [],
  individualAmount,
}: ModalPaymentPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const submitLockRef = useRef(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleBoxClick = () => fileInputRef.current?.click()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const allowedTypes = [
      'application/pdf',
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/webp',
    ]
    if (!allowedTypes.includes(file.type)) {
      notify.warning('Format berkas harus PDF, PNG, JPG/JPEG, atau WebP.')
      e.target.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      notify.warning('Ukuran berkas bukti transfer maksimal 5MB.')
      e.target.value = ''
      return
    }

    setSelectedFile(file)
  }

  const handleVerifyPayment = async () => {
    if (submitLockRef.current || submitting) return
    if (!selectedFile || grandTotal === 0) return
    if (registrationIds.length === 0 && relayTeamIds.length === 0) {
      notify.warning('Tidak ada nomor lomba atau tim estafet yang dipilih.')
      return
    }

    submitLockRef.current = true
    try {
      setSubmitting(true)

      // Langkah A: Upload file bukti transfer sekali
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('doc_type', 'PAYMENT_PROOF')

      const uploadRes = await fetchWithAuth('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!uploadRes.ok) {
        const errData = await uploadRes.json().catch(() => ({}))
        throw new Error(errData.message || 'Gagal mengunggah file bukti transfer.')
      }

      const uploadResult = await uploadRes.json()
      const secureUrlBukti = uploadResult.imageUrl
      if (!secureUrlBukti) {
        throw new Error('URL bukti transfer tidak diterima dari server.')
      }

      // Langkah B: Simpan pembayaran individu jika ada
      if (registrationIds.length > 0) {
        const regAmount =
          typeof individualAmount === 'number' && individualAmount > 0
            ? individualAmount
            : grandTotal

        const paymentRes = await fetchWithAuth('/api/payments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            registration_ids: registrationIds,
            screenshot_path: secureUrlBukti,
            amount: regAmount,
          }),
        })
        const paymentResult = await paymentRes.json().catch(() => ({}))
        if (!paymentRes.ok) {
          throw new Error(
            paymentResult.message || 'Gagal menyimpan pembayaran individu.'
          )
        }
      }

      // Langkah C: Simpan pembayaran tim estafet (koordinator) jika ada
      for (const teamId of relayTeamIds) {
        const relayRes = await fetchWithAuth(`/api/relay-teams/${teamId}/payment`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            screenshot_path: secureUrlBukti,
          }),
        })
        const relayResult = await relayRes.json().catch(() => ({}))
        if (!relayRes.ok) {
          throw new Error(
            relayResult.message || 'Gagal menyimpan pembayaran tim estafet.'
          )
        }
      }

      notify.success('Pembayaran berhasil diajukan! Menunggu verifikasi panitia.')
      setSelectedFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      onVerifySuccess()
      onClose()
    } catch (error: unknown) {
      notify.error(
        error instanceof Error ? error.message : 'Terjadi kesalahan sistem.'
      )
      console.error('Error Proses Pembayaran:', error)
    } finally {
      submitLockRef.current = false
      setSubmitting(false)
    }
  }

  const handleClose = () => {
    if (submitting) return
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    onClose()
  }

  const totalItemsCount = registrationIds.length + relayTeamIds.length

  return (
    <AppDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleClose()
      }}
      title="Laman Pembayaran"
      description="Pembayaran Kolektif Pendaftaran"
      size="sm"
      disableBackdropDismiss={submitting}
    >
      <div className="flex flex-col gap-y-4">
        {/* Info */}
        <div className="flex flex-col gap-y-1.5 text-xs font-semibold text-gray-700">
          <div className="flex justify-between items-center">
            <span className="text-gray-500 font-medium">Metode Pembayaran</span>
            <span className="text-gray-900 font-bold">Transfer Bank (Kolektif)</span>
          </div>
          {registrationIds.length > 0 && (
            <div className="flex justify-between items-center">
              <span className="text-gray-500 font-medium">Nomor Individu</span>
              <span className="text-gray-900 font-bold tabular-nums">
                {registrationIds.length} Nomor
              </span>
            </div>
          )}
          {relayTeamIds.length > 0 && (
            <div className="flex justify-between items-center">
              <span className="text-gray-500 font-medium">Tim Estafet</span>
              <span className="text-gray-900 font-bold tabular-nums">
                {relayTeamIds.length} Tim
              </span>
            </div>
          )}
          <div className="flex justify-between items-center">
            <span className="text-gray-500 font-medium">Total Item</span>
            <span className="text-gray-900 font-bold tabular-nums">
              {totalItemsCount} ({totalAthletes} Atlet)
            </span>
          </div>
        </div>

        {/* Total */}
        <div className="flex justify-between items-center py-3 border-t border-b border-gray-100 mt-1">
          <span className="text-xs font-bold text-gray-800">Total Pembayaran</span>
          <span className="text-base font-black text-[#1A40C4] tracking-tight tabular-nums">
            Rp{(grandTotal || 0).toLocaleString('id-ID')}
          </span>
        </div>

        {/* Rekening */}
        <div className="flex flex-col items-center justify-center text-center py-3 px-4 bg-gray-50 rounded-xl border border-gray-100 my-1">
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
            Rekening Resmi Kompetisi
          </span>
          <h3 className="text-lg font-black text-gray-900 tracking-wider mt-1 tabular-nums">
            11781712560
          </h3>
          <p className="text-xs font-bold text-gray-700 mt-0.5">
            a.n. Lucia Ari Nathania HANA Bank
          </p>
        </div>

        {/* Upload Bukti */}
        <div className="flex flex-col gap-y-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.png,.jpg,.jpeg,.webp"
            className="hidden"
            disabled={submitting}
          />
          <div
            onClick={!submitting ? handleBoxClick : undefined}
            className={`border border-dashed rounded-xl p-5 flex flex-row items-center justify-center gap-x-3 bg-white transition-colors cursor-pointer group
              ${selectedFile ? 'border-[#128181] bg-teal-50/5' : 'border-gray-300 hover:border-[#128181]'}
              ${submitting ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <span
              className={`transition-colors text-lg ${
                selectedFile
                  ? 'text-[#128181]'
                  : 'text-gray-400 group-hover:text-[#128181]'
              }`}
            >
              <Icon
                icon={selectedFile ? 'ph:file-check-duotone' : 'ph:upload-simple'}
                width="20"
              />
            </span>
            <span
              className={`text-xs font-semibold transition-colors truncate max-w-[260px] ${
                selectedFile
                  ? 'text-[#128181]'
                  : 'text-gray-500 group-hover:text-[#128181]'
              }`}
            >
              {selectedFile ? selectedFile.name : 'Upload Bukti Transfer Pembayaran'}
            </span>
          </div>
          <div className="flex justify-between text-[10px] font-medium text-gray-400">
            <span>Maksimal berkas 5MB</span>
            <span className="text-[#128181] font-bold">Format: PDF, PNG, JPG, WebP</span>
          </div>
        </div>

        {/* Tombol Action */}
        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={handleVerifyPayment}
            disabled={!selectedFile || submitting}
            aria-busy={submitting}
            className={`w-full min-h-11 font-bold text-xs py-2.5 px-4 rounded-xl shadow-xs transition-all
              ${
                selectedFile && !submitting
                  ? 'bg-[#128181] hover:bg-[#0E6565] text-white active:scale-98 cursor-pointer'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
          >
            {submitting
              ? 'Memproses Berkas & Pendaftaran...'
              : 'Kirim Bukti Pembayaran'}
          </button>
        </div>
      </div>
    </AppDialog>
  )
}
