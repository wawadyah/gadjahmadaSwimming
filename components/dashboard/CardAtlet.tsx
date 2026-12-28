'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import NumberFlow, { usePrefersReducedMotion } from '@number-flow/react'
import { Skeleton } from '@/components/ui/loading'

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
  const prefersReducedMotion = usePrefersReducedMotion()
  // Hitung jumlah atlet belum terverifikasi (Total dikurangi yang sudah Terverifikasi)
  const totalAtlet = isLoading ? 0 : stats.total
  const atletVerified = isLoading ? 0 : stats.verified
  const atletNotVerified = totalAtlet - atletVerified

  return (
    <div className="w-full gsc-card p-5 flex flex-col justify-between min-h-[220px]">
      <div>
        {/* Atas: Angka Utama & Ikon */}
        <div className="flex items-center gap-4 mb-4">
          <div className="w-[45px] h-[45px] bg-[#E0FFFF] rounded-full flex items-center justify-center shrink-0">
            <Image src="/images/sidebar/Icon.png" alt="Atlet" width={22} height={22} className="object-contain" />
          </div>
          <div>
            {isLoading ? (
              <Skeleton className="h-7 w-12 rounded-lg" />
            ) : (
              <h2 className="text-[28px] font-bold text-[#198182] leading-none tabular-nums">
                <NumberFlow value={totalAtlet} locales="id-ID" animated={!prefersReducedMotion} />
              </h2>
            )}
            <p className="text-xs font-semibold text-[#198182] mt-1">Total Atlet Terdaftar</p>
          </div>
        </div>

        {/* Tengah: Sub-Status Berbaris Vertikal */}
        <div className="flex flex-col gap-2.5 my-2">
          <div className="flex items-center gap-2 text-xs font-medium text-gray-600 tabular-nums">
            <Image src="/images/dashboard/verification.png" alt="Check" width={16} height={16} />
            {isLoading ? <Skeleton className="h-3.5 w-28 rounded" /> : (
              <p><span className="font-bold text-[#1EAA44]"><NumberFlow value={atletVerified} locales="id-ID" animated={!prefersReducedMotion} /></span> Atlet Terverifikasi</p>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-gray-600 tabular-nums">
            <Image src="/images/dashboard/alert.png" alt="Warning" width={16} height={16} />
            {isLoading ? <Skeleton className="h-3.5 w-28 rounded" /> : (
              <p><span className="font-bold text-[#EAA11E]"><NumberFlow value={atletNotVerified} locales="id-ID" animated={!prefersReducedMotion} /></span> Belum Terverifikasi</p>
            )}
          </div>
        </div>
      </div>

      {/* Bawah: Tombol Detail */}
      <Link href="/data-peserta" className="w-full min-h-11 mt-4 bg-[#198182] hover:bg-[#14696a] text-white text-xs font-semibold py-2.5 px-3 rounded-lg flex items-center justify-between transition-all">
        <span>Lihat Detail</span>
        <span className="text-sm">
          <Image 
            src="/images/dashboard/arrow.png"
            alt="Panah" 
            width={10} 
            height={12}
            style={{ width: 'auto', height: 'auto' }}
          />
        </span>
      </Link>
    </div>
  )
}

export default CardAtlet