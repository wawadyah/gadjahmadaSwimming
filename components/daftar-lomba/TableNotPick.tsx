'use client'
import React, { useState, useEffect, useCallback } from 'react'
import ModalPickCompetition from './ModalPickCompetition'
import ModalRiviewRegistration from './ModalRiviewRegistration'
import ModalPaymentPage from './ModalPaymentPage'
import ModalSuccessPayment from './ModalSuccessPayment'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

interface AthleteData {
  id: string
  full_name: string
  institution: string
  gender: 'MALE' | 'FEMALE'
  registrations: any[]
}

function TableNotPick() {
  const [athletes, setAthletes] = useState<AthleteData[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [selectedAthlete, setSelectedAthlete] = useState<AthleteData | null>(null)

  // State Pengendali Visibilitas Alur Modal
  const [isLombaOpen, setIsLombaOpen] = useState(false)
  const [isRiviewOpen, setIsRiviewOpen] = useState(false)
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [isSuksesOpen, setIsSuksesOpen] = useState(false)

  // 1. Fungsi Ambil Data dari Server (Dibungkus useCallback agar bisa direferensikan ke dalam Modal)
  const fetchNotPickedAthletes = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetchWithAuth('/api/athletes?status=PENDING', { method: 'GET' })
      if (!res.ok) throw new Error('Gagal mengambil data peserta')
      const result = await res.json()
      setAthletes(result.data || [])
    } catch (error) {
      console.error('Error fetching table not pick:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchNotPickedAthletes()
  }, [fetchNotPickedAthletes])

  // 2. Helper Membuat Inisial Nama Bulat
  const getInitial = (name: string) => {
    return name ? name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() : '??'
  }

  return (
    <div className="w-full bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4">
      
      {/* Header Tabel */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-900">
          Daftar Atlet <span className="text-[#E63946]">Belum</span> Memilih Nomor Lomba
        </h3>
        
        <button className="bg-[#FCE8E6] hover:bg-[#FAD2CD] text-[#E63946] text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-x-2 transition-colors cursor-pointer">
          {athletes.length} Pendaftaran Belum Lengkap! <span className="text-sm">›</span>
        </button>
      </div>

      {/* Kontainer Tabel */}
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#E6F3F3]/50 text-[#198182] text-xs font-bold border-b border-gray-100">
              <th className="py-3 px-4 rounded-l-xl w-12 text-center">No.</th>
              <th className="py-3 px-4 w-[35%]">Nama Atlet</th>
              <th className="py-3 px-4 w-28">Nomor ID</th>
              <th className="py-3 px-4 w-24">Kategori</th>
              <th className="py-3 px-4 text-center">Status</th>
              <th className="py-3 px-4 rounded-r-xl text-center w-44">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100/70">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-xs text-gray-400 font-medium">Memuat data atlet dari server...</td>
              </tr>
            ) : athletes.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-xs text-gray-400 font-medium">Semua atlet sudah memilih nomor lomba.</td>
              </tr>
            ) : (
              athletes.map((atlet, index) => {
                const hasChosenLomba = atlet.registrations && atlet.registrations.length > 0
                
                const statusText = hasChosenLomba 
                  ? 'Pembayaran nomor lomba sedang diverifikasi' 
                  : 'Belum memilih nomor lomba'
                
                const statusColor = hasChosenLomba 
                  ? 'bg-[#FFF3CD] text-[#F39C12]' 
                  : 'bg-[#FCE8E6] text-[#E63946]'

                return (
                  <tr key={atlet.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-4 text-sm font-bold text-gray-900 text-center">{index + 1}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-x-3">
                        <div className="w-9 h-9 bg-[#E6F3F3] text-[#198182] font-bold text-xs rounded-full flex items-center justify-center flex-shrink-0">
                          {getInitial(atlet.full_name)}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-gray-900">{atlet.full_name}</span>
                          <span className="text-[10px] font-medium text-gray-400 mt-0.5">{atlet.institution}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-xs font-bold text-gray-900">
                      {atlet.id.substring(0, 5).toUpperCase()}
                    </td>
                    <td className="py-4 px-4 text-xs font-medium text-gray-600">
                      {atlet.gender === 'MALE' ? 'Putra' : 'Putri'}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md ${statusColor}`}>
                        {statusText}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => {
                          setSelectedAthlete(atlet)
                          if (!hasChosenLomba) {
                            setIsLombaOpen(true)
                          } else {
                            setIsRiviewOpen(true)
                          }
                        }}
                        className={`text-[11px] font-bold px-4 py-2 rounded-lg text-white w-full max-w-[170px] flex items-center justify-center gap-x-1 transition-colors cursor-pointer ${!hasChosenLomba ? 'bg-[#198182] hover:bg-[#124747]' : 'bg-[#1E6B6C] hover:bg-[#124747]'}`}
                      >
                        {!hasChosenLomba ? 'Pilih Nomor Lomba' : 'Tinjau Ulang Pmbyrn'} <span>→</span>
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <button className="text-xs font-bold text-[#198182] text-left mt-1 hover:underline cursor-pointer w-fit">
        Lihat semua {athletes.length} atlet <span>▼</span>
      </button>
    
      {/* ================= MODAL ALUR PENDAFTARAN & PEMBAYARAN ================= */}
      <ModalPickCompetition 
        isOpen={isLombaOpen} 
        onClose={() => setIsLombaOpen(false)} 
        athlete={selectedAthlete}
        onSuccess={fetchNotPickedAthletes} // 💡 SINKRON: Berhasil isi langsung segarkan tabel utama
      />

      <ModalRiviewRegistration
        isOpen={isRiviewOpen}
        onClose={() => setIsRiviewOpen(false)}
        athleteId={selectedAthlete?.id}
        onConfirmPay={() => {
          setIsRiviewOpen(false)
          setIsPaymentOpen(true)
        }}
      />

      <ModalPaymentPage 
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        athleteId={selectedAthlete?.id}
        onVerifySuccess={() => {
          setIsPaymentOpen(false)   
          setIsSuksesOpen(true)      
          fetchNotPickedAthletes() // Segarkan tabel kembali pasca bayar
        }}
      />

      <ModalSuccessPayment 
        isOpen={isSuksesOpen}
        onClose={() => setIsSuksesOpen(false)}
      />
    </div>
  )
}

export default TableNotPick