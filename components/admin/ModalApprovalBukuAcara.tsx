'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

interface ModalApprovalBukuAcaraProps {
  isOpen: boolean
  onClose: () => void
  onApproved?: () => void // callback untuk refresh tabel setelah approve
  lombaData: {
    id: string
    nomor: string
    kategoriGender: string
    isCurated?: boolean // status apakah sudah di-approve
  } | null
}

interface AthleteResult {
  id: string
  lane_number: number
  athlete_name: string
  athlete_id: string
  institution: string
  institution_type: string // 'SMA' | 'Perguruan Tinggi' / etc
  gender: string
  age: number
  student_id: string
  bib_number?: string
  seed_time?: string | null
  finish_time?: string | null
  finish_position?: number | null
  is_disqualified: boolean
}

interface HeatDetail {
  id: string
  heat_number: number
  status: string
  scheduled_at?: string | null
  assigned_referee?: { id: string; name: string } | null
  results: AthleteResult[]
}

interface RegistrationItem {
  id: string
  bib_number?: string | null
  athlete_name: string
  athlete_id: string
  institution: string
  institution_type: string
  gender: string
  age: number
  student_id: string
}

export default function ModalApprovalBukuAcara({
  isOpen,
  onClose,
  onApproved,
  lombaData,
}: ModalApprovalBukuAcaraProps) {
  const [heats, setHeats] = useState<HeatDetail[]>([])
  const [registrations, setRegistrations] = useState<RegistrationItem[]>([])
  const [currentHeatIndex, setCurrentHeatIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [isApproving, setIsApproving] = useState(false)
  const [totalRegistrations, setTotalRegistrations] = useState(0)
  const [activeTab, setActiveTab] = useState<'heat' | 'peserta'>('heat')
  // Track apakah sudah di-approve di session ini (atau dari props)
  const [isApproved, setIsApproved] = useState(false)

  const fetchDetails = useCallback(async () => {
    if (!lombaData?.id) return
    try {
      setIsLoading(true)
      const res = await fetchWithAuth(
        `/api/admin/buku-acara/category/${lombaData.id}`,
        { method: 'GET' }
      )
      if (!res.ok) throw new Error('Gagal mengambil data')
      const result = await res.json()
      setHeats(result.data || [])
      setRegistrations(result.registrations || [])
      setTotalRegistrations(result.totalRegistrations || 0)
      setCurrentHeatIndex(0)
    } catch (error) {
      console.error('Error fetch heat details:', error)
    } finally {
      setIsLoading(false)
    }
  }, [lombaData?.id])

  useEffect(() => {
    if (isOpen) {
      fetchDetails()
      setActiveTab('heat')
      // Sync status is_curated dari props
      setIsApproved(lombaData?.isCurated ?? false)
    }
  }, [isOpen, fetchDetails, lombaData?.isCurated])

  const handleApprove = async () => {
    if (!lombaData?.id || isApproved) return
    try {
      setIsApproving(true)
      const res = await fetchWithAuth(
        `/api/admin/buku-acara/category/${lombaData.id}/approve`,
        { method: 'POST' }
      )
      if (res.ok) {
        setIsApproved(true)
        onApproved?.() // trigger refresh tabel di halaman parent
        // Tutup modal setelah jeda singkat supaya user lihat perubahan
        setTimeout(() => onClose(), 800)
      } else {
        const err = await res.json()
        alert(err.message || 'Gagal menyetujui buku acara.')
      }
    } catch (error) {
      console.error('Error approve:', error)
      alert('Terjadi kesalahan saat menyetujui.')
    } finally {
      setIsApproving(false)
    }
  }

  if (!isOpen) return null

  const currentHeat = heats[currentHeatIndex]

  /**
   * Urutan lintasan: atlet dengan seed time TERBAIK (tercepat) ditempatkan
   * di tengah. Untuk 8 lintasan: urutan dari tengah keluar adalah 4,5,3,6,2,7,1,8.
   * Data sudah diurutkan dari API berdasarkan lane_number.
   */
  const sortedResults = currentHeat?.results
    ? [...currentHeat.results].sort((a, b) => a.lane_number - b.lane_number)
    : []

  const getHeatStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      SCHEDULED: 'bg-gray-100 text-gray-600',
      ON_GOING: 'bg-[#FFF9E6] text-[#F39C12]',
      FINISHED: 'bg-[#E8F8F0] text-[#2ECC71]',
    }
    return map[status] || 'bg-gray-100 text-gray-600'
  }

  /**
   * Highlight lintasan tengah (lane 4 untuk 8 peserta) sebagai posisi terkuat
   */
  const isCenterLane = (laneNumber: number, totalLanes: number) => {
    const center = Math.ceil(totalLanes / 2)
    return laneNumber === center
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-[860px] rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="bg-[#124747] px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-x-4">
            <h2 className="text-white font-extrabold text-base">
              {lombaData?.nomor || '—'}
            </h2>
            <span className="text-white/70 font-medium text-sm border-l border-white/30 pl-4">
              {lombaData?.kategoriGender}
            </span>
          </div>
          <div className="flex items-center gap-x-3">
            {isApproved && (
              <span className="bg-[#2ECC71]/20 text-[#2ECC71] text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-x-1">
                <Icon icon="mdi:check-circle" className="text-sm" />
                Sudah Diverifikasi
              </span>
            )}
            <span className="text-white/60 text-xs">
              {totalRegistrations} peserta terdaftar
            </span>
            <button onClick={onClose}
              className="text-white/60 hover:text-white transition-colors cursor-pointer">
              <Icon icon="mdi:close" className="text-xl" />
            </button>
          </div>
        </div>

        {/* Sub Header + Tabs */}
        <div className="bg-[#E8F8F0] px-6 py-2 border-b border-[#D1F2DF] flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-x-4">
            <button onClick={() => setActiveTab('heat')}
              className={`text-xs font-bold py-1 px-3 rounded-lg transition-all cursor-pointer ${
                activeTab === 'heat'
                  ? 'bg-[#198182] text-white'
                  : 'text-[#198182] hover:bg-[#198182]/10'
              }`}>
              Heat & Lintasan
              {heats.length > 0 && (
                <span className="ml-1.5 text-[9px]">({heats.length} heat)</span>
              )}
            </button>
            <button onClick={() => setActiveTab('peserta')}
              className={`text-xs font-bold py-1 px-3 rounded-lg transition-all cursor-pointer ${
                activeTab === 'peserta'
                  ? 'bg-[#198182] text-white'
                  : 'text-[#198182] hover:bg-[#198182]/10'
              }`}>
              Semua Peserta
              {totalRegistrations > 0 && (
                <span className="ml-1.5 text-[9px]">({totalRegistrations})</span>
              )}
            </button>
          </div>

          {activeTab === 'heat' && currentHeat && (
            <div className="flex items-center gap-x-2">
              <span className="text-[#198182] font-bold text-xs">
                Heat {currentHeat.heat_number} dari {heats.length}
              </span>
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${getHeatStatusBadge(currentHeat.status)}`}>
                {currentHeat.status}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="py-16 text-center text-xs text-gray-400">
              Memuat data lintasan...
            </div>
          ) : activeTab === 'heat' ? (

            // ─── TAB HEAT ───
            heats.length === 0 ? (
              <div className="py-16 text-center flex flex-col items-center gap-y-3">
                <Icon icon="mdi:calendar-blank-outline" className="text-gray-200 text-5xl" />
                <p className="text-xs text-gray-400 font-medium">Buku acara belum di-generate.</p>
                <p className="text-[10px] text-gray-300">Klik "Generate Buku Acara" terlebih dahulu.</p>
              </div>
            ) : (
              <table className="w-full text-center border-collapse">
                <thead className="sticky top-0 bg-white shadow-sm z-10">
                  <tr className="text-[11px] font-bold text-gray-700 border-b border-gray-100">
                    <th className="py-3 px-4 w-16">Lintasan</th>
                    <th className="py-3 px-4 text-left">Nama Atlet</th>
                    <th className="py-3 px-4">BIB</th>
                    <th className="py-3 px-4">Institusi</th>
                    <th className="py-3 px-4">Jenjang</th>
                    <th className="py-3 px-4">Umur</th>
                    <th className="py-3 px-4">Seed Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {sortedResults.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-xs text-gray-400">
                        Belum ada atlet yang di-assign ke heat ini.
                      </td>
                    </tr>
                  ) : (
                    sortedResults.map((row, idx) => {
                      const isCenter = isCenterLane(row.lane_number, sortedResults.length)
                      return (
                        <tr key={idx}
                          className={`transition-colors ${
                            isCenter
                              ? 'bg-[#FFF9E6]/60 hover:bg-[#FFF9E6]'
                              : 'hover:bg-gray-50/70'
                          }`}>
                          <td className="py-4 px-4">
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center mx-auto text-[11px] font-extrabold ${
                              isCenter
                                ? 'bg-[#F39C12]/20 text-[#F39C12]'
                                : 'bg-[#E6F3F3] text-[#198182]'
                            }`}>
                              {row.lane_number}
                            </div>
                          </td>
                          <td className="py-4 px-4 text-left">
                            <p className="text-xs font-bold text-gray-800">{row.athlete_name}</p>
                            <p className="text-[9px] text-gray-400">{row.student_id}</p>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-[10px] font-bold text-[#198182] bg-[#E6F3F3] px-2 py-0.5 rounded-md">
                              {row.bib_number || '—'}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-[11px] font-medium text-gray-500 max-w-[140px]">
                            <span className="block truncate">{row.institution}</span>
                          </td>
                          <td className="py-4 px-4">
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              row.institution_type === 'SMA'
                                ? 'bg-purple-50 text-purple-600'
                                : 'bg-blue-50 text-blue-600'
                            }`}>
                              {row.institution_type || '—'}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-[11px] font-medium text-gray-600">
                            {row.age ? `${row.age} th` : '—'}
                          </td>
                          <td className="py-4 px-4 text-[11px] font-extrabold text-gray-800 font-mono">
                            {row.seed_time || '—'}
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            )

          ) : (

            // ─── TAB SEMUA PESERTA ───
            registrations.length === 0 ? (
              <div className="py-16 text-center flex flex-col items-center gap-y-3">
                <Icon icon="mdi:account-off-outline" className="text-gray-200 text-5xl" />
                <p className="text-xs text-gray-400 font-medium">Belum ada peserta yang terdaftar di nomor lomba ini.</p>
              </div>
            ) : (
              <table className="w-full text-center border-collapse">
                <thead className="sticky top-0 bg-white shadow-sm z-10">
                  <tr className="text-[11px] font-bold text-gray-700 border-b border-gray-100">
                    <th className="py-3 px-4 w-10 text-center">No.</th>
                    <th className="py-3 px-4 text-left">Nama Atlet</th>
                    <th className="py-3 px-4">BIB</th>
                    <th className="py-3 px-4">Institusi</th>
                    <th className="py-3 px-4">Jenjang</th>
                    <th className="py-3 px-4">Umur</th>
                    <th className="py-3 px-4">Kategori</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {registrations.map((reg, idx) => (
                    <tr key={reg.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="py-4 px-4 text-xs font-bold text-gray-400">{idx + 1}</td>
                      <td className="py-4 px-4 text-left">
                        <div className="flex items-center gap-x-2.5">
                          <div className="w-7 h-7 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-[10px] font-black flex-shrink-0">
                            {reg.athlete_name.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-gray-800">{reg.athlete_name}</p>
                            <p className="text-[9px] text-gray-400">{reg.student_id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-[10px] font-bold text-[#198182] bg-[#E6F3F3] px-2 py-0.5 rounded-md">
                          {reg.bib_number || '—'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-[11px] text-gray-500 max-w-[140px]">
                        <span className="block truncate">{reg.institution}</span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          reg.institution_type === 'SMA'
                            ? 'bg-purple-50 text-purple-600'
                            : 'bg-blue-50 text-blue-600'
                        }`}>
                          {reg.institution_type || '—'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-[11px] text-gray-600">
                        {reg.age ? `${reg.age} th` : '—'}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          reg.gender === 'MALE'
                            ? 'bg-blue-50 text-blue-600'
                            : 'bg-pink-50 text-pink-600'
                        }`}>
                          {reg.gender === 'MALE' ? 'Putra' : 'Putri'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}
        </div>

        {/* Footer — hanya Tutup + Verifikasi Lintasan (tanpa "Masih Ada Kesalahan") */}
        <div className="bg-white border-t border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">

          {/* Nav heat prev */}
          {activeTab === 'heat' ? (
            <button
              disabled={currentHeatIndex === 0 || heats.length === 0}
              onClick={() => setCurrentHeatIndex(prev => prev - 1)}
              className={`w-10 h-10 rounded-full flex items-center justify-center text-xl transition-colors ${
                currentHeatIndex === 0 || heats.length === 0
                  ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                  : 'bg-[#198182] hover:bg-[#124747] text-white cursor-pointer'
              }`}>
              <Icon icon="mdi:chevron-left" />
            </button>
          ) : <div className="w-10" />}

          <div className="flex items-center gap-x-3">
            <button onClick={onClose}
              className="border border-gray-300 text-gray-600 hover:bg-gray-50 text-xs font-bold px-5 py-2.5 rounded-xl transition-colors cursor-pointer">
              Tutup
            </button>

            {/* Tombol Verifikasi — disable setelah di-approve */}
            <button
              onClick={handleApprove}
              disabled={isApproved || isApproving || heats.length === 0}
              className={`text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-x-2 transition-all ${
                isApproved
                  ? 'border border-[#2ECC71]/40 text-[#2ECC71]/50 bg-[#E8F8F0]/40 cursor-not-allowed'
                  : isApproving
                    ? 'border border-[#2ECC71] text-[#2ECC71] bg-[#E8F8F0] cursor-wait opacity-70'
                    : heats.length === 0
                      ? 'border border-gray-200 text-gray-400 cursor-not-allowed'
                      : 'border border-[#2ECC71] text-[#2ECC71] hover:bg-[#E8F8F0] cursor-pointer'
              }`}>
              {isApproved ? (
                <>
                  <Icon icon="mdi:check-circle" className="text-base" />
                  Sudah Diverifikasi
                </>
              ) : isApproving ? (
                <>
                  <Icon icon="mdi:loading" className="text-base animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  Verifikasi Lintasan
                  <Icon icon="mdi:check" className="text-base" />
                </>
              )}
            </button>
          </div>

          {/* Nav heat next */}
          {activeTab === 'heat' ? (
            <button
              disabled={currentHeatIndex >= heats.length - 1 || heats.length === 0}
              onClick={() => setCurrentHeatIndex(prev => prev + 1)}
              className={`w-10 h-10 rounded-full flex items-center justify-center text-xl transition-colors ${
                currentHeatIndex >= heats.length - 1 || heats.length === 0
                  ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                  : 'bg-[#198182] hover:bg-[#124747] text-white cursor-pointer'
              }`}>
              <Icon icon="mdi:chevron-right" />
            </button>
          ) : <div className="w-10" />}
        </div>
      </div>
    </div>
  )
}
