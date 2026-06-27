import Sidebar from '@/components/Sidebar'
import React from 'react'
import CardAtlet from '@/components/dashboard/CardAtlet'
import CardLomba from '@/components/dashboard/CardLomba'
import AktivitasPembayaran from '@/components/dashboard/AktivitasPembayaran'
import Notifikasi from '@/components/dashboard/Notifikasi'
import CardTimer from '@/components/dashboard/CardTimer'
import CardRevision from '@/components/dashboard/CardRevision'
import AlertFooter from '@/components/dashboard/AlertFooter'

type Props = {}

const page = (props: Props) => {
  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      {/* SIDEBAR FIXED */}
      <Sidebar />

      {/* AREA KONTEN UTAMA */}
      <main className="pl-[265px] pr-8 py-8 w-full min-h-screen">
        <div className='mb-6'>
          <h1 className='text-3xl font-bold text-[#124747]'>Dashboard</h1>
          <p className='text-xs text-gray-400 mt-1'>Ringkasan Informasi pendaftaran dan aktivitas tim Anda</p>
        </div>

        {/* GRID UTAMA UNTUK CARD */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 items-start">
          <CardAtlet />
          <CardLomba />
          
          <div className="md:col-span-2">
            <AktivitasPembayaran />
          </div>

          {/* Kolom Kiri Bawah: Notifikasi Terbaru (Memakan jatah 2 kolom) */}
          <Notifikasi />
          
          {/* Kolom Kanan Bawah: Timer & Revisi (Memakan jatah 2 kolom) */}
          <div className='md:col-span-2 flex flex-col gap-y-4 drop-shadow-gsc'>
            <CardTimer />
            <CardRevision />
          </div>    
            
          {/* PERBAIKAN: AlertFooter ditaruh di dalam grid ini kembali, 
            namun dipaksa memakan seluruh kolom (col-span-4) agar lebarnya 
            otomatis mengikuti batas lebar kelompok card di atasnya.
          */}
          <div className="col-span-1 md:col-span-4 mt-2">
            <AlertFooter />
          </div>
        </div>
      </main>
    </div>
  )
}

export default page 