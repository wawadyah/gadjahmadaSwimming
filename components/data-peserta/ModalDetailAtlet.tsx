'use client'

import React, { useState, useRef } from 'react'
import { Icon } from '@iconify/react'
import { notify } from '@/lib/toast'
import { AppDialog } from '@/components/ui/overlays'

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
  
  const [isEditing, setIsEditing] = useState(false)
  const [editFullName, setEditFullName] = useState('')
  const [editGender, setEditGender] = useState<'MALE' | 'FEMALE'>('MALE')
  const [isSaving, setIsSaving] = useState(false)
  const saveLockRef = useRef(false)
  const uploadLockRef = useRef(false)

  // Sync state saat modal dibuka
  React.useEffect(() => {
    if (athlete && isOpen) {
      setEditFullName(athlete.full_name)
      setEditGender(athlete.gender)
      setIsEditing(false)
    }
  }, [athlete, isOpen])

  const handleSave = async () => {
    if (!athlete || saveLockRef.current || isSaving) return
    if (!editFullName.trim()) {
      notify.warning('Nama tidak boleh kosong')
      return
    }

    saveLockRef.current = true
    try {
      setIsSaving(true)
      const res = await fetch(`/api/athletes/${athlete.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: editFullName,
          gender: athlete.gender // Tetap gunakan gender yang ada
        })
      })

      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.message || 'Gagal menyimpan data')
      }

      setIsEditing(false)
      if (onRefreshData) onRefreshData()
      
      // Update local state temporarily for UX
      athlete.full_name = editFullName
      athlete.gender = editGender
      notify.success('Data atlet berhasil diperbarui')
    } catch (error: any) {
      notify.error(error?.message || 'Gagal menyimpan data')
    } finally {
      saveLockRef.current = false
      setIsSaving(false)
    }
  }

  if (!athlete) return null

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
    if (!file || uploadLockRef.current || isUploading) return

    const isAllowed = file.type === 'application/pdf' || file.type.startsWith('image/')
    if (!isAllowed) {
      notify.warning('Format berkas harus PDF atau gambar (PNG/JPG).')
      e.target.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      notify.warning('Ukuran maksimal berkas adalah 5MB.')
      e.target.value = ''
      return
    }

    uploadLockRef.current = true
    try {
      setIsUploading(docType)
      
      const formData = new FormData()
      formData.append('file', file)
      formData.append('athleteName', athlete.full_name)
      formData.append('docType', docType)

      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!uploadRes.ok) {
        const err = await uploadRes.json().catch(() => ({}))
        throw new Error(err.message || 'Gagal mengunggah file ke server')
      }

      const uploadData = await uploadRes.json()
      const actualFilePath = uploadData.imageUrl || uploadData.imageUrls?.[0]

      const response = await fetch(`/api/athletes/${athlete.id}/documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          doc_type: docType,
          file_path: actualFilePath,
          file_name: file.name,
        }),
      })

      if (response.ok) {
        notify.success('Dokumen berhasil diunggah ulang dan menunggu verifikasi.')
        if (onRefreshData) onRefreshData()
        onClose()
      } else {
        const err = await response.json().catch(() => ({}))
        notify.error(`Gagal mengunggah: ${err.message || 'Terjadi kesalahan'}`)
      }
    } catch (error: any) {
      console.error(error)
      notify.error(error?.message || 'Terjadi kesalahan koneksi saat mengunggah berkas.')
    } finally {
      uploadLockRef.current = false
      setIsUploading(null)
    }
  }

  const requiredDocTypes = ['STUDENT_CARD', 'CERTIFICATE']

  return (
    <AppDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isSaving && !isUploading) onClose()
      }}
      title="Detail Atlet"
      size="md"
      disableBackdropDismiss={isSaving || Boolean(isUploading)}
    >
      <div className="flex flex-col">

        {/* Form Read-only Informasi Utama */}
        <div className="space-y-4 mb-6 relative">
          <div>
            <div className="flex items-center gap-x-2 mb-1.5">
              <label className="text-xs font-bold text-[#124747] block">Nama Lengkap</label>
              {!isEditing && athlete.status !== 'VERIFIED' && (
                <button 
                  onClick={() => setIsEditing(true)} 
                  className="text-gray-400 hover:text-[#198182] transition-colors cursor-pointer"
                  title="Edit Profil"
                >
                  <Icon icon="mdi:pencil" className="text-[15px]" />
                </button>
              )}
            </div>
            <input 
              type="text" 
              readOnly={!isEditing}
              value={isEditing ? editFullName : athlete.full_name} 
              onChange={(e) => setEditFullName(e.target.value)}
              className={`w-full border rounded-xl px-4 py-2.5 text-sm font-medium outline-none transition-colors text-gray-900 ${
                isEditing ? 'bg-white border-[#198182] text-gray-900 focus:ring-1 focus:ring-[#198182]' : 'bg-[#E2E8F0]/50 border-gray-200 text-gray-700'
              }`}
            />
          </div>

          <div className="grid grid-cols-2 gap-x-4">
            <div>
              <label className="text-xs font-bold text-[#124747] block mb-1.5">Jenis Kelamin</label>
              <input 
                type="text" 
                readOnly 
                value={athlete.gender === 'MALE' ? 'Laki-laki' : 'Perempuan'} 
                className="w-full bg-[#E2E8F0]/50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-700 outline-none cursor-not-allowed"
              />
            </div>
          </div>
          
          {isEditing && (
            <div className="flex justify-end gap-x-2 mt-4 pt-2">
              <button
                onClick={() => {
                  setIsEditing(false)
                  setEditFullName(athlete.full_name)
                  setEditGender(athlete.gender)
                }}
                disabled={isSaving}
                className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-4 py-2 text-xs font-bold text-white bg-[#198182] hover:bg-[#124747] rounded-lg transition-colors cursor-pointer flex items-center gap-x-2 disabled:opacity-50"
              >
                {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          )}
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
            type="button"
            onClick={onClose} 
            disabled={isSaving || Boolean(isUploading)}
            className="min-h-11 px-5 py-2.5 border border-gray-300 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            Tutup
          </button>
        </div>

      </div>
    </AppDialog>
  )
}