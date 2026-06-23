import AlertTable from '@/components/data-peserta/AlertTable'
import CardAtlet from '@/components/data-peserta/CardAtlet'
import TableAtlet from '@/components/data-peserta/TableAtlet'
import Sidebar from '@/components/Sidebar'
import React from 'react'
import Link from 'next/link'

type Props = {}

const page = (props: Props) => {

  const cardData = [
    {
      count: 25,
      title: 'Total Atlet',
      status: 'Terdaftar',
      desc: 'Total seluruh atlet yang didaftarkan oleh tim/klub',
      iconBgColor: 'bg-[#E6F3F3]',
      countTextColor: 'text-[#198182]',
      icon: '/images/data-peserta/user_atlet.png'
    },
    {
      count: 18,
      title: 'Dokumen Atlet',
      status: 'Diverifikasi',
      desc: 'Atlet dengan dokumen lengkap dan disetujui panitia',
      iconBgColor: 'bg-[#E8F8F0]',
      countTextColor: 'text-[#2ECC71]',
      icon: '/images/data-peserta/verification.png'
    },
    {
      count: 4,
      title: 'Dokumen Atlet',
      status: 'Perlu Revisi',
      desc: 'Atlet yang dokumennya perlu diperbaiki segera',
      iconBgColor: 'bg-[#FFF3CD]',
      countTextColor: 'text-[#F39C12]',
      icon: '/images/data-peserta/alerts.png'
    },
    {
      count: 3,
      title: 'Dokumen Atlet',
      status: 'Belum Lengkap',
      desc: 'Atlet yang belum melengkapi berkas dokumen wajib',
      iconBgColor: 'bg-[#FCE8E6]',
      countTextColor: 'text-[#E63946]',
      icon: '/images/data-peserta/danger.png'
    }
  ]

  return (
    <div className='flex min-h-screen bg-abu'>
      <Sidebar />
      <main className='pl-(--my-padding) pr-8 py-8 w-full min-h-screen '>
        <div>

          <div className='mb-6'>
              <h1 className='text-3xl font-bold text-[#124747]'>Data Peserta</h1>
              <p className='text-xs text-gray-400 mt-1'>Informasi lengkap mengenai data peserta terdaftar, nomor lomba, dan aktivitas pembayaran.</p>
          </div>

        </div>

        <div className='grid grid-cols-4 gap-5 items-start'>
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


        <div className="flex items-stretch justify-between gap-x-5 my-4">
          {/* Sisi Kiri: Banner Perhatian (Sekarang akan otomatis meregang setinggi tombol) */}
          <AlertTable />
          
          {/* Sisi Kanan: Tombol Hijau Tambah Atlet */}
          {/* Catatan: py-3.5 diganti ke flex items-center agar teks '+' dan 'Tambah Atlet' selalu berada di tengah vertikal */}
          <Link href="/data-peserta/tambah-atlet" 
          className="bg-[#198182] hover:bg-[#124747] text-white text-sm font-bold px-6 rounded-xl flex items-center justify-center gap-x-2 flex-shrink-0 shadow-sm transition-colors cursor-pointer">
            <span className="text-base font-black leading-none">+</span> 
            <span className="leading-none">Tambah Atlet</span>
          </Link>
        </div>
        <TableAtlet />
      </main>
    </div>
  )
}

export default page