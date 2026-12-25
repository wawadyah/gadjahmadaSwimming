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
  institution_type?: string
  institution_address?: string
  city?: string
  province?: string
  postal_code?: string
  student_id: string
  status: string
  manager: { id: string; name: string; phone?: string | null } | null
  documents: DocumentItem[]
}

const DOC_TYPE_LABELS: Record<string, string> = {
  IDENTITY_CARD: 'Kartu Identitas (KTP / KIA)',
  STUDENT_CARD: 'Kartu Pelajar / KTM',
  PHOTO: 'Pas Foto',
  HEALTH_CERT: 'Surat Keterangan Sehat',
  CERTIFICATE: 'Sertifikat Pendukung',
  OTHER: 'Dokumen Lainnya',
}

function formatJenjangLabel(type?: string): string {
  const upper = (type || '').toUpperCase()
  if (upper === 'PERGURUAN_TINGGI' || upper === 'PERGURUAN TINGGI' || upper === 'PT') {
    return 'Perguruan Tinggi'
  }
  if (upper === 'SMA') return 'SMA / Sederajat'
  return type || '-'
}

function hasJenjangMismatch(institution?: string, institutionType?: string): boolean {
  const inst = (institution || '').toUpperCase()
  const jenjang = (institutionType || '').toUpperCase()
  if (!inst || !jenjang) return false
  const looksLikeUni = /\b(UNIVERSITAS|INSTITUT|POLITEKNIK|SEKOLAH TINGGI|AKADEMI)\b/.test(inst)
  const looksLikeSchool = /\b(SMA|SMK|MA|MAN|SMAN|SMKN)\b/.test(inst)
  if (jenjang === 'SMA' && looksLikeUni) return true
  if ((jenjang === 'PERGURUAN TINGGI' || jenjang === 'PERGURUAN_TINGGI' || jenjang === 'PT') && looksLikeSchool) return true
  return false
}

interface DocState {
  status: 'PENDING' | 'VERIFIED' | 'REJECTED'
  notes: string
}

interface ModalDetailAtletProps {
  isOpen: boolean
  athlete: AthleteData | null
  onClose: () => void
  onSuccess: () => void
}

