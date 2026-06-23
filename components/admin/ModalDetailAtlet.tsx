'use client'
import React, { useState } from 'react'
import { Icon } from '@iconify/react'

interface ModalDetailAtletProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ModalDetailAtlet({ isOpen, onClose }: ModalDetailAtletProps) {
  const [catatan1, setCatatan1] = useState('-');
  const [catatan2, setCatatan2] = useState('Dokumen yang Anda unggah kurang jelas, mohon unggah ulang');
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-[500px] rounded-3xl p-7 shadow-2xl relative flex flex-col gap-y-4 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto custom-scrollbar">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <h3 className="text-lg font-bold text-[#124747]">Detail Atlet</h3>
          <button 
            onClick={onClose}
            className="text-gray-900 hover:text-red-500 text-xl font-black p-1 cursor-pointer transition-colors"
          >
            <Icon icon="mdi:close" />
          </button>
        </div>

        {/* Info Pribadi */}
        <div className="flex flex-col gap-y-3">
          <div className="flex flex-col gap-y-1.5">
            <label className="text-xs font-bold text-[#198182]">Nama Lengkap</label>
            <input type="text" disabled value="Andi Santoso" className="w-full bg-[#E6F3F3]/50 border-none rounded-xl px-4 py-2.5 text-xs font-medium text-gray-700" />
          </div>
          <div className="flex flex-col gap-y-1.5">
            <label className="text-xs font-bold text-[#198182]">Umur</label>
            <input type="text" disabled value="18 Tahun" className="w-full bg-[#E6F3F3]/50 border-none rounded-xl px-4 py-2.5 text-xs font-medium text-gray-700" />
          </div>
          <div className="flex flex-col gap-y-1.5">
            <label className="text-xs font-bold text-[#198182]">Jenis Kelamin</label>
            <input type="text" disabled value="Laki-laki" className="w-full bg-[#E6F3F3]/50 border-none rounded-xl px-4 py-2.5 text-xs font-medium text-gray-700" />
          </div>
        </div>

        {/* Dokumen 1 */}
        <div className="bg-[#E8F8F0]/50 border border-[#D1F2DF] rounded-2xl p-4 flex flex-col gap-y-3 mt-2">
          <h4 className="text-xs font-bold text-gray-900">Dokumen Surat Keterangan</h4>
          <div className="flex gap-x-3 items-stretch">
            {/* Tombol Lihat Bukti */}
            <button className="flex flex-col items-center justify-center bg-[#5F7F7A] hover:bg-[#4E6C68] text-white rounded-xl w-32 flex-shrink-0 transition-colors cursor-pointer">
              <Icon icon="mdi:eye" className="text-2xl mb-1" />
              <span className="text-[10px] font-bold">Lihat Bukti</span>
            </button>
            {/* Catatan & Action */}
            <div className="flex-1 flex gap-x-3">
              <div className="flex-1 bg-white border border-gray-200 rounded-xl p-2.5">
                <label className="text-[9px] font-bold text-gray-500 block mb-1">Catatan</label>
                <textarea 
                  value={catatan1}
                  onChange={(e) => setCatatan1(e.target.value)}
                  className="w-full text-xs font-medium text-gray-800 outline-none resize-none h-10"
                />
              </div>
              <div className="flex flex-col gap-y-2 justify-center">
                <button className="border border-[#2ECC71] text-[#2ECC71] hover:bg-[#2ECC71] hover:text-white text-[10px] font-bold py-1.5 px-3 rounded-lg flex items-center justify-center gap-x-1 transition-colors cursor-pointer">
                  Terima <Icon icon="mdi:check" />
                </button>
                <button className="border border-[#E63946] text-[#E63946] hover:bg-[#E63946] hover:text-white text-[10px] font-bold py-1.5 px-3 rounded-lg flex items-center justify-center gap-x-1 transition-colors cursor-pointer">
                  Tolak <Icon icon="mdi:close-circle-outline" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Dokumen 2 (Revisi) */}
        <div className="bg-[#FCE8E6]/50 border border-[#FADBD8] rounded-2xl p-4 flex flex-col gap-y-3">
          <h4 className="text-xs font-bold text-gray-900">Dokumen Akta Kelahiran</h4>
          <div className="flex gap-x-3 items-stretch">
            {/* Tombol Lihat Bukti */}
            <button className="flex flex-col items-center justify-center bg-[#5F7F7A] hover:bg-[#4E6C68] text-white rounded-xl w-32 flex-shrink-0 transition-colors cursor-pointer">
              <Icon icon="mdi:eye" className="text-2xl mb-1" />
              <span className="text-[10px] font-bold">Lihat Bukti</span>
            </button>
            {/* Catatan & Action */}
            <div className="flex-1 flex gap-x-3">
              <div className="flex-1 bg-white border border-gray-200 rounded-xl p-2.5">
                <label className="text-[9px] font-bold text-gray-500 block mb-1">Catatan</label>
                <textarea 
                  value={catatan2}
                  onChange={(e) => setCatatan2(e.target.value)}
                  className="w-full text-[10px] font-medium text-gray-800 outline-none resize-none h-10 leading-tight"
                />
              </div>
              <div className="flex flex-col gap-y-2 justify-center">
                <button className="border border-[#2ECC71] text-[#2ECC71] hover:bg-[#2ECC71] hover:text-white text-[10px] font-bold py-1.5 px-3 rounded-lg flex items-center justify-center gap-x-1 transition-colors cursor-pointer">
                  Terima <Icon icon="mdi:check" />
                </button>
                <button className="border border-[#E63946] text-[#E63946] hover:bg-[#E63946] hover:text-white text-[10px] font-bold py-1.5 px-3 rounded-lg flex items-center justify-center gap-x-1 transition-colors cursor-pointer">
                  Tolak <Icon icon="mdi:close-circle-outline" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tombol Simpan */}
        <div className="flex justify-center mt-2">
          <button 
            onClick={onClose}
            className="border-2 border-[#198182] text-[#198182] font-bold text-xs py-2.5 px-6 rounded-xl flex items-center justify-center gap-x-2 hover:bg-[#198182] hover:text-white transition-all cursor-pointer"
          >
            <Icon icon="fluent:save-24-filled" className="text-lg" /> Simpan Perubahan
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
