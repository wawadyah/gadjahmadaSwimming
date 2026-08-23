'use client'
import React, { useState, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

// ─── Types ────────────────────────────────────────────────────────────────────

interface AthleteOption {
  id: string
  full_name: string
  gender: 'MALE' | 'FEMALE'
  institution: string
  institution_type?: string
  registrations: any[]
}

interface EstafetEntry {
  id: number
  category_id: string
  selectedAthleteIds: string[]
  isDropdownOpen: boolean
  seedDigits: string[]
  error?: string
}

interface SwimmingCategory {
  id: string
  name: string
  stroke: string
  distance_meters: number
  gender: string
}

interface ModalPickEstafetProps {
  isOpen: boolean
  athleteId?: string | null   // atlet yang memicu (opsional, untuk pre-check)
  onClose: () => void
  onSubmit?: () => void
}

// ─── Constants ────────────────────────────────────────────────────────────────

const TEAM_SIZE = 4   // minimal & maksimal anggota estafet

// ─── Component ────────────────────────────────────────────────────────────────

export default function ModalPickEstafet({
  isOpen,
  athleteId,
  onClose,
  onSubmit,
}: ModalPickEstafetProps) {

  const [athletes, setAthletes]       = useState<AthleteOption[]>([])
  const [categories, setCategories]   = useState<SwimmingCategory[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  // Daftar nomor estafet yang sedang dikonfigurasi
  const [entries, setEntries] = useState<EstafetEntry[]>([
    { id: 1, category_id: '', selectedAthleteIds: [], isDropdownOpen: true, seedDigits: Array(6).fill('') },
  ])

  // ── Fetch atlet & kategori estafet ────────────────────────────────────────
  const fetchData = useCallback(async () => {
    if (!isOpen) return
      try {
      setLoadingData(true)
      const [resAthletes, resCategories] = await Promise.all([
        fetchWithAuth('/api/athletes?limit=1000', { method: 'GET' }), // Fetch semua atlet agar PENDING bisa pilih estafet
        fetchWithAuth('/api/categories', { method: 'GET' }), 
      ])

      let atletCategory = 'SMA'

      if (resAthletes.ok) {
        const data = await resAthletes.json()
        const rawAthletes = data.data || []
        const list: AthleteOption[] = rawAthletes.map((a: any) => ({
          id:        a.id,
          full_name: a.full_name,
          gender:    a.gender,
          institution: a.institution,
          institution_type: a.institution_type,
          registrations: a.registrations || [],
        }))
        setAthletes(list)

        if (rawAthletes.length > 0) {
          const type = rawAthletes[0].institution_type
          if (type === 'PT' || type === 'PERGURUAN_TINGGI' || type === 'PERGURUAN TINGGI') {
            atletCategory = 'PERGURUAN TINGGI'
          }
        }

        // Pre-check atlet pemicu jika ada
        if (athleteId) {
          setEntries(prev => prev.map(e =>
            e.id === 1
              ? { ...e, selectedAthleteIds: [athleteId] }
              : e
          ))
        }
      }

      if (resCategories.ok) {
        const data = await resCategories.json()

        // Filter hanya kategori yang nama atau stroke-nya mengandung kata 'estafet' dan sesuai jenjang
        const estafetCats: SwimmingCategory[] = (data.data || []).filter(
          (c: any) => {
            const isEstafet = c.stroke?.toLowerCase().includes('estafet') || c.name?.toLowerCase().includes('estafet')
            return isEstafet
          }
        )
        setCategories(estafetCats)

        // Set default category_id untuk entry pertama
        if (estafetCats.length > 0) {
          setEntries(prev => prev.map(e =>
            e.id === 1 ? { ...e, category_id: estafetCats[0].id } : e
          ))
        }
      }
    } catch (err) {
      console.error('Gagal memuat data estafet:', err)
    } finally {
      setLoadingData(false)
    }
  }, [isOpen, athleteId])

  useEffect(() => { fetchData() }, [fetchData])

  // Reset saat modal ditutup
  useEffect(() => {
    if (!isOpen) {
      setEntries([{ id: 1, category_id: categories[0]?.id ?? '', selectedAthleteIds: [], isDropdownOpen: true, seedDigits: Array(6).fill('') }])
    }
  }, [isOpen]) // eslint-disable-line

  if (!isOpen) return null

  // ── Helpers ───────────────────────────────────────────────────────────────

  const updateEntry = (id: number, patch: Partial<EstafetEntry>) =>
    setEntries(prev => prev.map(e => e.id === id ? { ...e, ...patch } : e))

  const handleDigitChange = (entryId: number, digitIndex: number, value: string) => {
    if (!/^\d*$/.test(value)) return
    setEntries(prev => prev.map(e => {
      if (e.id !== entryId) return e
      const newDigits = [...e.seedDigits]
      newDigits[digitIndex] = value.slice(-1)
      return { ...e, seedDigits: newDigits, error: '' }
    }))
    if (value && digitIndex < 5) {
      document.getElementById(`estafet-seed-${entryId}-${digitIndex + 1}`)?.focus()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, entryId: number, digitIndex: number) => {
    const entry = entries.find(x => x.id === entryId)
    if (!entry) return
    if (e.key === 'Backspace' && !entry.seedDigits[digitIndex] && digitIndex > 0) {
      document.getElementById(`estafet-seed-${entryId}-${digitIndex - 1}`)?.focus()
    }
  }

  const toggleAthlete = (entryId: number, athleteId: string, currentSelected: string[]) => {
    const isChecked = currentSelected.includes(athleteId)
    if (!isChecked && currentSelected.length >= TEAM_SIZE) return  // sudah max 4

    // Validasi khusus untuk kategori MIXED (maks 2 putra, 2 putri)
    if (!isChecked) {
      const entry = entries.find(e => e.id === entryId)
      const selectedCat = categories.find(c => c.id === entry?.category_id)
      
      if (selectedCat?.gender === 'MIXED') {
        const selectedAthletesObjects = currentSelected
          .map(id => athletes.find(a => a.id === id))
          .filter(Boolean) as AthleteOption[]
          
        const currentMaleCount = selectedAthletesObjects.filter(a => a.gender === 'MALE').length
        const currentFemaleCount = selectedAthletesObjects.filter(a => a.gender === 'FEMALE').length
        
        const newAthlete = athletes.find(a => a.id === athleteId)
        
        if (newAthlete?.gender === 'MALE' && currentMaleCount >= 2) {
          alert('Untuk kategori Mix, maksimal hanya diperbolehkan 2 atlet putra.')
          return
        }
        if (newAthlete?.gender === 'FEMALE' && currentFemaleCount >= 2) {
          alert('Untuk kategori Mix, maksimal hanya diperbolehkan 2 atlet putri.')
          return
        }
      }
    }

    const next = isChecked
      ? currentSelected.filter(id => id !== athleteId)
      : [...currentSelected, athleteId]
    updateEntry(entryId, { selectedAthleteIds: next })
  }

  const addEntry = () => {
    // Hitung total tim estafet yang sudah ada di database dari profil atlet
    const dbEstafetRegs = athletes.reduce((acc, a) => 
      acc + (a.registrations ? a.registrations.filter(r => categories.some(c => c.id === r.category?.id || c.id === r.category_id)).length : 0)
    , 0)
    const existingTeams = Math.floor(dbEstafetRegs / TEAM_SIZE)

    if (existingTeams + entries.length >= 10) {
      alert("Sistem membatasi maksimal 10 tim estafet per manager.")
      return
    }

    const newId = Math.max(...entries.map(e => e.id)) + 1
    setEntries(prev => [
      ...prev,
      {
        id: newId,
        category_id: categories[0]?.id ?? '',
        selectedAthleteIds: [],
        isDropdownOpen: true,
        seedDigits: Array(6).fill(''),
      },
    ])
  }

  const removeEntry = (id: number) => {
    if (entries.length === 1) return
    setEntries(prev => prev.filter(e => e.id !== id))
  }

  // ── Validasi sebelum submit ────────────────────────────────────────────────

  function validate(): string | null {
    for (const entry of entries) {
      if (!entry.category_id) return 'Pilih nomor lomba estafet terlebih dahulu.'
      if (entry.selectedAthleteIds.length < TEAM_SIZE)
        return `Setiap nomor estafet harus memiliki tepat ${TEAM_SIZE} atlet. Nomor ke-${entry.id} baru memilih ${entry.selectedAthleteIds.length} atlet.`
      if (entry.selectedAthleteIds.length > TEAM_SIZE)
        return `Maksimal ${TEAM_SIZE} atlet per nomor estafet.`
        
      const cat = categories.find(c => c.id === entry.category_id)
      if (cat?.gender === 'MIXED') {
         const athletesObjects = entry.selectedAthleteIds.map(id => athletes.find(a => a.id === id)).filter(Boolean) as AthleteOption[]
         const males = athletesObjects.filter(a => a.gender === 'MALE').length
         const females = athletesObjects.filter(a => a.gender === 'FEMALE').length
         if (males !== 2 || females !== 2) {
             return 'Untuk kategori Mix, harus terdiri dari 2 atlet putra dan 2 atlet putri.'
         }
      }
    }
    // Cek duplikasi kategori antar entry (Dihapus agar bisa mendaftar >1 tim untuk kategori yang sama)
    // const catIds = entries.map(e => e.category_id)
    // if (new Set(catIds).size !== catIds.length)
    //   return 'Tidak boleh mendaftarkan nomor estafet yang sama lebih dari sekali.'
    
    return null
  }

  // ── Submit ────────────────────────────────────────────────────────────────

  async function handleSubmit() {
    const err = validate()
    if (err) { alert(err); return }

    const dbEstafetRegs = athletes.reduce((acc, a) => 
      acc + (a.registrations ? a.registrations.filter(r => categories.some(c => c.id === r.category?.id || c.id === r.category_id)).length : 0)
    , 0)
    const existingTeams = Math.floor(dbEstafetRegs / TEAM_SIZE)

    if (existingTeams + entries.length > 10) {
      alert("Sistem membatasi maksimal 10 tim estafet per manager.")
      return
    }

    try {
      setIsSubmitting(true)

      for (const entry of entries) {
        const d = entry.seedDigits
        const hasInput = d.some(x => x !== '')
        let finalSeedTime = '00:00:00:00'
        if (hasInput) {
          const min = (d[0] || '0') + (d[1] || '0')
          const sec = (d[2] || '0') + (d[3] || '0')
          const ms  = (d[4] || '0') + (d[5] || '0')
          finalSeedTime = `00:${min}:${sec}:${ms}`
        }

        // Daftarkan tiap atlet anggota estafet ke kategori yang dipilih
        for (const athId of entry.selectedAthleteIds) {
          const res = await fetchWithAuth('/api/registrations', {
            method: 'POST',
            body: JSON.stringify({
              athlete_id:   athId,
              category_ids: [entry.category_id],
              seed_times:   { [entry.category_id]: finalSeedTime },
            }),
          })
          if (!res.ok) {
            const errData = await res.json()
            throw new Error(errData.message || 'Gagal mendaftarkan atlet estafet')
          }
        }
      }

      alert('Pendaftaran estafet berhasil! Nomor lomba masuk ke keranjang pembayaran.')
      onSubmit?.()
    } catch (error: any) {
      alert(error.message || 'Terjadi kesalahan saat mendaftarkan estafet.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen || !mounted) return null

  const modalContent = (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-[580px] flex flex-col rounded-3xl p-7 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 max-h-[90vh]">

        {/* Header */}
        <div className="flex items-center justify-between mb-1 shrink-0">
          <div>
            <h3 className="text-base font-bold text-[#124747]">Pilih Nomor Lomba Estafet</h3>
            <p className="text-[10px] text-gray-400 font-medium mt-0.5">
              Setiap nomor estafet wajib diisi tepat <span className="font-bold text-[#198182]">{TEAM_SIZE} atlet</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 text-lg font-bold p-1 cursor-pointer transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Loading */}
        {loadingData ? (
          <div className="flex-1 flex items-center justify-center py-16 text-xs text-gray-400">
            Memuat data atlet & kategori...
          </div>
        ) : (
          <>
            {/* Scrollable horizontal cards */}
            <div className={`flex flex-row gap-x-4 overflow-x-auto py-4 px-2 snap-x snap-mandatory items-start custom-scrollbar-horizontal ${entries.length === 1 ? 'justify-center' : ''}`}>
              {entries.map((entry) => {
                const count    = entry.selectedAthleteIds.length
                const isFull   = count === TEAM_SIZE
                const isEmpty  = count === 0
                const progress = count / TEAM_SIZE
                const isDuplicateCategory = entries.filter(e => e.category_id === entry.category_id).length > 1 && entry.category_id !== ''

                return (
                  <div
                    key={entry.id}
                    className="w-[320px] flex-shrink-0 bg-[#E9F7EF] rounded-[20px] p-6 flex flex-col gap-y-4 snap-center relative"
                  >
                    {/* Card header */}
                    <div className="flex items-center justify-between">
                      <h4 className="text-[13px] font-bold text-[#124747]">
                        Nomor Lomba Estafet Ke-{entry.id} <span className="text-red-500">*</span>
                      </h4>
                      {entries.length > 1 && (
                        <button
                          onClick={() => removeEntry(entry.id)}
                          className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                          title="Hapus nomor ini"
                        >
                          <Icon icon="mdi:close" className="text-base font-bold" />
                        </button>
                      )}
                    </div>

                    {/* Dropdown kategori */}
                    <div className="flex flex-col gap-y-1">
                      <div className="relative">
                        <select
                          value={entry.category_id}
                          onChange={e => updateEntry(entry.id, { category_id: e.target.value, selectedAthleteIds: [] })}
                          className={`w-full bg-white border ${isDuplicateCategory ? 'border-red-500' : 'border-gray-200'} rounded-lg px-4 py-3 text-[11px] font-medium text-gray-700 focus:outline-none focus:border-[#198182] transition-colors appearance-none cursor-pointer`}
                        >
                          <option value="" disabled>Pilih Nomor Lomba</option>
                          {categories.map(cat => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name} ({cat.gender === 'MALE' ? 'Putra' : cat.gender === 'FEMALE' ? 'Putri' : 'Campuran'})
                            </option>
                          ))}                      </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                          <Icon icon="mdi:chevron-down" className="text-base" />
                        </div>
                      </div>
                      {isDuplicateCategory && (
                        <p className="text-[10px] text-red-500 font-medium flex items-center gap-x-1">
                          <Icon icon="mdi:alert-circle-outline" className="text-xs" /> Nomor lomba sudah dipilih!
                        </p>
                      )}
                    </div>

                    {/* Input Seed Time */}
                    <div className="flex flex-col gap-y-2 relative">
                      <span className="text-[10px] font-bold text-gray-500">Input Seed Time <span className="font-normal">(mm:ss:ms)</span></span>
                      
                      <div className="flex items-center justify-between w-full bg-white rounded-xl p-1.5 border border-gray-200">
                        {/* Menit */}
                        <div className="flex gap-x-1">
                          <input id={`estafet-seed-${entry.id}-0`} type="text" inputMode="numeric" maxLength={1} value={entry.seedDigits[0]}
                            onChange={e => handleDigitChange(entry.id, 0, e.target.value)}
                            onKeyDown={e => handleKeyDown(e, entry.id, 0)}
                            className="w-7 h-8 bg-gray-50 text-gray-800 rounded-md text-center font-bold text-sm focus:outline-none focus:bg-[#E9F7EF] transition-colors border border-gray-100" />
                          <input id={`estafet-seed-${entry.id}-1`} type="text" inputMode="numeric" maxLength={1} value={entry.seedDigits[1]}
                            onChange={e => handleDigitChange(entry.id, 1, e.target.value)}
                            onKeyDown={e => handleKeyDown(e, entry.id, 1)}
                            className="w-7 h-8 bg-gray-50 text-gray-800 rounded-md text-center font-bold text-sm focus:outline-none focus:bg-[#E9F7EF] transition-colors border border-gray-100" />
                        </div>
                        <span className="text-[#198182] font-black text-xs">:</span>
                        {/* Detik */}
                        <div className="flex gap-x-1">
                          <input id={`estafet-seed-${entry.id}-2`} type="text" inputMode="numeric" maxLength={1} value={entry.seedDigits[2]}
                            onChange={e => handleDigitChange(entry.id, 2, e.target.value)}
                            onKeyDown={e => handleKeyDown(e, entry.id, 2)}
                            className="w-7 h-8 bg-gray-50 text-gray-800 rounded-md text-center font-bold text-sm focus:outline-none focus:bg-[#E9F7EF] transition-colors border border-gray-100" />
                          <input id={`estafet-seed-${entry.id}-3`} type="text" inputMode="numeric" maxLength={1} value={entry.seedDigits[3]}
                            onChange={e => handleDigitChange(entry.id, 3, e.target.value)}
                            onKeyDown={e => handleKeyDown(e, entry.id, 3)}
                            className="w-7 h-8 bg-gray-50 text-gray-800 rounded-md text-center font-bold text-sm focus:outline-none focus:bg-[#E9F7EF] transition-colors border border-gray-100" />
                        </div>
                        <span className="text-[#198182] font-black text-xs">:</span>
                        {/* MS */}
                        <div className="flex gap-x-1">
                          <input id={`estafet-seed-${entry.id}-4`} type="text" inputMode="numeric" maxLength={1} value={entry.seedDigits[4]}
                            onChange={e => handleDigitChange(entry.id, 4, e.target.value)}
                            onKeyDown={e => handleKeyDown(e, entry.id, 4)}
                            className="w-7 h-8 bg-gray-50 text-gray-800 rounded-md text-center font-bold text-sm focus:outline-none focus:bg-[#E9F7EF] transition-colors border border-gray-100" />
                          <input id={`estafet-seed-${entry.id}-5`} type="text" inputMode="numeric" maxLength={1} value={entry.seedDigits[5]}
                            onChange={e => handleDigitChange(entry.id, 5, e.target.value)}
                            onKeyDown={e => handleKeyDown(e, entry.id, 5)}
                            className="w-7 h-8 bg-gray-50 text-gray-800 rounded-md text-center font-bold text-sm focus:outline-none focus:bg-[#E9F7EF] transition-colors border border-gray-100" />
                        </div>
                      </div>
                      {/* Inline Error Message */}
                      {entry.error && (
                        <span className="absolute -bottom-4 left-1 text-[9px] text-red-500 font-bold whitespace-nowrap">
                          *{entry.error}
                        </span>
                      )}
                    </div>

                    {/* Progress & Validation Indicator */}
                    <div className="flex flex-col gap-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-medium text-gray-500">Atlet dipilih</span>
                        <span className={`text-[10px] font-extrabold ${isFull ? 'text-[#198182]' : isEmpty ? 'text-red-400' : 'text-[#F59E0B]'}`}>
                          {count} / {TEAM_SIZE}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${isFull ? 'bg-[#198182]' : count > 0 ? 'bg-[#F59E0B]' : 'bg-gray-200'}`}
                          style={{ width: `${progress * 100}%` }}
                        />
                      </div>
                      {isFull && (
                        <p className="text-[9px] text-[#198182] font-bold flex items-center gap-x-1">
                          <Icon icon="mdi:check-circle" className="text-xs" /> Tim lengkap!
                        </p>
                      )}
                      {!isFull && count > 0 && (
                        <p className="text-[9px] text-[#F59E0B] font-medium">
                          Butuh {TEAM_SIZE - count} atlet lagi
                        </p>
                      )}
                    </div>

                    {/* Daftar atlet checkbox */}
                    <div className="flex flex-col relative">
                      <button
                        onClick={() => updateEntry(entry.id, { isDropdownOpen: !entry.isDropdownOpen })}
                        className={`w-full bg-white border ${entry.isDropdownOpen ? 'border-[#198182]' : 'border-gray-200'} px-4 py-3 text-[11px] font-medium text-gray-700 flex justify-between items-center cursor-pointer transition-colors rounded-lg`}
                      >
                        <span>Daftar Atlet</span>
                        <Icon
                          icon={entry.isDropdownOpen ? 'mdi:chevron-up' : 'mdi:chevron-down'}
                          className="text-[#198182] text-base"
                        />
                      </button>

                      {entry.isDropdownOpen && (
                        <div className="absolute top-full left-0 w-full bg-white border border-gray-100 rounded-lg shadow-lg flex flex-col p-2 gap-y-1 mt-1 max-h-[160px] overflow-y-auto z-10">
                          {(() => {
                            const selectedCat = categories.find(c => c.id === entry.category_id)
                            let requiredLevel = ''
                            let currentMaleCount = 0
                            let currentFemaleCount = 0

                            if (selectedCat) {
                              const catName = selectedCat.name.toUpperCase()
                              if (catName.includes('PERGURUAN TINGGI') || catName.includes('UNIVERSITAS') || catName.includes('INSTITUT') || catName.includes('POLITEKNIK')) {
                                requiredLevel = 'PERGURUAN TINGGI'
                              } else if (catName.includes('SMA')) {
                                requiredLevel = 'SMA'
                              }

                              if (selectedCat.gender === 'MIXED') {
                                const selectedAthletesObjects = entry.selectedAthleteIds
                                  .map(id => athletes.find(a => a.id === id))
                                  .filter(Boolean) as AthleteOption[]
                                currentMaleCount = selectedAthletesObjects.filter(a => a.gender === 'MALE').length
                                currentFemaleCount = selectedAthletesObjects.filter(a => a.gender === 'FEMALE').length
                              }
                            }

                            const availableAthletes = athletes.filter(a => {
                              // Sudah terdaftar di nomor ini?
                              if (a.registrations.some(r => r.category?.id === entry.category_id)) return false

                              // Cek apakah atlet ini sudah dipilih di entri lain yang kategorinya sama dalam modal ini
                              const isSelectedInOtherEntry = entries.some(other => 
                                other.id !== entry.id && 
                                other.category_id === entry.category_id && 
                                other.selectedAthleteIds.includes(a.id)
                              )
                              if (isSelectedInOtherEntry) return false
                              
                              // Harus sudah mendaftar minimal 1 nomor lomba apa pun
                              if (!a.registrations || a.registrations.length === 0) return false
                              
                              // Kita tidak lagi me-return false untuk beda institusi di sini,
                              // agar atlet tersebut tetap tampil tapi dengan status disabled.

                              // Filter gender (MIXED bisa putra/putri)
                              if (selectedCat) {
                                if (selectedCat.gender !== 'MIXED' && a.gender !== selectedCat.gender) {
                                  return false
                                }
                              }

                              return true
                            })
                            if (availableAthletes.length === 0) {
                              return (
                                <p className="text-[10px] text-gray-400 text-center py-3">
                                  Tidak ada atlet tersedia.
                                </p>
                              )
                            }
                            return availableAthletes.map(athlete => {
                              const isChecked  = entry.selectedAthleteIds.includes(athlete.id)
                              let isDisabled = !isChecked && isFull

                              // Constraint MIXED
                              if (selectedCat?.gender === 'MIXED' && !isChecked && !isFull) {
                                if (athlete.gender === 'MALE' && currentMaleCount >= 2) isDisabled = true
                                if (athlete.gender === 'FEMALE' && currentFemaleCount >= 2) isDisabled = true
                              }

                              // Constraint Level Institusi (SMA vs PT)
                              let mismatchReason = ''
                              if (requiredLevel && !isChecked) {
                                const aType = athlete.institution_type?.toUpperCase() || ''
                                const aLevel = (aType === 'PT' || aType === 'PERGURUAN_TINGGI' || aType === 'PERGURUAN TINGGI' || aType === 'UNIVERSITAS' || aType === 'INSTITUT' || aType === 'POLITEKNIK' || aType === 'STIE' || aType === 'STMIK') 
                                  ? 'PERGURUAN TINGGI' 
                                  : 'SMA'
                                if (aLevel !== requiredLevel) {
                                  isDisabled = true
                                  mismatchReason = `Hanya untuk ${requiredLevel === 'SMA' ? 'SMA/Sederajat' : 'Perguruan Tinggi'}`
                                }
                              }

                              return (
                                <label
                                  key={athlete.id}
                                  className={`flex items-center gap-x-3 px-3 py-2 rounded-lg transition-colors
                                    ${isChecked ? 'bg-[#F4F9F9]' : 'hover:bg-gray-50'}
                                    ${isDisabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
                                >
                                  <div className={`w-4 h-4 rounded-[4px] border flex items-center justify-center flex-shrink-0 transition-colors
                                    ${isChecked ? 'bg-[#124747] border-[#124747]' : 'bg-white border-gray-300'}
                                    ${isDisabled ? 'opacity-50' : ''}`}
                                  >
                                    {isChecked && <Icon icon="mdi:check" className="text-white text-xs font-bold" />}
                                  </div>
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    disabled={isDisabled}
                                    onChange={() => toggleAthlete(entry.id, athlete.id, entry.selectedAthleteIds)}
                                    className="sr-only"
                                  />
                                  <div className="flex flex-col min-w-0">
                                    <span className={`text-[11px] font-medium truncate ${isChecked ? 'text-[#124747]' : isDisabled ? 'text-gray-400' : 'text-gray-700'}`}>
                                      {athlete.full_name}
                                    </span>
                                    {mismatchReason && (
                                      <span className="text-[9px] text-red-400 mt-0.5">{mismatchReason}</span>
                                    )}
                                  </div>
                                  {isChecked && (
                                    <Icon icon="mdi:check-circle" className="text-[#198182] text-sm ml-auto flex-shrink-0" />
                                  )}
                                </label>
                              )
                            })
                          })()}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Ringkasan validasi semua entry */}
            <div className="flex flex-col gap-y-1 mb-2 shrink-0">
              {entries.map(entry => {
                const count  = entry.selectedAthleteIds.length
                const isFull = count === TEAM_SIZE
                if (isFull) return null
                return (
                  <div key={entry.id} className="flex items-center gap-x-2 text-[10px] text-[#F59E0B] font-medium">
                    <Icon icon="mdi:alert-outline" className="text-sm flex-shrink-0" />
                    Estafet ke-{entry.id}: {count}/{TEAM_SIZE} atlet dipilih
                    {count < TEAM_SIZE && ` — butuh ${TEAM_SIZE - count} lagi`}
                  </div>
                )
              })}
            </div>

            {/* Tombol aksi */}
            <div className="flex items-center gap-x-4 shrink-0 mt-4 px-2">
              <button
                onClick={addEntry}
                className="flex-1 bg-[#124747] text-white font-bold text-[11px] py-3 rounded-lg flex items-center justify-center gap-x-2 transition-all cursor-pointer hover:bg-[#0a2e2e]"
              >
                <Icon icon="mdi:plus" className="text-base" /> Tambah Nomor
              </button>

              <button
                onClick={handleSubmit}
                disabled={isSubmitting || entries.some(e => e.selectedAthleteIds.length !== TEAM_SIZE || !e.category_id)}
                className="flex-1 bg-white text-[#124747] border border-[#124747] disabled:border-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed font-bold text-[11px] py-3 rounded-lg flex items-center justify-center gap-x-2 transition-all cursor-pointer hover:bg-gray-50"
              >
                {isSubmitting ? (
                  <><Icon icon="mdi:loading" className="animate-spin text-base" /> Mendaftarkan...</>
                ) : (
                  <><Icon icon="mdi:file-document-outline" className="text-base" /> Daftarkan Nomor</>
                )}
              </button>
            </div>
          </>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar-horizontal::-webkit-scrollbar { height: 6px; }
        .custom-scrollbar-horizontal::-webkit-scrollbar-track { background: #E5E7EB; border-radius: 10px; margin: 0 4px; }
        .custom-scrollbar-horizontal::-webkit-scrollbar-thumb { background: #9CA3AF; border-radius: 10px; }
        .custom-scrollbar-horizontal::-webkit-scrollbar-thumb:hover { background: #6B7280; }
      `}} />
    </div>
  )

  return createPortal(modalContent, document.body)
}
