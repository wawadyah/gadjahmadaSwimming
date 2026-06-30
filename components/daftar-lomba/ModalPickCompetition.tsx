'use client'

import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

interface ModalPickCompetitionProps {
  isOpen: boolean
  onClose: () => void
  athlete: { 
    id: string 
    full_name: string 
    gender: 'MALE' | 'FEMALE'
    institution: string 
  } | null
  onSuccess: () => void
  registeredCategoryIds?: string[] // 💡 Properti baru untuk menampung nomor yang sudah dipilih
}

interface SwimmingCategory {
  id: string
  name: string
  stroke: string
  distance_meters: number
  registration_fee: number
  gender: 'MALE' | 'FEMALE'
}

interface SeedTimeParts {
  minute: string
  second: string
  hundredth: string
}

interface RowState {
  categoryId: string
  seed: SeedTimeParts
  isDropdownOpen?: boolean
}

const EMPTY_SEED: SeedTimeParts = { minute: '00', second: '00', hundredth: '00' }

function createEmptyRow(): RowState {
  return { categoryId: '', seed: { ...EMPTY_SEED }, isDropdownOpen: false }
}

function seedPartsToString(seed: SeedTimeParts): string {
  return `00:${seed.minute}:${seed.second}:${seed.hundredth}`
}

