'use client'
import React, { useState, useRef } from 'react'
import { Icon } from '@iconify/react'

// Tipe dokumen yang bisa diupload per atlet
export interface AthleteFileItem {
  doc_type: 'STUDENT_CARD' | 'CERTIFICATE'
  label: string
  file: File | null
}

export interface AthleteData {
  id: number
  fullName: string
  age: string
  gender: 'Laki-laki' | 'Perempuan'
  student_id: string
  // Setiap atlet punya array dokumen
  files: AthleteFileItem[]
}

// Daftar dokumen yang wajib diupload per atlet.
// STUDENT_CARD & CERTIFICATE dipakai sebagai mapping doc_type Prisma yang
// paling mendekati makna "Surat Keterangan Mahasiswa Aktif" dan "Akta Kelahiran"
// (enum Prisma tidak punya value khusus untuk kedua dokumen ini).
const DEFAULT_FILE_SLOTS: Omit<AthleteFileItem, 'file'>[] = [
  { doc_type: 'STUDENT_CARD', label: 'Surat Keterangan Mahasiswa Aktif' },
  { doc_type: 'CERTIFICATE', label: 'Akta Kelahiran' },
]

const createDefaultAthlete = (id: number): AthleteData => ({
  id,
  fullName: '',
  age: '',
  gender: 'Laki-laki',
  student_id: '',
  files: DEFAULT_FILE_SLOTS.map(slot => ({ ...slot, file: null })),
})

interface FormDokumenProps {
  onBack?: () => void
  onSubmit: (athletes: AthleteData[]) => void
  isLoading?: boolean
}

