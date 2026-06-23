'use client' 

import React from 'react'
import Image from 'next/image'

const AktivitasPembayaran = () => {
  return (
    <div className='className="w-full drop-shadow-gsc col-span-2 bg-white rounded-2xl py-5 px-8 border
     border-gray-100  flex flex-col justify-between min-h-[220px] text-blue-gsc font-bold'>
        <p>Aktivitas Pembayaran</p>
        <div className='grid grid-cols-2 gap-x-8'>
            
            <div className="flex flex-col gap-4">
            {/* Label Status */}
            <div className="flex items-center gap-6 text-xs font-semibold text-[#B37D14] bg-[#FFF8E6] px-3 py-1.5 rounded-md w-fit">
              {/* Lingkaran Ikon Bulan / Waktu Kustom */}
              <div className="w-4 h-4 rounded-full border-2 border-[#B37D14] flex items-center justify-center relative flex-shrink-0">
                <span className="absolute w-1.5 h-1.5 border-r-2 border-b-2 border-[#B37D14] top-0.5 left-0.5 rounded-br-2xs" />
              </div>
              <span>Menunggu Tinjauan</span>
            </div>
            
            {/* Nominal Finansial */}
            <p className="text-[28px] font-bold text-[#124747] tracking-tight leading-none">
              Rp2.500.000
            </p>
            
            {/* Tombol Kuantitas Sesi Pembayaran */}
            <button className="text-xs font-bold text-white bg-[#198182] hover:bg-[#14696a] px-3 py-1.5 rounded-lg w-fit mt-1 flex items-center gap-2 transition-all cursor-pointer">
              <span className="text-sm">⇄</span> 
              <span>2 Pembayaran</span>
            </button>
          </div>

          <div className="flex flex-col gap-4">
            {/* Label Status */}
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1EAA44] bg-[#E8F9EE] px-3 py-1.5 rounded-md w-fit">
              {/* Ikon Centang Hijau */}
              <svg className="w-4 h-4 text-[#1EAA44]" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Total Terverifikasi</span>
            </div>
            
            {/* Nominal Finansial */}
            <p className="text-[28px] font-bold text-[#124747] tracking-tight leading-none">
              Rp3.750.000
            </p>
            
            {/* Tombol Kuantitas Sesi Pembayaran */}
            <button className="text-xs font-bold text-white bg-[#198182] hover:bg-[#14696a] px-3 py-1.5 rounded-lg w-fit mt-1 flex items-center gap-2 transition-all cursor-pointer">
              <span className="text-sm">⇄</span> 
              <span>4 Pembayaran</span>
            </button>
          </div>

        </div>
    </div>
  )
}

export default AktivitasPembayaran