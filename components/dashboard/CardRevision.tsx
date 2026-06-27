'use client'
import React from 'react'
import Image from 'next/image'
import Link from 'next/link'

function CardRevision() {
  return (
    <div className="w-full bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] 
    flex flex-col gap-y-4 items-stretch">
      
      {/* Baris Pesan Peringatan Utama */}
      <div className="flex items-start gap-x-4 mb-2">
        <div className="w-10 h-10 flex-shrink-0 relative">
          {/* Menggunakan file ikon segitiga peringatan kustom Anda */}
          <Image 
            src="/images/dashboard/revision.png" 
            alt="Warning" 
            fill 
            className="object-contain"
          />
        </div>
        <p className="text-[20px] font-semibold text-gray-900 leading-snug max-w-md">
          Segera perbaiki dan unggah ulang dokumen yang direvisi!
        </p>
      </div>

      {/* Daftar Tombol Tindakan Berkas Tertolak */}
      <div className="flex flex-col gap-y-3">
        
        {/* Item 1: Dokumen Tertolak (Warna Kuning Pastel) */}
        <Link href="/data-peserta"
        className="w-full bg-[#FFF8E6] hover:bg-[#FFF2CC] p-3 rounded-xl flex items-center justify-between transition-all group text-left cursor-pointer">
          <div className="flex items-center gap-x-4">
            <div className="w-10 h-10 bg-[#FFEAA7]/40 rounded-full flex items-center justify-center flex-shrink-0">
              {/* Tempat ikon tipe file / dokumen akta */}
              <Image 
              alt='reject-yellow'
              width={51} 
              height={51}
              src='/images/dashboard/rejected_yellow.png'
              />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-900">3 Dokumen Ditolak</p>
              <p className="text-[10px] font-medium text-gray-400 mt-0.5">Unggah ulang dokumen yang belum terverifikasi</p>
            </div>
          </div>
          <Image 
              alt='arrow-yellow'
              width={28} 
              height={28}
              src='/images/dashboard/arrow_yellow.png'
              />
        </Link>

        {/* Item 2: Bukti Pembayaran Tertolak (Warna Merah Pastel) */}
        <Link href="daftar-lomba" 
        className="w-full bg-[#FCE8E6] hover:bg-[#FADBD8] p-3 rounded-xl flex items-center justify-between transition-all group text-left cursor-pointer">
          <div className="flex items-center gap-x-4">
            <div className="w-10 h-10 bg-[#F5B7B1]/40 rounded-full flex items-center justify-center flex-shrink-0">
              {/* Tempat ikon transaksi kartu / pembayaran */}
               <Image 
              alt='reject-red'
              width={51} 
              height={51}
              src='/images/dashboard/rejected_red.png'
              />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-900">1 Bukti Pembayaran Ditolak</p>
              <p className="text-[10px] font-medium text-gray-400 mt-0.5">Unggah ulang bukti dengan gambar yang jelas</p>
            </div>
          </div>
           <Image 
              alt='arrow-red'
              width={28} 
              height={28}
              src='/images/dashboard/arrrow_red.png'
              />
        </Link>

      </div>

    </div>
  )
}

export default CardRevision