export default function ModalPickCompetition({
  isOpen, onClose, athlete, onSuccess, registeredCategoryIds = []
}: ModalPickCompetitionProps) {

  const [submitting, setSubmitting] = useState(false)
  const [categories, setCategories] = useState<SwimmingCategory[]>([])
  const [rows, setRows] = useState<RowState[]>([createEmptyRow()])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Deteksi Institusi Atlet Berdasarkan Teks Nama Sekolah/Kampus
  const atletCategory = athlete?.institution?.toUpperCase().includes('UNIVERSITAS') || 
                        athlete?.institution?.toUpperCase().includes('INSTITUT') ||
                        athlete?.institution?.toUpperCase().includes('POLITEKNIK') ||
                        athlete?.institution?.toUpperCase().includes('PERGURUAN TINGGI')
                        ? 'PERGURUAN TINGGI' 
                        : 'SMA';

  useEffect(() => {
  if (isOpen && athlete) {
    const fetchCategories = async () => {
      try {
        const res = await fetchWithAuth(`/api/categories`)
        if (res.ok) {
          const result = await res.json()
          const rawData: SwimmingCategory[] = result.data || []
          
          // ── Prosedur Filter dilakukan di sini ──
          const filtered = rawData.filter((cat) => {
            const matchesInstitution = cat.name.toUpperCase().includes(atletCategory)
            
            const isEstafet = cat.stroke.toUpperCase().includes('ESTAFET') || 
                              cat.name.toUpperCase().includes('ESTAFET')

            const isMatchingGender = cat.gender === athlete.gender

            // Cek apakah ID sudah terdaftar
            const isAlreadyRegistered = registeredCategoryIds?.includes(cat.id) || false

            return matchesInstitution && !isEstafet && isMatchingGender && !isAlreadyRegistered
          })

          setCategories(filtered)
        }
      } catch (err) {
        console.error('Gagal memuat kategori:', err)
      }
    }
    fetchCategories()
    setRows([createEmptyRow()])
  }
  // 💡 HAPUS 'registeredCategoryIds' dari dependensi di bawah ini agar tidak memicu fetch loop!
}, [isOpen, athlete, atletCategory])

  if (!isOpen || !athlete || !mounted) return null

  const MAX_ROWS = 10

  const handleAddRow = () => {
    if (rows.length >= MAX_ROWS) {
      alert(`Batas maksimal pendaftaran atlet adalah ${MAX_ROWS} nomor lomba!`)
      return
    }
    setRows([...rows, createEmptyRow()])
  }

  const handleRemoveRow = (index: number) => {
    if (rows.length === 1) return
    setRows(rows.filter((_, i) => i !== index))
  }

  const handleCategoryChange = (index: number, value: string) => {
    const updated = [...rows]
    updated[index] = { ...updated[index], categoryId: value, isDropdownOpen: false }
    setRows(updated)
  }

  const toggleDropdown = (index: number) => {
    const updated = [...rows]
    updated[index].isDropdownOpen = !updated[index].isDropdownOpen
    setRows(updated)
  }

  const handleSeedPartChange = (index: number, part: keyof SeedTimeParts, raw: string) => {
    const numericOnly = raw.replace(/[^0-9]/g, '')

    if (raw !== numericOnly) {
      alert('Seed time hanya boleh diisi angka (0-9).')
    }

    if (numericOnly.length > 2) {
      alert('Setiap bagian seed time maksimal 2 digit (contoh: 02, 15).')
    }

    const limited = numericOnly.slice(0, 2)

    const updated = [...rows]
    updated[index] = {
      ...updated[index],
      seed: { ...updated[index].seed, [part]: limited },
    }
    setRows(updated)
  }

  const handleSeedPartBlur = (index: number, part: keyof SeedTimeParts) => {
    const updated = [...rows]
    const current = updated[index].seed[part]
    const padded = current.padStart(2, '0').slice(0, 2) || '00'
    updated[index] = {
      ...updated[index],
      seed: { ...updated[index].seed, [part]: padded },
    }
    setRows(updated)
  }

  const handleSubmit = async () => {
    const validRows = rows.filter((row) => row.categoryId !== '')
    if (validRows.length === 0) {
      alert('Silakan pilih minimal 1 nomor lomba terlebih dahulu!')
      return
    }

    setSubmitting(true)
    try {
      const categoryIds = validRows.map((r) => r.categoryId)
      const seedTimes: Record<string, string> = {}
      validRows.forEach((r) => {
        seedTimes[r.categoryId] = seedPartsToString(r.seed)
      })

      const res = await fetchWithAuth('/api/registrations', {
        method: 'POST',
        body: JSON.stringify({
          athlete_id: athlete.id,
          category_ids: categoryIds,
          seed_times: seedTimes,
        }),
      })

      if (!res.ok) throw new Error('Gagal menyimpan pendaftaran lomba')

      alert('Nomor lomba berhasil didaftarkan!')
      onSuccess()
      onClose()
    } catch (err: any) {
      alert(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const modalContent = (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-[480px] max-h-[90vh] flex flex-col rounded-3xl p-7 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">

        {/* Header Modal */}
        <div className="flex items-center justify-between mb-5 shrink-0">
          <h3 className="text-base font-bold text-[#124747]">Pilih Nomor Lomba Individu</h3>
          <button
            onClick={onClose}
            className="text-gray-900 hover:text-red-500 text-xl font-black p-1 cursor-pointer transition-colors"
          >
            <Icon icon="mdi:close" />
          </button>
        </div>

        {/* Data Atlet (Read Only) */}
        <div className="flex flex-col gap-y-3.5 shrink-0 mb-5">
          <div className="flex flex-col gap-y-1.5">
            <label className="text-[11px] font-bold text-[#124747]">Nama Lengkap</label>
            <input
              type="text"
              value={athlete.full_name}
              readOnly
              className="w-full bg-[#E6F3F3]/40 text-gray-500 text-xs font-medium px-4 py-3 rounded-xl border border-transparent outline-none cursor-not-allowed"
            />
          </div>

          <div className="flex flex-col gap-y-1.5">
            <label className="text-[11px] font-bold text-[#124747]">Institusi & Kategori</label>
            <input
              type="text"
              value={`${athlete.institution} (${atletCategory})`}
              readOnly
              className="w-full bg-[#E6F3F3]/40 text-gray-500 text-xs font-medium px-4 py-3 rounded-xl border border-transparent outline-none cursor-not-allowed"
            />
          </div>
        </div>

        {/* List Nomor Lomba (Scrollable) */}
        <div className="flex flex-col gap-y-3 overflow-y-auto pr-2 custom-scrollbar flex-1 min-h-0 max-h-[320px]">
          {rows.map((row, index) => (
            <div key={index} className="bg-[#E6F3F3]/40 border border-[#D1F2DF] rounded-2xl p-4 flex flex-col gap-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[#124747]">
                  Nomor Lomba Ke-{index + 1} <span className="text-red-500">*</span>
                </h4>
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveRow(index)}
                    className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                  >
                    <Icon icon="mdi:trash-can-outline" className="text-sm" />
                  </button>
                )}
              </div>

              {/* Custom Dropdown Pilihan Lomba */}
              <div className="flex flex-col gap-y-1.5 relative">
                <span className="text-[10px] font-medium text-gray-500">Pilih Nomor Lomba</span>
                <div className="relative w-full">
                  <button
                    onClick={() => toggleDropdown(index)}
                    className={`w-full bg-white border border-gray-200 text-gray-700 px-3 py-2.5 text-[11px] font-bold focus:outline-none focus:border-[#198182] flex justify-between items-center cursor-pointer transition-colors ${row.isDropdownOpen ? 'rounded-t-xl border-b-0' : 'rounded-xl'}`}
                  >
                    <span>
                      {row.categoryId
                        ? categories.find(c => c.id === row.categoryId)?.name || 'Pilih Nomor Lomba'
                        : 'Pilih Nomor Lomba'}
                    </span>
                    <Icon icon={row.isDropdownOpen ? 'mdi:chevron-up' : 'mdi:chevron-down'} className="text-[#198182] text-base" />
                  </button>

                  {row.isDropdownOpen && (
                    <div className="absolute top-full left-0 w-full bg-white border border-gray-200 rounded-b-xl shadow-lg z-10 max-h-48 overflow-y-auto flex flex-col p-1.5 gap-y-0.5">
                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => handleCategoryChange(index, cat.id)}
                          className="w-full text-left px-3 py-2 text-[11px] font-bold text-gray-700 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                        >
                          {cat.name} - Rp {cat.registration_fee.toLocaleString('id-ID')}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Seed Time Input */}
              <div className="flex flex-col gap-y-1.5">
                <span className="text-[10px] font-medium text-gray-500">Seed Time (Menit:Detik:Ratusan)</span>
                <div className="flex items-center gap-x-1.5">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={row.seed.minute}
                    onChange={(e) => handleSeedPartChange(index, 'minute', e.target.value)}
                    onBlur={() => handleSeedPartBlur(index, 'minute')}
                    placeholder="00"
                    className="w-12 bg-white border border-gray-200 text-gray-700 rounded-lg p-2 text-xs text-center font-mono focus:outline-none focus:border-[#198182]"
                  />
                  <span className="text-gray-400 font-bold">:</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={row.seed.second}
                    onChange={(e) => handleSeedPartChange(index, 'second', e.target.value)}
                    onBlur={() => handleSeedPartBlur(index, 'second')}
                    placeholder="00"
                    className="w-12 bg-white border border-gray-200 text-gray-700 rounded-lg p-2 text-xs text-center font-mono focus:outline-none focus:border-[#198182]"
                  />
                  <span className="text-gray-400 font-bold">:</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={row.seed.hundredth}
                    onChange={(e) => handleSeedPartChange(index, 'hundredth', e.target.value)}
                    onBlur={() => handleSeedPartBlur(index, 'hundredth')}
                    placeholder="00"
                    className="w-12 bg-white border border-gray-200 text-gray-700 rounded-lg p-2 text-xs text-center font-mono focus:outline-none focus:border-[#198182]"
                  />
                  <span className="text-[10px] text-gray-400 ml-1">M : D : R</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tombol Aksi Bawah */}
        <div className="flex items-center gap-x-3 mt-4 shrink-0 pt-3 border-t border-gray-100">
          <button
            type="button"
            onClick={handleAddRow}
            className="flex-1 border border-[#198182] text-[#198182] font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-x-2 transition-all active:scale-98 cursor-pointer bg-white hover:bg-[#E6F3F3]/30"
          >
            <Icon icon="mdi:plus" className="text-sm font-black" /> Tambah Nomor
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="flex-1 bg-[#198182] hover:bg-[#124747] disabled:bg-gray-300 text-white font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-x-2 transition-all active:scale-98 shadow-sm cursor-pointer"
          >
            <Icon icon="mdi:content-save-outline" className="text-sm" />
            {submitting ? 'Menyimpan...' : 'Daftarkan Nomor'}
          </button>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #9ca3af;
          border-radius: 10px;
        }
      `}} />
    </div>
  )

  return createPortal(modalContent, document.body)
}