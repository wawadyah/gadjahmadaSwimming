'use client'
import TableNotPick from '@/components/daftar-lomba/TableNotPick'
import TableWasPick from '@/components/daftar-lomba/TableWasPick'
import CardAtlet from '@/components/dashboard/CardAtlet'
import Sidebar from '@/components/Sidebar'
import React from 'react'

type Props = {}

const page = (props: Props) => {
  const cardData = [
    {
      count: 18,
      title: 'Atlet telah memilih',
      status: 'Nomor Lomba',
      desc: 'Atlet harus memilih minimal 2 nomor lomba!',
      countTextColor: 'text-[#198182]',
      iconBgColor: 'bg-[#E6F3F3]',
      icon: '/images/data-peserta/user_atlet.png'
    },
    {
      count: 4000000, // Berupa nominal angka asli
      title: 'Pembayaran',
      status: 'Telah Terverifikasi',
      desc: 'Atlet harus memilih minimal 2 nomor lomba!',
      countTextColor: 'text-[#2ECC71]',
      iconBgColor: 'bg-[#E8F8F0]',
      icon: '/images/data-peserta/user_atlet.png'
    },
    {
      count: 5,
      title: 'Atlet belum memilih',
      status: 'Nomor Lomba',
      desc: 'Perhatikan tenggat pendaftaran nomor lomba atlet!',
      countTextColor: 'text-[#E63946]',
      iconBgColor: 'bg-[#FCE8E6]',
      icon: '/images/daftar-lomba/atlet_not.png'
    },
    {
      count: 250000, // Berupa nominal angka asli
      title: 'Pembayaran',
      status: 'Menunggu Verifikasi',
      desc: 'Atlet yang belum melengkapi berkas dokumen wajib',
      countTextColor: 'text-[#F39C12]',
      iconBgColor: 'bg-[#FFF3CD]',
      icon: '/images/data-peserta/danger.png'
    }
  ]

  
  const formatValue = (value: number) => {
    if (value >= 1000) {
      return 'Rp ' + value.toLocaleString('id-ID');
    }
    return value.toString();
  }

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
        <Sidebar />
        <main className='pl-[265px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>
            
            {/* Header Title */}
            <div>
                <div className='mb-2'>
                    <h1 className='text-3xl font-bold text-[#124747]'>Data Lomba</h1>
                    <p className='text-xs text-gray-400 mt-1'>Informasi lengkap mengenai data peserta terdaftar, nomor lomba, dan aktivitas pembayaran.</p>
                </div>
            </div>

            {/* Grid 4 Kartu Status */}
            <div className='grid grid-cols-1 md:grid-cols-4 gap-5 items-start'>
                {cardData.map((data, index) => (
                    // @ts-ignore
                    <CardAtlet 
                        key={index}
                        // PENTING: Kita panggil fungsi formatValue agar nominal rupiah ter-render rapi
                        count={formatValue(data.count) as any} 
                        title={data.title} 
                        status={data.status}
                        desc={data.desc}
                        iconBgColor={data.iconBgColor || 'bg-white'}
                        countTextColor={data.countTextColor}
                        icon={data.icon}
                    />
                ))}
            </div>

            {/* TABEL ATLET 1: BELUM MEMILIH */}
            <TableNotPick />

            {/* TABEL ATLET 2: TELAH MEMILIH */}
            <TableWasPick />

        </main>
    </div>
  )
}

export default page