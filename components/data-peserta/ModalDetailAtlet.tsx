'use client'

import React, { useState } from 'react'
import { Icon } from '@iconify/react'

interface DocumentItem {
  id: string
  doc_type: 'STUDENT_CARD' | 'CERTIFICATE' | string
  file_name: string
  file_path: string
  status: 'PENDING' | 'VERIFIED' | 'APPROVED' | 'REJECTED'
  rejection_reason?: string | null // 💡 Memastikan tipe data alasan penolakan ada di dokumen
}

interface AthleteData {
  id: string
  manager_id: string
  full_name: string
  gender: 'MALE' | 'FEMALE'
  status: string
  rejection_reason?: string | null
  documents?: DocumentItem[]
} 

interface ModalDetailAtletProps {
  isOpen: boolean
  onClose: () => void
  athlete: AthleteData | null
  onRefreshData?: () => void 
}

export default function ModalDetailAtlet({ isOpen, onClose, athlete, onRefreshData }: ModalDetailAtletProps) {
  const [isUploading, setIsUploading] = useState<string | null>(null)

  if (!isOpen || !athlete) return null

  const getDocLabel = (type: string) => {
    if (type === 'STUDENT_CARD') return 'Dokumen Kartu Pelajar / Surat Keterangan'
    if (type === 'CERTIFICATE') return 'Dokumen Akta Kelahiran / Sertifikat'
    return `Dokumen ${type.replace('_', ' ')}`
  }

  const getDocByType = (type: string): DocumentItem | undefined => {
    return athlete.documents?.find((d) => d.doc_type === type)
  }

  const handleReupload = async (e: React.ChangeEvent<HTMLInputElement>, docType: string) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setIsUploading(docType)
      const mockUploadedFilePath = `/uploads/${Date.now()}_${file.name}`

      const response = await fetch(`/api/athletes/${athlete.id}/documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': 'MANAGER',
          'x-user-id': athlete.manager_id || '',
        },
        body: JSON.stringify({
          doc_type: docType,
          file_path: mockUploadedFilePath,
          file_name: file.name,
        }),
      })

      if (response.ok) {
        // 💡 1. Jalankan refresh data agar list di halaman utama terupdate
        if (onRefreshData) onRefreshData()
        
        // 💡 2. Langsung tutup modal secara otomatis tanpa alert banner
        onClose() 
      } else {
        const err = await response.json()
        alert(`Gagal mengunggah: ${err.message}`)
      }
    } catch (error) {
      console.error(error)
      alert('Terjadi kesalahan koneksi saat mengunggah berkas.')
    } finally {
      setIsUploading(null)
    }
  }

  const requiredDocTypes = ['STUDENT_CARD', 'CERTIFICATE']

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-[540px] rounded-2xl shadow-2xl overflow-hidden relative flex flex-col p-6 animate-in zoom-in-95 duration-200">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between mb-5 border-b border-gray-100 pb-3">
          <h2 className="text-lg font-bold text-[#124747]">Detail Atlet</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer">
            <Icon icon="mdi:close" className="text-2xl" />
          </button>
        </div>

        {/* Form Read-only Informasi Utama */}
        <div className="space-y-4 mb-6">
          <div>
            <label className="text-xs font-bold text-[#124747] block mb-1.5">Nama Lengkap</label>
            <input 
              type="text" 
              readOnly 
              value={athlete.full_name} 
              className="w-full bg-[#E2E8F0]/50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-700 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-x-4">
            <div>
              <label className="text-xs font-bold text-[#124747] block mb-1.5">Jenis Kelamin</label>
              <input 
                type="text" 
                readOnly 
                value={athlete.gender === 'MALE' ? 'Laki-laki' : 'Perempuan'} 
                className="w-full bg-[#E2E8F0]/50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-700 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Section Verifikasi & Upload Berkas Dokumen */}
        <div className="space-y-4">
          {requiredDocTypes.map((type) => {
            const document = getDocByType(type)
            
            const isApproved = document?.status === 'APPROVED' || document?.status === 'VERIFIED'
            const isRejected = document?.status === 'REJECTED'

            let cardBgClass = 'bg-amber-50/60 border-amber-200' 
            if (isApproved) cardBgClass = 'bg-[#F2FBF7] border-[#C6F6D5]'
            if (isRejected) cardBgClass = 'bg-[#FFF5F5] border-[#FEB2B2]'

            return (
              <div 
                key={type} 
                className={`border rounded-2xl p-4 transition-colors ${cardBgClass}`}
              >
                {/* Header Status Bar Dokumen */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-gray-800">{getDocLabel(type)}</span>
                  
                  {/* Badge Indikator Status */}
                  {isApproved ? (
                    <span className="bg-[#E6F4EA] text-[#137333] text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-x-1">
                      <Icon icon="mdi:check-circle" /> Terverifikasi
                    </span>
                  ) : isRejected ? (
                    <span className="bg-[#FCE8E6] text-[#C5221F] text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-x-1">
                      <Icon icon="mdi:close-circle" /> Ditolak
                    </span>
                  ) : (
                    <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-x-1">
                      <Icon icon="mdi:clock-outline" /> Pending
                    </span>
                  )}
                </div>

                {/* Konten Tombol Aksi Dokumen */}
                <div className="flex gap-x-3 items-start">
                  {document?.file_path && (
                    <a 
                      href={document.file_path} 
                      target="_blank" 
                      rel="noreferrer"
                      className="bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-x-2 transition-colors cursor-pointer shadow-sm"
                    >
                      <Icon icon="mdi:eye" className="text-base" /> Lihat Bukti
                    </a>
                  )}

                  {/* Tombol Unggah Ulang Khusus Jika Status Ditolak */}
                  {isRejected && (
                    <label className={`border border-[#198182] text-[#198182] hover:bg-[#198182]/5 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-x-2 transition-colors cursor-pointer ${isUploading === type ? 'opacity-50 pointer-events-none' : ''}`}>
                      <Icon icon={isUploading === type ? "mdi:loading" : "mdi:upload"} className={`text-base ${isUploading === type ? 'animate-spin' : ''}`} />
                      {isUploading === type ? 'Mengunggah...' : 'Unggah Ulang'}
                      <input 
                        type="file" 
                        accept="image/*,application/pdf" 
                        className="hidden" 
                        onChange={(e) => handleReupload(e, type)}
                      />
                    </label>
                  )}

                  {/* Teks Alasan Penolakan Catatan Admin */}
                  {isRejected && (
                    <div className="flex-1 bg-white border border-red-100 rounded-xl p-2.5 text-[11px] text-gray-600">
                      <span className="font-bold text-red-600 block mb-0.5">Catatan:</span>
                      {/* 💡 DIUBAH: Sekarang membaca rejection_reason langsung dari baris dokumen terkait */}
                      {document?.rejection_reason || athlete.rejection_reason || 'Berkas yang Anda unggah kurang jelas, mohon unggah ulang.'}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Footer Tombol Navigasi Bawah */}
        <div className="flex items-center justify-end gap-x-3 mt-6 border-t border-gray-100 pt-4">
          <button 
            onClick={onClose} 
            className="px-5 py-2.5 border border-gray-300 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  )
}