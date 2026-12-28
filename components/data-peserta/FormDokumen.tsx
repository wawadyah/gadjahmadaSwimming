'use client'
import React, { useState, useRef } from 'react'
import { Icon } from '@iconify/react'
import { notify } from '@/lib/toast'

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
  files: AthleteFileItem[]
}

const DEFAULT_FILE_SLOTS: Omit<AthleteFileItem, 'file'>[] = [
  { doc_type: 'STUDENT_CARD', label: 'Surat Keterangan Mahasiswa/Siswa Aktif (format PDF dengan maksimal ukuran 5MB)' },
  { doc_type: 'CERTIFICATE', label: 'Surat Akta Kelahiran (format PDF dengan maksimal ukuran 5MB)' },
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

  const handleInputChange = (index: number, field: keyof Omit<AthleteData, 'files' | 'id'>, value: string) => {
    const updated = [...athletes]
    updated[index] = { ...updated[index], [field]: value }
    setAthletes(updated)
  }

  const handleFileChange = (athleteIndex: number, fileIndex: number, file: File | null) => {
    const updated = [...athletes]
    updated[athleteIndex].files[fileIndex].file = file
    setAthletes(updated)
  }

  const validateAndSetFile = (athleteIndex: number, fileIndex: number, file: File | null) => {
    if (file && file.type !== 'application/pdf') {
      notify.warning('Hanya file PDF yang diperbolehkan untuk dokumen ini.')
      return
    }
    if (file && file.size > 5 * 1024 * 1024) {
      notify.warning('Ukuran maksimal file adalah 5MB.')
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

  const handleScroll = () => {
    if (!scrollRef.current) return
    const container = scrollRef.current
    const scrollLeft = container.scrollLeft
    const center = scrollLeft + container.clientWidth / 2
    
    let closestIndex = 0
    let minDiff = Infinity
    
    Array.from(container.children).forEach((child, index) => {
      const childCenter = (child as HTMLElement).offsetLeft + child.clientWidth / 2
      const diff = Math.abs(center - childCenter)
      if (diff < minDiff) {
        minDiff = diff
        closestIndex = index
      }
    })
    
    if (closestIndex !== activeIndex) {
      setActiveIndex(closestIndex)
    }
  }

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading) return
    const hasEmptyField = athletes.some(a => !a.fullName.trim() || !a.age || !a.student_id.trim())
    if (hasEmptyField) {
      notify.warning('Harap lengkapi nama, umur, dan NIS/NIM setiap atlet.')
      return
    }

    const hasMissingFiles = athletes.some(a => a.files.some(f => !f.file))
    if (hasMissingFiles) {
      notify.warning('Harap unggah seluruh dokumen persyaratan (Surat Keterangan & Akta Kelahiran) untuk setiap atlet.')
      return
    }
    onSubmit(athletes)
  }

  return (
    <form onSubmit={handleFinalSubmit} className="w-full relative min-h-[750px] flex flex-col items-center justify-center">
      
      {/* Navigation Arrows di Kiri dan Kanan Layar */}
      {activeIndex > 0 && (
        <button type="button" onClick={() => scrollToIndex(activeIndex - 1)}
          className="absolute -left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-[#198182] text-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#124747] z-50 cursor-pointer transition-transform hover:scale-110">
          <Icon icon="mdi:chevron-left" className="text-3xl" />
        </button>
      )}
      {activeIndex < athletes.length - 1 && (
        <button type="button" onClick={() => scrollToIndex(activeIndex + 1)}
          className="absolute -right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-[#198182] text-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#124747] z-50 cursor-pointer transition-transform hover:scale-110">
          <Icon icon="mdi:chevron-right" className="text-3xl" />
        </button>
      )}

      {/* Carousel Container */}
      <div 
        ref={scrollRef}
        onScroll={handleScroll}
        className="w-full flex overflow-x-auto snap-x snap-mandatory gap-x-4 sm:gap-x-8 hide-scrollbar scroll-smooth relative z-10 pt-4 pb-28 px-4 sm:px-[max(1rem,calc(50%-280px))]"
      >
        {athletes.map((athlete, index) => {
          const isActive = index === activeIndex
          return (
            <div key={athlete.id}
              className={`w-full max-w-[560px] shrink-0 snap-center rounded-[24px] p-5 sm:p-8 flex flex-col transition-all duration-500 ease-out border ${
                isActive 
                  ? 'bg-white shadow-[0_12px_40px_rgba(0,0,0,0.06)] border-transparent scale-100 opacity-100 z-20' 
                  : 'bg-white/60 border-gray-100 scale-[0.85] opacity-40 z-10 pointer-events-none'
              }`}
              style={{ minHeight: '600px' }}
            >
              {/* Header kartu */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-[#124747] font-black text-xl tracking-tight">Data Atlet {athlete.id}</h2>
                {athletes.length > 1 && (
                  <button type="button" onClick={() => handleRemoveAthlete(index)}
                    className="text-red-400 hover:text-red-600 text-xs font-bold flex items-center gap-x-1 cursor-pointer pointer-events-auto">
                    <Icon icon="mdi:trash-can" /> Hapus
                  </button>
                )}
              </div>

              <div className="overflow-y-auto flex-1 hide-scrollbar flex flex-col gap-y-6">

                {/* Nama Lengkap */}
                <div className="border-b border-gray-200 focus-within:border-[#198182] transition-colors py-2">
                  <input required type="text" placeholder="Nama Lengkap"
                    value={athlete.fullName}
                    onChange={(e) => handleInputChange(index, 'fullName', e.target.value)}
                    className="w-full bg-transparent text-sm font-medium text-gray-800 outline-none placeholder:text-gray-400" />
                </div>

                {/* NIS / NIM */}
                <div className="border-b border-gray-200 focus-within:border-[#198182] transition-colors py-2">
                  <input required type="text" placeholder="NIS atau NIM"
                    value={athlete.student_id}
                    onChange={(e) => handleInputChange(index, 'student_id', e.target.value)}
                    className="w-full bg-transparent text-sm font-medium text-gray-800 outline-none placeholder:text-gray-400" />
                </div>

                {/* Umur */}
                <div className="border-b border-gray-200 focus-within:border-[#198182] transition-colors py-2">
                  <input required type="number" min="5" max="99" placeholder="Umur"
                    value={athlete.age}
                    onChange={(e) => handleInputChange(index, 'age', e.target.value)}
                    className="w-full bg-transparent text-sm font-medium text-gray-800 outline-none placeholder:text-gray-400" />
                </div>

                {/* Gender Toggle */}
                <div className="flex bg-[#124747] rounded-xl p-1.5 w-full shadow-inner mt-2">
                  <button type="button" onClick={() => handleInputChange(index, 'gender', 'Laki-laki')}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${athlete.gender === 'Laki-laki' ? 'bg-[#198182] text-white shadow' : 'text-gray-300 hover:text-white'}`}>
                    Laki-laki
                  </button>
                  <button type="button" onClick={() => handleInputChange(index, 'gender', 'Perempuan')}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${athlete.gender === 'Perempuan' ? 'bg-[#198182] text-white shadow' : 'text-gray-300 hover:text-white'}`}>
                    Perempuan
                  </button>
                </div>

                {/* Upload Section */}
                <div className="mt-4">
                  <h3 className="text-[#124747] font-bold text-sm mb-4">Unggah Dokumen</h3>
                  <div className="flex flex-col gap-y-5">
                    {athlete.files.map((fileSlot, fileIndex) => (
                      <div key={fileSlot.doc_type}>
                        <p className="text-[11px] font-bold text-gray-800 mb-2">{fileSlot.label}</p>
                        <label className="border border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center gap-y-2 bg-gray-50/50 hover:bg-gray-100/50 transition-colors cursor-pointer text-center relative group">
                          <input
                            type="file"
                            accept="application/pdf"
                            className="hidden"
                            onChange={(e) => validateAndSetFile(index, fileIndex, e.target.files?.[0] ?? null)}
                          />
                          <Icon icon={fileSlot.file ? 'mdi:check-circle' : 'mdi:tray-arrow-up'}
                            className={`text-2xl ${fileSlot.file ? 'text-[#198182]' : 'text-gray-400'}`} />
                          
                          {fileSlot.file ? (
                            <span className="text-xs font-bold text-[#198182] truncate max-w-full px-4">
                              {fileSlot.file.name}
                            </span>
                          ) : (
                            <span className="text-xs font-medium text-gray-400">Upload Additional file</span>
                          )}
                          
                          <span className="text-[9px] text-gray-400 absolute bottom-1 left-2 opacity-0 group-hover:opacity-100 transition-opacity">PDF Maks 5MB</span>

                          {fileSlot.file && (
                            <button type="button"
                              onClick={(e) => { e.preventDefault(); handleFileChange(index, fileIndex, null) }}
                              className="absolute top-2 right-2 text-gray-400 hover:text-red-500 bg-white rounded-full p-1 shadow-sm transition-colors cursor-pointer">
                              <Icon icon="mdi:close" className="text-sm" />
                            </button>
                          )}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )
        })}
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 flex flex-wrap sm:flex-nowrap items-center justify-center gap-2 sm:gap-x-4 z-50 pointer-events-auto shadow-2xl rounded-xl p-1.5 bg-white/80 backdrop-blur-md border border-white/40 w-[calc(100%-2rem)] sm:w-auto max-w-2xl">
        
        {onBack && (
          <button type="button" onClick={onBack} disabled={isLoading}
            className="min-h-11 bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center gap-x-2 px-4 sm:px-6 py-3 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer hover:-translate-y-0.5 disabled:opacity-50">
            <Icon icon="mdi:chevron-left" className="text-lg" /> Kembali
          </button>
        )}

        <button type="button" onClick={handleAddAthlete} disabled={isLoading}
          className="min-h-11 bg-[#198182] hover:bg-[#124747] text-white flex items-center justify-center gap-x-2 px-4 sm:px-6 py-3 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer hover:-translate-y-0.5 disabled:opacity-50">
          <Icon icon="mdi:plus" className="text-lg" /> Tambah Daftar Atlet
        </button>

        <button type="submit" disabled={isLoading} aria-busy={isLoading}
          className="min-h-11 bg-white hover:bg-gray-50 text-[#198182] border border-[#198182]/20 flex items-center justify-center gap-x-2 px-4 sm:px-6 py-3 rounded-xl text-xs font-bold transition-all shadow-md disabled:opacity-50 cursor-pointer hover:-translate-y-0.5">
          <Icon icon="mdi:content-save-outline" className="text-lg" />
          {isLoading ? 'Menyimpan...' : 'Simpan Daftar Atlet'}
        </button>
      </div>

    </form>
  )
}
