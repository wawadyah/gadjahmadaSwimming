'use client'

import React, { useState, useEffect, useCallback } from 'react'
import ModalPickCompetition from './ModalPickCompetition'
import ModalRiviewRegistration from './ModalRiviewRegistration'
import ModalSuccessPayment from './ModalSuccessPayment'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { Icon } from '@iconify/react'

interface AthleteData {
  id: string
  full_name: string
  institution: string
  institution_type: string
  gender: 'MALE' | 'FEMALE'
  registrations: any[]
}

const ROWS_PER_PAGE = 5

interface TableNotPickProps {
  onOpenSummary?: () => void
}

function TableNotPick({ onOpenSummary }: TableNotPickProps = {}) {
  const [athletes, setAthletes]         = useState<AthleteData[]>([])
  const [loading, setLoading]           = useState(true)
  const [currentPage, setCurrentPage]   = useState(1)
  const [selectedAthlete, setSelectedAthlete] = useState<AthleteData | null>(null)

  const [isLombaOpen, setIsLombaOpen]   = useState(false)
  const [isRiviewOpen, setIsRiviewOpen] = useState(false)
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [isSuksesOpen, setIsSuksesOpen] = useState(false)

  const fetchNotPickedAthletes = useCallback(async () => {
    try {
      setLoading(true)
      // Ambil seluruh atlet (termasuk yang PENDING)
      const res = await fetchWithAuth('/api/athletes?limit=1000', { method: 'GET' })
      if (!res.ok) throw new Error('Gagal mengambil data peserta')
      const result = await res.json()
      const allAthletes = result.data || []
      
      // Tampilkan seluruh atlet (baik yang belum memilih maupun sudah)
      setAthletes(allAthletes)
      setCurrentPage(1)
    } catch (error) {
      console.error('Error fetching table not pick:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchNotPickedAthletes() }, [fetchNotPickedAthletes])

  const getInitial = (name: string) =>
    name ? name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() : '??'

  // ── Fungsi Helper Deteksi Kategori Institusi Atlet ─────────────────────────
  const getInstitutionCategory = (institutionName: string): 'SMA' | 'PERGURUAN TINGGI' => {
    const nameUpper = (institutionName || '').toUpperCase()
    if (
      nameUpper.includes('UNIVERSITAS') || 
      nameUpper.includes('INSTITUT') || 
      nameUpper.includes('POLITEKNIK') || 
      nameUpper.includes('PERGURUAN TINGGI') ||
      nameUpper.includes('STMIK') ||
      nameUpper.includes('STIE')
    ) {
      return 'PERGURUAN TINGGI'
    }
    // Default fallback jika tidak mengandung kata kunci universitas adalah SMA
    return 'SMA'
  }

  // ── Pagination ─────────────────────────────────────────────────────────────
  const totalPages   = Math.max(1, Math.ceil(athletes.length / ROWS_PER_PAGE))
  const startIdx     = (currentPage - 1) * ROWS_PER_PAGE
  const paginatedData = athletes.slice(startIdx, startIdx + ROWS_PER_PAGE)

  return (
    <div className="w-full drop-shadow-gsc bg-white rounded-2xl p-6 border border-gray-100 flex flex-col gap-y-4">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h3 className="text-sm font-bold text-gray-900">
          Status Pendaftaran & Pembayaran Atlet
        </h3>
        <button className="bg-[#E6F3F3] hover:bg-[#bce4e4] text-[#198182] text-xs font-bold px-4 py-2 rounded-xl flex items-center justify-between w-full md:w-auto gap-x-2 transition-colors cursor-pointer">
          <span>Total {athletes.length} Atlet Terdaftar</span> <span className="text-sm">›</span>
        </button>
      </div>

      {/* Tabel */}
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[800px] text-left border-collapse">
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
                <td colSpan={6} className="py-8 text-center text-xs text-gray-400 font-medium">
                  Memuat data atlet dari server...
                </td>
              </tr>
            ) : athletes.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-xs text-gray-400 font-medium">
                  Semua atlet sudah memilih nomor lomba.
                </td>
              </tr>
            ) : (
              paginatedData.map((atlet, index) => {
                const hasChosenLomba = atlet.registrations && atlet.registrations.length > 0
                
                // Cari status pembayaran terbaru/yang dominan
                const hasSuccess = atlet.registrations?.some((r: any) => r.payment?.status === 'SUCCESS')
                const hasPending = atlet.registrations?.some((r: any) => r.payment?.status === 'PENDING')
                const hasRejected = atlet.registrations?.some((r: any) => r.payment?.status === 'REJECTED')
                
                let statusText = 'Belum memilih nomor lomba'
                let statusColor = 'bg-[#FCE8E6] text-[#E63946]'
                let iconName = 'mdi:alert-circle'

                if (hasChosenLomba) {
                  if (hasSuccess) {
                    statusText = 'Pembayaran terverifikasi'
                    statusColor = 'bg-[#E8F8F0] text-[#2ECC71]'
                    iconName = 'mdi:check-circle'
                  } else if (hasPending) {
                    statusText = 'Sedang menunggu verifikasi pembayaran'
                    statusColor = 'bg-[#FFF3CD] text-[#F39C12]'
                    iconName = 'mdi:alert'
                  } else if (hasRejected) {
                    statusText = 'Pembayaran ditolak'
                    statusColor = 'bg-[#FCE8E6] text-[#E63946]'
                    iconName = 'mdi:close-circle'
                  } else {
                    statusText = 'Belum melakukan pembayaran'
                    statusColor = 'bg-[#FCE8E6] text-[#E63946]'
                    iconName = 'mdi:alert-circle'
                  }
                }

                return (
                  <tr key={atlet.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-4 text-sm font-bold text-gray-900 text-center">
                      {startIdx + index + 1}
                    </td>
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
                      <div className={`inline-flex items-center gap-x-1.5 px-3 py-1.5 rounded-md ${statusColor}`}>
                        <Icon icon={iconName} className="text-[14px]" />
                        <span className="text-[10px] font-bold">
                          {statusText}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => {
                          setSelectedAthlete(atlet)
                          if (hasChosenLomba) {
                            if (hasSuccess || hasPending || hasRejected) {
                              // Sudah bayar atau pending, alihkan ke ringkasan tinjauan
                              window.location.href = '/ringkasan-pembayaran'
                            } else {
                              // Belum bayar, buka pop-up keranjang pembayaran
                              onOpenSummary?.()
                            }
                          } else {
                            setIsLombaOpen(true)
                          }
                        }}
                        className="bg-[#124747] hover:bg-[#0a2e2e] text-white transition-all text-[11px] font-bold px-4 py-2.5 rounded-lg inline-flex items-center justify-center gap-x-2 cursor-pointer w-full max-w-[170px]"
                      >
                        {!hasChosenLomba ? 'Pilih Nomor Lomba' : 'Tinjau Ulang Pembayaran'} <span>→</span>
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── Footer: info + pagination ────────────────────────────────────────── */}
      {!loading && athletes.length > 0 && (
        <div className="flex items-center justify-between pt-1">
          <span className="text-[10px] text-gray-400 font-medium">
            Menampilkan {startIdx + 1}–{Math.min(startIdx + ROWS_PER_PAGE, athletes.length)} dari {athletes.length} atlet
          </span>

          <div className="flex items-center gap-x-1">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-[#E6F3F3] hover:border-[#198182] hover:text-[#198182] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Icon icon="mdi:chevron-left" className="text-base" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-7 h-7 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer
                  ${page === currentPage
                    ? 'bg-[#198182] border-[#198182] text-white'
                    : 'border-gray-200 text-gray-500 hover:bg-[#E6F3F3] hover:border-[#198182] hover:text-[#198182]'}`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-[#E6F3F3] hover:border-[#198182] hover:text-[#198182] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Icon icon="mdi:chevron-right" className="text-base" />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <ModalPickCompetition
        isOpen={isLombaOpen}
        onClose={() => setIsLombaOpen(false)}
        athlete={selectedAthlete}
        onSuccess={fetchNotPickedAthletes}
      />
      <ModalRiviewRegistration
        isOpen={isRiviewOpen}
        onClose={() => setIsRiviewOpen(false)}
        athleteId={selectedAthlete?.id}
        onConfirmPay={() => { setIsRiviewOpen(false); setIsPaymentOpen(true) }}
      />
      
      <ModalSuccessPayment
        isOpen={isSuksesOpen}
        onClose={() => setIsSuksesOpen(false)}
      />
    </div>
  )
}

export default TableNotPick