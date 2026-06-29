'use client'

import React, { useRef, useState } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

interface ModalPaymentPageProps {
  isOpen: boolean
  onClose: () => void
  onVerifySuccess: () => void
  grandTotal: number
  totalAthletes: number
  registrationIds?: string[]
}

export default function ModalPaymentPage({
  isOpen,
  onClose,
  onVerifySuccess,
  grandTotal,
  totalAthletes,
  registrationIds = [],
}: ModalPaymentPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (!isOpen) return null

  const handleBoxClick = () => fileInputRef.current?.click()

  // Hanya mencatat file yang dipilih ke state UI, belum diupload ke server
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  // Dipanggil saat user menekan tombol "Verifikasi Pendaftaran"
  const handleVerifyPayment = async () => {
    if (!selectedFile || grandTotal === 0) return
    if (!registrationIds || registrationIds.length === 0) {
      alert('Tidak ada nomor lomba yang dipilih.')
      return
    }

    try {
      setSubmitting(true)

      // ── LANGKAH A: Upload file bukti transfer ke Supabase ─────────────────
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('doc_type', 'PAYMENT_PROOF') // Sesuai dengan route target folder backend kita

      const uploadRes = await fetchWithAuth('/api/upload', {
        method: 'POST',
        body: formData, // Browser otomatis set Multipart/Form-Data Boundary
      })

      if (!uploadRes.ok) {
        const errData = await uploadRes.json()
        throw new Error(errData.message || 'Gagal mengunggah file bukti transfer.')
      }

      const uploadResult = await uploadRes.json()
      const secureUrlBukti = uploadResult.imageUrl

      // ── LANGKAH B: Simpan data transaksi ke database (Prisma API) ──────────
      const paymentRes = await fetchWithAuth('/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          registration_ids: registrationIds,
          screenshot_path: secureUrlBukti, // COCOK: Menerima data screenshot_path dengan aman
          amount: grandTotal,
        }),
      })

      const paymentResult = await paymentRes.json()

      if (paymentRes.ok) {
        alert('Pembayaran berhasil diajukan! Silakan tunggu konfirmasi admin.')
        setSelectedFile(null)
        if (fileInputRef.current) fileInputRef.current.value = '' // Reset input file html
        onVerifySuccess()
        onClose()
      } else {
        throw new Error(paymentResult.message || 'Gagal menyimpan data ke database.')
      }
    } catch (error: any) {
      alert(error.message || 'Terjadi kesalahan sistem.')
      console.error('❌ Error Proses Pembayaran:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleClose = () => {
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-[440px] rounded-2xl p-6 shadow-xl relative flex flex-col gap-y-4 animate-in fade-in zoom-in-95 duration-150">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex flex-col">
            <h3 className="text-md font-bold text-[#1D3E3E] tracking-tight">Laman Pembayaran</h3>
            <span className="text-[10px] font-bold text-gray-400 mt-0.5 tracking-wide uppercase">
              Pembayaran Kolektif Tim
            </span>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-700 text-sm font-bold p-1 cursor-pointer transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Info */}
        <div className="flex flex-col gap-y-1.5 text-xs font-semibold text-gray-700">
          <div className="flex justify-between items-center">
            <span className="text-gray-500 font-medium">Metode Pembayaran</span>
            <span className="text-gray-900 font-bold">Transfer Bank (Kolektif)</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-500 font-medium">Total Atlet Dibayar</span>
            <span className="text-gray-900 font-bold">{totalAthletes} Atlet</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-500 font-medium">Jumlah Nomor Lomba</span>
            <span className="text-gray-900 font-bold">{registrationIds.length} Nomor</span>
          </div>
        </div>

        {/* Total */}
        <div className="flex justify-between items-center py-3 border-t border-b border-gray-100 mt-1">
          <span className="text-xs font-bold text-gray-800">Total Pembayaran</span>
          <span className="text-base font-black text-[#1A40C4] tracking-tight">
            Rp{(grandTotal || 0).toLocaleString('id-ID')}
          </span>
        </div>

        {/* Rekening */}
        <div className="flex flex-col items-center justify-center text-center py-3 px-4 bg-gray-50 rounded-xl border border-gray-100 my-1">
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
            Rekening Resmi Kompetisi
          </span>
          <h3 className="text-lg font-black text-gray-900 tracking-wider mt-1 tabular-nums">
            09378273629216
          </h3>
          <p className="text-xs font-bold text-gray-700 mt-0.5">a.n. Farrel Raditya BANK MANDIRI</p>
        </div>

        {/* Upload Bukti */}
        <div className="flex flex-col gap-y-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.png,.jpg,.jpeg"
            className="hidden"
            disabled={submitting}
          />
          <div
            onClick={!submitting ? handleBoxClick : undefined}
            className={`border border-dashed rounded-xl p-5 flex flex-row items-center justify-center gap-x-3 bg-white transition-colors cursor-pointer group
              ${selectedFile ? 'border-[#128181] bg-teal-50/5' : 'border-gray-300 hover:border-[#128181]'}
              ${submitting ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <span className={`transition-colors text-lg ${selectedFile ? 'text-[#128181]' : 'text-gray-400 group-hover:text-[#128181]'}`}>
              <Icon icon={selectedFile ? 'ph:file-check-duotone' : 'ph:upload-simple'} width="20" />
            </span>
            <span className={`text-xs font-semibold transition-colors truncate max-w-[260px] ${selectedFile ? 'text-[#128181]' : 'text-gray-500 group-hover:text-[#128181]'}`}>
              {selectedFile ? selectedFile.name : 'Upload Bukti Transfer Pembayaran'}
            </span>
          </div>
          <div className="flex justify-between text-[10px] font-medium text-gray-400">
            <span>Maksimal berkas 10MB</span>
            <span className="text-[#128181] font-bold">Format: PDF, PNG, JPG</span>
          </div>
        </div>

        {/* Tombol Action */}
        <div className="mt-2 flex justify-end">
          <button
            onClick={handleVerifyPayment}
            disabled={!selectedFile || submitting}
            className={`w-full font-bold text-xs py-2.5 rounded-lg shadow-xs transition-all
              ${selectedFile && !submitting
                ? 'bg-[#128181] hover:bg-[#0E6565] text-white active:scale-98 cursor-pointer'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
          >
            {submitting ? 'Memproses Berkas & Pendaftaran...' : 'Verifikasi Pendaftaran'}
          </button>
        </div>
      </div>
    </div>
  )
}