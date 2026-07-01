'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'

interface AthleteStats {
  total: number
  verified: number
  hasSelectedRace: number // Tetap kita bawa jika sewaktu-waktu dibutuhkan
}

interface CardAtletProps {
  stats: AthleteStats
  isLoading: boolean
}

function CardAtlet({ stats, isLoading }: CardAtletProps) {
  // Hitung jumlah atlet belum terverifikasi (Total dikurangi yang sudah Terverifikasi)
  const totalAtlet = isLoading ? 0 : stats.total
  const atletVerified = isLoading ? 0 : stats.verified
  const atletNotVerified = totalAtlet - atletVerified

  return (
    <div className="w-full drop-shadow-gsc bg-white rounded-2xl p-5 border border-gray-100 flex flex-col justify-between min-h-[220px]">
      <div>
        {/* Atas: Angka Utama & Ikon */}
        <div className="flex items-center gap-4 mb-4">
          <div className="w-[45px] h-[45px] bg-[#E0FFFF] rounded-full flex items-center justify-center">
            <Image src="/images/sidebar/Icon.png" alt="Atlet" width={22} height={22} className="object-contain" />
          </div>
          <div>
            <h2 className="text-[28px] font-bold text-[#198182] leading-none">{totalAtlet}</h2>
            <p className="text-xs font-semibold text-[#198182] mt-1">Total Atlet Terdaftar</p>
          </div>
        </div>

        {/* Tengah: Sub-Status Berbaris Vertikal */}
        <div className="flex flex-col gap-2.5 my-2">
          <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
            <Image src="/images/dashboard/verification.png" alt="Check" width={16} height={16} />
            <p><span className="font-bold text-[#1EAA44]">{atletVerified}</span> Atlet Terverifikasi</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
            <Image src="/images/dashboard/alert.png" alt="Warning" width={16} height={16} />
            <p><span className="font-bold text-[#EAA11E]">{atletNotVerified}</span> Belum Terverifikasi</p>
          </div>
        </div>
      </div>

      {/* Bawah: Tombol Detail */}
      <Link href="/data-peserta" className="w-  full mt-4 bg-[#198182] hover:bg-[#14696a] text-white text-xs font-semibold py-2.5 px-2.5 rounded-lg flex items-center justify-between transition-all">
        <span>Lihat Detail</span>
        <span className="text-sm">
          <Image 
            src="/images/dashboard/arrow.png"
            alt="Panah" 
            width={10} 
            height={12}
            className=""
          />
        </span>
      </Link>
    </div>
  )
}

export default CardAtlet