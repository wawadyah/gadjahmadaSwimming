
'use client'
import Sidebar from '@/components/Sidebar'
import React, { useState } from 'react'
import { Icon } from '@iconify/react'
import ModalUnduhHasil from '@/components/hasil-acara/ModalUnduhHasil'

export default function HasilAcaraPage() {
  const [isUnduhOpen, setIsUnduhOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(0);
  const [activeTab, setActiveTab] = useState<'sementara' | 'final'>('final');

  // Dummy list menu Lomba di kiri
  const daftarLomba = [
    { title: '50m Gaya Bebas Putra', subtitle: '3/3 Heat', status1: 'Hasil Sementara', status2: 'Hasil Final', state1: 'active', state2: 'active' },
    { title: '50m Gaya Bebas Putra', subtitle: '2/3 Heat', status1: 'Hasil Sementara', status2: 'Hasil Final', state1: 'active', state2: 'disabled' },
    { title: '50m Gaya Bebas Putra', subtitle: '2/3 Heat', status1: 'Belum Dimulai', status2: 'Hasil Final', state1: 'disabled', state2: 'disabled' },
    { title: '50m Gaya Bebas Putra', subtitle: '2/3 Heat', status1: 'Belum Dimulai', status2: 'Hasil Final', state1: 'disabled', state2: 'disabled' },
  ];

  // Dummy data untuk tabel Hasil Final
  const hasilFinalData = [
    {
      kategori: 'SMA',
      rows: [
        { rank: 1, nama: 'Andi Santoso', institusi: 'SMA Negeri 3 Semarang', waktu: '00:02:27' },
        { rank: 2, nama: 'Joko Anwar', institusi: 'SMA Negeri 3 Yogyakarta', waktu: '00:02:27' },
        { rank: 3, nama: 'Eko Bambang', institusi: 'SMA Pradita Dirgantara', waktu: '00:02:27' },
        { rank: 4, nama: 'Eko Bambang', institusi: 'SMA Negeri 1 Batang', waktu: '00:02:27' },
        { rank: 5, nama: 'Eko Bambang', institusi: 'SMA Negeri 1 Semarang', waktu: '00:02:27' },
        { rank: 6, nama: 'Eko Bambang', institusi: 'SMA Negeri 8 Jakarta', waktu: '00:02:27' },
        { rank: 7, nama: 'Eko Bambang', institusi: 'SMA Lab School Kebayoran', waktu: '00:02:27' },
        { rank: 8, nama: 'Eko Bambang', institusi: 'SMA Pradita Dirgantara', waktu: '00:02:27' },
      ]
    },
    {
      kategori: 'Perguruan Tinggi',
      rows: [
        { rank: 1, nama: 'Riski Biliar', institusi: 'Universitas Gadjah Mada', waktu: '00:02:27' },
        { rank: 2, nama: 'Yanto Kusuma', institusi: 'Universitas Indonesia', waktu: '00:02:27' },
        { rank: 3, nama: 'Riski Biliar', institusi: 'Institut Teknologi Bandung', waktu: '00:02:27' },
        { rank: 4, nama: 'Riski Biliar', institusi: 'Universitas Gadjah Mada', waktu: '00:02:27' },
        { rank: 5, nama: 'Riski Biliar', institusi: 'Institut Teknologi Kalimantan', waktu: '00:02:27' },
      ]
    }
  ];

  // Dummy data untuk tabel Hasil Sementara
  const hasilSementaraData = [
    { lintasan: 1, nama: 'Riski Biliar', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', time: '00:02:56' },
    { lintasan: 2, nama: 'Yanto Kusuma', kategori: 'Sekolah Menengah Atas', institusi: 'SMA Negeri 3 Semarang', time: '00:02:51' },
    { lintasan: 3, nama: 'Eko Bambang', kategori: 'Perguruan Tinggi', institusi: 'Universitas Indonesia', time: '00:02:47' },
    { lintasan: 4, nama: 'Andi Santoso', kategori: 'Sekolah Menengah Atas', institusi: 'SMA Negeri 3 Yogyakarta', time: '00:02:37' },
    { lintasan: 5, nama: 'Joko Anwar', kategori: 'Perguruan Tinggi', institusi: 'Universitas Airlangga', time: '00:02:43' },
    { lintasan: 6, nama: 'Riski Biliar', kategori: 'Sekolah Menengah Atas', institusi: 'SMA Negeri 3 Semarang', time: '00:02:49' },
    { lintasan: 7, nama: 'Riski Biliar', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', time: '00:02:55' },
    { lintasan: 8, nama: 'Riski Biliar', kategori: 'Sekolah Menengah Atas', institusi: 'SMA Negeri 1 Semarang', time: '00:03:03' },
    { lintasan: 9, nama: 'Riski Biliar', kategori: 'Perguruan Tinggi', institusi: 'Institut Teknologi Bandung', time: '00:02:56' },
    { lintasan: 10, nama: 'Yanto Kusuma', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', time: '00:02:51' },
  ];

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <Sidebar />
      <main className='pl-[265px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>
        
        {/* Header Title */}
        <div className='flex flex-col gap-y-1.5'>
          <h1 className='text-[26px] font-bold text-[#198182] tracking-tight'>Hasil Acara</h1>
          <p className='text-xs text-gray-500 font-medium'>Informasi lengkap mengenai data peserta terdaftar, nomor lomba, dan aktivitas pembayaran.</p>
        </div>

        {/* Content Two Columns */}
        <div className='flex gap-x-6 items-start'>
          
          {/* Left Column: Daftar Hasil Lomba */}
          <div className='w-[300px] flex-shrink-0 bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col'>
            <div className='flex items-center justify-between mb-5'>
              <h3 className='text-[13px] font-bold text-gray-900'>Daftar Hasil Lomba</h3>
              <button 
                onClick={() => setIsUnduhOpen(true)}
                className='text-gray-900 hover:text-[#198182] transition-colors cursor-pointer'
              >
                <Icon icon="material-symbols:upload-rounded" className='text-xl' />
              </button>
            </div>

            <div className='flex flex-col gap-y-3 overflow-y-auto max-h-[600px] pr-1 custom-scrollbar'>
              {daftarLomba.map((item, index) => {
                const isActiveMenu = activeMenu === index;
                return (
                  <div 
                    key={index}
                    className={`w-full flex flex-col p-4 rounded-xl border transition-all ${isActiveMenu && activeTab === 'final' ? 'bg-white border-[#F39C12] shadow-sm' : isActiveMenu && activeTab === 'sementara' ? 'bg-[#E8F8F0]/40 border-[#2ECC71]' : 'bg-white border-gray-100'}`}
                  >
                    <div className='flex items-center justify-between'>
                      <div className='flex flex-col gap-y-1 text-left'>
                        <span className={`text-[11px] font-bold ${isActiveMenu ? 'text-[#124747]' : 'text-gray-800'}`}>{item.title}</span>
                        <span className='text-[10px] font-semibold text-[#198182]'>{item.subtitle}</span>
                      </div>
                    </div>

                    <div className='flex flex-col gap-y-2 mt-3'>
                      {/* Button Hasil Sementara */}
                      <button 
                        onClick={() => { setActiveMenu(index); setActiveTab('sementara'); }}
                        disabled={item.state1 === 'disabled'}
                        className={`flex justify-between items-center px-3 py-1.5 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${item.state1 === 'active' ? (isActiveMenu && activeTab === 'sementara' ? 'bg-[#2ECC71] text-white' : 'bg-[#E8F8F0] text-[#2ECC71] hover:bg-[#D1F2DF]') : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                      >
                        {item.status1} <Icon icon="mdi:chevron-right" className="text-sm" />
                      </button>
                      
                      {/* Button Hasil Final */}
                      <button 
                        onClick={() => { setActiveMenu(index); setActiveTab('final'); }}
                        disabled={item.state2 === 'disabled'}
                        className={`flex justify-between items-center px-3 py-1.5 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${item.state2 === 'active' ? (isActiveMenu && activeTab === 'final' ? 'bg-transparent border border-[#2ECC71] text-[#2ECC71]' : 'bg-transparent border border-[#2ECC71] text-[#2ECC71] hover:bg-[#E8F8F0]') : 'bg-gray-100 text-gray-400 border-none cursor-not-allowed'}`}
                      >
                        {item.status2} <Icon icon="mdi:chevron-right" className="text-sm" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Pagination Footer */}
            <div className='flex justify-end gap-x-4 mt-4 pt-4 border-t border-gray-100'>
              <button className='text-gray-400 hover:text-[#198182] transition-colors cursor-pointer'><Icon icon="mdi:chevron-left" className='text-xl' /></button>
              <button className='text-[#198182] hover:opacity-80 transition-opacity cursor-pointer'><Icon icon="mdi:chevron-right" className='text-xl' /></button>
            </div>
          </div>

          {/* Right Column: Detail Table */}
          <div className='flex-1 bg-white rounded-2xl border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] overflow-hidden flex flex-col'>
            {/* Header Right Column */}
            <div className='bg-[#198182] px-6 py-4 flex items-center justify-between'>
              <div className='flex items-center gap-x-4'>
                <h2 className='text-sm font-bold text-white'>Gaya Bebas 50m</h2>
                <span className='text-xs font-medium text-white/80'>Putra</span>
              </div>
              <span className={`text-[11px] font-bold ${activeTab === 'final' ? 'text-[#F1C40F]' : 'text-white'}`}>
                {activeTab === 'final' ? 'Hasil Final' : 'Hasil Sementara'}
              </span>
            </div>

            {/* Content Table (Scrollable) */}
            <div className='flex flex-col flex-1 overflow-y-auto max-h-[660px] custom-scrollbar'>
              
              {activeTab === 'final' && hasilFinalData.map((kategoriGroup, idx) => (
                <div key={idx} className='flex flex-col w-full'>
                  {/* Kategori Header */}
                  <div className='bg-[#E8F8F0] px-6 py-2.5 border-y border-[#D1F2DF]'>
                    <h4 className='text-[11px] font-bold text-[#198182]'>{kategoriGroup.kategori}</h4>
                  </div>

                  <table className='w-full text-left border-collapse'>
                    <thead>
                      <tr className='text-[10px] font-bold text-gray-400 border-b border-gray-100'>
                        <th className='py-3 px-6 w-20 text-center'>Rank</th>
                        <th className='py-3 px-4 w-[35%]'>Nama Atlet</th>
                        <th className='py-3 px-4'>Institusi</th>
                        <th className='py-3 px-6 w-32'>Waktu</th>
                      </tr>
                    </thead>
                    <tbody className='divide-y divide-gray-100/50'>
                      {kategoriGroup.rows.map((row, rIdx) => {
                        const isTop3 = row.rank <= 3;
                        return (
                          <tr key={rIdx} className={`transition-colors ${isTop3 ? 'bg-[#FEF5ED]' : 'hover:bg-gray-50/50'}`}>
                            <td className='py-3 px-6 text-center'>
                              {isTop3 ? (
                                <div className='w-7 h-7 bg-[#FAD7A1] text-[#D35400] rounded-full flex items-center justify-center text-xs font-black mx-auto'>
                                  {row.rank}
                                </div>
                              ) : (
                                <span className='text-xs font-bold text-[#2ECC71]'>{row.rank}</span>
                              )}
                            </td>
                            <td className='py-3 px-4 text-xs font-bold text-gray-800'>{row.nama}</td>
                            <td className='py-3 px-4 text-[11px] font-medium text-gray-500'>{row.institusi}</td>
                            <td className='py-3 px-6 text-[11px] font-bold text-gray-700 tabular-nums'>{row.waktu}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              ))}

              {activeTab === 'sementara' && (
                <div className='flex flex-col w-full'>
                  <div className='bg-[#E8F8F0] px-6 py-2.5 border-y border-[#D1F2DF]'>
                    <h4 className='text-[11px] font-bold text-[#198182]'>Seluruh Lintasan</h4>
                  </div>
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
                      {hasilSementaraData.map((row, idx) => (
                        <tr key={idx} className='hover:bg-gray-50/50 transition-colors'>
                          <td className='py-3 px-6 text-center'>
                            <span className='text-xs font-bold text-[#2ECC71]'>{row.lintasan}</span>
                          </td>
                          <td className='py-3 px-4 text-xs font-bold text-gray-800'>{row.nama}</td>
                          <td className='py-3 px-4'>
                            <span className='text-[10px] font-bold text-[#2ECC71] bg-[#E8F8F0] px-2 py-1 rounded-md'>
                              {row.kategori}
                            </span>
                          </td>
                          <td className='py-3 px-4 text-[11px] font-medium text-gray-500'>{row.institusi}</td>
                          <td className='py-3 px-6 text-[11px] font-bold text-gray-700 tabular-nums'>{row.time}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              
            </div>

          </div>

        </div>

      </main>

      <ModalUnduhHasil 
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
