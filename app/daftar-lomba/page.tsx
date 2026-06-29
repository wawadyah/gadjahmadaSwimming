'use client'

import TableNotPick from '@/components/daftar-lomba/TableNotPick'
import TableWasPick from '@/components/daftar-lomba/TableWasPick'
import Sidebar from '@/components/Sidebar'
import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link' // ◄ Tambahkan Link Next.js
import ModalRingkasanPembayaranKolektif from '@/components/daftar-lomba/ModalRingkasanPembayaranKolektif'
import ModalPaymentPage from '@/components/daftar-lomba/ModalPaymentPage'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

type Props = {}

interface CardStatusLombaProps {
  count: string | number
  title: string
  status: string
  desc: string
  icon: string
  iconBgColor: string
  countTextColor: string
  href?: string // ◄ Ditambahkan opsi rute tautan halaman jika kartu ingin bisa diklik
}

function CardStatusLomba({ count, title, status, desc, icon, iconBgColor, countTextColor, href }: CardStatusLombaProps) {
  // Isi utama dari Card
  const cardContent = (
    <div className={`w-full drop-shadow-gsc bg-white rounded-2xl p-5 border border-gray-100 flex flex-col justify-between min-h-[160px] h-full ${href ? 'hover:border-[#198182] hover:shadow-sm transition-all duration-200' : ''}`}>
      <div className="flex items-center justify-between w-full">
        <div>
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider leading-none">{title}</p>
          <div className="flex items-center gap-x-1.5 mt-1">
            <p className="text-xs font-semibold text-[#198182]">{status}</p>
            {href && <span className="text-[10px] text-[#198182] opacity-70">➔</span>}
          </div>
          <h2 className={`text-2xl font-black mt-2 tabular-nums ${countTextColor}`}>
            {count}
          </h2>
        </div>
        <div className={`w-[45px] h-[45px] ${iconBgColor} rounded-full flex items-center justify-center flex-shrink-0`}>
          <Image src={icon} alt={title} width={22} height={22} className="object-contain" />
        </div>
      </div>
      <div className="border-t border-gray-50 pt-2.5 mt-3">
        <p className="text-[10px] font-medium text-gray-400 leading-snug">{desc}</p>
      </div>
    </div>
  )

  // Jika properti 'href' dikirimkan, bungkus dengan komponen Link Next.js
  if (href) {
    return (
      <Link href={href} className="block w-full h-full cursor-pointer">
        {cardContent}
      </Link>
    )
  }

  return cardContent
}

