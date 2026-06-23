'use client'

import SidebarAdmin from '@/components/SidebarAdmin'
import React, { useState } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import ModalDetailAtlet from '@/components/admin/ModalDetailAtlet'

export default function VerifDocsPage() {
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const dummyData = [
    { name: 'Andi Santoso', id: 'AT001', category: 'Putra', school: 'SMA Negeri 1 Yogyakarta', managerName: 'Farrel Raditya', managerId: 'MN010', docs: [{ name: 'Akta Kelahiran', status: 'pending' }, { name: 'Akta Kelahiran', status: 'rejected' }], docCount: '1/2', status: 'Ditinjau', time: '25 Mei 2025, 10:30' },
    { name: 'Andi Santoso', id: 'AT001', category: 'Putra', school: 'SMA Negeri 1 Yogyakarta', managerName: 'Farrel Raditya', managerId: 'MN010', docs: [{ name: 'Akta Kelahiran', status: 'verified' }, { name: 'Akta Kelahiran', status: 'verified' }], docCount: '2/2', status: 'Terverifikasi', time: '25 Mei 2025, 10:30' },
    { name: 'Andi Santoso', id: 'AT001', category: 'Putra', school: 'SMA Negeri 1 Yogyakarta', managerName: 'Farrel Raditya', managerId: 'MN010', docs: [{ name: 'Akta Kelahiran', status: 'verified' }, { name: 'Akta Kelahiran', status: 'verified' }], docCount: '2/2', status: 'Terverifikasi', time: '25 Mei 2025, 10:30' },
    { name: 'Andi Santoso', id: 'AT001', category: 'Putra', school: 'SMA Negeri 1 Yogyakarta', managerName: 'Farrel Raditya', managerId: 'MN010', docs: [{ name: 'Akta Kelahiran', status: 'verified' }, { name: 'Akta Kelahiran', status: 'verified' }], docCount: '2/2', status: 'Terverifikasi', time: '25 Mei 2025, 10:30' },
  ];

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <SidebarAdmin />
      
      <main className='pl-[290px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>
        
        {/* Header Title & Top Right Logo */}
        <div className='flex items-start justify-between'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Verifikasi Dokumen</h1>
            <p className='text-xs text-gray-500 font-medium'>Ringkasan Informasi pendaftaran dan aktivitas tim Anda</p>
          </div>
          <div className='w-16 h-12 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0'>
             <Image src="/images/login/logo_gsc.png" alt="Logo" width={64} height={48} className="object-cover w-full h-full" />
          </div>
        </div>

        {/* 4 Top Cards */}
        <div className='grid grid-cols-4 gap-4'>
          {/* Card 1 */}
          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-10 h-10 rounded-full bg-[#FFF9E6] text-[#F39C12] flex items-center justify-center text-xl'>
                <Icon icon="mdi:alert" />
              </div>
              <div className='flex flex-col'>
                <span className='text-2xl font-extrabold text-[#198182]'>25</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Dokumen<br/>Menunggu Verif</span>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[9px] font-bold text-gray-700'>• 5 Dokumen Baru Diunggah Hari Ini</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-3 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-10 h-10 rounded-full bg-[#FCE8E6] text-[#E63946] flex items-center justify-center text-xl'>
                <Icon icon="mdi:clock-outline" />
              </div>
              <div className='flex flex-col'>
                <span className='text-2xl font-extrabold text-[#198182]'>25</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Dokumen<br/>Perlu Revisi</span>
              </div>
            </div>
            <div className='bg-[#FFF9E6]/50 rounded-lg px-3 py-2 flex flex-col gap-y-0.5'>
              <span className='text-[9px] font-bold text-[#124747]'>• 2 Dokumen Menunggu Perbaikan</span>
              <span className='text-[9px] font-bold text-[#198182]'>• 4 Revisi Dokumen Dikirim</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-10 h-10 rounded-full bg-[#E8F8F0] text-[#2ECC71] flex items-center justify-center text-xl'>
                <Icon icon="ep:success-filled" />
              </div>
              <div className='flex flex-col'>
                <span className='text-2xl font-extrabold text-[#198182]'>312</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Dokumen<br/>Terverifikasi</span>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[9px] font-medium text-gray-500 leading-tight block'>Dokumen telah diverifikasi karena sudah sesuai dengan ketentuan</span>
            </div>
          </div>

          {/* Card 4 - Export */}
          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col justify-between items-start gap-y-2'>
            <div className='flex items-start gap-x-3'>
              <div className='w-10 h-10 rounded-xl bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-xl flex-shrink-0'>
                <Icon icon="fa7-solid:file-import" />
              </div>
              <div className='flex flex-col'>
                <span className='text-[13px] font-extrabold text-[#198182]'>Export Data</span>
                <span className='text-[9px] font-medium text-gray-500 leading-tight'>Ekspor data verifikasi dalam bentuk excel</span>
              </div>
            </div>
            <button className='border border-[#198182] text-[#198182] hover:bg-[#198182] hover:text-white transition-colors text-[10px] font-bold px-4 py-2 rounded-xl mt-auto self-end flex items-center gap-x-2 cursor-pointer'>
              Export Data <Icon icon="mdi:arrow-right" />
            </button>
          </div>
        </div>

        {/* Table Container */}
        <div className='bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4'>
          
          {/* Tabs & Search Filter */}
          <div className='flex items-center justify-between border-b border-gray-100'>
            <div className='flex items-center gap-x-8'>
              <button className='text-xs font-bold text-[#198182] border-b-2 border-[#198182] pb-3 px-2'>Menunggu Verifikasi</button>
              <button className='text-xs font-bold text-[#2ECC71] pb-3 px-2'>Perlu Revisi</button>
              <button className='text-xs font-bold text-[#2ECC71] pb-3 px-2'>Terverifikasi</button>
              <button className='text-xs font-bold text-[#198182] pb-3 px-2'>Semua</button>
            </div>
            <div className='flex items-center gap-x-3 pb-3'>
              <div className='relative'>
                <Icon icon="mdi:magnify" className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg' />
                <input type="text" placeholder="Cari atlet..." className='pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#198182]' />
              </div>
              <button className='border border-gray-200 text-gray-700 text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-x-2'>
                <Icon icon="mdi:filter-variant" /> Lainnya
              </button>
            </div>
          </div>

          {/* Sub Filters */}
          <div className='flex items-center gap-x-3'>
            <select className='border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-[#198182] focus:outline-none appearance-none pr-8 relative bg-transparent'>
              <option>Semua Manager</option>
            </select>
            <select className='border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-[#198182] focus:outline-none appearance-none pr-8 bg-transparent'>
              <option>Semua Sekolah</option>
            </select>
            <select className='border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-[#198182] focus:outline-none appearance-none pr-8 bg-transparent'>
              <option>Semua Kategori</option>
            </select>
            <button className='text-xs font-bold text-gray-500 flex items-center gap-x-1 hover:text-gray-700'>
              <Icon icon="mdi:refresh" /> Reset
            </button>
          </div>

          {/* Table */}
          <div className='w-full overflow-x-auto mt-2'>
            <table className='w-full text-left border-collapse'>
              <thead>
                <tr className='bg-gray-50/50 text-gray-500 text-[10px] font-bold border-b border-gray-100'>
                  <th className='py-3 px-4 rounded-tl-xl'>Nama Atlet</th>
                  <th className='py-3 px-4'>Kategori</th>
                  <th className='py-3 px-4'>Sekolah</th>
                  <th className='py-3 px-4'>Manager</th>
                  <th className='py-3 px-4'>Dokumen</th>
                  <th className='py-3 px-4'>Status</th>
                  <th className='py-3 px-4 rounded-tr-xl text-center'>Aksi</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-100'>
                {dummyData.map((row, index) => (
                  <tr key={index} className='hover:bg-gray-50/50 transition-colors'>
                    <td className='py-4 px-4'>
                      <div className='flex items-center gap-x-3'>
                        <div className='w-9 h-9 rounded-full bg-[#E6F3F3] text-[#198182] font-bold text-xs flex items-center justify-center flex-shrink-0'>
                          AS
                        </div>
                        <div className='flex flex-col'>
                          <span className='text-xs font-bold text-gray-900'>{row.name}</span>
                          <span className='text-[10px] text-gray-500 font-medium'>ID : {row.id}</span>
                        </div>
                      </div>
                    </td>
                    <td className='py-4 px-4 text-xs font-bold text-gray-700'>{row.category}</td>
                    <td className='py-4 px-4'>
                      <span className='text-[11px] font-medium text-gray-600 block w-32'>{row.school}</span>
                    </td>
                    <td className='py-4 px-4'>
                      <div className='flex flex-col'>
                        <span className='text-xs font-bold text-gray-900'>{row.managerName}</span>
                        <span className='text-[10px] text-gray-500 font-medium'>ID: {row.managerId}</span>
                      </div>
                    </td>
                    <td className='py-4 px-4'>
                      <div className='flex flex-col gap-y-1'>
                        {row.docs.map((doc, i) => (
                          <div key={i} className='flex items-center gap-x-1.5'>
                            <Icon icon="mdi:file-document" className='text-gray-400 text-sm' />
                            <span className='text-[10px] font-medium text-gray-600'>{doc.name}</span>
                            {doc.status === 'pending' && <span className='text-yellow-500'></span>}
                            {doc.status === 'rejected' && <Icon icon="mdi:close" className='text-red-500 text-xs font-black' />}
                            {doc.status === 'verified' && <Icon icon="mdi:check" className='text-[#2ECC71] text-xs font-black' />}
                          </div>
                        ))}
                        <span className={`text-[10px] font-bold mt-1 ${row.status === 'Ditinjau' ? 'text-red-500' : 'text-[#2ECC71]'}`}>{row.docCount}</span>
                      </div>
                    </td>
                    <td className='py-4 px-4'>
                      <div className='flex flex-col gap-y-1.5'>
                        {row.status === 'Ditinjau' ? (
                          <span className='text-[10px] font-bold text-[#F39C12] flex items-center gap-x-1'><Icon icon="mdi:alert" className='text-sm' /> Ditinjau</span>
                        ) : (
                          <span className='text-[10px] font-bold text-[#2ECC71] flex items-center gap-x-1'><Icon icon="mdi:check-circle" className='text-sm' /> Terverifikasi</span>
                        )}
                        <div className='flex flex-col'>
                          <span className='text-[8px] text-gray-400'>Upload baru</span>
                          <span className='text-[9px] font-medium text-gray-500'>{row.time}</span>
                        </div>
                      </div>
                    </td>
                    <td className='py-4 px-4 text-center'>
                      <button 
                        onClick={() => setIsDetailOpen(true)}
                        className='bg-[#198182] hover:bg-[#124747] text-white text-[11px] font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-x-1 mx-auto'
                      >
                        Lihat Detail <Icon icon="mdi:arrow-right" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className='flex items-center justify-between border-t border-gray-100 pt-4'>
            <span className='text-[11px] font-bold text-[#198182]'>Menampilkan 1 - 10 dari 25 data</span>
            <div className='flex items-center gap-x-4'>
              <button className='text-gray-400 hover:text-[#198182] transition-colors cursor-pointer'><Icon icon="mdi:chevron-left" className='text-xl' /></button>
              <button className='text-[#198182] hover:opacity-80 transition-opacity cursor-pointer'><Icon icon="mdi:chevron-right" className='text-xl' /></button>
            </div>
          </div>
        </div>

      </main>

      <ModalDetailAtlet 
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
      />
    </div>
  )
}
