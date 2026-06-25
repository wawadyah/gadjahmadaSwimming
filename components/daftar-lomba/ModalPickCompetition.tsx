'use client'
import React, { useState, useEffect } from 'react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

interface ModalPickCompetitionProps {
  isOpen: boolean
  onClose: () => void
  athlete: { id: string; full_name: string; gender: 'MALE' | 'FEMALE' } | null
  onSuccess: () => void
}

interface SwimmingCategory {
  id: string
  name: string
  stroke: string
  distance_meters: number
  registration_fee: number
}

export default function ModalPickCompetition({ 
  isOpen, onClose, athlete, onSuccess
}: ModalPickCompetitionProps) {
  
  const [submitting, setSubmitting] = useState(false)
  const [categories, setCategories] = useState<SwimmingCategory[]>([])
  const [selectedRows, setSelectedRows] = useState<{ categoryId: string; seedTime: string }[]>([
    { categoryId: '', seedTime: '00:00:00:00' } // Baris pertama default
  ])

  useEffect(() => {
    if (isOpen && athlete) {
      const fetchCategories = async () => {
        try {
          const res = await fetchWithAuth(`/api/registrations?gender=${athlete.gender}`)
          if (res.ok) {
            const result = await res.json()
            setCategories(result.data || [])
          }
        } catch (err) {
          console.error('Gagal memuat kategori:', err)
        }
      }
      fetchCategories()
      // Reset pilihan setiap kali ganti atlet
      setSelectedRows([{ categoryId: '', seedTime: '00:00:00:00' }])
    }
  }, [isOpen, athlete])

  // 💡 Mengubah data struktural penampung dari angka mentah [1] menjadi array of object
  const [competitions, setCompetitions] = useState<{ categoryId: string }[]>([
    { categoryId: '' }
  ]);

  if (!isOpen || !athlete) return null

  // 💡 Fungsi pemicu tombol "+ Tambah Nomor" (Maksimal 10)
  const handleAddCompetition = () => {
    if (competitions.length >= 10) {
      alert('Batas maksimal pendaftaran atlet adalah 10 nomor lomba!')
      return
    }
    setCompetitions([...competitions, { categoryId: '' }])
  }

  // 2. Fungsi Menambah Baris Baru (Mendukung pemilihan lebih dari 1 nomor lomba)
  const handleAddRow = () => {
    setSelectedRows([...selectedRows, { categoryId: '', seedTime: '00:00:00:00' }])
  }

  // 3. Fungsi Mengubah Input Dropdown atau SeedTime per baris tertentu
  const handleRowChange = (index: number, field: 'categoryId' | 'seedTime', value: string) => {
    const updated = [...selectedRows]
    updated[index][field] = value
    setSelectedRows(updated)
  }

  // 💡 Fungsi pembaruan state saat dropdown di baris spesifik diubah
  const handleCategoryChange = (index: number, value: string) => {
    const updated = [...competitions]
    updated[index].categoryId = value
    setCompetitions(updated)
  }

  // 💡 Pengiriman Data Gabungan ke API Route massal
  const handleSubmit = async () => {
    // Validasi: pastikan tidak ada baris yang kategori ID-nya kosong
    const validRows = selectedRows.filter(row => row.categoryId !== '')
    if (validRows.length === 0) {
      alert('Silakan pilih minimal 1 nomor lomba terlebih dahulu!')
      return
    }

    setSubmitting(true)
    try {
      const categoryIds = validRows.map(r => r.categoryId)
      // Satukan seed_time menjadi bentuk Object/Map { [id_kategori]: "00:12:34" }
      const seedTimes: Record<string, string> = {}
      validRows.forEach(r => {
        seedTimes[r.categoryId] = r.seedTime
      })

      const res = await fetchWithAuth('/api/registrations', {
        method: 'POST',
        body: JSON.stringify({
          athlete_id: athlete.id,
          category_ids: categoryIds,
          seed_times: seedTimes
        })
      })

      if (!res.ok) throw new Error('Gagal menyimpan pendaftaran lomba')

      alert('Nomor lomba berhasil didaftarkan!')
      onSuccess() // Memicu re-fetch tabel daftar peserta di halaman utama
      onClose()
    } catch (err: any) {
      alert(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      
      <div className="bg-white w-full max-w-[480px] max-h-[90vh] flex flex-col rounded-3xl p-7 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between mb-5 shrink-0">
          <h3 className="text-base font-bold text-[#124747]">Pilih Nomor Lomba Individu</h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 text-lg font-bold p-1 cursor-pointer transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex flex-col gap-y-5 overflow-y-auto pr-2 custom-scrollbar flex-1 pb-4">
          
          {/* Data Atlet (Read Only) */}
          <div className="flex flex-col gap-y-3.5">
            <div className="flex flex-col gap-y-1.5">
              <label className="text-[11px] font-bold text-[#124747]">Nama Lengkap</label>
              <input 
                type="text" 
                value={athlete.full_name} 
                readOnly 
                className="w-full bg-input/20 text-input-gray text-xs font-normal px-4 py-3 rounded-md border border-transparent outline-none cursor-not-allowed"
              />
            </div>

            <div className="flex flex-col gap-y-1.5">
              <label className="text-[11px] font-bold text-[#124747]">Jenis Kelamin</label>
              <input 
                type="text" 
                value={athlete.gender === 'FEMALE' ? 'Putri' : 'Putra'} 
                readOnly 
                className="w-full bg-input/20 text-input-gray text-xs font-normal px-4 py-3 rounded-md border border-transparent outline-none cursor-not-allowed"
              />
            </div>
          </div>

          {/* Dynamic Form Pilihan Nomor Lomba */}
          {selectedRows.map((row, index) => (
            <div key={index} className="bg-hijau-muda border border-[#E6F3F3] rounded-2xl p-4 flex flex-col gap-y-3">
              <h4 className="text-xs font-bold text-[#124747]">
                Nomor Lomba Ke-{index + 1} <span className="text-red-500">*</span>
              </h4>
              
              <div className="flex gap-x-3 items-end">
                {/* Dropdown Pilihan */}
                <div className="flex-1 flex flex-col gap-y-1.5">
                  <span className="text-[10px] font-medium text-gray-400">Pilih Nomor Lomba</span>
                  <select 
                      value={row.categoryId} 
                      onChange={(e) => handleRowChange(index, 'categoryId', e.target.value)}
                      className="w-full bg-white border border-gray-200 text-gray-700 rounded-lg p-2 text-xs focus:outline-none focus:border-[#198182]"
                    >
                      <option value="">-- Pilihan Nomor Lomba --</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.distance_meters}m {cat.stroke} ({cat.name})
                        </option>
                      ))}
                    </select>
                </div>

                {/* Input Kotak Seed Time (Komponen Visual Statis) */}
                <div>
                    <label className="text-[10px] font-bold text-gray-400 block mb-1">Input Seed Time (J:M:D:R)</label>
                    <input 
                      type="text" 
                      placeholder="00:00:00:00" 
                      value={row.seedTime}
                      onChange={(e) => handleRowChange(index, 'seedTime', e.target.value)}
                      className="w-full bg-white border border-gray-200 text-gray-700 rounded-lg p-2 text-xs tracking-widest text-center font-mono focus:outline-none focus:border-[#198182]" 
                    />
                  </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tombol Aksi Bawah */}
        <div className="flex items-center gap-x-3 mt-3 shrink-0 pt-2">
          <button 
            type="button"
            onClick={handleAddRow}
            className="flex-1 border border-[#198182] text-[#198182] font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-x-2 transition-all active:scale-98 cursor-pointer bg-white hover:bg-[#E6F3F3]/30"
          >
            <span className="text-sm font-black">+</span> Tambah Nomor
          </button>
          
          <button 
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="flex-1 bg-[#198182] hover:bg-[#124747] disabled:bg-gray-300 text-white font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-x-2 transition-all active:scale-98 shadow-sm cursor-pointer"
          >
            📄 {submitting ? 'Menyimpan...' : 'Daftarkan Nomor'}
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
        }
      `}} />
    </div>
  )
}