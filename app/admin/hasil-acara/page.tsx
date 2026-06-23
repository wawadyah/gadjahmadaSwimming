'use client'

import SidebarAdmin from '@/components/SidebarAdmin'
import React, { useState } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'

type TabState = 'kurasi' | 'sementara' | 'final';

export default function AdminHasilAcaraPage() {
  const [activeTab, setActiveTab] = useState<TabState>('kurasi');

  // Dummy Data for Left Column List
  const leftListKurasi = [
    { title: '50m Gaya Bebas Putra', subtitle: 'Heat 5 dari 7 | Wasit 003', time: '14:35 WIB', status: 'Sedang Ditinjau', active: true },
    { title: '50m Gaya Bebas Putra', subtitle: 'Heat 5 dari 7 | Wasit 003', time: '14:35 WIB', status: 'Sedang Ditinjau', active: false },
    { title: '50m Gaya Bebas Putra', subtitle: 'Heat 5 dari 7 | Wasit 003', time: '14:35 WIB', status: 'Sedang Ditinjau', active: false },
    { title: '50m Gaya Bebas Putra', subtitle: 'Heat 5 dari 7 | Wasit 003', time: '14:35 WIB', status: 'Sedang Ditinjau', active: false },
  ];

  const renderRightPanel = () => {
    switch (activeTab) {
      case 'kurasi':
        return (
          <div className='flex flex-col h-full'>
            <div className='flex items-center justify-between border-b border-gray-100 pb-4 mb-4'>
              <div className='flex items-center gap-x-4'>
                <div className='w-12 h-12 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-2xl'>
                  <Icon icon="fa-solid:swimmer" />
                </div>
                <div className='flex flex-col'>
                  <h2 className='text-lg font-bold text-gray-900 leading-tight'>Gaya Bebas Putra 50m</h2>
                  <div className='flex items-center gap-x-4 mt-1'>
                    <div className='flex flex-col'>
                      <span className='text-[10px] font-medium text-gray-500'>Wasit</span>
                      <span className='text-[11px] font-bold text-gray-900'>003</span>
                    </div>
                    <div className='w-px h-6 bg-gray-200'></div>
                    <div className='flex flex-col'>
                      <span className='text-[10px] font-medium text-gray-500'>Waktu Submit</span>
                      <span className='text-[11px] font-bold text-gray-900'>14:53</span>
                    </div>
                  </div>
                </div>
              </div>
              <span className='bg-[#FFF9E6] border border-[#FDEBD0] text-[#F39C12] text-[10px] font-bold px-3 py-1.5 rounded-md flex items-center gap-x-1.5'>
                <Icon icon="mdi:hourglass-empty" /> Menunggu Verifikasi
              </span>
            </div>

            <div className='border border-gray-200 rounded-xl overflow-hidden mb-4'>
              <table className='w-full text-center'>
                <thead className='bg-gray-50/50 border-b border-gray-200'>
                  <tr className='text-[11px] font-bold text-gray-800'>
                    <th className='py-3'>Lane</th>
                    <th className='py-3 text-left pl-4'>Atlet</th>
                    <th className='py-3 text-left'>Asal Institusi</th>
                    <th className='py-3'>Waktu</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100'>
                  {[1,2,3,4,5,6,7,8].map((lane) => (
                    <tr key={lane}>
                      <td className='py-3 text-[11px] font-extrabold text-gray-900'>{lane}</td>
                      <td className='py-3 text-[11px] font-medium text-gray-700 text-left pl-4'>Budi Santoso</td>
                      <td className='py-3 text-[11px] font-medium text-gray-600 text-left'>SMA Negeri 1 Yogyakarta</td>
                      <td className='py-3 text-[11px] font-extrabold text-[#198182]'>00:02:23</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className='bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl p-3 flex items-center gap-x-2 mb-6'>
              <Icon icon="mdi:information" className='text-[#198182] text-lg flex-shrink-0' />
              <span className='text-[10px] font-medium text-[#124747]'>Pastikan waktu yang diinput sudah benar dan sesuai dengan lembar catatan waktu resmi.</span>
            </div>

            <div className='flex items-center justify-end gap-x-3 mt-auto'>
              <button className='border border-[#E63946] text-[#E63946] hover:bg-[#FCE8E6] text-[11px] font-bold py-2.5 px-6 rounded-xl transition-colors cursor-pointer'>
                Ajukan Perbaikan Heat
              </button>
              <button className='bg-[#198182] hover:bg-[#124747] text-white text-[11px] font-bold py-2.5 px-6 rounded-xl flex items-center gap-x-2 transition-colors cursor-pointer'>
                Setujui Hasil Heat <Icon icon="mdi:plus" />
              </button>
            </div>
          </div>
        );
      
      case 'sementara':
        return (
          <div className='flex flex-col h-full'>
            <div className='flex items-center justify-between border-b border-gray-100 pb-4 mb-4'>
              <div className='flex items-center gap-x-4'>
                <div className='w-12 h-12 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-2xl'>
                  <Icon icon="fa-solid:swimmer" />
                </div>
                <div className='flex flex-col gap-y-1'>
                  <h2 className='text-lg font-bold text-gray-900 leading-tight'>Gaya Bebas Putra 50m</h2>
                  <span className='text-[11px] font-medium text-gray-500'>5/7 Heat telah selesai</span>
                </div>
              </div>
              <span className='bg-[#FCE8E6] border border-[#FADBD8] text-[#E63946] text-[10px] font-bold px-3 py-1.5 rounded-md flex items-center gap-x-1.5'>
                <Icon icon="mdi:alert-circle" /> Hasil Sementara
              </span>
            </div>

            <div className='bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl p-3 flex items-center gap-x-2 mb-4'>
              <Icon icon="mdi:information" className='text-[#198182] text-lg flex-shrink-0' />
              <span className='text-[10px] font-medium text-[#124747]'>Ranking sementara di bawah ini dapat berubah hingga seluruh heat selesai.</span>
            </div>

            <div className='border border-gray-200 rounded-xl overflow-hidden mb-6 flex-1'>
              <table className='w-full text-center'>
                <thead className='bg-gray-50/50 border-b border-gray-200'>
                  <tr className='text-[11px] font-bold text-gray-800'>
                    <th className='py-3'>Rank</th>
                    <th className='py-3 text-left pl-4'>Atlet</th>
                    <th className='py-3 text-left'>Asal Institusi</th>
                    <th className='py-3'>Heat</th>
                    <th className='py-3'>Waktu</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100'>
                  {[1,2,3,4,5,6,7,8].map((rank) => (
                    <tr key={rank}>
                      <td className='py-3'>
                        {rank === 1 ? (
                          <div className='w-6 h-6 rounded-full bg-[#F39C12] text-white flex items-center justify-center mx-auto text-[11px] font-extrabold shadow-md'>1</div>
                        ) : rank === 2 ? (
                          <div className='w-6 h-6 rounded-full bg-[#BDC3C7] text-white flex items-center justify-center mx-auto text-[11px] font-extrabold shadow-md'>2</div>
                        ) : rank === 3 ? (
                          <div className='w-6 h-6 rounded-full bg-[#D35400] text-white flex items-center justify-center mx-auto text-[11px] font-extrabold shadow-md'>3</div>
                        ) : (
                          <span className='text-[11px] font-extrabold text-gray-900'>{rank}</span>
                        )}
                      </td>
                      <td className='py-3 text-[11px] font-medium text-gray-700 text-left pl-4'>Budi Santoso</td>
                      <td className='py-3 text-[11px] font-medium text-gray-600 text-left'>SMA Negeri 1 Yogyakarta</td>
                      <td className='py-3 text-[11px] font-bold text-gray-800'>{rank <= 3 ? '1' : '4'}</td>
                      <td className='py-3 text-[11px] font-extrabold text-[#198182]'>00:02:23</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className='flex items-center justify-center mt-auto'>
              <button className='bg-[#124747] hover:bg-[#198182] text-white text-[11px] font-bold py-2.5 px-6 rounded-xl flex items-center gap-x-2 transition-colors cursor-pointer shadow-md'>
                Lihat Detail Heat <Icon icon="mdi:arrow-right" />
              </button>
            </div>
          </div>
        );

      case 'final':
        return (
          <div className='flex flex-col h-full'>
            <div className='flex items-center justify-between border-b border-gray-100 pb-4 mb-4'>
              <div className='flex items-center gap-x-4'>
                <div className='w-12 h-12 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-2xl'>
                  <Icon icon="fa-solid:swimmer" />
                </div>
                <div className='flex flex-col gap-y-1'>
                  <h2 className='text-lg font-bold text-gray-900 leading-tight'>Gaya Bebas Putra 50m</h2>
                  <span className='text-[11px] font-medium text-gray-500'>7/7 Heat telah selesai</span>
                </div>
              </div>
              <span className='bg-[#E8F8F0] border border-[#D1F2DF] text-[#2ECC71] text-[10px] font-bold px-3 py-1.5 rounded-md flex items-center gap-x-1.5'>
                <Icon icon="mdi:check-circle" /> Hasil Perlombaan Akhir
              </span>
            </div>

            <div className='bg-[#E8F8F0]/50 border border-[#D1F2DF] rounded-xl p-3 flex items-center gap-x-2 mb-4'>
              <Icon icon="mdi:information" className='text-[#2ECC71] text-lg flex-shrink-0' />
              <span className='text-[10px] font-medium text-[#124747]'>Ranking dibawah ini merupakan hasil final akumulasi total pertandingan yang telah berlangsung...</span>
            </div>

            <div className='flex-1 overflow-y-auto custom-scrollbar pr-2 flex flex-col gap-y-6 mb-4'>
              {/* Table SMA */}
              <div className='border border-gray-200 rounded-xl overflow-hidden relative'>
                <table className='w-full text-center'>
                  <thead className='bg-gray-50/50 border-b border-gray-200'>
                    <tr className='text-[11px] font-bold text-gray-800'>
                      <th className='py-3'>Rank</th>
                      <th className='py-3 text-left pl-4'>Atlet</th>
                      <th className='py-3 text-left'>Asal Institusi</th>
                      <th className='py-3'>Heat</th>
                      <th className='py-3'>Waktu</th>
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-gray-100'>
                    {[1,2,3].map((rank) => (
                      <tr key={rank}>
                        <td className='py-3'>
                          {rank === 1 && <div className='w-6 h-6 rounded-full bg-[#F39C12] text-white flex items-center justify-center mx-auto text-[11px] font-extrabold shadow-md'>1</div>}
                          {rank === 2 && <div className='w-6 h-6 rounded-full bg-[#BDC3C7] text-white flex items-center justify-center mx-auto text-[11px] font-extrabold shadow-md'>2</div>}
                          {rank === 3 && <div className='w-6 h-6 rounded-full bg-[#D35400] text-white flex items-center justify-center mx-auto text-[11px] font-extrabold shadow-md'>3</div>}
                        </td>
                        <td className='py-3 text-[11px] font-medium text-gray-700 text-left pl-4'>Budi Santoso</td>
                        <td className='py-3 text-[11px] font-medium text-gray-600 text-left'>SMA Negeri 1 Yogyakarta</td>
                        <td className='py-3 text-[11px] font-bold text-gray-800'>1</td>
                        <td className='py-3 text-[11px] font-extrabold text-[#198182]'>00:02:23</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className='bg-gray-50 border-t border-gray-200 p-2 flex justify-end'>
                  <span className='text-[10px] text-gray-500 hover:text-[#198182] cursor-pointer font-medium underline'>selengkapnya...</span>
                </div>
              </div>

              {/* Table Perguruan Tinggi */}
              <div className='border border-gray-200 rounded-xl overflow-hidden relative'>
                <table className='w-full text-center'>
                  <thead className='bg-gray-50/50 border-b border-gray-200'>
                    <tr className='text-[11px] font-bold text-gray-800'>
                      <th className='py-3'>Rank</th>
                      <th className='py-3 text-left pl-4'>Atlet</th>
                      <th className='py-3 text-left'>Asal Institusi</th>
                      <th className='py-3'>Heat</th>
                      <th className='py-3'>Waktu</th>
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-gray-100'>
                    {[1,2,3].map((rank) => (
                      <tr key={rank}>
                        <td className='py-3'>
                          {rank === 1 && <div className='w-6 h-6 rounded-full bg-[#F39C12] text-white flex items-center justify-center mx-auto text-[11px] font-extrabold shadow-md'>1</div>}
                          {rank === 2 && <div className='w-6 h-6 rounded-full bg-[#BDC3C7] text-white flex items-center justify-center mx-auto text-[11px] font-extrabold shadow-md'>2</div>}
                          {rank === 3 && <div className='w-6 h-6 rounded-full bg-[#D35400] text-white flex items-center justify-center mx-auto text-[11px] font-extrabold shadow-md'>3</div>}
                        </td>
                        <td className='py-3 text-[11px] font-medium text-gray-700 text-left pl-4'>Budi Santoso</td>
                        <td className='py-3 text-[11px] font-medium text-gray-600 text-left'>
                          {rank === 1 ? 'Universitas Gadjah Mada' : rank === 2 ? 'Institut Teknologi Bandung' : 'Universitas Indonesia'}
                        </td>
                        <td className='py-3 text-[11px] font-bold text-gray-800'>1</td>
                        <td className='py-3 text-[11px] font-extrabold text-[#198182]'>00:02:23</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className='bg-gray-50 border-t border-gray-200 p-2 flex justify-end'>
                  <span className='text-[10px] text-gray-500 hover:text-[#198182] cursor-pointer font-medium underline'>selengkapnya...</span>
                </div>
              </div>
            </div>

            <div className='flex items-center justify-center mt-auto border-t border-gray-100 pt-4'>
              <button className='border border-[#198182] text-[#198182] hover:bg-[#E6F3F3] text-[11px] font-bold py-2.5 px-6 rounded-xl flex items-center gap-x-2 transition-colors cursor-pointer'>
                Tampilkan Hasil <Icon icon="mdi:check" />
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <SidebarAdmin />
      
      <main className='pl-[290px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>
        
        {/* Header Title & Top Right Logo */}
        <div className='flex items-start justify-between'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Hasil Acara</h1>
            <p className='text-xs text-gray-500 font-medium'>Informasi mengenai hasil perlombaan dan publikasi juara kompetisi.</p>
          </div>
          <div className='w-16 h-12 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0'>
             <Image src="/images/login/logo_gsc.png" alt="Logo" width={64} height={48} className="object-cover w-full h-full" />
          </div>
        </div>

        {/* 3 Top Cards */}
        <div className='grid grid-cols-3 gap-4'>
          {/* Card 1 */}
          <div className='bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4'>
            <div className='flex items-center gap-x-4'>
              <div className='w-12 h-12 rounded-full bg-[#FFF9E6] text-[#F39C12] flex items-center justify-center text-2xl flex-shrink-0'>
                <Icon icon="mdi:alert" />
              </div>
              <div className='flex flex-col'>
                <span className='text-2xl font-extrabold text-[#198182]'>4</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Heat<br/>Menunggu Kurasi</span>
              </div>
            </div>
            <div className='bg-[#FFF9E6]/50 rounded-lg px-3 py-2'>
              <span className='text-[9px] font-medium text-gray-600 leading-tight block'>Belum diverifikasi admin, perlu segera ditinjau!</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className='bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4'>
            <div className='flex items-center gap-x-4'>
              <div className='w-12 h-12 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-2xl flex-shrink-0'>
                <Icon icon="fa-solid:swimmer" />
              </div>
              <div className='flex flex-col'>
                <span className='text-2xl font-extrabold text-[#198182]'>25</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Heat<br/>Telah Terkurasi</span>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[9px] font-medium text-gray-600 leading-tight block'>Hasil heat siap masuk ke hasil sementara</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className='bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4'>
            <div className='flex items-center gap-x-4'>
              <div className='w-12 h-12 rounded-full bg-[#E8F8F0] text-[#2ECC71] flex items-center justify-center text-2xl flex-shrink-0'>
                <Icon icon="mdi:trophy" />
              </div>
              <div className='flex flex-col'>
                <span className='text-2xl font-extrabold text-[#198182]'>6</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Nomor Lomba<br/>Telah Selesai</span>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[9px] font-medium text-gray-600 leading-tight block'>Hasil final telah dipublikasikan</span>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className='bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-6'>
          
          {/* Tabs */}
          <div className='flex items-center gap-x-8 border-b border-gray-100'>
            <button 
              onClick={() => setActiveTab('kurasi')}
              className={`text-[13px] font-bold pb-3 px-2 border-b-2 transition-colors ${activeTab === 'kurasi' ? 'text-[#198182] border-[#198182]' : 'text-gray-400 border-transparent hover:text-gray-600'}`}
            >
              Menunggu Kurasi
            </button>
            <button 
              onClick={() => setActiveTab('sementara')}
              className={`text-[13px] font-bold pb-3 px-2 border-b-2 transition-colors ${activeTab === 'sementara' ? 'text-[#198182] border-[#198182]' : 'text-gray-400 border-transparent hover:text-gray-600'}`}
            >
              Hasil Sementara
            </button>
            <button 
              onClick={() => setActiveTab('final')}
              className={`text-[13px] font-bold pb-3 px-2 border-b-2 transition-colors ${activeTab === 'final' ? 'text-[#198182] border-[#198182]' : 'text-gray-400 border-transparent hover:text-gray-600'}`}
            >
              Hasil Final
            </button>

            {/* Top right Search inside tab header area */}
            <div className='ml-auto flex items-center gap-x-3 pb-3'>
              <div className='relative'>
                <Icon icon="mdi:magnify" className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg' />
                <input type="text" placeholder="Cari atlet..." className='pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#198182]' />
              </div>
              <button className='border border-gray-200 text-gray-700 text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-x-2'>
                <Icon icon="mdi:filter-variant" /> Lainnya
              </button>
              <button className='text-xs font-bold text-gray-500 flex items-center gap-x-1 hover:text-gray-700 ml-2'>
                <Icon icon="mdi:refresh" /> Reset
              </button>
            </div>
          </div>

          {/* Two Columns Layout */}
          <div className='flex flex-col lg:flex-row gap-6 lg:gap-8 h-auto lg:h-[600px] w-full'>
            
            {/* Left Column: Daftar Nomor Lomba */}
            <div className='w-full lg:w-[350px] flex-shrink-0 flex flex-col gap-y-4 border-r-0 lg:border-r border-gray-100 lg:pr-6 h-[400px] lg:h-full'>
              <h3 className='text-sm font-bold text-gray-900'>Daftar Nomor Lomba</h3>
              
              <div className='flex items-center gap-x-2'>
                <div className='relative flex-1'>
                  <Icon icon="mdi:magnify" className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg' />
                  <input type="text" placeholder="Cari nomor lomba..." className='w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#198182]' />
                </div>
                <select className='border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold text-[#198182] focus:outline-none bg-transparent'>
                  <option>Semua Kategori</option>
                </select>
              </div>

              <div className='flex flex-col gap-y-3 overflow-y-auto custom-scrollbar flex-1 pr-1'>
                {leftListKurasi.map((item, idx) => (
                  <div key={idx} className={`rounded-xl p-4 border transition-all cursor-pointer flex items-center justify-between group ${item.active ? 'bg-[#E8F8F0]/30 border-[#198182]' : 'bg-white border-gray-200 hover:border-[#198182]/50'}`}>
                    <div className='flex items-start gap-x-3'>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${item.active ? 'bg-[#198182] text-white' : 'bg-[#E6F3F3] text-[#198182] group-hover:bg-[#198182] group-hover:text-white transition-colors'}`}>
                        <Icon icon="mdi:users" />
                      </div>
                      <div className='flex flex-col'>
                        <span className='text-[11px] font-bold text-gray-900'>{item.title}</span>
                        <span className='text-[9px] font-medium text-gray-500 mt-0.5'>{item.subtitle}</span>
                      </div>
                    </div>
                    <div className='flex flex-col items-end gap-y-2'>
                      <span className='text-[8px] font-bold text-[#F39C12] bg-[#FFF9E6] px-2 py-0.5 rounded'>
                        Sedang Ditinjau
                      </span>
                      <div className='flex items-center gap-x-2'>
                        <span className='text-[9px] font-bold text-gray-800'>{item.time}</span>
                        <Icon icon="mdi:chevron-right" className={`text-lg ${item.active ? 'text-[#198182]' : 'text-gray-400'}`} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className='flex items-center justify-between border-t border-gray-100 pt-3 mt-auto'>
                <span className='text-[10px] font-bold text-[#198182]'>Menampilkan 1 - 4 dari 22 data</span>
                <div className='flex items-center gap-x-3'>
                  <button className='text-gray-400 hover:text-[#198182] transition-colors cursor-pointer'><Icon icon="mdi:chevron-left" className='text-lg' /></button>
                  <button className='text-[#198182] hover:opacity-80 transition-opacity cursor-pointer'><Icon icon="mdi:chevron-right" className='text-lg' /></button>
                </div>
              </div>
            </div>

            {/* Right Column: Detail Panel */}
            <div className='flex-1 min-w-0 h-auto lg:h-full flex flex-col overflow-y-auto custom-scrollbar'>
              {renderRightPanel()}
            </div>

          </div>

        </div>

      </main>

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
