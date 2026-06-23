'use client'

import SidebarAdmin from '@/components/SidebarAdmin'
import React, { useState } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import ModalApprovalBukuAcara from '@/components/admin/ModalApprovalBukuAcara'

type PageState = 'dibuka' | 'ditutup' | 'generated';

export default function AdminBukuAcaraPage() {
  const [pageState, setPageState] = useState<PageState>('dibuka');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLomba, setSelectedLomba] = useState<any>(null);

  const dummyTableData = [
    { nomor: '50m Gaya Bebas Putra', kategori: 'Individu - Putra', peserta: '32 Peserta', heat: '5 Heat' },
    { nomor: '50m Gaya Bebas Putra', kategori: 'Individu - Putra', peserta: '32 Peserta', heat: '5 Heat' },
    { nomor: '50m Gaya Bebas Putra', kategori: 'Individu - Putra', peserta: '32 Peserta', heat: '5 Heat' },
    { nomor: '50m Gaya Bebas Putra', kategori: 'Individu - Putra', peserta: '32 Peserta', heat: '5 Heat' },
    { nomor: '50m Gaya Bebas Putra', kategori: 'Individu - Putra', peserta: '32 Peserta', heat: '5 Heat' },
  ];

  const handleApproveClick = (lomba: any) => {
    setSelectedLomba({ nomor: 'Gaya Bebas 50m', kategoriGender: 'Putra' }); // Simplified parsing for mockup
    setIsModalOpen(true);
  };

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <SidebarAdmin />
      
      <main className='pl-[290px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>
        
        {/* Header Title & Top Right Logo */}
        <div className='flex items-start justify-between'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Buku Acara</h1>
            <p className='text-xs text-gray-500 font-medium'>Informasi mengenai urutan lane sebelum pertandingan</p>
          </div>
          <div className='w-16 h-12 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0'>
             <Image src="/images/login/logo_gsc.png" alt="Logo" width={64} height={48} className="object-cover w-full h-full" />
          </div>
        </div>

        {/* Development Controls (Temporary for simulating state changes) */}
        <div className="flex gap-x-2 bg-gray-100 p-2 rounded-xl border border-gray-200 w-fit">
          <span className="text-xs font-bold text-gray-500 self-center mr-2">Simulasi State:</span>
          <button onClick={() => setPageState('dibuka')} className={`text-[10px] px-3 py-1 rounded-md font-bold ${pageState === 'dibuka' ? 'bg-[#198182] text-white' : 'bg-white text-gray-600'}`}>Pendaftaran Dibuka</button>
          <button onClick={() => setPageState('ditutup')} className={`text-[10px] px-3 py-1 rounded-md font-bold ${pageState === 'ditutup' ? 'bg-[#198182] text-white' : 'bg-white text-gray-600'}`}>Pendaftaran Ditutup</button>
          <button onClick={() => setPageState('generated')} className={`text-[10px] px-3 py-1 rounded-md font-bold ${pageState === 'generated' ? 'bg-[#198182] text-white' : 'bg-white text-gray-600'}`}>Sudah Generate</button>
        </div>

        {/* Top Cards Section (State 1 & 2 vs State 3) */}
        {pageState !== 'generated' ? (
          // View: Dibuka / Ditutup
          <div className='flex flex-col gap-y-4'>
            <div className='grid grid-cols-3 gap-4'>
              {/* Card Status Pendaftaran */}
              <div className='col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-6'>
                <div className='flex items-center justify-between border-b border-gray-100 pb-4'>
                  <h2 className='text-lg font-bold text-gray-900'>Status Pendaftaran</h2>
                  {pageState === 'dibuka' ? (
                    <span className='bg-[#E8F8F0] text-[#2ECC71] text-[10px] font-bold px-3 py-1 rounded-md'>Pendaftaran Dibuka</span>
                  ) : (
                    <span className='bg-[#FCE8E6] text-[#E63946] text-[10px] font-bold px-3 py-1 rounded-md'>Pendaftaran Ditutup</span>
                  )}
                </div>
                <div className='flex items-center gap-x-12'>
                  <div className='flex flex-col gap-y-2'>
                    <span className='text-xs font-medium text-gray-500'>Deadline Pendaftaran</span>
                    <span className='text-lg font-extrabold text-gray-900'>30 Juli 2026, 23:59</span>
                  </div>
                  <div className='w-px h-10 bg-gray-200'></div>
                  <div className='flex flex-col gap-y-2'>
                    <span className='text-xs font-medium text-gray-500'>Sisa Waktu</span>
                    {pageState === 'dibuka' ? (
                      <span className='text-lg font-extrabold text-[#198182]'>3 Hari 12 Jam 25 Menit</span>
                    ) : (
                      <span className='text-lg font-extrabold text-[#198182]'>0 Hari 0 Jam 0 Menit</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Card Tentang Buku Acara */}
              <div className='col-span-1 bg-[#E8F8F0]/40 rounded-2xl p-6 border border-[#D1F2DF] shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col justify-between'>
                <div className='flex flex-col gap-y-2'>
                  <div className='flex items-center gap-x-2 text-[#124747]'>
                    <Icon icon="mdi:alert-circle" className='text-xl' />
                    <h2 className='text-sm font-bold'>Tentang Buku Acara</h2>
                  </div>
                  <p className='text-[10px] font-medium text-gray-600 leading-relaxed text-justify'>
                    Buku acara berisi informasi urutan pertandingan (heat & lane) yang disusun berdasarkan waktu terbaik (seed time). Setelah pendaftaran ditutup, sistem akan mengolah data dan Anda dapat membuat buku acara.
                  </p>
                </div>
                <button 
                  disabled={pageState === 'dibuka'}
                  onClick={() => setPageState('generated')}
                  className={`mt-4 text-[10px] font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-x-2 transition-all w-fit self-end ${
                    pageState === 'dibuka' 
                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                      : 'bg-[#124747] text-white hover:bg-[#198182] cursor-pointer shadow-md'
                  }`}
                >
                  Generate Buku Acara <Icon icon="mdi:arrow-right" />
                </button>
              </div>
            </div>

            {/* 3 Small Cards */}
            <div className='grid grid-cols-3 gap-4'>
              <div className='bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex items-center gap-x-5'>
                <div className='w-12 h-12 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-2xl'>
                  <Icon icon="mdi:users" />
                </div>
                <div className='flex flex-col'>
                  <span className='text-[11px] font-bold text-gray-900'>Total Atlet</span>
                  <span className='text-2xl font-extrabold text-[#198182] -mt-1'>198</span>
                  <span className='text-[9px] font-medium text-gray-500'>Terdaftar</span>
                </div>
              </div>
              <div className='bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex items-center gap-x-5'>
                <div className='w-12 h-12 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-2xl'>
                  <Icon icon="fa-solid:swimmer" />
                </div>
                <div className='flex flex-col'>
                  <span className='text-[11px] font-bold text-gray-900'>Total Pertandingan</span>
                  <span className='text-2xl font-extrabold text-[#198182] -mt-1'>257</span>
                  <span className='text-[9px] font-medium text-gray-500'>Heat</span>
                </div>
              </div>
              <div className='bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex items-center gap-x-5'>
                <div className='w-12 h-12 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-2xl'>
                  <Icon icon="mdi:trophy" />
                </div>
                <div className='flex flex-col'>
                  <span className='text-[11px] font-bold text-gray-900'>Total Nomor Lomba</span>
                  <span className='text-2xl font-extrabold text-[#198182] -mt-1'>22</span>
                  <span className='text-[9px] font-medium text-gray-500'>Terdaftar</span>
                </div>
              </div>
            </div>

            {/* Alert Banner */}
            {pageState === 'dibuka' ? (
              <div className='bg-[#FFF9E6] border border-[#FDEBD0] rounded-xl p-5 flex items-center gap-x-4 mt-2'>
                <div className='w-10 h-10 rounded-full bg-[#FAD7A1] text-[#D35400] flex items-center justify-center text-xl'>
                  <Icon icon="mdi:alert" />
                </div>
                <div className='flex flex-col'>
                  <span className='text-sm font-bold text-gray-900'>Buku Acara Belum Tersedia</span>
                  <span className='text-[11px] font-medium text-gray-600'>Buku acara akan dapat dibuat setelah pendaftaran ditutup.</span>
                </div>
              </div>
            ) : (
              <div className='bg-[#E8F8F0] border border-[#D1F2DF] rounded-xl p-5 flex items-center gap-x-4 mt-2'>
                <div className='w-10 h-10 rounded-full bg-[#FAD7A1] text-[#D35400] flex items-center justify-center text-xl'>
                  <Icon icon="mdi:alert" />
                </div>
                <div className='flex flex-col'>
                  <span className='text-sm font-bold text-gray-900'>Buku Acara Sudah Tersedia</span>
                  <span className='text-[11px] font-medium text-gray-600'>Buku acara akan dapat langsung di-generate setelah pendaftaran ditutup.</span>
                </div>
              </div>
            )}
          </div>
        ) : (
          // View: Generated
          <div className='flex flex-col gap-y-6'>
            
            <div className='grid grid-cols-3 gap-4'>
              {/* Card Status Buku Acara */}
              <div className='col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-6'>
                <div className='flex items-center justify-between border-b border-gray-100 pb-4'>
                  <h2 className='text-lg font-bold text-gray-900'>Status Buku Acara</h2>
                  <span className='bg-[#FFF9E6] text-[#F39C12] text-[10px] font-bold px-3 py-1 rounded-md'>Pendaftaran Ditutup</span>
                </div>
                <div className='flex items-center gap-x-12'>
                  <div className='flex flex-col gap-y-2'>
                    <span className='text-xs font-medium text-gray-500'>Terakhir dilihat</span>
                    <span className='text-lg font-extrabold text-gray-900'>30 Juli 2026, 23:59</span>
                  </div>
                  <div className='w-px h-10 bg-gray-200'></div>
                  <div className='flex flex-col gap-y-2'>
                    <span className='text-xs font-medium text-gray-500'>Dibuat oleh</span>
                    <span className='text-lg font-extrabold text-gray-900'>Admin #001A</span>
                  </div>
                </div>
              </div>

              {/* Card Tentang Buku Acara - Generated State */}
              <div className='col-span-1 bg-[#FFF9E6]/60 rounded-2xl p-6 border border-[#FDEBD0] shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col justify-between'>
                <div className='flex flex-col gap-y-2'>
                  <div className='flex items-center gap-x-2 text-[#D35400]'>
                    <Icon icon="mdi:alert-circle" className='text-xl' />
                    <h2 className='text-sm font-bold'>Tentang Buku Acara</h2>
                  </div>
                  <p className='text-[10px] font-medium text-gray-700 leading-relaxed text-justify'>
                    Buku acara masih dalam tahap draft. Silahkan review sebelum ditampilkan ke publik!
                  </p>
                </div>
                <div className='flex items-center justify-end gap-x-3 mt-4'>
                  <button disabled className='bg-gray-100 text-gray-400 text-[10px] font-bold py-2.5 px-4 rounded-xl flex items-center justify-center transition-all cursor-not-allowed'>
                    Tampilkan Data ke Publik
                  </button>
                  <button className='bg-white border border-[#198182] text-[#198182] hover:bg-[#E6F3F3] text-[10px] font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-x-2 transition-all cursor-pointer'>
                    Ekspor Data <Icon icon="mdi:file-export" />
                  </button>
                </div>
              </div>
            </div>

            {/* Table Container */}
            <div className='bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4'>
              
              {/* Filters */}
              <div className='flex items-center gap-x-3'>
                <select className='border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-[#198182] focus:outline-none appearance-none pr-8 relative bg-transparent'>
                  <option>Semua Gaya</option>
                </select>
                <select className='border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-[#198182] focus:outline-none appearance-none pr-8 bg-transparent'>
                  <option>Semua Kategori Nomor</option>
                </select>
                <select className='border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold text-[#198182] focus:outline-none appearance-none pr-8 bg-transparent'>
                  <option>Semua Jenis Kelamin</option>
                </select>
              </div>

              {/* Table */}
              <div className='w-full overflow-x-auto mt-2'>
                <table className='w-full text-center border-collapse'>
                  <thead>
                    <tr className='bg-[#E8F8F0]/60 text-gray-800 text-[11px] font-bold border-b border-[#D1F2DF]'>
                      <th className='py-4 px-6 rounded-tl-xl text-left'>Nomor Lomba</th>
                      <th className='py-4 px-4'>Kategori</th>
                      <th className='py-4 px-4'>Peserta</th>
                      <th className='py-4 px-4'>Total Heat</th>
                      <th className='py-4 px-4 rounded-tr-xl'>Aksi</th>
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-gray-100'>
                    {dummyTableData.map((row, index) => (
                      <tr key={index} className='hover:bg-gray-50/50 transition-colors'>
                        <td className='py-4 px-6 text-xs font-bold text-gray-800 text-left'>{row.nomor}</td>
                        <td className='py-4 px-4 text-xs font-medium text-gray-600'>{row.kategori}</td>
                        <td className='py-4 px-4 text-xs font-bold text-gray-800'>{row.peserta}</td>
                        <td className='py-4 px-4 text-xs font-bold text-gray-800'>{row.heat}</td>
                        <td className='py-4 px-4'>
                          <button 
                            onClick={() => handleApproveClick(row)}
                            className='bg-[#124747] hover:bg-[#198182] text-white text-[10px] font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-x-2 mx-auto'
                          >
                            Approve Buku Acara <Icon icon="mdi:arrow-right" />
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

          </div>
        )}

      </main>

      <ModalApprovalBukuAcara 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        lombaData={selectedLomba}
      />
    </div>
  )
}