const Page = (props: Props) => {
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false)
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
  
  const [paymentData, setPaymentData] = useState({ 
    grandTotal: 0, 
    totalAthletes: 0, 
    registrationIds: [] as string[]
  })
  
  const [stats, setStats] = useState({
    atletTelahMemilih: 0,
    pembayaranTerverifikasi: 0,
    atletBelumMemilih: 0,
    pembayaranMenunggu: 0,
    totalNomorLombaDipilih: 0, 
    detailTerverifikasi: '0 Nomor Lomba Terverifikasi',
    detailMenunggu: '0 Nomor Lomba Menunggu'
  })

  const fetchDashboardStats = async () => {
    try {
      const resReg = await fetchWithAuth('/api/registrations')
      const resAthletes = await fetchWithAuth('/api/athletes') 

      if (resReg.ok) {
        const resultReg = await resReg.json()
        const rawData = resultReg.data || []

        const uniqueAthletesPicked = new Set<string>()
        let terverifikasiAmount = 0
        let menungguAmount = 0
        let pendingCartCount = 0
        
        let countTerverifikasiNomor = 0
        let countMenungguNomor = 0

        rawData.forEach((reg: any) => {
          // 💡 Ambil harga dari nominal pendaftaran, fallback ke harga kategori lomba jika fee_amount bernilai 0
          const fee = parseFloat(reg.fee_amount) || parseFloat(reg.category?.price) || 0
          
          if (reg.payment) {
            // Menyesuaikan dengan status dari backend (Mendukung format 'VERIFIED' atau 'SUCCESS')
            if (reg.payment.status === 'VERIFIED' || reg.payment.status === 'SUCCESS') {
              terverifikasiAmount += fee
              countTerverifikasiNomor++
            } else if (reg.payment.status === 'PENDING') {
              menungguAmount += fee
              countMenungguNomor++
            }
          } else {
            // Jika belum ada record payment, masuk ke hitungan keranjang (Tinjau Pendaftaran)
            pendingCartCount++
          }

          if (reg.athlete_id) {
            uniqueAthletesPicked.add(reg.athlete_id)
          }
        })
        
        let totalAtletsCount = 0
        if (resAthletes && resAthletes.ok) {
          const resultAthletes = await resAthletes.json()
          const totalAthletesData = resultAthletes.data || []
          totalAtletsCount = totalAthletesData.length
        }

        const belumMemilihCount = Math.max(0, totalAtletsCount - uniqueAthletesPicked.size)

        setStats({
          atletTelahMemilih: uniqueAthletesPicked.size,
          pembayaranTerverifikasi: terverifikasiAmount,
          atletBelumMemilih: belumMemilihCount, 
          pembayaranMenunggu: menungguAmount,
          totalNomorLombaDipilih: pendingCartCount, 
          detailTerverifikasi: `${countTerverifikasiNomor} Nomor Lomba Terverifikasi`,
          detailMenunggu: `${countMenungguNomor} Nomor Lomba Menunggu`
        })
      }
    } catch (error) {
      console.error("Gagal mengambil data statistik dari server:", error)
    }
  }

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const handleOpenPaymentModal = (grandTotal: number, totalAthletes: number, registrationIds: string[]) => {
    setPaymentData({ grandTotal, totalAthletes, registrationIds })
    setIsPaymentModalOpen(true)
  }

  // Tambahkan field `href` khusus pada card bermuatan transaksi pembayaran
  const cardData = [
    {
      count: stats.atletTelahMemilih,
      title: 'Atlet telah memilih',
      status: 'Nomor Lomba',
      desc: 'Atlet harus memilih minimal 2 nomor lomba!',
      countTextColor: 'text-[#198182]',
      iconBgColor: 'bg-[#E6F3F3]',
      icon: '/images/data-peserta/user_atlet.png',
    },
    {
      count: stats.pembayaranTerverifikasi, 
      title: 'Pembayaran',
      status: 'Telah Terverifikasi',
      desc: stats.detailTerverifikasi + ' (Klik untuk melihat detail)',
      countTextColor: 'text-[#2ECC71]',
      iconBgColor: 'bg-[#E8F8F0]',
      icon: '/images/data-peserta/verification.png',
      href: '/ringkasan-pembayaran' // ◄ Mengarah ke halaman ringkasan
    },
    {
      count: stats.atletBelumMemilih,
      title: 'Atlet belum memilih',
      status: 'Nomor Lomba',
      desc: 'Perhatikan tenggat pendaftaran nomor lomba atlet!',
      countTextColor: 'text-[#E63946]',
      iconBgColor: 'bg-[#FCE8E6]',
      icon: '/images/daftar-lomba/atlet_not.png',
    },
    {
      count: stats.pembayaranMenunggu, 
      title: 'Pembayaran',
      status: 'Menunggu Verifikasi',
      desc: stats.detailMenunggu + ' (Klik untuk melihat detail)',
      countTextColor: 'text-[#F39C12]',
      iconBgColor: 'bg-[#FFF3CD]',
      icon: '/images/data-peserta/danger.png',
      href: '/ringkasan-pembayaran' // ◄ Mengarah ke halaman ringkasan
    }
  ]

  const formatValue = (value: number, title: string) => {
    if (title === 'Pembayaran') {
      return 'Rp ' + value.toLocaleString('id-ID');
    }
    return value.toString();
  }

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <Sidebar />
      <main className='pl-[265px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>
          
        {/* Header */}
        <div className='flex items-start justify-between w-full'>
          <div>
            <h1 className='text-3xl font-bold text-[#124747]'>Daftar Lomba</h1>
            <p className='text-xs text-gray-400 mt-1'>
              Informasi lengkap mengenai data peserta terdaftar, nomor lomba, dan aktivitas pembayaran.
            </p>
          </div>

          {/* Tombol Tinjau Pendaftaran */}
          <button 
            onClick={() => setIsSummaryModalOpen(true)}
            className="bg-[#1A40C4] hover:bg-[#122FA3] text-white rounded-xl px-5 py-3 flex items-center gap-x-4 shadow-md transition-all cursor-pointer relative group active:scale-98"
          >
            {stats.totalNomorLombaDipilih > 0 && (
              <span className="absolute -top-1 -left-1 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white animate-pulse" />
            )}
            
            <div className="flex flex-col text-left">
              <span className="text-xs font-bold tracking-wide">Tinjau Pendaftaran</span>
              <span className="text-[10px] text-blue-200 font-medium">
                {stats.totalNomorLombaDipilih} Nomor Lomba Dipilih
              </span>
            </div>
            <span className="text-sm font-bold text-blue-200 group-hover:translate-x-0.5 transition-transform">
              ➔
            </span>
          </button>
        </div>

        {/* Grid Kartu Status */}
        <div className='grid grid-cols-1 md:grid-cols-4 gap-5 items-stretch'>
          {cardData.map((data, index) => (
            <CardStatusLomba 
              key={index}
              count={formatValue(data.count, data.title)} 
              title={data.title} 
              status={data.status}
              desc={data.desc}
              iconBgColor={data.iconBgColor || 'bg-white'}
              countTextColor={data.countTextColor}
              icon={data.icon}
              href={data.href} // ◄ Masukkan tautan link jika ada
            />
          ))}
        </div>

        <div className="w-full bg-[#E6F3F3]/60 border border-[#b2dddd]/50 rounded-xl p-3.5 flex items-center gap-x-3">
          <span className="text-[#198182] text-sm font-bold">ℹ</span>
          <p className="text-xs font-semibold text-[#124747]">
            Pastikan semua data sudah lengkap dan pembayaran telah diverifikasi sebelum batas waktu pendaftaran.
          </p>
        </div>

        <TableNotPick />
        <TableWasPick />

        {/* MODAL RINGKASAN KOLEKTIF */}
        <ModalRingkasanPembayaranKolektif 
          isOpen={isSummaryModalOpen}
          onClose={() => {
            setIsSummaryModalOpen(false)
            fetchDashboardStats() 
          }}
          onRefresh={fetchDashboardStats} 
          onOpenPaymentModal={handleOpenPaymentModal}
        />

        {/* MODAL PAYMENT PAGE */}
        <ModalPaymentPage 
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          grandTotal={paymentData.grandTotal}
          totalAthletes={paymentData.totalAthletes}
          onVerifySuccess={() => {
            setIsPaymentModalOpen(false)
            fetchDashboardStats() 
          }}
          registrationIds={paymentData.registrationIds}
        />

      </main>
    </div>
  )
}

export default Page