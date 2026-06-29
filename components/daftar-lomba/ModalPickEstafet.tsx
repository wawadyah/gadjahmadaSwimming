'use client'
import React, { useState, useEffect, useCallback } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

// ─── Types ────────────────────────────────────────────────────────────────────

interface AthleteOption {
  id: string
  full_name: string
  gender: 'MALE' | 'FEMALE'
  institution: string
  registrations: any[]
}

interface EstafetEntry {
  id: number
  category_id: string
  selectedAthleteIds: string[]
  isDropdownOpen: boolean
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

  // Daftar nomor estafet yang sedang dikonfigurasi
  const [entries, setEntries] = useState<EstafetEntry[]>([
    { id: 1, category_id: '', selectedAthleteIds: [], isDropdownOpen: true },
  ])

  // ── Fetch atlet & kategori estafet ────────────────────────────────────────
  const fetchData = useCallback(async () => {
    if (!isOpen) return
    try {
      setLoadingData(true)
      const [resAthletes, resCategories] = await Promise.all([
        fetchWithAuth('/api/athletes?status=VERIFIED', { method: 'GET' }),
        // ✅ DIUBAH: Panggil endpoint master kategori tanpa filter gender yang mengikat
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
          registrations: a.registrations || [],
        }))
        setAthletes(list)

        if (rawAthletes.length > 0) {
          const inst = (rawAthletes[0].institution || '').toUpperCase()
          if (inst.includes('UNIVERSITAS') || inst.includes('INSTITUT') || inst.includes('POLITEKNIK') || inst.includes('PERGURUAN TINGGI') || inst.includes('STMIK') || inst.includes('STIE')) {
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
            const isMatchInst = c.name?.toUpperCase().includes(atletCategory)
            return isEstafet && isMatchInst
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
      setEntries([{ id: 1, category_id: categories[0]?.id ?? '', selectedAthleteIds: [], isDropdownOpen: true }])
    }
  }, [isOpen]) // eslint-disable-line

  if (!isOpen) return null

  // ── Helpers ───────────────────────────────────────────────────────────────

  const updateEntry = (id: number, patch: Partial<EstafetEntry>) =>
    setEntries(prev => prev.map(e => e.id === id ? { ...e, ...patch } : e))

  const toggleAthlete = (entryId: number, athleteId: string, currentSelected: string[]) => {
    const isChecked = currentSelected.includes(athleteId)
    if (!isChecked && currentSelected.length >= TEAM_SIZE) return  // sudah max 4
    const next = isChecked
      ? currentSelected.filter(id => id !== athleteId)
      : [...currentSelected, athleteId]
    updateEntry(entryId, { selectedAthleteIds: next })
  }

  const addEntry = () => {
    const newId = Math.max(...entries.map(e => e.id)) + 1
    setEntries(prev => [
      ...prev,
      {
        id: newId,
        category_id: categories[0]?.id ?? '',
        selectedAthleteIds: [],
        isDropdownOpen: true,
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
    }
    // Cek duplikasi kategori antar entry
    const catIds = entries.map(e => e.category_id)
    if (new Set(catIds).size !== catIds.length)
      return 'Tidak boleh mendaftarkan nomor estafet yang sama lebih dari sekali.'
    return null
  }

  // ── Submit ────────────────────────────────────────────────────────────────

  async function handleSubmit() {
    const err = validate()
    if (err) { alert(err); return }

    try {
      setIsSubmitting(true)

      for (const entry of entries) {
        // Daftarkan tiap atlet anggota estafet ke kategori yang dipilih
        for (const athId of entry.selectedAthleteIds) {
          const res = await fetchWithAuth('/api/registrations', {
            method: 'POST',
            body: JSON.stringify({
              athlete_id:   athId,
              category_ids: [entry.category_id],
              seed_times:   {},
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

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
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
            <div className="flex gap-x-4 overflow-x-auto py-4 snap-x snap-mandatory items-start min-h-[340px] custom-scrollbar-horizontal">
              {entries.map((entry) => {
                const count    = entry.selectedAthleteIds.length
                const isFull   = count === TEAM_SIZE
                const isEmpty  = count === 0
                const progress = count / TEAM_SIZE

                return (
                  <div
                    key={entry.id}
                    className="w-[280px] flex-shrink-0 bg-[#E6F3F3]/40 border border-[#E6F3F3] rounded-2xl p-4 flex flex-col gap-y-3 snap-center"
                  >
                    {/* Card header */}
                    <div className="flex items-center justify-between">
                      <h4 className="text-[13px] font-bold text-[#124747]">
                        Estafet Ke-{entry.id}
                      </h4>
                      {entries.length > 1 && (
                        <button
                          onClick={() => removeEntry(entry.id)}
                          className="text-gray-300 hover:text-red-400 transition-colors cursor-pointer"
                          title="Hapus nomor ini"
                        >
                          <Icon icon="mdi:close-circle" className="text-base" />
                        </button>
                      )}
                    </div>

                    {/* Dropdown kategori */}
                    <div className="relative">
                      <select
                        value={entry.category_id}
                        onChange={e => updateEntry(entry.id, { category_id: e.target.value })}
                        className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-[11px] font-bold text-gray-700 focus:outline-none focus:border-[#198182] transition-colors appearance-none cursor-pointer"
                      >
                        <option value="" disabled>Pilih nomor estafet...</option>
                        {categories.map(cat => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name} ({cat.gender === 'MALE' ? 'Putra' : cat.gender === 'FEMALE' ? 'Putri' : 'Campuran'})
                          </option>
                        ))}                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <Icon icon="mdi:chevron-down" className="text-base" />
                      </div>
                    </div>

                    {/* Progress bar atlet */}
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
                    <div className="flex flex-col">
                      <button
                        onClick={() => updateEntry(entry.id, { isDropdownOpen: !entry.isDropdownOpen })}
                        className={`w-full bg-white border border-[#198182] px-3 py-2.5 text-[11px] font-bold text-gray-700 flex justify-between items-center cursor-pointer
                          ${entry.isDropdownOpen ? 'rounded-t-xl border-b-0' : 'rounded-xl'}`}
                      >
                        <span>Pilih Anggota Tim</span>
                        <Icon
                          icon={entry.isDropdownOpen ? 'mdi:chevron-up' : 'mdi:chevron-down'}
                          className="text-[#198182] text-lg"
                        />
                      </button>

                      {entry.isDropdownOpen && (
                        <div className="w-full bg-white border border-gray-100 rounded-b-xl shadow-sm flex flex-col p-2 gap-y-0.5 max-h-[160px] overflow-y-auto">
                          {(() => {
                            const availableAthletes = athletes.filter(a => !a.registrations.some(r => r.category?.id === entry.category_id))
                            if (availableAthletes.length === 0) {
                              return (
                                <p className="text-[10px] text-gray-400 text-center py-3">
                                  Tidak ada atlet tersedia.
                                </p>
                              )
                            }
                            return availableAthletes.map(athlete => {
                              const isChecked  = entry.selectedAthleteIds.includes(athlete.id)
                              const isDisabled = !isChecked && isFull // sudah 4, tidak bisa tambah lagi

                              return (
                                <label
                                  key={athlete.id}
                                  className={`flex items-center gap-x-2.5 px-2 py-2 rounded-lg transition-colors
                                    ${isChecked ? 'bg-[#E8F8F0]' : 'hover:bg-gray-50'}
                                    ${isDisabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    disabled={isDisabled}
                                    onChange={() => toggleAthlete(entry.id, athlete.id, entry.selectedAthleteIds)}
                                    className="w-3.5 h-3.5 rounded border-gray-300 accent-[#198182] cursor-pointer disabled:cursor-not-allowed"
                                  />
                                  <div className="flex flex-col min-w-0">
                                    <span className={`text-[11px] font-semibold truncate ${isChecked ? 'text-[#198182] font-bold' : 'text-gray-700'}`}>
                                      {athlete.full_name}
                                    </span>
                                    <span className="text-[9px] text-gray-400 font-medium">
                                      {athlete.gender === 'MALE' ? 'Putra' : 'Putri'}
                                    </span>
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
            <div className="flex items-center gap-x-3 shrink-0">
              <button
                onClick={addEntry}
                className="flex-1 border border-[#198182] text-[#198182] font-bold text-xs py-3.5 rounded-xl flex items-center justify-center gap-x-2 transition-all cursor-pointer bg-white hover:bg-[#E6F3F3]/30"
              >
                <Icon icon="mdi:plus" className="text-base" /> Tambah Nomor
              </button>

              <button
                onClick={handleSubmit}
                disabled={isSubmitting || entries.some(e => e.selectedAthleteIds.length !== TEAM_SIZE)}
                className="flex-1 bg-[#198182] hover:bg-[#124747] disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-bold text-xs py-3.5 rounded-xl flex items-center justify-center gap-x-2 transition-all shadow-sm cursor-pointer"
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
        .custom-scrollbar-horizontal::-webkit-scrollbar { height: 5px; }
        .custom-scrollbar-horizontal::-webkit-scrollbar-track { background: #f1f1f1; border-radius: 10px; }
        .custom-scrollbar-horizontal::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 10px; }
        .custom-scrollbar-horizontal::-webkit-scrollbar-thumb:hover { background: #9ca3af; }
      `}} />
    </div>
  )
}
