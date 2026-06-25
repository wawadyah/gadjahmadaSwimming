'use client'
import React, { useState } from 'react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

interface ModalPickCompetitionProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: () => void;
  athleteId?: string;
  athleteName?: string;
  gender?: string;
}

export default function ModalPickCompetition({ 
  isOpen, 
  onClose, 
  onSubmit,
  athleteId,
  athleteName, 
  gender 
}: ModalPickCompetitionProps) {
  
  const [submitting, setSubmitting] = useState(false)

  // 💡 Mengubah data struktural penampung dari angka mentah [1] menjadi array of object
  const [competitions, setCompetitions] = useState<{ categoryId: string }[]>([
    { categoryId: '' }
  ]);

  if (!isOpen) return null;

  // 💡 Fungsi pemicu tombol "+ Tambah Nomor" (Maksimal 10)
  const handleAddCompetition = () => {
    if (competitions.length >= 10) {
      alert('Batas maksimal pendaftaran atlet adalah 10 nomor lomba!')
      return
    }
    setCompetitions([...competitions, { categoryId: '' }])
  }

  // 💡 Fungsi pembaruan state saat dropdown di baris spesifik diubah
  const handleCategoryChange = (index: number, value: string) => {
    const updated = [...competitions]
    updated[index].categoryId = value
    setCompetitions(updated)
  }

  // 💡 Pengiriman Data Gabungan ke API Route massal
  const handleRegisterCompetition = async () => {
    // Ambil semua categoryId dan bersihkan jika ada baris kosong
    const categoryIds = competitions.map(c => c.categoryId).filter(id => id !== '')

    if (categoryIds.length === 0) {
      alert('Mohon pilih minimal satu nomor lomba terlebih dahulu!')
      return
    }

    if (categoryIds.length !== competitions.length) {
      alert('Mohon lengkapi atau pilih nomor lomba pada baris yang kosong!')
      return
    }

    try {
      setSubmitting(true)
      
      const payload = {
        athlete_id: athleteId,
        categories: categoryIds, // 💡 Dikirimkan berupa Array string [] sesuai API terbaru kita
        bib_number: "" 
      }

      const res = await fetchWithAuth('/api/registrations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.message || 'Gagal mendaftarkan nomor lomba')
      }

      alert('Seluruh nomor lomba berhasil didaftarkan!')
      if (onSubmit) onSubmit() // Pindah ke tahapan berikutnya / review bayar
    } catch (error: any) {
      alert(`Gagal: ${error.message}`)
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
                value={athleteName} 
                readOnly 
                className="w-full bg-input/20 text-input-gray text-xs font-normal px-4 py-3 rounded-md border border-transparent outline-none cursor-not-allowed"
              />
            </div>

            <div className="flex flex-col gap-y-1.5">
              <label className="text-[11px] font-bold text-[#124747]">Jenis Kelamin</label>
              <input 
                type="text" 
                value={gender} 
                readOnly 
                className="w-full bg-input/20 text-input-gray text-xs font-normal px-4 py-3 rounded-md border border-transparent outline-none cursor-not-allowed"
              />
            </div>
          </div>

          {/* Dynamic Form Pilihan Nomor Lomba */}
          {competitions.map((comp, index) => (
            <div key={index} className="bg-hijau-muda border border-[#E6F3F3] rounded-2xl p-4 flex flex-col gap-y-3">
              <h4 className="text-xs font-bold text-[#124747]">
                Nomor Lomba Ke-{index + 1} <span className="text-red-500">*</span>
              </h4>
              
              <div className="flex gap-x-3 items-end">
                {/* Dropdown Pilihan */}
                <div className="flex-1 flex flex-col gap-y-1.5">
                  <span className="text-[10px] font-medium text-gray-400">Pilih Nomor Lomba</span>
                  <select 
                    value={comp.categoryId}
                    onChange={(e) => handleCategoryChange(index, e.target.value)}
                    className="w-full bg-white border border-gray-100 rounded-xl px-3 h-[60px] text-xs font-medium text-gray-700 focus:outline-none focus:border-[#198182] transition-colors shadow-2xs"
                  >
                    <option value="">Pilihan Nomor Lomba</option>
                    {/* Ganti value di bawah ini menggunakan UUID / ID kategori asli dari database Anda */}
                    <option value="id_kategori_gaya_bebas_50m">Gaya Bebas 50m</option>
                    <option value="id_kategori_gaya_dada_100m">Gaya Dada 100m</option>
                  </select>
                </div>

                {/* Input Kotak Seed Time (Komponen Visual Statis) */}
                <div className="shrink-0 flex flex-col gap-y-1.5">
                  <span className="text-[10px] font-medium text-gray-400">Input Seed Time</span>
                  <div className="flex items-center justify-between w-[175px] h-[60px] px-2.5 bg-white border border-gray-100 rounded-xl shadow-2xs">
                    <input type="text" maxLength={1} placeholder="0" className="w-5 h-7 bg-[#E6F3F3]/50 text-center text-xs font-bold text-blue-gsc rounded-md outline-none" />
                    <input type="text" maxLength={1} placeholder="0" className="w-5 h-7 bg-[#E6F3F3]/50 text-center text-xs font-bold text-blue-gsc rounded-md outline-none" />
                    <span className="text-xs font-bold text-[#198182]">:</span>
                    <input type="text" maxLength={1} placeholder="0" className="w-5 h-7 bg-[#E6F3F3]/50 text-center text-xs font-bold text-blue-gsc rounded-md outline-none" />
                    <input type="text" maxLength={1} placeholder="0" className="w-5 h-7 bg-[#E6F3F3]/50 text-center text-xs font-bold text-blue-gsc rounded-md outline-none" />
                    <span className="text-xs font-bold text-[#198182]">:</span>
                    <input type="text" maxLength={1} placeholder="0" className="w-5 h-7 bg-[#E6F3F3]/50 text-center text-xs font-bold text-blue-gsc rounded-md outline-none" />
                    <input type="text" maxLength={1} placeholder="0" className="w-5 h-7 bg-[#E6F3F3]/50 text-center text-xs font-bold text-blue-gsc rounded-md outline-none" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tombol Aksi Bawah */}
        <div className="flex items-center gap-x-3 mt-3 shrink-0 pt-2">
          <button 
            type="button"
            onClick={handleAddCompetition}
            className="flex-1 border border-[#198182] text-[#198182] font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-x-2 transition-all active:scale-98 cursor-pointer bg-white hover:bg-[#E6F3F3]/30"
          >
            <span className="text-sm font-black">+</span> Tambah Nomor
          </button>
          
          <button 
            type="button"
            disabled={submitting}
            onClick={handleRegisterCompetition}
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