'use client'
import Sidebar from '@/components/Sidebar'
import React, { useState } from 'react'
import { Icon } from '@iconify/react'
import ModalUnduhBukuAcara from '@/components/buku-acara/ModalUnduhBukuAcara'
import { bukuAcaraData } from '../data/bukuAcaraData'

export default function BukuAcaraPage() {
  const [isUnduhOpen, setIsUnduhOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(0);

  const daftarLomba = [
    { title: '50m Gaya Bebas Putra', subtitle: '2 Heat' },
    { title: '100m Gaya Bebas Putra', subtitle: '4 Heat' },
    { title: '50m Gaya Bebas Putra', subtitle: '3 Heat' },
    { title: '50m Gaya Bebas Putra', subtitle: '4 Heat' },
    { title: '50m Gaya Bebas Putra', subtitle: '3 Heat' },
    { title: '50m Gaya Bebas Putra', subtitle: '2 Heat' },
    { title: '50m Gaya Bebas Putra', subtitle: '5 Heat' },
    { title: '50m Gaya Bebas Putra', subtitle: '6 Heat' },
  ];

  // Dummy heat data matching the layout, derived partly from bukuAcaraData to show realistic data
  const heatData = [
    {
      id: 1,
      rows: bukuAcaraData[0].peserta
    },
    {
      id: 2,
      rows: bukuAcaraData[0].peserta.slice(0, 6)
    }
  ]

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <Sidebar />
      <main className='pl-[265px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>
        
        {/* Header Title */}
        <div className='flex flex-col gap-y-1.5'>
          <h1 className='text-[26px] font-bold text-[#198182] tracking-tight'>Buku Acara</h1>
          <p className='text-xs text-gray-500 font-medium'>Informasi lengkap mengenai data peserta terdaftar, nomor lomba, dan aktivitas pembayaran.</p>
        </div>

        {/* Content Two Columns */}
        <div className='flex gap-x-6 items-start'>
          
          {/* Left Column: Daftar Nomor Lomba */}
          <div className='w-[300px] flex-shrink-0 bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col'>
            <div className='flex items-center justify-between mb-5'>
              <h3 className='text-[13px] font-bold text-gray-900'>Daftar Nomor Lomba</h3>
              <button 
                onClick={() => setIsUnduhOpen(true)}
                className='text-gray-900 hover:text-[#198182] transition-colors cursor-pointer'
              >
                <Icon icon="material-symbols:upload-rounded" className='text-xl' />
              </button>
            </div>

            <div className='flex flex-col gap-y-3 overflow-y-auto max-h-[600px] pr-1 custom-scrollbar'>
              {daftarLomba.map((item, index) => (
                <button 
                  key={index}
                  onClick={() => setActiveMenu(index)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer text-left ${activeMenu === index ? 'bg-[#E8F8F0]/60 border-[#E8F8F0] shadow-sm' : 'bg-white border-gray-100 hover:border-gray-200 hover:bg-gray-50/50'}`}
                >
                  <div className='flex flex-col gap-y-1'>
                    <span className={`text-[11px] font-bold ${activeMenu === index ? 'text-[#198182]' : 'text-gray-800'}`}>{item.title}</span>
                    <span className={`text-[10px] font-semibold ${activeMenu === index ? 'text-[#198182]/80' : 'text-[#198182]'}`}>{item.subtitle}</span>
                  </div>
                  <Icon icon="mdi:chevron-right" className={`text-lg ${activeMenu === index ? 'text-[#198182]' : 'text-[#198182]'}`} />
                </button>
              ))}
            </div>

            {/* Pagination / Navigation Footer */}
            <div className='flex justify-end gap-x-4 mt-4 pt-4 border-t border-gray-100'>
              <button className='text-gray-400 hover:text-[#198182] transition-colors cursor-pointer'><Icon icon="mdi:chevron-left" className='text-xl' /></button>
              <button className='text-[#198182] hover:opacity-80 transition-opacity cursor-pointer'><Icon icon="mdi:chevron-right" className='text-xl' /></button>
            </div>
          </div>

          {/* Right Column: Detail Heat & Lintasan */}
          <div className='flex-1 bg-white rounded-2xl border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] overflow-hidden flex flex-col'>
            {/* Header Right Column */}
            <div className='bg-[#198182] px-6 py-4 flex items-center gap-x-4'>
              <h2 className='text-sm font-bold text-white'>Gaya Bebas 50m</h2>
              <span className='text-xs font-medium text-white/80'>Putra</span>
            </div>

            {/* Content Right Column (Scrollable) */}
            <div className='flex flex-col flex-1 overflow-y-auto max-h-[660px] custom-scrollbar'>
              
              {heatData.map((heat) => (
                <div key={heat.id} className='flex flex-col w-full'>
                  {/* Heat Header */}
                  <div className='bg-[#E8F8F0] px-6 py-2.5 border-y border-[#D1F2DF]'>
                    <h4 className='text-xs font-bold text-[#198182]'>Heat {heat.id}</h4>
                  </div>

                  {/* Table */}
                  <table className='w-full text-left border-collapse'>
                    <thead>
                      <tr className='text-[10px] font-bold text-gray-500 border-b border-gray-100'>
                        <th className='py-3 px-6 w-20 text-center'>Lintasan</th>
                        <th className='py-3 px-4'>Nama Atlet</th>
                        <th className='py-3 px-4'>Kategori</th>
                        <th className='py-3 px-4'>Institusi</th>
                        <th className='py-3 px-6 w-32'>Seed Time</th>
                      </tr>
                    </thead>
                    <tbody className='divide-y divide-gray-100/50'>
                      {heat.rows.map((row, idx) => (
                        <tr key={idx} className='hover:bg-gray-50/50 transition-colors'>
                          <td className='py-3 px-6 text-center'>
                            <span className='text-xs font-bold text-[#2ECC71]'>{row.lintasan}</span>
                          </td>
                          <td className='py-3 px-4 text-xs font-bold text-gray-800'>{row.namaAtlet}</td>
                          <td className='py-3 px-4'>
                            <span className='text-[10px] font-bold text-[#2ECC71] bg-[#E8F8F0] px-2 py-1 rounded-md'>
                              {row.kategori}
                            </span>
                          </td>
                          <td className='py-3 px-4 text-[11px] font-medium text-gray-500'>{row.institusi}</td>
                          <td className='py-3 px-6 text-[11px] font-bold text-gray-700 tabular-nums'>{row.seedTime}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
              
            </div>

          </div>

        </div>

      </main>

      <ModalUnduhBukuAcara 
        isOpen={isUnduhOpen}
        onClose={() => setIsUnduhOpen(false)}
      />

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent; 
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e5e7eb; 
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #d1d5db; 
        }
      `}} />
    </div>
  )
}