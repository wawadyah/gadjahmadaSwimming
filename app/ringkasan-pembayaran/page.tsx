'use client'
import Sidebar from '@/components/Sidebar'
import { Icon } from '@iconify/react'
import Link from 'next/link'
import React from 'react'

export default function RingkasanPembayaranPage() {
  const dummyData = [
    {
      statusLabel: 'Pembayaran Berhasil',
      statusColor: 'text-[#2ECC71]',
      statusBg: 'bg-[#E8F8F0]',
      statusIcon: 'mdi:check-circle',
      id: 'INV-2026-1A0001',
      date: '31 Mei 2026, 20:34',
      statusDesc: 'Telah diverifikasi 2 hari yang lalu',
      descColor: 'text-[#2ECC71]',
      rincian: [
        { nama: 'Nadia Aulia', lomba: '50m Gaya Bebas, 100m Gaya Dada', jumlah: '2 nomor', total: 'Rp100.000' },
        { nama: 'Nadia Sukma', lomba: '100m Gaya Dada', jumlah: '1 nomor', total: 'Rp50.000' },
        { nama: 'Edo Setiawan', lomba: '50m Gaya Kupu-Kupu', jumlah: '1 nomor', total: 'Rp50.000' },
        { nama: 'Bagus Hadika', lomba: '100m Gaya Dada, 50m Gaya Bebas', jumlah: '2 nomor', total: 'Rp100.000' },
        { nama: 'Salma Diah', lomba: '50m Gaya Dada', jumlah: '1 nomor', total: 'Rp50.000' },
      ],
      totalTagihan: 'Rp350.000',
      catatan: 'Pembayaran berhasil diverifikasi',
      catatanBorder: 'border-gray-200',
    },
    {
      statusLabel: 'Pembayaran Ditolak',
      statusColor: 'text-[#E63946]',
      statusBg: 'bg-[#FCE8E6]',
      statusIcon: 'mdi:close-circle',
      id: 'INV-2026-1A0001',
      date: '31 Mei 2026, 20:34',
      statusDesc: 'Telah diverifikasi 2 hari yang lalu',
      descColor: 'text-[#E63946]',
      rincian: [
        { nama: 'Nadia Aulia', lomba: '50m Gaya Bebas, 100m Gaya Dada', jumlah: '2 nomor', total: 'Rp100.000' },
        { nama: 'Nadia Sukma', lomba: '100m Gaya Dada', jumlah: '1 nomor', total: 'Rp50.000' },
        { nama: 'Edo Setiawan', lomba: '50m Gaya Kupu-Kupu', jumlah: '1 nomor', total: 'Rp50.000' },
        { nama: 'Bagus Hadika', lomba: '100m Gaya Dada, 50m Gaya Bebas', jumlah: '2 nomor', total: 'Rp100.000' },
        { nama: 'Salma Diah', lomba: '50m Gaya Dada', jumlah: '1 nomor', total: 'Rp50.000' },
      ],
      totalTagihan: 'Rp350.000',
      catatan: 'Nominal yang dibayarkan kurang 75.000, mohon upload ulang bukti pembayaran dan segera konfirmasi!',
      catatanBorder: 'border-[#E63946]',
      catatanBg: 'bg-[#FCE8E6]/50',
    },
    {
      statusLabel: 'Menunggu Verifikasi',
      statusColor: 'text-[#F39C12]',
      statusBg: 'bg-[#FFF3CD]',
      statusIcon: 'mdi:clock-time-four',
      id: 'INV-2026-1A0001',
      date: '31 Mei 2026, 20:34',
      statusDesc: 'Telah terkirim 2 hari yang lalu',
      descColor: 'text-[#F39C12]',
      rincian: [
        { nama: 'Nadia Aulia', lomba: '50m Gaya Bebas, 100m Gaya Dada', jumlah: '2 nomor', total: 'Rp100.000' },
        { nama: 'Nadia Sukma', lomba: '100m Gaya Dada', jumlah: '1 nomor', total: 'Rp50.000' },
        { nama: 'Edo Setiawan', lomba: '50m Gaya Kupu-Kupu', jumlah: '1 nomor', total: 'Rp50.000' },
        { nama: 'Bagus Hadika', lomba: '100m Gaya Dada, 50m Gaya Bebas', jumlah: '2 nomor', total: 'Rp100.000' },
        { nama: 'Salma Diah', lomba: '50m Gaya Dada', jumlah: '1 nomor', total: 'Rp50.000' },
      ],
      totalTagihan: 'Rp350.000',
      catatan: '-',
      catatanBorder: 'border-gray-200',
    }
  ];

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <Sidebar />
      <main className='pl-[265px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>
        
        {/* Header */}
        <div className='flex items-center gap-x-2'>
          <Link href="/daftar-lomba" className='text-[#124747] text-2xl font-bold cursor-pointer hover:opacity-80 transition-opacity'>
            <Icon icon="mdi:chevron-left" />
          </Link>
          <div className='flex flex-col'>
            <h1 className='text-2xl font-bold text-[#124747]'>Ringkasan Tinjauan Pembayaran</h1>
            <p className='text-xs text-gray-500 font-medium'>Informasi lengkap mengenai data peserta terdaftar, nomor lomba, dan aktivitas pembayaran.</p>
          </div>
        </div>

        {/* List of Tickets */}
        <div className='flex flex-col gap-y-6 mt-4'>
          {dummyData.map((data, index) => (
            <div key={index} className='relative w-full bg-white rounded-2xl flex shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-gray-100 overflow-hidden'>
              
              {/* Left Column (Status & Info) */}
              <div className='w-[240px] flex-shrink-0 p-6 flex flex-col relative'>
                {/* Status Badge */}
                <div className={`w-fit flex items-center gap-x-1.5 px-3 py-1.5 rounded-full ${data.statusBg} ${data.statusColor} text-[11px] font-bold`}>
                  <Icon icon={data.statusIcon} className='text-sm' />
                  <span>{data.statusLabel}</span>
                </div>

                {/* ID Pembayaran */}
                <div className='mt-6 flex flex-col gap-y-1'>
                  <span className='text-[10px] text-gray-400 font-medium'>ID Pembayaran</span>
                  <div className='flex items-center gap-x-2'>
                    <span className='text-sm font-black text-gray-900 tracking-tight'>{data.id}</span>
                    <button className='text-gray-400 hover:text-gray-700 cursor-pointer text-sm'><Icon icon="lucide:copy" /></button>
                  </div>
                </div>

                {/* Tanggal Pengiriman */}
                <div className='mt-5 flex flex-col gap-y-1'>
                  <span className='text-[10px] text-gray-400 font-medium'>Tanggal Pengiriman Bukti</span>
                  <div className='flex items-center gap-x-1.5 text-xs font-bold text-gray-900'>
                    <Icon icon="lucide:calendar-days" className='text-sm text-gray-600' />
                    {data.date}
                  </div>
                </div>

                {/* Bottom Status Text */}
                <div className='mt-auto pt-6'>
                  <span className={`text-[10px] font-bold ${data.descColor}`}>
                    {data.statusDesc}
                  </span>
                </div>

                {/* The vertical dashed border */}
                <div className="absolute top-0 right-0 bottom-0 w-[2px] border-r-[2px] border-dashed border-gray-200"></div>
              </div>

              {/* Ticket Cutouts (The half circles) */}
              {/* Top Cutout */}
              <div className="absolute top-0 left-[240px] -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-[#F4F9F9] rounded-full shadow-inner z-10 border-b border-gray-100"></div>
              {/* Bottom Cutout */}
              <div className="absolute bottom-0 left-[240px] -translate-x-1/2 translate-y-1/2 w-6 h-6 bg-[#F4F9F9] rounded-full shadow-inner z-10 border-t border-gray-100"></div>

              {/* Middle Column (Rincian) */}
              <div className='flex-1 p-6 flex flex-col border-r border-gray-100'>
                <h3 className='text-[13px] font-bold text-gray-800 mb-4'>Rincian Pendaftaran</h3>
                <div className='flex-1 flex flex-col'>
                  {/* Table Header */}
                  <div className='grid grid-cols-12 gap-2 text-[10px] font-bold text-gray-400 pb-2 border-b border-gray-100'>
                    <div className='col-span-3'>Nama Atlet</div>
                    <div className='col-span-5'>Nomor Lomba</div>
                    <div className='col-span-2 text-center'>Jumlah Nomor</div>
                    <div className='col-span-2 text-right'>Total</div>
                  </div>
                  
                  {/* Table Body */}
                  <div className='flex flex-col py-2 gap-y-2.5 flex-1'>
                    {data.rincian.map((r, rIdx) => (
                      <div key={rIdx} className='grid grid-cols-12 gap-2 text-[10px] font-semibold text-gray-700 items-start'>
                        <div className='col-span-3'>{r.nama}</div>
                        <div className='col-span-5 leading-tight'>{r.lomba}</div>
                        <div className='col-span-2 text-center'>{r.jumlah}</div>
                        <div className='col-span-2 text-right font-bold'>{r.total}</div>
                      </div>
                    ))}
                  </div>

                  {/* Table Footer / Total Tagihan */}
                  <div className='grid grid-cols-12 gap-2 text-xs font-black text-gray-900 pt-3 border-t border-gray-100 mt-auto'>
                    <div className='col-span-10 text-gray-800'>Total Tagihan</div>
                    <div className='col-span-2 text-right tracking-tight'>{data.totalTagihan}</div>
                  </div>
                </div>
              </div>

              {/* Right Column (Bukti & Catatan) */}
              <div className='w-[260px] flex-shrink-0 p-6 flex flex-col gap-y-4'>
                {/* Bukti Pembayaran */}
                <div className='flex flex-col gap-y-2'>
                  <span className='text-[11px] font-bold text-gray-800'>Bukti Pembayaran</span>
                  <div className='flex items-center gap-x-2'>
                    <button className='flex-1 bg-[#728A8A] hover:bg-[#5E7272] text-white text-[11px] font-bold py-2 rounded-lg flex items-center justify-center gap-x-1.5 transition-colors shadow-sm'>
                      <Icon icon="mdi:play-circle" className='text-sm' /> Lihat Bukti
                    </button>
                    <button className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 border transition-colors ${data.statusLabel === 'Pembayaran Ditolak' ? 'bg-[#198182] text-white border-transparent hover:bg-[#124747] shadow-sm' : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'}`}>
                      <Icon icon="ph:upload-simple" className='text-sm' />
                    </button>
                  </div>
                </div>

                {/* Catatan */}
                <div className='flex flex-col gap-y-2 flex-1'>
                  <span className='text-[11px] font-bold text-gray-800'>Catatan</span>
                  <div className={`flex-1 rounded-xl border p-3 text-[10px] font-medium text-gray-600 ${data.catatanBorder} ${data.catatanBg || 'bg-white'}`}>
                    {data.catatan}
                  </div>
                </div>

                {/* Hubungi Panitia */}
                <button className={`w-full py-2.5 rounded-xl text-[10px] font-bold border transition-colors shadow-sm flex justify-center items-center gap-x-1.5 ${data.statusLabel === 'Pembayaran Ditolak' ? 'bg-[#E8F8F0] border-[#2ECC71] text-[#2ECC71] hover:bg-[#D1F2DF]' : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'}`}>
                  <Icon icon="mdi:chat-processing" className='text-sm' /> Hubungi Panitia Sekarang
                </button>
              </div>

            </div>
          ))}
        </div>

      </main>
    </div>
  )
}
