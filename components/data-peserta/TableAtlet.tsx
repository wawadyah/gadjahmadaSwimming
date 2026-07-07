'use client'

import Image from 'next/image'
import React, { useState } from 'react'

interface AthleteFromServer {
  id: string
  full_name: string
  gender: string
  institution: string
  status: 'PENDING' | 'VERIFIED' | 'REJECTED'
  documents?: any[]
  registrations?: any[]
}

interface TableAtletProps {
  data: AthleteFromServer[]
  isLoading: boolean
  onOpenDetail: (athlete: AthleteFromServer) => void
}

function TableAtlet({ data, isLoading, onOpenDetail }: TableAtletProps) {
  const [search, setSearch] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('Semua Status Dokumen')

  // 1. Filter Gabungan (Filter Status Dokumen & Fitur Pencarian Nama/Institusi)
  const filteredAthletes = data.filter((atlet) => {
    // A. Filter Dropdown Status Berkas
    if (statusFilter !== 'Semua Status Dokumen') {
      const mappedStatus = 
        statusFilter === 'Terverifikasi' ? 'VERIFIED' : 
        statusFilter === 'Ditinjau' ? 'PENDING' : 'REJECTED'
      if (atlet.status !== mappedStatus) return false
    }

    // B. Filter Input Pencarian (Dengan Proteksi Safe String)
    const query = search.toLowerCase().trim()
    if (!query) return true

    return (
      atlet.full_name?.toLowerCase().includes(query) ||
      atlet.institution?.toLowerCase().includes(query) ||
      atlet.id?.toLowerCase().includes(query)
    )
  })

  // Helper menentukan warna dan teks badge status dokumen
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'VERIFIED':
        return { text: 'Terverifikasi', color: 'bg-[#E8F8F0] text-[#2ECC71]', icon: '✓ ' }
      case 'REJECTED':
        return { text: 'Ditolak', color: 'bg-[#FCE8E6] text-[#E63946]', icon: '❌ ' }
      default:
        return { text: 'Ditinjau', color: 'bg-[#FFF3CD] text-[#F39C12]', icon: '⚠️ ' }
    }
  }

  // Helper membuat avatar inisial nama profil
  const getInitial = (name: string) => {
    return name ? name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() : '??'
  }

  return (
    <div className="w-full bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-6">
      
      {/* ================= BARIS FILTER & PENCARIAN ================= */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Sisi Kiri: Input Cari Nama */}
        <div className="relative flex-1 max-w-md">
          <Image 
            className="absolute top-1/2 left-4 -translate-y-1/2 pointer-events-none"
            src="/images/data-peserta/search.png"
            alt="search"
            width={24}
            height={24}
          />
          <input 
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atlet, institusi, atau nomor ID..." 
            className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 placeholder-gray-400 focus:outline-none focus:border-[#198182] transition-colors"
          />
        </div>

        {/* Sisi Kanan: Dropdown Filter Status */}
        <div className="flex items-center gap-x-3">
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)} 
              className="appearance-none drop-shadow-button bg-white rounded-xl pl-4 pr-10 py-3 text-sm font-light text-[#124747] border border-gray-100 focus:outline-none focus:border-[#198182] cursor-pointer"
            >
              <option>Semua Status Dokumen</option>
              <option>Terverifikasi</option>
              <option>Ditinjau</option>
              <option>Ditolak</option>
            </select>
            <span className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-gray-400 text-xs">▼</span>
          </div>

          <button className="flex items-center gap-x-2 rounded-xl px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer border border-gray-50">
            <Image 
              src="/images/data-peserta/prisma.png"
              width={22}
              height={22}
              alt="lainnya"
            /> 
            <span className='leading-none'>Lainnya</span>
          </button>
        </div>
      </div>

      {/* ================= DATA TABEL ATLET ================= */}
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[800px] text-left border-collapse">
          <thead>
            <tr className="bg-[#E6F3F3]/50 text-[#198182] text-xs font-bold border-b border-gray-100">
              <th className="py-3 px-4 rounded-l-xl w-12 text-center">No.</th>
              <th className="py-3 px-4 w-[28%] max-w-[280px]">Nama Atlet</th>
              <th className="py-3 px-4 w-28">Nomor ID</th>
              <th className="py-3 px-4 w-24">Kategori</th>
              <th className="py-3 px-4 text-center w-40">Status Dokumen</th>
              <th className="py-3 px-4 rounded-r-xl text-center w-32">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100/70">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-xs font-medium text-gray-400">
                  Sedang mengambil data dari database...
                </td>
              </tr>
            ) : filteredAthletes.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-xs font-medium text-gray-400">
                  Tidak ada data atlet ditemukan.
                </td>
              </tr>
            ) : (
              filteredAthletes.map((atlet, index) => {
                const statusMeta = getStatusStyle(atlet.status)
                return (
                  <tr key={atlet.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-4 text-sm font-bold text-gray-900 text-center">{index + 1}</td>
                    
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-x-3 max-w-full">
                        <div className="w-9 h-9 bg-[#E6F3F3] text-[#198182] font-bold text-xs rounded-full flex items-center justify-center flex-shrink-0">
                          {getInitial(atlet.full_name)}
                        </div>
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="text-xs font-bold text-gray-900 truncate" title={atlet.full_name}>
                            {atlet.full_name}
                          </span>
                          <span className="text-[10px] font-medium text-gray-400 mt-0.5 truncate" title={atlet.institution}>
                            {atlet.institution || 'Umum'}
                          </span>
                        </div>
                      </div>
                    </td>
                    
                    <td className="py-4 px-4 text-xs font-bold text-gray-900">
                      {atlet.id?.substring(0, 5).toUpperCase() || '—'}
                    </td>
                    
                    <td className="py-4 px-4 text-xs font-medium text-gray-600">
                      {atlet.gender === 'FEMALE' ? 'Putri' : 'Putra'}
                    </td>
                    
                    <td className="py-4 px-4">
                      <div className="flex flex-col items-center justify-center gap-y-1">
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md ${statusMeta.color} select-none`}>
                          {statusMeta.icon}{statusMeta.text}
                        </span>
                        <span className="text-[10px] font-bold text-gray-900">
                          {atlet.documents?.length || 0} Dokumen
                        </span>
                      </div>
                    </td>
                    
                    <td className="py-4 px-4 text-center">
                      <button 
                        onClick={() => onOpenDetail(atlet)}
                        className="border border-[#198182] text-[#198182] hover:bg-[#198182] hover:text-white transition-all text-[11px] font-bold px-3 py-1.5 rounded-lg flex items-center justify-center gap-x-1.5 mx-auto cursor-pointer group"
                      >
                        Lihat Detail <span className="transform transition-transform group-hover:translate-x-0.5">→</span>
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ================= PAGINATION & FOOTER TABEL ================= */}
      <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-2">
        <div className="flex items-center gap-x-2">
          <button className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 text-xs cursor-pointer">‹</button>
          <button className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 text-xs cursor-pointer">›</button>
        </div>
        
        <button className="bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-x-2 transition-colors cursor-pointer group">
          Tampilkan Selengkapnya <span className="transform transition-transform group-hover:translate-x-0.5">→</span>
        </button>
      </div>

    </div>
  )
}

export default TableAtlet