'use client'
import Image from 'next/image'
import React from 'react'

const Notifikasi = () => {
  const notifications = [
    { name: 'Dokumen ditolak karena terlihat kurang jelas', icon: '/images/dashboard/alert.png', desc: 'Akta Kelahiran - Nanda Saputri', time: '13.04' },
    { name: 'Pembayaran masih kurang, harap transfer kekurangan', icon: '/images/dashboard/delay_yellow.png', desc: 'Pembayaran hanya Rp250.000, kurang Rp150.000', time: '12.40' },
    { name: 'Buku Hasil Nomor Lomba 010 Sudah Keluar!', icon: '/images/dashboard/raport.png', desc: 'Batas komplain pertandingan hanya 15 Menit!', time: '10.15' },
    { name: 'Atlet Berhasil Diverifikasi', icon: '/images/dashboard/verification.png', desc: 'Atlet bernama Verdino Alam berhasil diverifikasi!', time: '09.30' },
  ]

  return (
    <div className="w-full drop-shadow-gsc col-span-2 bg-white rounded-2xl py-6 px-8 flex flex-col gap-y-4">
        {/* Judul Menggunakan Warna Brand Teal Tua GSC */}
        <p className="text-base font-bold text-blue-gsc">Notifikasi Terbaru</p>
        
        {/* Gunakan flex-col agar jarak otomatis menyesuaikan panjang resolusi teks */}
        <div className="flex flex-col gap-y-3.5">
            {notifications.map((notif, index) => {
                return (
                  <div 
                    key={index} 
                    className="effect-glass shadow-glass flex justify-between items-center p-4 rounded-xl transition-all hover:scale-[1.01]"
                  >
                    {/* Sisi Kiri: Ikon dan Blok Teks */}
                    <div className="flex items-center gap-x-4">
                        <div className="w-12 h-12 flex-shrink-0 relative flex items-center justify-center">
                          <Image 
                              src={notif.icon}
                              alt='Status Icon'
                              width={44}
                              height={44}
                              className="object-contain"
                          />
                        </div>
                        <div className="flex flex-col gap-y-0.5">
                            {/* Judul Notif: teks hitam legam, semi-bold */}
                            <p className="text-sm font-semibold text-gray-900 leading-snug">{notif.name}</p>
                            {/* Deskripsi Notif: abu-abu tipis, regular */}
                            <p className="text-xs font-medium text-gray-400">{notif.desc}</p>
                        </div>
                    </div>
                    
                    {/* Sisi Kanan: Waktu Notifikasi */}
                    <p className="text-xs font-bold text-gray-900 flex-shrink-0 ml-6 align-middle">
                      {notif.time}
                    </p>
                  </div>
                )
            })}
        </div>
     </div>
  )
}

export default Notifikasi