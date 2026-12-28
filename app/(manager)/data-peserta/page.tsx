'use client'

import CardAtlet from '@/components/data-peserta/CardAtlet'
import TableAtlet from '@/components/data-peserta/TableAtlet'
import Image from 'next/image'
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import ModalDetailAtlet from '@/components/data-peserta/ModalDetailAtlet'

type Props = {}

const Page = (props: Props) => {
  const [selectedAthlete, setSelectedAthlete] = useState<any | null>(null)
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)
  const [athletesData, setAthletesData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false)

  // Fungsi memuat data atlet dari API backend Anda
  const fetchAthletes = async () => {
    try {
      setIsLoading(true)
      const res = await fetch('/api/athletes?page=1&limit=1000', { method: 'GET' })
      if (res.ok) {
        const result = await res.json()
        setAthletesData(result.data || [])
      }
    } catch (error) {
      console.error('Gagal memuat data peserta:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Efek samping untuk memuat data pertama kali saat halaman dibuka
  useEffect(() => {
    fetchAthletes()
  }, [])

  const handleOpenDetail = (athleteData: any) => {
    setSelectedAthlete(athleteData)
    setIsModalOpen(true)
  }

  const handleRefresh = () => {
    console.log('Memuat ulang data dari database...')
    fetchAthletes()
  }

  // Menghitung statistik berdasarkan status dokumen dari array riil database
  const totalAthletes = athletesData.length
  const verifiedCount = athletesData.filter(a => a.status === 'VERIFIED').length
  const rejectedCount = athletesData.filter(a => a.status === 'REJECTED').length
  const pendingCount = athletesData.filter(a => a.status === 'PENDING').length

  const cardData = [
    {
      count: totalAthletes || 0,
      title: 'Total Atlet',
      status: 'Terdaftar',
      desc: 'Total seluruh atlet yang didaftarkan oleh tim/klub',
      iconBgColor: 'bg-[#E6F3F3]',
      countTextColor: 'text-[#198182]',
      icon: '/images/data-peserta/user_atlet.png'
    },
    {
      count: verifiedCount || 0,
      title: 'Dokumen Atlet',
      status: 'Diverifikasi',
      desc: 'Atlet dengan dokumen lengkap dan disetujui panitia',
      iconBgColor: 'bg-[#E8F8F0]',
      countTextColor: 'text-[#2ECC71]',
      icon: '/images/data-peserta/verification.png'
    },
    {
      count: rejectedCount || 0,
      title: 'Dokumen Atlet',
      status: 'Perlu Revisi',
      desc: 'Atlet yang dokumennya perlu diperbaiki segera',
      iconBgColor: 'bg-[#FFF3CD]',
      countTextColor: 'text-[#F39C12]',
      icon: '/images/data-peserta/alerts.png'
    },
    {
      count: pendingCount || 0,
      title: 'Dokumen Atlet',
      status: 'Belum Lengkap',
      desc: 'Atlet yang belum melengkapi berkas dokumen wajib',
      iconBgColor: 'bg-[#FCE8E6]',
      countTextColor: 'text-[#E63946]',
      icon: '/images/data-peserta/danger.png'
    }
  ]

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      {/* SIDEBAR FIXED */}
      {/* PANEL CONTENT UTAMA */}
      <main className='px-4 md:pl-[290px] md:pr-8 pt-20 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:py-8 w-full min-h-screen flex flex-col overflow-x-hidden'>
        <div>
          <div className='mb-6 flex justify-between items-center'>
            <div>
              <h1 className='text-3xl font-bold text-[#124747]'>Data Peserta</h1>
              <p className='text-xs text-gray-400 mt-1'>
                Informasi lengkap mengenai data peserta terdaftar, nomor lomba, dan aktivitas pembayaran.
              </p>
            </div>
            <Image src="/logo_gsc.png" alt="Logo" width={59} height={59} className="object-contain" />
          </div>
        </div>

        {/* KELOMPOK CARD KINERJA */}
        <div className='grid grid-cols-1 md:grid-cols-4 gap-5 items-start'>
          {cardData.map((data, index) => (
            <CardAtlet 
              key={index}
              count={data.count}
              title={data.title}
              status={data.status}
              desc={data.desc}
              icon={data.icon}
              iconBgColor={data.iconBgColor}
              countTextColor={data.countTextColor}
            />
          ))}
        </div>

        {/* ACTION BAR ATAS TABEL */}
        <div className="flex items-stretch justify-between gap-x-5 my-4">
          {/* Mengosongkan sisi kiri agar tombol Tambah Atlet tetap konsisten berada di sisi kanan */}
          <div />
          
          <Link 
            href="/data-peserta/tambah-atlet" 
            className="w-full sm:w-auto min-h-11 bg-[#198182] hover:bg-[#124747] text-white text-sm font-bold px-6 py-3 rounded-xl flex items-center justify-center gap-x-2 flex-shrink-0 shadow-sm transition-colors cursor-pointer"
          >
            <span className="text-base font-black leading-none">+</span> 
            <span className="leading-none">Tambah Atlet</span>
          </Link>
        </div>

        {/* TABEL ATLET */}
        <TableAtlet 
          data={athletesData} 
          isLoading={isLoading} 
          onOpenDetail={handleOpenDetail} 
        />

        {/* MODAL DETAIL ATLET & RE-UPLOAD DOKUMEN */}
        <ModalDetailAtlet 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          athlete={selectedAthlete}
          onRefreshData={handleRefresh}
        />
      </main>
    </div>
  )
}

export default Page