export default function ModalDetailAtlet({ isOpen, athlete, onClose, onSuccess }: ModalDetailAtletProps) {
  const [loading, setLoading]       = useState(false)
  const [docStates, setDocStates]   = useState<Record<string, DocState>>({})
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  // Init state dokumen saat modal dibuka
  useEffect(() => {
    if (isOpen && athlete?.documents) {
      const initial: Record<string, DocState> = {}
      athlete.documents.forEach((doc) => {
        initial[doc.id] = {
          status: doc.status || 'PENDING',
          notes:  doc.rejection_reason || '',
        }
      })
      setDocStates(initial)
      setPreviewUrl(null)
    }
  }, [isOpen, athlete])

  const handleStatusChange = (docId: string, status: 'VERIFIED' | 'REJECTED') => {
    setDocStates(prev => ({ ...prev, [docId]: { ...prev[docId], status } }))
  }

  const handleNotesChange = (docId: string, notes: string) => {
    setDocStates(prev => ({ ...prev, [docId]: { ...prev[docId], notes } }))
  }

  // ── Submit verifikasi ────────────────────────────────────────────────────────
  const handleSave = async () => {
    // Validasi: REJECTED wajib ada catatan
    for (const [docId, state] of Object.entries(docStates)) {
      if (state.status === 'REJECTED' && !state.notes.trim()) {
        const doc = athlete?.documents.find(d => d.id === docId)
        alert(`Harap isi catatan penolakan untuk dokumen "${doc?.file_name || doc?.doc_type}"`)
        return
      }
    }

    try {
      setLoading(true)

      // FIX: endpoint yang benar + format body yang sesuai route baru
      const res = await fetchWithAuth(`/api/athletes/${athlete!.id}/documents/verify`, {
        method: 'PATCH',
        body:   JSON.stringify({ verifications: docStates }),
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result.message || 'Gagal menyimpan verifikasi')

      onSuccess()
      onClose()
    } catch (error: any) {
      alert(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const isImage = (name: string) => /\.(jpg|jpeg|png|gif|webp)$/i.test(name)
  const isPdf   = (name: string) => /\.pdf$/i.test(name)

  // Hitung summary status
  const docValues      = Object.values(docStates)
  const allVerified    = docValues.length > 0 && docValues.every(d => d.status === 'VERIFIED')
  const hasRejected    = docValues.some(d => d.status === 'REJECTED')
  const hasPending     = docValues.some(d => d.status === 'PENDING')

  const summaryColor   = allVerified ? 'bg-[#E8F8F0] text-[#2ECC71]'
    : hasRejected ? 'bg-[#FCE8E6] text-[#E63946]'
    : 'bg-[#FFF3CD] text-[#F39C12]'
  const summaryText    = allVerified ? 'Semua dokumen akan diverifikasi'
    : hasRejected ? `${docValues.filter(d => d.status === 'REJECTED').length} dokumen akan ditolak`
    : 'Menunggu keputusan'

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
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer p-1">
            <Icon icon="mdi:close" className="text-xl" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-7 py-5 flex flex-col gap-y-5">

          {/* Info Atlet */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Nama Lengkap',   value: athlete.full_name || '-',                              span: false },
              { label: 'NIS / NIM',      value: athlete.student_id || '-',                             span: false },
              { label: 'Umur',           value: athlete.age ? `${athlete.age} Tahun` : '-',            span: false },
              { label: 'Jenis Kelamin',  value: athlete.gender === 'MALE' ? 'Laki-laki' : 'Perempuan', span: false },
              { label: 'Jenjang',        value: formatJenjangLabel(athlete.institution_type),          span: false },
              { label: 'No. HP Manager', value: athlete.manager?.phone || '-',                         span: false },
              { label: 'Institusi',      value: athlete.institution || '-',                            span: true  },
              {
                label: 'Alamat & Wilayah Institusi',
                value: [athlete.institution_address, athlete.city, athlete.province, athlete.postal_code]
                  .filter(Boolean)
                  .join(', ') || '-',
                span: true,
              },
              { label: 'Nama Manager',   value: athlete.manager?.name || '-',                          span: true  },
            ].map((field) => (
              <div key={field.label} className={`flex flex-col gap-y-1 ${field.span ? 'col-span-2' : ''}`}>
                <label className="text-[10px] font-bold text-[#198182]">{field.label}</label>
                <div className="bg-[#E6F3F3]/50 rounded-xl px-4 py-2.5 text-xs font-semibold text-gray-700">
                  {field.value}
                </div>
              </div>
            ))}
          </div>

          {hasJenjangMismatch(athlete.institution, athlete.institution_type) && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 flex items-start gap-x-2 text-amber-800">
              <Icon icon="mdi:alert-outline" className="text-base flex-shrink-0 mt-0.5 text-amber-600" />
              <p className="text-[11px] font-medium leading-snug">
                Perhatian: Jenjang terdaftar (<strong>{formatJenjangLabel(athlete.institution_type)}</strong>) tampak tidak sesuai dengan nama institusi (<strong>{athlete.institution}</strong>).
              </p>
            </div>
          )}

          {/* Dokumen */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-black text-[#124747]">
                Dokumen Terlampir
                <span className="text-gray-400 font-medium ml-1">({athlete.documents.length} file)</span>
              </h4>
              {/* Summary badge */}
              {docValues.length > 0 && (
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${summaryColor}`}>
                  {summaryText}
                </span>
              )}
            </div>

            {athlete.documents.length === 0 ? (
              <div className="text-center py-6 text-xs text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
                Tidak ada dokumen yang diunggah
              </div>
            ) : (
              <div className="flex flex-col gap-y-4">
                {athlete.documents.map((doc) => {
                  const state     = docStates[doc.id] || { status: doc.status, notes: '' }
                  const boxColor  =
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
                          <p className="text-[9px] text-gray-500 font-medium">{DOC_TYPE_LABELS[doc.doc_type] || doc.doc_type}</p>
                        </div>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${
                          state.status === 'VERIFIED' ? 'bg-[#2ECC71] text-white' :
                          state.status === 'REJECTED' ? 'bg-red-500 text-white' :
                          'bg-amber-100 text-amber-600'
                        }`}>
                          {state.status === 'VERIFIED' ? '✓ Terverifikasi' :
                           state.status === 'REJECTED' ? '✕ Ditolak' : '⏳ Menunggu'}
                        </span>
                      </div>

                      {/* Preview + Aksi */}
                      <div className="flex items-start gap-x-3">

                        {/* Tombol lihat */}
                        <button
                          type="button"
                          onClick={() => setPreviewUrl(previewUrl === doc.file_path ? null : doc.file_path)}
                          className="flex flex-col items-center justify-center bg-[#5F7F7A] hover:bg-[#4E6C68] text-white rounded-xl w-28 py-3 flex-shrink-0 transition-colors cursor-pointer gap-y-1"
                        >
                          <Icon icon={previewUrl === doc.file_path ? 'mdi:eye-off' : 'mdi:eye'} className="text-xl" />
                          <span className="text-[9px] font-bold">
                            {previewUrl === doc.file_path ? 'Tutup' : 'Lihat Bukti'}
                          </span>
                        </button>

                        {/* Catatan + tombol terima/tolak */}
                        <div className="flex-1 flex flex-col gap-y-2">
                          <div className="bg-white border border-gray-200 rounded-xl p-2.5">
                            <label className="text-[9px] font-bold text-gray-500 block mb-1">
                              Catatan Penolakan
                              {state.status === 'REJECTED' && (
                                <span className="text-red-400 ml-1">*wajib</span>
                              )}
                            </label>
                            <textarea
                              value={state.notes}
                              onChange={(e) => handleNotesChange(doc.id, e.target.value)}
                              placeholder="Tulis alasan jika dokumen ditolak..."
                              className="w-full text-xs font-medium text-gray-800 outline-none resize-none h-10 leading-tight placeholder:text-gray-300"
                            />
                          </div>

                          <div className="flex gap-x-2">
                            <button type="button"
                              onClick={() => handleStatusChange(doc.id, 'VERIFIED')}
                              className={`flex-1 border text-[10px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-x-1 transition-all cursor-pointer
                                ${state.status === 'VERIFIED'
                                  ? 'bg-[#2ECC71] text-white border-[#2ECC71]'
                                  : 'border-[#2ECC71] text-[#2ECC71] hover:bg-[#2ECC71] hover:text-white'}`}
                            >
                              <Icon icon="mdi:check" /> Terima
                            </button>
                            <button type="button"
                              onClick={() => handleStatusChange(doc.id, 'REJECTED')}
                              className={`flex-1 border text-[10px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-x-1 transition-all cursor-pointer
                                ${state.status === 'REJECTED'
                                  ? 'bg-[#E63946] text-white border-[#E63946]'
                                  : 'border-[#E63946] text-[#E63946] hover:bg-[#E63946] hover:text-white'}`}
                            >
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
        <div className="px-7 py-4 border-t border-gray-100 flex-shrink-0 flex flex-col gap-y-2">
          {/* Peringatan jika ada yang ditolak */}
          {hasRejected && (
            <div className="flex items-start gap-x-2 bg-[#FFF3CD] border border-[#FDE68A] rounded-xl px-3 py-2.5">
              <Icon icon="mdi:alert-outline" className="text-[#F59E0B] text-sm mt-0.5 flex-shrink-0" />
              <p className="text-[10px] text-gray-700 font-medium">
                Notifikasi penolakan akan dikirim otomatis ke manager setelah disimpan.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={loading || hasPending}
            className="w-full border-2 border-[#198182] bg-white text-[#198182] font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-x-2 hover:bg-[#198182] hover:text-white transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Icon icon="fluent:save-24-filled" className="text-lg" />
            {loading
              ? 'Menyimpan & Mengirim Notifikasi...'
              : hasPending
                ? 'Tentukan status semua dokumen terlebih dahulu'
                : 'Simpan Perubahan & Kirim Notifikasi'}
          </button>
        </div>
      </div>
    </div>
  )
}
