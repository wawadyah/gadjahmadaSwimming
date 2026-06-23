'use client'
import React from 'react'
import { Icon } from '@iconify/react'

interface ModalApprovalBukuAcaraProps {
  isOpen: boolean;
  onClose: () => void;
  lombaData: any;
}

export default function ModalApprovalBukuAcara({ isOpen, onClose, lombaData }: ModalApprovalBukuAcaraProps) {
  if (!isOpen) return null;

  const dummyHeatData = [
    { lintasan: 1, nama: 'Riski Biliar', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', seedTime: '00:02:56', highlight: false },
    { lintasan: 2, nama: 'Yanto Kusuma', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', seedTime: '00:02:51', highlight: false },
    { lintasan: 3, nama: 'Eko Bambang', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', seedTime: '00:02:47', highlight: false },
    { lintasan: 4, nama: 'Andi Santoso', kategori: 'SMA', institusi: 'SMA Negeri 1 Yogyakarta', seedTime: '00:02:37', highlight: true },
    { lintasan: 5, nama: 'Joko Anwar', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', seedTime: '00:02:43', highlight: false },
    { lintasan: 6, nama: 'Riski Biliar', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', seedTime: '00:02:49', highlight: false },
    { lintasan: 7, nama: 'Riski Biliar', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', seedTime: '00:02:55', highlight: false },
    { lintasan: 8, nama: 'Riski Biliar', kategori: 'Perguruan Tinggi', institusi: 'Universitas Gadjah Mada', seedTime: '00:03:03', highlight: false },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-[800px] rounded-2xl overflow-hidden shadow-2xl relative flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Teal */}
        <div className="bg-[#124747] px-6 py-4 flex items-center gap-x-4">
          <h2 className="text-white font-extrabold text-lg">{lombaData?.nomor || 'Gaya Bebas 50m'}</h2>
          <span className="text-white font-medium text-sm border-l border-white/30 pl-4">{lombaData?.kategoriGender || 'Putra'}</span>
        </div>

        {/* Heat Sub-header */}
        <div className="bg-[#E8F8F0] px-6 py-2.5 border-b border-[#D1F2DF]">
          <h3 className="text-[#198182] font-bold text-sm">Heat 1</h3>
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-y-auto max-h-[60vh] custom-scrollbar">
          <table className="w-full text-center border-collapse">
            <thead className="sticky top-0 bg-white shadow-sm z-10">
              <tr className="text-[11px] font-bold text-gray-800 border-b border-gray-100">
                <th className="py-4 px-4">Lintasan</th>
                <th className="py-4 px-4">Nama Atlet</th>
                <th className="py-4 px-4">Kategori</th>
                <th className="py-4 px-4">Institusi</th>
                <th className="py-4 px-4">Seed Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {dummyHeatData.map((row, idx) => (
                <tr key={idx} className={`${row.highlight ? 'bg-[#FFF9E6]' : 'hover:bg-gray-50'}`}>
                  <td className="py-4 px-4">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center mx-auto text-[11px] font-extrabold ${row.highlight ? 'bg-[#FAD7A1] text-[#D35400]' : 'bg-[#E6F3F3] text-[#198182]'}`}>
                      {row.lintasan}
                    </div>
                  </td>
                  <td className={`py-4 px-4 text-xs font-bold ${row.highlight ? 'text-gray-900' : 'text-gray-700'}`}>
                    {row.nama}
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-[10px] font-bold text-[#2ECC71] bg-[#E8F8F0] border border-[#D1F2DF] px-3 py-1 rounded-md">
                      {row.kategori}
                    </span>
                  </td>
                  <td className={`py-4 px-4 text-[11px] font-medium ${row.highlight ? 'text-[#D35400]' : 'text-gray-600'}`}>
                    {row.institusi}
                  </td>
                  <td className={`py-4 px-4 text-[11px] font-extrabold ${row.highlight ? 'text-gray-900' : 'text-gray-800'}`}>
                    {row.seedTime}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Action Bar Footer */}
        <div className="bg-white border-t border-gray-200 px-6 py-4 flex items-center justify-between">
          <button className="w-10 h-10 rounded-full bg-[#198182] hover:bg-[#124747] text-white flex items-center justify-center text-xl transition-colors cursor-pointer shadow-md">
            <Icon icon="mdi:chevron-left" />
          </button>

          <div className="flex items-center gap-x-4">
            <button className="border border-[#E63946] text-[#E63946] hover:bg-[#FCE8E6] text-xs font-bold px-6 py-2.5 rounded-xl flex items-center gap-x-2 transition-colors cursor-pointer">
              Masih Ada Kesalahan <Icon icon="mdi:close-circle-outline" className="text-base" />
            </button>
            <button 
              onClick={onClose}
              className="border border-[#2ECC71] text-[#2ECC71] hover:bg-[#E8F8F0] text-xs font-bold px-6 py-2.5 rounded-xl flex items-center gap-x-2 transition-colors cursor-pointer shadow-sm"
            >
              Terima <Icon icon="mdi:check" className="text-base" />
            </button>
          </div>

          <button className="w-10 h-10 rounded-full bg-[#198182] hover:bg-[#124747] text-white flex items-center justify-center text-xl transition-colors cursor-pointer shadow-md">
            <Icon icon="mdi:chevron-right" />
          </button>
        </div>

      </div>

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
