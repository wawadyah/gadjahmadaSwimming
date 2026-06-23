'use client'
import React, { useState } from 'react'
import ModalPickCompetition from './ModalPickCompetition';
import ModalRiviewRegistration from './ModalRiviewRegistration';
import ModalPaymentPage from './ModalPaymentPage';
import ModalSuccessPayment from './ModalSuccessPayment';

function TableNotPick() {

  const [isLombaOpen, setIsLombaOpen] = useState(false);
  const [isRiviewOpen, setIsRiviewOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isSuksesOpen, setIsSuksesOpen] = useState(false);

  const dummyData = [
    { no: 1, initial: 'AS', name: 'Andi Santoso', school: 'SMA Negeri 1 Yogyakarta', id: '25001', category: 'Putra', status: 'Belum memilih nomor lomba', statusColor: 'bg-[#FCE8E6] text-[#E63946]' },
    { no: 2, initial: 'AS', name: 'Andi Santoso', school: 'SMA Negeri 1 Yogyakarta', id: '25001', category: 'Putra', status: 'Pembayaran nomor lomba sedang diverifikasi', statusColor: 'bg-[#FFF3CD] text-[#F39C12]' },
  ]

  return (
    <div className="w-full bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4">
      
      {/* Header Tabel dengan Tombol Banner Merah */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-900">
          Daftar Atlet <span className="text-[#E63946]">Belum</span> Memilih Nomor Lomba
        </h3>
        
        <button className="bg-[#FCE8E6] hover:bg-[#FAD2CD] text-[#E63946] text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-x-2 transition-colors cursor-pointer">
          5 Pendaftaran Belum Dibayar! <span className="text-sm">›</span>
        </button>
      </div>

      {/* Tabel */}
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#E6F3F3]/50 text-[#198182] text-xs font-bold border-b border-gray-100">
              <th className="py-3 px-4 rounded-l-xl w-12 text-center">No.</th>
              <th className="py-3 px-4 w-[35%]">Nama Atlet</th>
              <th className="py-3 px-4 w-28">Nomor ID</th>
              <th className="py-3 px-4 w-24">Kategori</th>
              <th className="py-3 px-4 text-center">Status</th>
              <th className="py-3 px-4 rounded-r-xl text-center w-44">Aksi</th>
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
                <td className="py-4 px-4 text-xs font-bold text-gray-900">{atlet.id}</td>
                <td className="py-4 px-4 text-xs font-medium text-gray-600">{atlet.category}</td>
                <td className="py-4 px-4 text-center">
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md ${atlet.statusColor}`}>
                    {atlet.status}
                  </span>
                </td>
                <td className="py-4 px-4 text-center">
                  <button
                    onClick={() => {
                    if (index === 0) {
                        setIsLombaOpen(true);   // Membuka modal isi nomor lomba jika index ke-0
                    } else {
                        setIsRiviewOpen(true);  // Membuka modal ringkasan jika index bukan 0
                    }
                    }}
                  className={`text-[11px] font-bold px-4 py-2 rounded-lg text-white w-full max-w-[170px] flex items-center justify-center gap-x-1 transition-colors cursor-pointer ${index === 0 ? 'bg-[#198182] hover:bg-[#124747]' : 'bg-[#1E6B6C] hover:bg-[#124747]'}`}>
                    {index === 0 ? 'Pilih Nomor Lomba' : 'Tinjau Ulang Pmbyrn'} <span>→</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button className="text-xs font-bold text-[#198182] text-left mt-1 hover:underline cursor-pointer w-fit">Lihat semua 5 atlet <span>▼</span></button>
    
        <ModalPickCompetition 
        isOpen={isLombaOpen} 
        onClose={() => setIsLombaOpen(false)} 
        onSubmit={() => {
            setIsLombaOpen(false);
            setIsRiviewOpen(true);
        }}
        athleteName="Andi Santoso"
        gender="Laki-laki"/>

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

export default TableNotPick