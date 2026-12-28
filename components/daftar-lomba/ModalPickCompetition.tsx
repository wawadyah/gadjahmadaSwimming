'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { notify } from '@/lib/toast'
import { AppDialog } from '@/components/ui/overlays'
import { CardSkeleton } from '@/components/ui/loading'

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
  registeredEventNumberIds?: string[]
}

interface SwimmingCategory {
  id: string
  event_number_id?: string | null
  name: string
  stroke: string
  distance_meters: number
  registration_fee: number
  gender: 'MALE' | 'FEMALE'
  education_level?: 'SMA' | 'PERGURUAN_TINGGI'
}

interface RowState {
  categoryId: string
  participationType: 'OFFICIAL' | 'SPARING'
  seedDigits: string[] // Length 6: [m1, m2, s1, s2, ms1, ms2]
  isDropdownOpen?: boolean
  error?: string
}

const EMPTY_DIGITS = ['', '', '', '', '', '']

function createEmptyRow(): RowState {
  return {
    categoryId: '',
    participationType: 'OFFICIAL',
    seedDigits: [...EMPTY_DIGITS],
    isDropdownOpen: false,
  }
}

function digitsToString(digits: string[]): string {
  const d = digits.map(x => x || '0')
  const m = d[0] + d[1]
  const s = d[2] + d[3]
  const ms = d[4] + d[5]
  return `00:${m}:${s}:${ms}`
}

