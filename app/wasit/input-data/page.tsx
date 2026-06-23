'use client'

import SidebarWasit from '@/components/SidebarWasit'
import React, { useState } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import ModalSuccessSubmit from '@/components/wasit/ModalSuccessSubmit'

type StatusHeat = 'belum_dimulai' | 'input' | 'menunggu_verifikasi' | 'published';

export default function WasitInputDataPage() {
  const [activeStatus, setActiveStatus] = useState<StatusHeat>('input');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Daftar Heat di sebelah kiri
  const daftarHeat = [
    { title: '50m Gaya Bebas Putra', subtitle: 'Heat 5 dari 7', status: 'input', label: 'Sedang Dikerjakan' },
    { title: '50m Gaya Bebas Putra', subtitle: 'Heat 5 dari 7', status: 'belum_dimulai', label: 'Belum Dimulai' },
    { title: '50m Gaya Bebas Putra', subtitle: 'Heat 5 dari 7', status: 'menunggu_verifikasi', label: 'Menunggu Verifikasi Admin' },
    { title: '50m Gaya Bebas Putra', subtitle: 'Heat 5 dari 7', status: 'published', label: 'Data Telah Publish' },
  ];

  const handleSubmit = () => {
    setIsModalOpen(true);
    // Di aplikasi sungguhan, update status activeStatus setelah submit sukses.
  };

  const renderRightPanel = () => {
    switch (activeStatus) {
      case 'input':
        return (
          <div className='flex flex-col h-full gap-y-4'>
            <div className='flex items-center justify-between'>
              <h2 className='text-xl font-extrabold text-gray-900'>50m Gaya Bebas Putra</h2>
              <span className='bg-[#E8F8F0] text-[#2ECC71] text-xs font-bold px-4 py-1.5 rounded-full'>Heat 5 dari 7</span>
            </div>

            <div className='bg-[#E6F3F3]/60 border border-[#D1F2DF] rounded-xl p-3.5 flex items-center gap-x-2'>
              <div className='w-5 h-5 rounded-full bg-[#198182] text-white flex items-center justify-center flex-shrink-0 text-xs'>
                <Icon icon="mdi:exclamation-thick" />
              </div>
              <span className='text-[11px] font-bold text-[#124747]'>Masukkan hasil waktu setiap lane dengan format mm:ss.cc (contoh: 00:27.15)</span>
            </div>

            <div className='border border-gray-200 rounded-2xl overflow-hidden mt-2 bg-white'>
              <table className='w-full text-center'>
                <thead className='bg-gray-50 border-b border-gray-200'>
                  <tr className='text-[11px] font-bold text-gray-800'>
                    <th className='py-4'>Lane</th>
                    <th className='py-4 text-left pl-4'>Atlet</th>
                    <th className='py-4 text-left'>Asal Institusi</th>
                    <th className='py-4'>Waktu</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100'>
                  {[1,2,3,4,5,6,7,8].map((lane) => (
                    <tr key={lane} className='hover:bg-gray-50/30 transition-colors'>
                      <td className='py-4 text-xs font-extrabold text-gray-900'>{lane}</td>
                      <td className='py-4 text-[11px] font-medium text-gray-700 text-left pl-4'>Budi Santoso</td>
                      <td className='py-4 text-[11px] font-medium text-gray-600 text-left'>SMA Negeri 1 Yogyakarta</td>
                      <td className='py-4'>
                        <div className='relative w-fit mx-auto'>
                          <input 
                            type="text" 
                            placeholder="mm:ss.cc" 
                            className={`border ${lane === 2 ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-1.5 text-xs text-center w-24 focus:outline-none focus:border-[#198182] font-medium text-[#198182]`}
                          />
                          {lane === 2 && (
                            <div className='absolute -right-2 -top-2 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[8px]'>!</div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className='mt-auto flex flex-col gap-y-4'>
              <div className='bg-[#FFF9E6] border border-[#FDEBD0] rounded-xl p-5 flex items-start gap-x-4'>
                <div className='w-8 h-8 rounded-full bg-[#FAD7A1] text-[#D35400] flex items-center justify-center text-lg flex-shrink-0 mt-1'>
                  <Icon icon="mdi:alert" />
                </div>
                <div className='flex flex-col gap-y-1.5'>
                  <span className='text-[13px] font-bold text-gray-900'>Pastikan data sudah benar sebelum dikirim</span>
                  <ul className='text-[11px] font-medium text-gray-700 list-disc pl-4 flex flex-col gap-y-0.5'>
                    <li>Periksa kembali waktu di setiap lane</li>
                    <li>Pastikan tidak ada lane yang kosong</li>
                    <li>Setelah dikirim, data akan menunggu kurasi admin</li>
                  </ul>
                  <span className='text-[10px] font-medium text-gray-500 italic mt-1'>*Data yang sudah dikirim tidak dapat diubah. Jika ada kesalahan, hubungi admin.</span>
                </div>
              </div>
              <button 
                onClick={handleSubmit}
                className='w-full bg-[#198182] hover:bg-[#124747] text-white font-bold text-xs py-3.5 rounded-xl transition-colors shadow-sm'
              >
                Kirim Hasil Heat
              </button>
            </div>
          </div>
        );
      
      case 'menunggu_verifikasi':
        return (
          <div className='flex flex-col h-full gap-y-4'>
            <div className='flex items-center justify-between'>
              <h2 className='text-xl font-extrabold text-gray-900'>50m Gaya Bebas Putra</h2>
              <span className='bg-[#E8F8F0] text-[#2ECC71] text-xs font-bold px-4 py-1.5 rounded-full'>Heat 5 dari 7</span>
            </div>

            <div className='bg-[#E6F3F3]/60 border border-[#D1F2DF] rounded-xl p-3.5 flex items-center gap-x-2'>
              <div className='w-5 h-5 rounded-full bg-[#198182] text-white flex items-center justify-center flex-shrink-0 text-xs'>
                <Icon icon="mdi:exclamation-thick" />
              </div>
              <span className='text-[11px] font-bold text-[#124747]'>Kritik dan proses terhadap hasil yang telah di-publish hanya akan berlaku selama 15 menit</span>
            </div>

            <div className='border border-gray-200 rounded-2xl overflow-x-auto mt-2 bg-white w-full'>
              <table className='w-full min-w-[500px] text-center'>
                <thead className='bg-gray-50 border-b border-gray-200'>
                  <tr className='text-[11px] font-bold text-gray-800'>
                    <th className='py-4'>Lane</th>
                    <th className='py-4 text-left pl-4'>Atlet</th>
                    <th className='py-4 text-left'>Asal Institusi</th>
                    <th className='py-4'>Waktu</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100'>
                  {[1,2,3,4,5,6,7,8].map((lane) => (
                    <tr key={lane} className='hover:bg-gray-50/30 transition-colors'>
                      <td className='py-4 text-xs font-extrabold text-gray-900'>{lane}</td>
                      <td className='py-4 text-[11px] font-medium text-gray-700 text-left pl-4'>Budi Santoso</td>
                      <td className='py-4 text-[11px] font-medium text-gray-600 text-left'>SMA Negeri 1 Yogyakarta</td>
                      <td className='py-4'>
                        <div className='border border-gray-300 bg-gray-50 rounded-lg px-3 py-1.5 text-xs text-center w-24 font-bold text-[#198182] mx-auto'>
                          00:02.21
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className='mt-auto bg-[#FFF9E6] border border-[#FDEBD0] rounded-xl p-5 flex items-center gap-x-4'>
              <div className='w-10 h-10 rounded-full bg-[#F39C12] text-white flex items-center justify-center text-xl flex-shrink-0'>
                <Icon icon="mdi:alert" />
              </div>
              <div className='flex flex-col gap-y-0.5'>
                <span className='text-xs font-bold text-gray-900'>Data Akan Diverifikasi Secepatnya oleh Admin</span>
                <span className='text-[10px] font-medium text-gray-600'>*Data yang sudah dikirim tidak dapat diubah. Jika ada kesalahan, hubungi admin.</span>
              </div>
            </div>
          </div>
        );

      case 'published':
        return (
          <div className='flex flex-col h-full gap-y-4'>
            <div className='flex items-center justify-between'>
              <h2 className='text-xl font-extrabold text-gray-900'>50m Gaya Bebas Putra</h2>
              <span className='bg-[#E8F8F0] text-[#2ECC71] text-xs font-bold px-4 py-1.5 rounded-full'>Heat 5 dari 7</span>
            </div>

            <div className='bg-[#E6F3F3]/60 border border-[#D1F2DF] rounded-xl p-3.5 flex items-center justify-between relative overflow-hidden'>
              <div className='flex items-center gap-x-2'>
                <div className='w-5 h-5 rounded-full bg-[#198182] text-white flex items-center justify-center flex-shrink-0 text-xs'>
                  <Icon icon="mdi:exclamation-thick" />
                </div>
                <span className='text-[11px] font-bold text-[#124747]'>Kritik dan proses terhadap hasil yang telah di-publish hanya akan berlaku selama 15 menit</span>
              </div>
              <div className='bg-[#D1F2DF] text-[#124747] text-[9px] font-bold px-3 py-1 rounded absolute right-4 top-1/2 -translate-y-1/2'>
                00:02.21 diubah<br/>menjadi 00:02.21
              </div>
            </div>

            <div className='border border-gray-200 rounded-2xl overflow-hidden mt-2 bg-white'>
              <table className='w-full text-center'>
                <thead className='bg-gray-50 border-b border-gray-200'>
                  <tr className='text-[11px] font-bold text-gray-800'>
                    <th className='py-4'>Lane</th>
                    <th className='py-4 text-left pl-4'>Atlet</th>
                    <th className='py-4 text-left'>Asal Institusi</th>
                    <th className='py-4'>Waktu</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100'>
                  {[1,2,3,4,5,6,7,8].map((lane) => (
                    <tr key={lane} className='hover:bg-gray-50/30 transition-colors'>
                      <td className='py-4 text-xs font-extrabold text-gray-900'>{lane}</td>
                      <td className='py-4 text-[11px] font-medium text-gray-700 text-left pl-4'>Budi Santoso</td>
                      <td className='py-4 text-[11px] font-medium text-gray-600 text-left'>SMA Negeri 1 Yogyakarta</td>
                      <td className='py-4 relative'>
                        <div className={`border ${lane === 2 ? 'border-red-500' : 'border-[#198182]'} rounded-lg px-3 py-1.5 text-xs text-center w-24 font-bold text-[#198182] mx-auto relative`}>
                          00:02.21
                          {lane === 2 && (
                            <div className='absolute -right-1.5 -top-1.5 w-3.5 h-3.5 bg-red-500 text-white rounded-full flex items-center justify-center text-[8px] font-bold'>!</div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className='mt-auto bg-[#FFF9E6] border border-[#FDEBD0] rounded-xl p-5 flex items-center gap-x-4'>
              <div className='w-10 h-10 rounded-full bg-[#F39C12] text-white flex items-center justify-center text-xl flex-shrink-0'>
                <Icon icon="mdi:clock-outline" />
              </div>
              <div className='flex flex-col gap-y-0.5'>
                <span className='text-lg font-extrabold text-gray-900'>00 : 10 : 53</span>
                <span className='text-[11px] font-medium text-gray-600'>Waktu yang tersisa untuk melakukan protes dan kritik terhadap hasil</span>
              </div>
            </div>
          </div>
        );

      case 'belum_dimulai':
      default:
        return (
          <div className='flex flex-col h-full items-center justify-center opacity-50'>
            <Icon icon="mdi:timer-sand" className='text-6xl text-gray-400 mb-4' />
            <h2 className='text-lg font-bold text-gray-600'>Heat Belum Dimulai</h2>
            <p className='text-xs text-gray-500'>Anda belum bisa melakukan input waktu untuk heat ini.</p>
          </div>
        );
    }
  };

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <SidebarWasit />
      
      <main className='pl-[290px] pr-8 py-8 w-full max-w-full min-h-screen flex flex-col gap-y-6 overflow-x-hidden'>
        
        {/* Header */}
        <div className='flex items-start justify-between'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Halo, Wasit 001</h1>
            <p className='text-xs text-[#198182] font-medium'>Inputkan data dengan seteliti mungkin!</p>
          </div>
          <div className='w-16 h-12 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0'>
             <Image src="/images/login/logo_gsc.png" alt="Logo" width={64} height={48} className="object-cover w-full h-full" />
          </div>
        </div>

        {/* Simulasi State Buttons (Dev Only) */}
        <div className="flex gap-x-2 bg-gray-100 p-2 rounded-xl border border-gray-200 w-fit">
          <span className="text-[10px] font-bold text-gray-500 self-center mr-2">Simulasi Klik Card Kiri:</span>
          <button onClick={() => setActiveStatus('input')} className={`text-[10px] px-3 py-1 rounded-md font-bold ${activeStatus === 'input' ? 'bg-[#198182] text-white' : 'bg-white text-gray-600'}`}>Sedang Dikerjakan</button>
          <button onClick={() => setActiveStatus('menunggu_verifikasi')} className={`text-[10px] px-3 py-1 rounded-md font-bold ${activeStatus === 'menunggu_verifikasi' ? 'bg-[#198182] text-white' : 'bg-white text-gray-600'}`}>Menunggu Verif</button>
          <button onClick={() => setActiveStatus('published')} className={`text-[10px] px-3 py-1 rounded-md font-bold ${activeStatus === 'published' ? 'bg-[#198182] text-white' : 'bg-white text-gray-600'}`}>Data Telah Publish</button>
        </div>

        {/* Main Content Area */}
        <div className='flex flex-col lg:flex-row gap-6 lg:gap-8 h-auto lg:h-[75vh] w-full'>
            
          {/* Left Column: Daftar Heat */}
          <div className='w-full lg:w-[350px] flex-shrink-0 bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4 h-[400px] lg:h-full'>
            <div className='flex items-center justify-between mb-2'>
              <h3 className='text-sm font-bold text-gray-900'>Daftar Heat Hari Ini</h3>
              <button className='text-gray-600 hover:text-[#198182]'><Icon icon="mdi:upload" className='text-lg'/></button>
            </div>

            <div className='flex flex-col gap-y-3 overflow-y-auto custom-scrollbar pr-2 flex-1'>
              {daftarHeat.map((item, idx) => (
                <div 
                  key={idx} 
                  onClick={() => setActiveStatus(item.status as StatusHeat)}
                  className={`rounded-2xl p-4 border transition-all cursor-pointer flex flex-col gap-y-3 group ${
                    activeStatus === item.status ? 'bg-white border-[#198182] shadow-sm' : 'bg-white border-gray-100 hover:border-[#198182]/50'
                  }`}
                >
                  <div className='flex items-start justify-between'>
                    <div className='flex flex-col'>
                      <span className='text-xs font-bold text-gray-900'>{item.title}</span>
                      <span className='text-[10px] font-medium text-[#198182] mt-0.5'>{item.subtitle}</span>
                    </div>
                    <Icon icon="mdi:chevron-right" className={`text-lg ${activeStatus === item.status ? 'text-[#198182]' : 'text-gray-400'}`} />
                  </div>
                  
                  {/* Badges */}
                  <div className='w-fit'>
                    {item.status === 'input' && (
                      <span className='bg-[#E8F8F0] border border-[#D1F2DF] text-[#2ECC71] text-[9px] font-bold px-3 py-1.5 rounded-md flex items-center gap-x-1'>
                        {item.label} <Icon icon="mdi:pencil-circle" className="text-sm" />
                      </span>
                    )}
                    {item.status === 'belum_dimulai' && (
                      <span className='bg-gray-100 text-gray-500 text-[9px] font-bold px-3 py-1.5 rounded-md border border-gray-200'>
                        {item.label}
                      </span>
                    )}
                    {item.status === 'menunggu_verifikasi' && (
                      <span className='bg-[#FFF9E6] border border-[#FDEBD0] text-[#F39C12] text-[9px] font-bold px-3 py-1.5 rounded-md'>
                        {item.label}
                      </span>
                    )}
                    {item.status === 'published' && (
                      <span className='bg-[#E8F8F0] border border-[#D1F2DF] text-[#2ECC71] text-[9px] font-bold px-3 py-1.5 rounded-md flex items-center gap-x-1'>
                        {item.label} <Icon icon="mdi:check-circle" className="text-[#F39C12]" /> {/* Icon di mockup pakai icon kuning */}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Detail Panel */}
          <div className='flex-1 min-w-0 bg-white rounded-2xl p-6 lg:p-8 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] h-auto lg:h-full flex flex-col overflow-y-auto custom-scrollbar'>
            {renderRightPanel()}
          </div>

        </div>

      </main>

      <ModalSuccessSubmit 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        heatInfo="Heat 5 Gaya Bebas Putra 50m"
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
