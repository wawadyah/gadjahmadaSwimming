'use client'

import React, { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import Link from 'next/link'

// Struktur interface TypeScript agar sesuai dengan data API
interface LogWasit {
  id: string
  pesan: string
  jam: string
}

interface DashboardData {
  laporanSingkat: {
    totalPendaftaran: number
    totalUangTerverifikasi: number
  }
  statistik: {
    totalAtlet: number
    totalManajer: number
    manajerAktif: number
    manajerNonAktif: number
    totalWasit: number
    totalKlub: number
  }
  perluTindakan: {
    dokumenPerluDitinjau: number
    dokumenHarusDirevisi: number
  }
  aktivitasWasit: LogWasit[]
}

export default function AdminDashboard() {
  // State untuk menyimpan data dan status loading
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  // Ambil data secara real-time saat komponen dimuat
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch('/api/admin/dashboard')
        if (response.ok) {
          const result = await response.json()
          if (result.success) {
            setData(result.data)
          }
        }
      } catch (error) {
        console.error('Gagal mengambil data dashboard:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  return (
    <>
      <main className='px-4 md:pl-[290px] md:pr-8 py-6 md:py-8 w-full min-h-screen flex flex-col gap-y-6'>
        
        {/* Header Title & Top Right Logo */}
        <div className='flex items-center md:items-start justify-between'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Dashboard</h1>
            <p className='text-xs text-gray-500 font-medium'>Ringkasan Informasi pendaftaran dan aktivitas tim Anda</p>
          </div>
          <Image src="/logo_gsc.png" alt="Logo" width={59} height={59} className="object-contain" />
        </div>

        {/* 4 Top Cards (Statistik Statis/Dinamis Lainnya) */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
          {/* Card 1: Total Atlet */}
          <div className='bg-white rounded-2xl p-5 border border-gray-100 drop-shadow-gsc flex flex-col gap-y-4 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-12 h-12 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-2xl'>
                <Icon icon="mdi:users" />
              </div>
              <div className='flex flex-col'>
                <span className='text-3xl font-extrabold text-[#198182]'>
                  {loading ? '...' : data?.statistik.totalAtlet || 0}
                </span>
                <span className='text-xs font-bold text-gray-500 leading-tight'>Total Atlet<br/>Terdaftar</span>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[10px] font-bold text-gray-700'>Seluruh atlet dari berbagai tim</span>
            </div>
          </div>

          {/* Card 2: Total Manajer */}
          <div className='bg-white rounded-2xl p-5 border border-gray-100 drop-shadow-gsc flex flex-col gap-y-4 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-12 h-12 rounded-full bg-[#E8F8F0] text-[#2ECC71] flex items-center justify-center text-2xl'>
                <Icon icon="gridicons:user" />
              </div>
              <div className='flex flex-col'>
                <span className='text-3xl font-extrabold text-[#198182]'>
                  {loading ? '...' : data?.statistik.totalManajer || 0}
                </span>
                <span className='text-xs font-bold text-gray-500 leading-tight'>Manajer<br/>Terdaftar</span>
              </div>
            </div>
            <div className='bg-[#FFF9E6]/50 rounded-lg px-3 py-2 flex flex-col'>
              <span className='text-[10px] font-bold text-[#C20003]'>
                {loading ? '...' : data?.statistik.manajerNonAktif || 0} Akun Nonaktif
              </span>
              <span className='text-[10px] font-medium text-gray-600'>
                {loading ? '...' : data?.statistik.manajerAktif || 0} Akun Aktif
              </span>
            </div>
          </div>

          {/* Card 3: Total Wasit */}
          <div className='bg-white rounded-2xl p-5 border border-gray-100 drop-shadow-gsc flex flex-col gap-y-4 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-12 h-12 rounded-full bg-[#FFF9E6] text-[#F39C12] flex items-center justify-center text-2xl'>
                <Icon icon="mdi:whistle" />
              </div>
              <div className='flex flex-col'>
                <span className='text-3xl font-extrabold text-[#198182]'>
                  {loading ? '...' : data?.statistik.totalWasit || 0}
                </span>
                <span className='text-xs font-bold text-gray-500 leading-tight'>Total Wasit<br/>Bertugas</span>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[9px] font-medium text-gray-500 leading-tight block'>Seluruh juri dan wasit yang memimpin lomba</span>
            </div>
          </div>

          {/* Card 4: Klub Berpartisipasi */}
          <div className='bg-white rounded-2xl p-5 border border-gray-100 drop-shadow-gsc flex flex-col gap-y-4 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-12 h-12 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-2xl'>
                <Icon icon="mdi:flag-variant" />
              </div>
              <div className='flex flex-col'>
                <span className='text-3xl font-extrabold text-[#198182]'>
                  {loading ? '...' : data?.statistik.totalKlub || 0}
                </span>
                <span className='text-xs font-bold text-gray-500 leading-tight'>Klub / Tim<br/>Berpartisipasi</span>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[9px] font-medium text-gray-500 leading-tight block'>Jumlah institusi, sekolah, atau klub yang mendaftar</span>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 items-start'>
          
          {/* Left Panel: Aktivitas Wasit (Dinamis) */}
          <div className='col-span-1 lg:col-span-1 flex flex-col gap-y-4'>
            <h2 className='text-lg font-bold text-gray-900 ml-1'>Aktivitas Wasit</h2>
            <div className='bg-white rounded-2xl p-6 border border-gray-100 drop-shadow-gsc flex flex-col'>
              
              <div className='flex flex-col gap-y-6'>
                {loading ? (
                  // Skeleton Loading saat data sedang diambil
                  [1, 2, 3].map((n) => (
                    <div key={n} className='animate-pulse flex items-start gap-x-4 pb-4 border-b border-gray-50'>
                      <div className='w-10 h-10 bg-gray-200 rounded-xl flex-shrink-0'></div>
                      <div className='flex-1 space-y-2 py-1'>
                        <div className='h-3 bg-gray-200 rounded w-3/4'></div>
                        <div className='h-2 bg-gray-200 rounded w-1/2'></div>
                      </div>
                    </div>
                  ))
                ) : data && data.aktivitasWasit.length > 0 ? (
                  // 💡 PANGGIL DATA LOG WASIT DI SINI
                  data.aktivitasWasit.map((log) => (
                    <div key={log.id} className='flex items-start gap-x-4 border-b border-gray-50 pb-4 last:border-0 last:pb-0'>
                      <div className='w-10 h-10 rounded-xl bg-[#DFFFFF] flex items-center justify-center text-[#198182] text-xl flex-shrink-0'>
                        <Icon icon="fa7-solid:file-import" />
                      </div>
                      <div className='flex flex-col flex-1 mt-0.5'>
                        <p className='text-[13px] font-bold text-gray-800 leading-tight'>
                          {log.pesan}
                        </p>
                        <p className='text-[11px] text-gray-500 font-medium mt-1'>Batas komplain pertandingan hanya 15 Menit!</p>
                      </div>
                      <span className='text-[11px] font-bold text-gray-900 mt-1'>{log.jam}</span>
                    </div>
                  ))
                ) : (
                  <p className='text-xs text-gray-400 text-center py-4'>Belum ada aktivitas wasit hari ini.</p>
                )}
              </div>

              {/* Pagination Arrows */}
              <div className='flex justify-end gap-x-4 mt-6 pt-4 border-t border-gray-100'>
                <button className='text-gray-400 hover:text-[#198182] transition-colors cursor-pointer'><Icon icon="mdi:chevron-left" className='text-xl' /></button>
                <button className='text-[#198182] hover:opacity-80 transition-opacity cursor-pointer'><Icon icon="mdi:chevron-right" className='text-xl' /></button>
              </div>

            </div>
          </div>

          {/* Right Panel: Laporan Singkat (Dinamis) & Perlu Tindakan */}
          <div className='col-span-1 lg:col-span-1 flex flex-col gap-y-6'>
            
            {/* Laporan Singkat */}
            <div className='flex flex-col gap-y-3'>
              <h2 className='text-lg font-bold text-gray-900 ml-1'>Laporan Singkat</h2>
              <div className='bg-white rounded-2xl p-5 border border-gray-100 drop-shadow-gsc flex flex-col gap-y-4'>
                <div className='flex items-center justify-between gap-x-2'>
                  
                  {/* Item 1 */}
                  <div className='flex items-center gap-x-3 flex-1'>
                    <div className='w-12 h-12 md:w-14 md:h-14 rounded-full bg-[#E0F7FA] text-[#198182] flex items-center justify-center text-2xl md:text-3xl flex-shrink-0'>
                      <Icon icon="mdi:account-group" />
                    </div>
                    <div className='flex flex-col'>
                      <span className='text-3xl md:text-[34px] font-bold text-[#198182] leading-none mb-1 tracking-tight'>
                        {loading ? '...' : data?.laporanSingkat.totalPendaftaran || 0}
                      </span>
                      <span className='text-[10px] md:text-[11px] text-[#198182] leading-tight'>
                        Total Pendaftaran<br/><span className='font-bold'>Nomor Lomba</span>
                      </span>
                    </div>
                  </div>

                  {/* Separator Dashed */}
                  <div className='border-l-2 border-dashed border-gray-400 h-16 mx-2 opacity-50'></div>

                  {/* Item 2 */}
                  <div className='flex items-center gap-x-3 flex-1 pl-2'>
                    <div className='w-12 h-12 md:w-14 md:h-14 rounded-full bg-[#E8F8F5] flex items-center justify-center flex-shrink-0'>
                      <div className='w-7 h-7 md:w-9 md:h-9 rounded-full bg-[#16A085] text-white flex items-center justify-center text-lg md:text-xl shadow-sm'>
                        <Icon icon="mdi:check" />
                      </div>
                    </div>
                    <div className='flex flex-col'>
                      <span className='text-[10px] md:text-[11px] font-bold text-gray-800 leading-none mb-1'>Nomor Lomba</span>
                      <span className='text-lg md:text-[22px] font-bold text-[#198182] tracking-tight leading-none mb-1.5' title={loading ? 'Rp...' : new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(data?.laporanSingkat.totalUangTerverifikasi || 0)}>
                        {loading ? 'Rp...' : new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(data?.laporanSingkat.totalUangTerverifikasi || 0)}
                      </span>
                      <span className='bg-[#198182] hover:bg-[#124747] transition-colors cursor-pointer text-white text-[9px] font-bold px-2 py-1 rounded flex items-center gap-x-1 w-fit shadow-sm'>
                        <Icon icon="mdi:swap-horizontal" className='text-xs' /> Terverifikasi
                      </span>
                    </div>
                  </div>
                </div>

                <div className='border-t border-gray-100 mt-2 mb-1'></div>
                
                <button 
                  onClick={() => window.open('/api/export-excel', '_blank')}
                  className='w-full bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-x-2 cursor-pointer'
                >
                  <Icon icon="mdi:file-excel-box" className="text-base" /> Export Data Excel
                </button>
              </div>
            </div>

            {/* Perlu Tindakan */}
            <div className='flex flex-col gap-y-3'>
              <h2 className='text-lg font-bold text-gray-900 ml-1'>Perlu Tindakan</h2>
              <div className='bg-white rounded-2xl p-5 border border-gray-100 drop-shadow-gsc flex flex-col gap-y-3'>
                
                {/* Yellow Alert 1 */}
                <Link href="/admin/verif-docs" className='bg-[#FFF9E6] border border-[#FDEBD0] rounded-xl p-3.5 flex items-center justify-between cursor-pointer hover:shadow-sm transition-all'>
                  <div className='flex items-center gap-x-3'>
                    <div className='w-8 h-8 rounded-full bg-[#FAD7A1] text-[#D35400] flex items-center justify-center text-lg flex-shrink-0'>
                      <Icon icon="ion:document" />
                    </div>
                    <div className='flex flex-col'>
                      <span className='text-[11px] font-bold text-gray-900'>
                        {loading ? '...' : data?.perluTindakan.dokumenPerluDitinjau || 0} Dokumen Atlet Perlu Ditinjau
                      </span>
                      <span className='text-[9px] font-medium text-gray-600'>Segera verifikasi dokumen atlet terbaru</span>
                    </div>
                  </div>
                  <Icon icon="mdi:arrow-right" className='text-[#D35400]' />
                </Link>

                {/* Red Alert 1 */}
                <Link href="/admin/verif-docs" className='bg-[#FCE8E6] border border-[#FADBD8] rounded-xl p-3.5 flex items-center justify-between cursor-pointer hover:shadow-sm transition-all'>
                  <div className='flex items-center gap-x-3'>
                    <div className='w-8 h-8 rounded-full bg-[#F5B7B1] text-[#C20003] flex items-center justify-center text-lg flex-shrink-0'>
                      <Icon icon="ion:document" />
                    </div>
                    <div className='flex flex-col'>
                      <span className='text-[11px] font-bold text-gray-900'>
                        {loading ? '...' : data?.perluTindakan.dokumenHarusDirevisi || 0} Dokumen Atlet Harus Direvisi
                      </span>
                      <span className='text-[9px] font-medium text-gray-600'>Pantau Atlet yang Harus Merevisi Dokumen</span>
                    </div>
                  </div>
                  <Icon icon="mdi:arrow-right" className='text-[#C20003]' />
                </Link>

              </div>
            </div>

          </div>
        </div>

      </main>
    
  
    </>
  )
}

