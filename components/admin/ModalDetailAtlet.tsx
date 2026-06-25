'use client'

import React, { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

interface DocumentItem {
  id: string
  file_name: string
  file_path: string
  doc_type: string
  status: 'PENDING' | 'VERIFIED' | 'REJECTED'
  rejection_reason?: string
}

interface AthleteData {
  id: string
  full_name: string
  gender: 'MALE' | 'FEMALE'
  age: number
  institution: string
  student_id: string
  status: string
  manager: { id: string; name: string } | null
  documents: DocumentItem[]
}

interface DocState {
  status: 'PENDING' | 'VERIFIED' | 'REJECTED'
  notes: string
}

interface ModalDetailAtletProps {
  isOpen: boolean
  athlete: AthleteData | null   // ✅ Terima full object
  onClose: () => void
  onSuccess: () => void
}

export default function ModalDetailAtlet({ isOpen, athlete, onClose, onSuccess }: ModalDetailAtletProps) {
  const [loading, setLoading] = useState(false)
  const [docStates, setDocStates] = useState<Record<string, DocState>>({})
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  // Inisialisasi state dokumen saat modal dibuka
  useEffect(() => {
    if (isOpen && athlete?.documents) {
      const initial: Record<string, DocState> = {}
      athlete.documents.forEach((doc) => {
        initial[doc.id] = {
          status: doc.status || 'PENDING',
          notes: doc.rejection_reason || '',
        }
      })
      setDocStates(initial)
      setPreviewUrl(null)
    }
  }, [isOpen, athlete])

  const handleStatusChange = (docId: string, status: 'VERIFIED' | 'REJECTED') => {
    setDocStates(prev => ({
      ...prev,
      [docId]: { ...prev[docId], status },
    }))
  }

  const handleNotesChange = (docId: string, notes: string) => {
    setDocStates(prev => ({
      ...prev,
      [docId]: { ...prev[docId], notes },
    }))
  }

  const handleSave = async () => {
    // Validasi: dokumen REJECTED wajib ada catatan
    for (const [docId, state] of Object.entries(docStates)) {
      if (state.status === 'REJECTED' && !state.notes.trim()) {
        const doc = athlete?.documents.find(d => d.id === docId)
        alert(`Harap isi catatan penolakan untuk dokumen "${doc?.file_name}"`)
        return
      }
    }

    try {
      setLoading(true)
      const res = await fetchWithAuth('/api/athletes', {
        method: 'PATCH',
        body: JSON.stringify({ verifications: docStates }),
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result.message || 'Gagal menyimpan')

      onSuccess()
    } catch (error: any) {
      alert(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  // Cek apakah file adalah gambar
  const isImage = (fileName: string) => /\.(jpg|jpeg|png|gif|webp)$/i.test(fileName)
  const isPdf = (fileName: string) => /\.pdf$/i.test(fileName)

  if (!isOpen || !athlete) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-[560px] rounded-3xl shadow-2xl relative flex flex-col max-h-[92vh]">

        {/* Header */}
        <div className="flex items-center justify-between px-7 py-5 border-b border-gray-100 flex-shrink-0">
          <div>
            <h3 className="text-base font-black text-[#124747]">Detail Verifikasi Atlet</h3>
            <p className="text-[10px] text-gray-400 mt-0.5">Tinjau dan verifikasi dokumen yang diunggah</p>
          </div>
          <button onClick={onClose}
            className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer p-1">
            <Icon icon="mdi:close" className="text-xl" />
          </button>
        </div>

        {/* Body — scrollable */}
        <div className="flex-1 overflow-y-auto px-7 py-5 flex flex-col gap-y-5">

          {/* Info Atlet */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-y-1">
              <label className="text-[10px] font-bold text-[#198182]">Nama Lengkap</label>
              <div className="bg-[#E6F3F3]/50 rounded-xl px-4 py-2.5 text-xs font-semibold text-gray-700">
                {athlete.full_name || '-'}
              </div>
            </div>
            <div className="flex flex-col gap-y-1">
              <label className="text-[10px] font-bold text-[#198182]">NIS / NIM</label>
              <div className="bg-[#E6F3F3]/50 rounded-xl px-4 py-2.5 text-xs font-semibold text-gray-700">
                {athlete.student_id || '-'}
              </div>
            </div>
            <div className="flex flex-col gap-y-1">
              <label className="text-[10px] font-bold text-[#198182]">Umur</label>
              <div className="bg-[#E6F3F3]/50 rounded-xl px-4 py-2.5 text-xs font-semibold text-gray-700">
                {athlete.age ? `${athlete.age} Tahun` : '-'}
              </div>
            </div>
            <div className="flex flex-col gap-y-1">
              <label className="text-[10px] font-bold text-[#198182]">Jenis Kelamin</label>
              <div className="bg-[#E6F3F3]/50 rounded-xl px-4 py-2.5 text-xs font-semibold text-gray-700">
                {athlete.gender === 'MALE' ? 'Laki-laki' : 'Perempuan'}
              </div>
            </div>
            <div className="col-span-2 flex flex-col gap-y-1">
              <label className="text-[10px] font-bold text-[#198182]">Institusi</label>
              <div className="bg-[#E6F3F3]/50 rounded-xl px-4 py-2.5 text-xs font-semibold text-gray-700">
                {athlete.institution || '-'}
              </div>
            </div>
          </div>

          {/* Dokumen */}
          <div>
            <h4 className="text-xs font-black text-[#124747] mb-3">
              Dokumen Terlampir
              <span className="text-gray-400 font-medium ml-1">({athlete.documents.length} file)</span>
            </h4>

            {athlete.documents.length === 0 ? (
              <div className="text-center py-6 text-xs text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
                Tidak ada dokumen yang diunggah
              </div>
            ) : (
              <div className="flex flex-col gap-y-4">
                {athlete.documents.map((doc) => {
                  const state = docStates[doc.id] || { status: doc.status, notes: '' }
                  const boxColor =
                    state.status === 'VERIFIED' ? 'bg-[#E8F8F0]/50 border-[#D1F2DF]' :
                    state.status === 'REJECTED' ? 'bg-[#FCE8E6]/50 border-[#FADBD8]' :
                    'bg-gray-50 border-gray-200'

                  return (
                    <div key={doc.id} className={`border rounded-2xl p-4 flex flex-col gap-y-3 transition-all ${boxColor}`}>

                      {/* Info file */}
                      <div className="flex items-center gap-x-3">
                        <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center flex-shrink-0">
                          <Icon
                            icon={isPdf(doc.file_name) ? 'mdi:file-pdf-box' : 'mdi:image'}
                            className={`text-base ${isPdf(doc.file_name) ? 'text-red-500' : 'text-[#198182]'}`}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-gray-800 truncate">{doc.file_name}</p>
                          <p className="text-[9px] text-gray-400">{doc.doc_type}</p>
                        </div>
                        {/* Badge status saat ini */}
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${
                          state.status === 'VERIFIED' ? 'bg-[#2ECC71] text-white' :
                          state.status === 'REJECTED' ? 'bg-red-500 text-white' :
                          'bg-amber-100 text-amber-600'
                        }`}>
                          {state.status === 'VERIFIED' ? 'Terverifikasi' :
                           state.status === 'REJECTED' ? 'Ditolak' : 'Menunggu'}
                        </span>
                      </div>

                      {/* Preview & Actions */}
                      <div className="flex items-start gap-x-3">

                        {/* Tombol Lihat Dokumen */}
                        <button
                          type="button"
                          onClick={() => setPreviewUrl(previewUrl === doc.file_path ? null : doc.file_path)}
                          className="flex flex-col items-center justify-center bg-[#5F7F7A] hover:bg-[#4E6C68] text-white rounded-xl w-28 py-3 flex-shrink-0 transition-colors cursor-pointer gap-y-1">
                          <Icon icon={previewUrl === doc.file_path ? 'mdi:eye-off' : 'mdi:eye'} className="text-xl" />
                          <span className="text-[9px] font-bold">
                            {previewUrl === doc.file_path ? 'Tutup' : 'Lihat Bukti'}
                          </span>
                        </button>

                        {/* Catatan & tombol aksi */}
                        <div className="flex-1 flex flex-col gap-y-2">
                          <div className="bg-white border border-gray-200 rounded-xl p-2.5">
                            <label className="text-[9px] font-bold text-gray-500 block mb-1">
                              Catatan Penolakan
                              {state.status === 'REJECTED' && <span className="text-red-400 ml-1">*wajib</span>}
                            </label>
                            <textarea
                              value={state.notes}
                              onChange={(e) => handleNotesChange(doc.id, e.target.value)}
                              placeholder="Tulis alasan jika dokumen ditolak..."
                              className="w-full text-xs font-medium text-gray-800 outline-none resize-none h-10 leading-tight placeholder:text-gray-300"
                            />
                          </div>

                          {/* Tombol Terima / Tolak */}
                          <div className="flex gap-x-2">
                            <button type="button"
                              onClick={() => handleStatusChange(doc.id, 'VERIFIED')}
                              className={`flex-1 border text-[10px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-x-1 transition-all cursor-pointer ${
                                state.status === 'VERIFIED'
                                  ? 'bg-[#2ECC71] text-white border-[#2ECC71]'
                                  : 'border-[#2ECC71] text-[#2ECC71] hover:bg-[#2ECC71] hover:text-white'
                              }`}>
                              <Icon icon="mdi:check" /> Terima
                            </button>
                            <button type="button"
                              onClick={() => handleStatusChange(doc.id, 'REJECTED')}
                              className={`flex-1 border text-[10px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-x-1 transition-all cursor-pointer ${
                                state.status === 'REJECTED'
                                  ? 'bg-[#E63946] text-white border-[#E63946]'
                                  : 'border-[#E63946] text-[#E63946] hover:bg-[#E63946] hover:text-white'
                              }`}>
                              <Icon icon="mdi:close" /> Tolak
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Preview inline */}
                      {previewUrl === doc.file_path && (
                        <div className="mt-1 rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                          {isImage(doc.file_name) ? (
                            <img
                              src={doc.file_path}
                              alt={doc.file_name}
                              className="w-full max-h-64 object-contain"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = ''
                              }}
                            />
                          ) : isPdf(doc.file_name) ? (
                            <iframe
                              src={doc.file_path}
                              className="w-full h-64"
                              title={doc.file_name}
                            />
                          ) : (
                            <div className="py-6 text-center">
                              <a href={doc.file_path} target="_blank" rel="noopener noreferrer"
                                className="text-xs font-bold text-[#198182] underline">
                                Buka file di tab baru
                              </a>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-7 py-4 border-t border-gray-100 flex-shrink-0">
          <button type="button" onClick={handleSave} disabled={loading}
            className="w-full border-2 border-[#198182] bg-white text-[#198182] font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-x-2 hover:bg-[#198182] hover:text-white transition-all cursor-pointer disabled:opacity-50">
            <Icon icon="fluent:save-24-filled" className="text-lg" />
            {loading ? 'Menyimpan...' : 'Simpan Perubahan Verifikasi'}
          </button>
        </div>
      </div>
    </div>
  )
}
