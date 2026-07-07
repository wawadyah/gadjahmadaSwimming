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
    institution_type?: string
  } | null
  onSuccess: () => void
  registeredCategoryIds?: string[]
}

interface SwimmingCategory {
  id: string
  name: string
  stroke: string
  distance_meters: number
  registration_fee: number
  gender: 'MALE' | 'FEMALE'
}

interface RowState {
  categoryId: string
  seedDigits: string[] // Length 6: [m1, m2, s1, s2, ms1, ms2]
  isDropdownOpen?: boolean
  error?: string
}

const EMPTY_DIGITS = ['', '', '', '', '', '']

function createEmptyRow(): RowState {
  return { categoryId: '', seedDigits: [...EMPTY_DIGITS], isDropdownOpen: false }
}

function digitsToString(digits: string[]): string {
  const d = digits.map(x => x || '0')
  const m = d[0] + d[1]
  const s = d[2] + d[3]
  const ms = d[4] + d[5]
  return `00:${m}:${s}:${ms}`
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

  const atletCategory = (athlete?.institution_type === 'PT' || athlete?.institution_type === 'PERGURUAN_TINGGI' || athlete?.institution_type === 'PERGURUAN TINGGI')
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
            
            const filtered = rawData.filter((cat) => {
              const matchesInstitution = cat.name.toUpperCase().includes(atletCategory)
              const isEstafet = cat.stroke.toUpperCase().includes('ESTAFET') || 
                                cat.name.toUpperCase().includes('ESTAFET')
              const isMatchingGender = cat.gender === athlete.gender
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

  const validateSeed = (digits: string[]): string | undefined => {
    const mStr = (digits[0] || '0') + (digits[1] || '0')
    const sStr = (digits[2] || '0') + (digits[3] || '0')
    const m = parseInt(mStr, 10)
    const s = parseInt(sStr, 10)
    
    if (m > 59) return "Menit tidak boleh > 59"
    if (s > 59) return "Detik tidak boleh > 59"
    return undefined
  }

  const handleDigitChange = (rowIndex: number, digitIndex: number, value: string) => {
    const numeric = value.replace(/[^0-9]/g, '')
    const digit = numeric.length > 0 ? numeric[numeric.length - 1] : ''
    
    const updated = [...rows]
    updated[rowIndex].seedDigits[digitIndex] = digit
    updated[rowIndex].error = validateSeed(updated[rowIndex].seedDigits)
    setRows(updated)

    if (digit !== '' && digitIndex < 5) {
      const nextInput = document.getElementById(`seed-${rowIndex}-${digitIndex + 1}`)
      if (nextInput) nextInput.focus()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, rowIndex: number, digitIndex: number) => {
    if (e.key === 'Backspace' && !rows[rowIndex].seedDigits[digitIndex] && digitIndex > 0) {
      const prevInput = document.getElementById(`seed-${rowIndex}-${digitIndex - 1}`)
      if (prevInput) prevInput.focus()
    }
  }

  const handleSubmit = async () => {
    const validRows = rows.filter((row) => row.categoryId !== '')
    if (validRows.length === 0) {
      alert('Silakan pilih minimal 1 nomor lomba terlebih dahulu!')
      return
    }

    const hasErrors = validRows.some(row => row.error !== undefined)
    if (hasErrors) {
      return // Cegah submit jika masih ada error format waktu
    }

    const categoryIds = validRows.map((r) => r.categoryId)
    const uniqueCategoryIds = new Set(categoryIds)
    if (uniqueCategoryIds.size !== categoryIds.length) {
      alert('Atlet tidak dapat memilih nomor lomba yang sama lebih dari satu kali!')
      return
    }

    setSubmitting(true)
    try {
      const seedTimes: Record<string, string> = {}
      validRows.forEach((r) => {
        seedTimes[r.categoryId] = digitsToString(r.seedDigits)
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

      window.location.href = '/daftar-lomba'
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
      <div className="bg-white w-full max-w-[540px] max-h-[90vh] flex flex-col rounded-[24px] p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">

        {/* Header Modal */}
        <div className="flex items-center justify-between mb-6 shrink-0">
          <h3 className="text-[17px] font-black text-[#124747]">Pilih Nomor Lomba Individu</h3>
          <button
            onClick={onClose}
            className="text-gray-900 hover:text-red-500 text-2xl font-black p-1 cursor-pointer transition-colors"
          >
            <Icon icon="mdi:close" />
          </button>
        </div>

        {/* Data Atlet (Read Only) */}
        <div className="flex flex-col gap-y-4 shrink-0 mb-6">
          <div className="flex flex-col gap-y-1.5">
            <label className="text-[11px] font-bold text-[#124747]">Nama Lengkap</label>
            <input
              type="text"
              value={athlete.full_name}
              readOnly
              className="w-full bg-[#E6F3F3]/50 text-gray-500 text-xs font-semibold px-4 py-3.5 rounded-[14px] border border-transparent outline-none cursor-not-allowed"
            />
          </div>

          <div className="flex flex-col gap-y-1.5">
            <label className="text-[11px] font-bold text-[#124747]">Institusi & Kategori / Jenis Kelamin</label>
            <input
              type="text"
              value={`${athlete.institution} (${atletCategory}) / ${athlete.gender === 'MALE' ? 'Laki-laki' : 'Perempuan'}`}
              readOnly
              className="w-full bg-[#E6F3F3]/50 text-gray-500 text-xs font-semibold px-4 py-3.5 rounded-[14px] border border-transparent outline-none cursor-not-allowed"
            />
          </div>
        </div>

        {/* List Nomor Lomba (Scrollable) */}
        <div className="flex flex-col gap-y-4 overflow-y-auto pr-2 custom-scrollbar flex-1 min-h-0 max-h-[320px]">
          {rows.map((row, index) => (
            <div key={index} className="bg-[#E6F3F3]/40 border border-[#D1F2DF] rounded-[16px] p-5 flex flex-col gap-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-[11px] font-black text-[#124747]">
                  Nomor Lomba Ke-{index + 1}<span className="text-red-500">*</span>
                </h4>
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveRow(index)}
                    className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                  >
                    <Icon icon="mdi:trash-can-outline" className="text-base" />
                  </button>
                )}
              </div>

              {/* Grid 2 Kolom: Pilihan Lomba & Input Seed Time */}
              <div className="flex flex-col sm:grid sm:grid-cols-2 gap-4 items-start relative">
                
                {/* Kiri: Pilihan Nomor Lomba */}
                <div className="flex flex-col gap-y-2">
                  <span className="text-[10px] font-bold text-gray-400">Pilih Nomor Lomba</span>
                  <div className="relative w-full">
                    <button
                      onClick={() => toggleDropdown(index)}
                      className={`w-full bg-white border border-gray-100 text-gray-700 px-3.5 py-3 text-[11px] font-bold focus:outline-none focus:border-[#198182] flex justify-between items-center cursor-pointer transition-colors ${row.isDropdownOpen ? 'rounded-t-xl border-b-0' : 'rounded-xl'}`}
                    >
                      <span className="truncate pr-2">
                        {row.categoryId
                          ? categories.find(c => c.id === row.categoryId)?.name || 'Pilihan Nomor Lomba'
                          : 'Pilihan Nomor Lomba'}
                      </span>
                      <Icon icon={row.isDropdownOpen ? 'mdi:chevron-up' : 'mdi:chevron-down'} className="text-[#198182] text-lg shrink-0" />
                    </button>

                    {row.isDropdownOpen && (
                      <div className="absolute top-full left-0 w-[150%] bg-white border border-gray-200 rounded-b-xl rounded-tr-xl shadow-xl z-20 max-h-48 overflow-y-auto flex flex-col p-1.5 gap-y-0.5">
                        {categories
                          .filter(cat => !rows.some((r, i) => i !== index && r.categoryId === cat.id))
                          .map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => handleCategoryChange(index, cat.id)}
                            className="w-full text-left px-3 py-2 text-[11px] font-bold text-gray-700 hover:bg-[#F4F9F9] hover:text-[#198182] rounded-lg transition-colors cursor-pointer"
                          >
                            {cat.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Kanan: Seed Time */}
                <div className="flex flex-col gap-y-2 relative">
                  <span className="text-[10px] font-bold text-gray-500">Input Seed Time <span className="font-normal">(mm:ss:ms)</span></span>
                  
                  <div className="flex items-center justify-between w-full bg-white rounded-xl p-1.5 border border-gray-200">
                    {/* Menit */}
                    <div className="flex gap-x-1">
                      <input id={`seed-${index}-0`} type="text" inputMode="numeric" maxLength={1} value={row.seedDigits[0]}
                        onChange={e => handleDigitChange(index, 0, e.target.value)}
                        onKeyDown={e => handleKeyDown(e, index, 0)}
                        className="w-7 h-8 bg-gray-50 text-gray-800 rounded-md text-center font-bold text-sm focus:outline-none focus:bg-[#E9F7EF] transition-colors border border-gray-100" />
                      <input id={`seed-${index}-1`} type="text" inputMode="numeric" maxLength={1} value={row.seedDigits[1]}
                        onChange={e => handleDigitChange(index, 1, e.target.value)}
                        onKeyDown={e => handleKeyDown(e, index, 1)}
                        className="w-7 h-8 bg-gray-50 text-gray-800 rounded-md text-center font-bold text-sm focus:outline-none focus:bg-[#E9F7EF] transition-colors border border-gray-100" />
                    </div>
                    <span className="text-[#198182] font-black text-xs">:</span>
                    {/* Detik */}
                    <div className="flex gap-x-1">
                      <input id={`seed-${index}-2`} type="text" inputMode="numeric" maxLength={1} value={row.seedDigits[2]}
                        onChange={e => handleDigitChange(index, 2, e.target.value)}
                        onKeyDown={e => handleKeyDown(e, index, 2)}
                        className="w-7 h-8 bg-gray-50 text-gray-800 rounded-md text-center font-bold text-sm focus:outline-none focus:bg-[#E9F7EF] transition-colors border border-gray-100" />
                      <input id={`seed-${index}-3`} type="text" inputMode="numeric" maxLength={1} value={row.seedDigits[3]}
                        onChange={e => handleDigitChange(index, 3, e.target.value)}
                        onKeyDown={e => handleKeyDown(e, index, 3)}
                        className="w-7 h-8 bg-gray-50 text-gray-800 rounded-md text-center font-bold text-sm focus:outline-none focus:bg-[#E9F7EF] transition-colors border border-gray-100" />
                    </div>
                    <span className="text-[#198182] font-black text-xs">:</span>
                    {/* MS */}
                    <div className="flex gap-x-1">
                      <input id={`seed-${index}-4`} type="text" inputMode="numeric" maxLength={1} value={row.seedDigits[4]}
                        onChange={e => handleDigitChange(index, 4, e.target.value)}
                        onKeyDown={e => handleKeyDown(e, index, 4)}
                        className="w-7 h-8 bg-gray-50 text-gray-800 rounded-md text-center font-bold text-sm focus:outline-none focus:bg-[#E9F7EF] transition-colors border border-gray-100" />
                      <input id={`seed-${index}-5`} type="text" inputMode="numeric" maxLength={1} value={row.seedDigits[5]}
                        onChange={e => handleDigitChange(index, 5, e.target.value)}
                        onKeyDown={e => handleKeyDown(e, index, 5)}
                        className="w-7 h-8 bg-gray-50 text-gray-800 rounded-md text-center font-bold text-sm focus:outline-none focus:bg-[#E9F7EF] transition-colors border border-gray-100" />
                    </div>
                  </div>
                  {/* Inline Error Message */}
                  {row.error && (
                    <span className="absolute -bottom-4 left-1 text-[9px] text-red-500 font-bold whitespace-nowrap">
                      *{row.error}
                    </span>
                  )}
                </div>

              </div>
            </div>
          ))}
        </div>

        {/* Tombol Aksi Bawah */}
        <div className="flex items-center gap-x-4 mt-6 shrink-0 pt-4">
          <button
            type="button"
            onClick={handleAddRow}
            className="flex-1 bg-[#198182] text-white font-bold text-xs py-3.5 rounded-xl flex items-center justify-center gap-x-2 transition-all active:scale-95 cursor-pointer shadow-md hover:bg-[#124747]"
          >
            <Icon icon="mdi:plus" className="text-base font-black" /> Tambah Nomor
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="flex-1 bg-white border border-[#198182] text-[#198182] font-bold text-xs py-3.5 rounded-xl flex items-center justify-center gap-x-2 transition-all active:scale-95 shadow-md hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
          >
            <Icon icon="mdi:content-save-outline" className="text-base" />
            {submitting ? 'Menyimpan...' : 'Daftarkan Nomor'}
          </button>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #9ca3af;
        }
      `}} />
    </div>
  )

  return createPortal(modalContent, document.body)
}