export default function ModalPickCompetition({
  isOpen, onClose, athlete, onSuccess, registeredCategoryIds = [], registeredEventNumberIds = []
}: ModalPickCompetitionProps) {

  const [submitting, setSubmitting] = useState(false)
  const [loadingCategories, setLoadingCategories] = useState(false)
  const [categories, setCategories] = useState<SwimmingCategory[]>([])
  const [rows, setRows] = useState<RowState[]>([createEmptyRow()])
  const submitLockRef = useRef(false)

  const atletCategory = (athlete?.institution_type === 'PT' || athlete?.institution_type === 'PERGURUAN_TINGGI' || athlete?.institution_type === 'PERGURUAN TINGGI')
                        ? 'PERGURUAN TINGGI' 
                        : 'SMA';

  useEffect(() => {
    if (isOpen && athlete) {
      const fetchCategories = async () => {
        setLoadingCategories(true)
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
              const isAlreadyRegistered =
                (registeredCategoryIds?.includes(cat.id) || false) ||
                Boolean(cat.event_number_id && registeredEventNumberIds?.includes(cat.event_number_id))

              return matchesInstitution && !isEstafet && isMatchingGender && !isAlreadyRegistered
            })

            setCategories(filtered)
          } else {
            notify.error('Gagal memuat daftar nomor lomba')
          }
        } catch (err) {
          console.error('Gagal memuat kategori:', err)
          notify.error('Gagal memuat daftar nomor lomba')
        } finally {
          setLoadingCategories(false)
        }
      }
      fetchCategories()
      setRows([createEmptyRow()])
    }
  }, [isOpen, athlete, atletCategory])

  if (!athlete) return null

  const MAX_ROWS = 10

  const handleAddRow = () => {
    if (rows.length >= MAX_ROWS) {
      notify.warning(`Batas maksimal pendaftaran atlet adalah ${MAX_ROWS} nomor lomba.`)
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

  const handleParticipationChange = (index: number, type: 'OFFICIAL' | 'SPARING') => {
    const updated = [...rows]
    updated[index] = { ...updated[index], participationType: type }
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
    if (submitLockRef.current || submitting) return

    const validRows = rows.filter((row) => row.categoryId !== '')
    if (validRows.length === 0) {
      notify.warning('Silakan pilih minimal 1 nomor lomba terlebih dahulu.')
      return
    }

    const hasErrors = validRows.some(row => row.error !== undefined)
    if (hasErrors) {
      notify.warning('Periksa kembali format seed time yang belum sesuai.')
      return
    }

    const categoryIds = validRows.map((r) => r.categoryId)
    const uniqueCategoryIds = new Set(categoryIds)
    if (uniqueCategoryIds.size !== categoryIds.length) {
      notify.warning('Atlet tidak dapat memilih nomor lomba yang sama lebih dari satu kali.')
      return
    }

    submitLockRef.current = true
    setSubmitting(true)
    try {
      const seedTimes: Record<string, string> = {}
      const participationTypes: Record<string, 'OFFICIAL' | 'SPARING'> = {}
      validRows.forEach((r) => {
        seedTimes[r.categoryId] = digitsToString(r.seedDigits)
        participationTypes[r.categoryId] = r.participationType
      })

      const res = await fetchWithAuth('/api/registrations', {
        method: 'POST',
        body: JSON.stringify({
          athlete_id: athlete.id,
          category_ids: categoryIds,
          seed_times: seedTimes,
          participation_types: participationTypes,
        }),
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.message || 'Gagal menyimpan pendaftaran lomba')
      }

      notify.success('Nomor lomba berhasil didaftarkan ke keranjang pendaftaran.')
      onSuccess()
      onClose()
    } catch (err: any) {
      notify.error(err?.message || 'Gagal menyimpan pendaftaran lomba')
    } finally {
      submitLockRef.current = false
      setSubmitting(false)
    }
  }

  return (
    <AppDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !submitting) onClose()
      }}
      title="Pilih Nomor Lomba Individu"
      description={`${athlete.full_name} — ${athlete.institution} (${atletCategory})`}
      size="md"
      disableBackdropDismiss={submitting}
    >
      <div className="flex flex-col">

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
        {loadingCategories ? (
          <div className="py-2">
            <CardSkeleton lines={4} />
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/70 p-6 text-center text-xs text-gray-500">
            Semua nomor lomba individu yang sesuai kategori dan gender atlet ini sudah terdaftar.
          </div>
        ) : (
        <div className="flex flex-col gap-y-4 overflow-y-auto pr-1 custom-scrollbar flex-1 min-h-0 max-h-[320px]">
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
                      <div className="absolute top-full left-0 w-full sm:w-[140%] bg-white border border-gray-200 rounded-b-xl sm:rounded-tr-xl shadow-xl z-20 max-h-48 overflow-y-auto flex flex-col p-1.5 gap-y-0.5">
                        {categories
                          .filter(cat => !rows.some((r, i) => i !== index && r.categoryId === cat.id))
                          .map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => handleCategoryChange(index, cat.id)}
                            className="w-full text-left px-3 py-2 text-[11px] font-bold text-gray-700 hover:bg-[#F4F9F9] hover:text-[#198182] rounded-lg transition-colors cursor-pointer flex items-center justify-between gap-2"
                          >
                            <span className="truncate">{cat.name}</span>
                            <span className="text-[10px] font-semibold text-gray-400 shrink-0">
                              Rp{Number(cat.registration_fee || 0).toLocaleString('id-ID')}
                            </span>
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

              {/* Pilihan Jenis Keikutsertaan (Official vs Sparing Partner) */}
              <div className="flex flex-col gap-y-1.5 pt-2 border-t border-[#D1F2DF]/70">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-[#124747]">Jenis Keikutsertaan</span>
                  {row.categoryId && (
                    <span className="text-[10px] font-bold text-[#198182]">
                      Biaya: Rp{Number(categories.find(c => c.id === row.categoryId)?.registration_fee || 0).toLocaleString('id-ID')}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 bg-white p-1 rounded-xl border border-gray-200">
                  <button
                    type="button"
                    onClick={() => handleParticipationChange(index, 'OFFICIAL')}
                    className={`py-2 px-3 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      row.participationType === 'OFFICIAL'
                        ? 'bg-[#198182] text-white shadow-xs'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    Official
                  </button>
                  <button
                    type="button"
                    onClick={() => handleParticipationChange(index, 'SPARING')}
                    className={`py-2 px-3 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      row.participationType === 'SPARING'
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    Sparing Partner
                  </button>
                </div>
                <p className="text-[10px] font-medium text-gray-500">
                  {row.participationType === 'OFFICIAL'
                    ? 'Dihitung dalam klasemen juara, perolehan medali, dan poin institusi.'
                    : 'Tetap bertanding dan membayar biaya pendaftaran, tetapi tidak dihitung sebagai juara.'}
                </p>
              </div>
            </div>
          ))}
        </div>
        )}

        {/* Ringkasan Pilihan & Biaya */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-[#124747] shrink-0">
          <span>
            Total dipilih: {rows.filter(r => r.categoryId !== '').length} nomor
          </span>
          <span className="tabular-nums">
            Estimasi: Rp
            {rows
              .filter(r => r.categoryId !== '')
              .reduce((sum, r) => sum + Number(categories.find(c => c.id === r.categoryId)?.registration_fee || 0), 0)
              .toLocaleString('id-ID')}
          </span>
        </div>

        {/* Tombol Aksi Bawah */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-4 shrink-0">
          <button
            type="button"
            onClick={handleAddRow}
            disabled={submitting || loadingCategories || categories.length === 0}
            className="flex-1 min-h-11 bg-[#198182] text-white font-bold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-x-2 transition-all active:scale-95 cursor-pointer shadow-md hover:bg-[#124747] disabled:opacity-50"
          >
            <Icon icon="mdi:plus" className="text-base font-black" /> Tambah Nomor
          </button>

          <button
            type="button"
            disabled={submitting || loadingCategories || categories.length === 0}
            aria-busy={submitting}
            onClick={handleSubmit}
            className="flex-1 min-h-11 bg-white border border-[#198182] text-[#198182] font-bold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-x-2 transition-all active:scale-95 shadow-md hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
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
    </AppDialog>
  )
}