'use client'
import React, { useState } from 'react'
import ModalPickEstafet from './ModalPickEstafet';
import ModalRiviewRegistration from './ModalRiviewRegistration';
import ModalPaymentPage from './ModalPaymentPage';
import ModalSuccessPayment from './ModalSuccessPayment';

function TableWasPick() {
  const dummyData = [
    { no: 1, initial: 'AS', name: 'Andi Santoso', school: 'SMA Negeri 1 Yogyakarta', category: 'Putra', tracks: ['Gaya Bebas 50m', 'Gaya Dada 100m'], time: '00:02:57' },
    { no: 2, initial: 'AS', name: 'Andi Santoso', school: 'SMA Negeri 1 Yogyakarta', category: 'Putra', tracks: ['Gaya Bebas 50m', 'Gaya Dada 100m'], time: '00:02:57' },
  ]

  const [isEstafetOpen, setIsEstafetOpen] = useState(false);
  const [isRiviewOpen, setIsRiviewOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isSuksesOpen, setIsSuksesOpen] = useState(false);

  return (
    <div className="w-full bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4">
      
      {/* Bagian Atas Filter */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-900">
          Daftar Atlet <span className="text-[#2ECC71]">Telah</span> Memilih Nomor Lomba
        </h3>
        
        <div className="flex items-center gap-x-3">
          <input type="text" placeholder="Cari atlet atau nomor lomba..." className="border border-gray-200 rounded-xl px-4 py-2 text-xs font-medium focus:outline-none focus:border-[#198182] w-52" />
          <button className="border border-gray-200 p-2 rounded-xl text-xs">🎛️</button>
          <button 
            onClick={() => setIsEstafetOpen(true)}
            className="bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
          >
            Daftar Estafet Lomba +
          </button>
        </div>
      </div>

      {/* Tabel */}
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#E6F3F3]/50 text-[#198182] text-xs font-bold border-b border-gray-100">
              <th className="py-3 px-4 rounded-l-xl w-12 text-center">No.</th>
              <th className="py-3 px-4 w-[30%]">Nama Atlet</th>
              <th className="py-3 px-4 w-24">Kategori</th>
              <th className="py-3 px-4">Nomor Lomba</th>
              <th className="py-3 px-4 w-32">Seed Time</th>
              <th className="py-3 px-4 rounded-r-xl text-center w-40">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100/70">
            {dummyData.map((atlet, index) => (
              <tr key={index} className="hover:bg-gray-50/50 transition-colors">
                <td className="py-4 px-4 text-sm font-bold text-gray-900 text-center">{atlet.no}</td>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-x-3">
                    <div className="w-9 h-9 bg-[#E6F3F3] text-[#198182] font-bold text-xs rounded-full flex items-center justify-center flex-shrink-0">{atlet.initial}</div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-gray-900">{atlet.name}</span>
                      <span className="text-[10px] font-medium text-gray-400 mt-0.5">{atlet.school}</span>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4 text-xs font-medium text-gray-600">{atlet.category}</td>
                <td className="py-4 px-4">
                  <div className="flex flex-col gap-y-1">
                    {atlet.tracks.map((track, i) => (
                      <span key={i} className="text-[10px] font-semibold bg-[#E6F3F3] text-[#198182] px-2 py-0.5 rounded w-fit">{track}</span>
                    ))}
                  </div>
                </td>
                <td className="py-4 px-4 text-xs font-bold text-gray-700">{atlet.time}</td>
                <td className="py-4 px-4 text-center">
                  <button className="border border-[#198182] text-[#198182] hover:bg-[#198182] hover:text-white transition-all text-[11px] font-bold px-4 py-2 rounded-lg flex items-center justify-center gap-x-1 mx-auto cursor-pointer">
                    Tambah Nomor Lomba <span>→</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button className="text-xs font-bold text-[#198182] text-left mt-1 hover:underline cursor-pointer w-fit">Lihat semua 18 atlet <span>▼</span></button>
    
      <ModalPickEstafet 
        isOpen={isEstafetOpen} 
        onClose={() => setIsEstafetOpen(false)} 
        onSubmit={() => {
            setIsEstafetOpen(false);
            setIsRiviewOpen(true);
        }}
      />

      <ModalRiviewRegistration
        isOpen={isRiviewOpen}
        onClose={() => setIsRiviewOpen(false)}
        onConfirmPay={() => {
            setIsRiviewOpen(false);
            setIsPaymentOpen(true);
        }}
      />

      <ModalPaymentPage 
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        onVerifySuccess={() => {
            setIsPaymentOpen(false);   
            setIsSuksesOpen(true);       
        }}
      />

      <ModalSuccessPayment 
        isOpen={isSuksesOpen}
        onClose={() => setIsSuksesOpen(false)}
      />
    </div>
  )
}

export default TableWasPick