export default function FormDokumen({ onBack, onSubmit, isLoading }: FormDokumenProps) {
  const [athletes, setAthletes] = useState<AthleteData[]>([createDefaultAthlete(1)])
  const [activeIndex, setActiveIndex] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Update field teks (fullName, age, gender, student_id)
  const handleInputChange = (index: number, field: keyof Omit<AthleteData, 'files' | 'id'>, value: string) => {
    const updated = [...athletes]
    updated[index] = { ...updated[index], [field]: value }
    setAthletes(updated)
  }

  // Update file di slot tertentu milik atlet tertentu
  const handleFileChange = (athleteIndex: number, fileIndex: number, file: File | null) => {
    const updated = [...athletes]
    updated[athleteIndex].files[fileIndex].file = file
    setAthletes(updated)
  }

  // PDF saja — Akta Kelahiran & Surat Keterangan Mahasiswa Aktif diwajibkan PDF
  const validateAndSetFile = (athleteIndex: number, fileIndex: number, file: File | null) => {
    if (file && file.type !== 'application/pdf') {
      alert('Hanya file PDF yang diperbolehkan untuk dokumen ini.')
      return
    }
    handleFileChange(athleteIndex, fileIndex, file)
  }

  const handleAddAthlete = () => {
    const newAthlete = createDefaultAthlete(athletes.length + 1)
    setAthletes([...athletes, newAthlete])
    setTimeout(() => scrollToIndex(athletes.length), 100)
  }

  const handleRemoveAthlete = (index: number) => {
    if (athletes.length === 1) return
    const updated = athletes.filter((_, i) => i !== index).map((a, i) => ({ ...a, id: i + 1 }))
    setAthletes(updated)
    setActiveIndex(Math.max(0, index - 1))
  }

  const scrollToIndex = (index: number) => {
    if (!scrollRef.current) return
    const child = scrollRef.current.children[index] as HTMLElement
    if (child) {
      child.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
      setActiveIndex(index)
    }
  }

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validasi field wajib
    const hasEmptyField = athletes.some(a => !a.fullName.trim() || !a.age || !a.student_id.trim())
    if (hasEmptyField) {
      alert('Harap lengkapi nama, umur, dan NIS/NIM setiap atlet!')
      return
    }

    onSubmit(athletes)
  }

  return (
    <form onSubmit={handleFinalSubmit} className="w-full relative min-h-[620px] flex flex-col justify-between">
      <div className="w-full relative flex-1">

        {/* Navigation Arrows */}
        {activeIndex > 0 && (
          <button type="button" onClick={() => scrollToIndex(activeIndex - 1)}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#198182] text-white rounded-full flex items-center justify-center shadow-md hover:bg-[#124747] z-20 cursor-pointer">
            <Icon icon="mdi:chevron-left" className="text-2xl" />
          </button>
        )}
        {activeIndex < athletes.length - 1 && (
          <button type="button" onClick={() => scrollToIndex(activeIndex + 1)}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#198182] text-white rounded-full flex items-center justify-center shadow-md hover:bg-[#124747] z-20 cursor-pointer">
            <Icon icon="mdi:chevron-right" className="text-2xl" />
          </button>
        )}

        {/* Carousel */}
        <div ref={scrollRef}
          className="w-full flex overflow-x-auto snap-x snap-mandatory gap-x-6 pb-6 hide-scrollbar scroll-smooth">
          {athletes.map((athlete, index) => (
            <div key={athlete.id}
              className="w-full max-w-[640px] mx-auto shrink-0 snap-center bg-gray-50/50 rounded-2xl p-6 border border-gray-100 flex flex-col min-h-[500px]">

              {/* Header kartu */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-[#124747] font-black text-base">Data Atlet #{athlete.id}</h2>
                {athletes.length > 1 && (
                  <button type="button" onClick={() => handleRemoveAthlete(index)}
                    className="text-red-400 hover:text-red-600 text-xs font-bold flex items-center gap-x-1 cursor-pointer">
                    <Icon icon="mdi:trash-can" /> Hapus
                  </button>
                )}
              </div>

              <div className="overflow-y-auto flex-1 pr-1 flex flex-col gap-y-4">

                {/* Nama Lengkap */}
                <div className="border-b border-gray-200 focus-within:border-[#198182] transition-colors py-1">
                  <label className="block text-[10px] font-medium text-gray-400 mb-0.5">Nama Lengkap</label>
                  <input required type="text" placeholder="Masukkan nama lengkap atlet..."
                    value={athlete.fullName}
                    onChange={(e) => handleInputChange(index, 'fullName', e.target.value)}
                    className="w-full bg-transparent text-xs font-semibold text-gray-800 outline-none placeholder:text-gray-300" />
                </div>

                {/* NIS / NIM */}
                <div className="border-b border-gray-200 focus-within:border-[#198182] transition-colors py-1">
                  <label className="block text-[10px] font-medium text-gray-400 mb-0.5">NIS / NIM</label>
                  <input required type="text" placeholder="Masukkan NIS atau NIM..."
                    value={athlete.student_id}
                    onChange={(e) => handleInputChange(index, 'student_id', e.target.value)}
                    className="w-full bg-transparent text-xs font-semibold text-gray-800 outline-none placeholder:text-gray-300" />
                </div>

                {/* Umur */}
                <div className="border-b border-gray-200 focus-within:border-[#198182] transition-colors py-1">
                  <label className="block text-[10px] font-medium text-gray-400 mb-0.5">Umur</label>
                  <input required type="number" min="5" max="99" placeholder="Masukkan umur..."
                    value={athlete.age}
                    onChange={(e) => handleInputChange(index, 'age', e.target.value)}
                    className="w-full bg-transparent text-xs font-semibold text-gray-800 outline-none placeholder:text-gray-300" />
                </div>

                {/* Gender Toggle */}
                <div className="flex bg-[#124747] rounded-xl p-1 max-w-xs shadow-inner">
                  <button type="button" onClick={() => handleInputChange(index, 'gender', 'Laki-laki')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${athlete.gender === 'Laki-laki' ? 'bg-[#198182] text-white' : 'text-gray-400'}`}>
                    Laki-laki
                  </button>
                  <button type="button" onClick={() => handleInputChange(index, 'gender', 'Perempuan')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${athlete.gender === 'Perempuan' ? 'bg-[#198182] text-white' : 'text-gray-400'}`}>
                    Perempuan
                  </button>
                </div>

                {/* Upload Section — 2 dokumen wajib, format PDF saja */}
                <div>
                  <h3 className="text-[#124747] font-bold text-xs mb-3">Unggah Dokumen Berkas</h3>
                  <div className="flex flex-col gap-y-3">
                    {athlete.files.map((fileSlot, fileIndex) => (
                      <div key={fileSlot.doc_type}>
                        <p className="text-[10px] font-medium text-gray-400 mb-1">{fileSlot.label}</p>
                        <label className="border-2 border-dashed border-gray-200 rounded-xl p-3 flex items-center gap-x-3 bg-white hover:bg-gray-50 transition-colors cursor-pointer">
                          <input
                            type="file"
                            accept="application/pdf"
                            className="hidden"
                            onChange={(e) => validateAndSetFile(index, fileIndex, e.target.files?.[0] ?? null)}
                          />
                          <div className="w-8 h-8 rounded-lg bg-[#E6F3F3] flex items-center justify-center flex-shrink-0">
                            <Icon icon={fileSlot.file ? 'mdi:check-circle' : 'mdi:tray-arrow-up'}
                              className={`text-base ${fileSlot.file ? 'text-[#198182]' : 'text-gray-300'}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            {fileSlot.file ? (
                              <span className="text-[10px] font-bold text-[#198182] truncate block">
                                {fileSlot.file.name}
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold text-gray-400">Klik untuk upload file</span>
                            )}
                            <span className="text-[9px] text-gray-300">PDF — Maks 5MB</span>
                          </div>
                          {fileSlot.file && (
                            <button type="button"
                              onClick={(e) => { e.preventDefault(); handleFileChange(index, fileIndex, null) }}
                              className="text-gray-300 hover:text-red-400 transition-colors cursor-pointer">
                              <Icon icon="mdi:close" />
                            </button>
                          )}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="w-full border-t border-gray-100 pt-4 mt-2 flex items-center justify-between">
        <button type="button" onClick={onBack}
          className="text-gray-400 hover:text-gray-600 text-xs font-bold px-4 py-2 transition-colors cursor-pointer">
          Kembali ke Step 1
        </button>

        <div className="flex items-center gap-x-4">
          <button type="button" onClick={handleAddAthlete}
            className="bg-transparent border border-[#198182] text-[#198182] hover:bg-[#F4F9F9] flex items-center gap-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer">
            <Icon icon="mdi:plus" className="text-base" /> Tambah Kartu Atlet
          </button>

          <button type="submit" disabled={isLoading}
            className="bg-[#198182] hover:bg-[#124747] text-white flex items-center gap-x-1.5 px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm disabled:opacity-50 cursor-pointer">
            <Icon icon="mdi:content-save-outline" className="text-base" />
            {isLoading ? 'Sedang Memproses...' : 'Simpan Seluruh Atlet'}
          </button>
        </div>
      </div>
    </form>
  )
}
