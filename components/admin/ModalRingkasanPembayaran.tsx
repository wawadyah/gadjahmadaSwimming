'use client'
import React from 'react'
import { Icon } from '@iconify/react'

interface ModalRingkasanPembayaranProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ModalRingkasanPembayaran({ isOpen, onClose }: ModalRingkasanPembayaranProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-[400px] rounded-3xl p-7 shadow-2xl relative flex flex-col gap-y-4 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between pb-1">
          <h3 className="text-sm font-bold text-[#124747]">Ringkasan Pembayaran</h3>
          <button 
            onClick={onClose}
            className="text-gray-900 hover:text-red-500 text-xl font-black p-1 cursor-pointer transition-colors"
          >
            <Icon icon="mdi:close" />
          </button>
        </div>

        {/* Info Tagihan */}
        <div className="flex flex-col gap-y-2 border-b border-gray-100 pb-4">
          <h2 className="text-lg font-bold text-gray-900">INV-2026-1A0001</h2>
          
          <div className="flex justify-between items-center mt-2">
            <span className="text-[11px] font-medium text-gray-500">Atlet Mendaftar</span>
            <span className="text-[11px] font-bold text-gray-900">8</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-medium text-gray-500">Jumlah Nomor Lomba</span>
            <span className="text-[11px] font-bold text-gray-900">12</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-medium text-gray-500">Waktu Pengiriman Dokumen</span>
            <span className="text-[11px] font-medium text-gray-700">01/06/25 14:34</span>
          </div>
        </div>

        {/* List Rincian */}
        <div className="flex flex-col gap-y-3 overflow-y-auto max-h-[300px] pr-1 custom-scrollbar pb-2">
          
          {/* Card Atlet 1 */}
          <div className="bg-[#E8F8F0]/50 rounded-xl p-4 flex flex-col gap-y-2">
            <h4 className="text-[11px] font-bold text-gray-800 border-b border-[#D1F2DF] pb-2 mb-1">Andi Santoso - Putra</h4>
            
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-gray-900">50m Gaya Bebas</span>
              <span className="text-[11px] font-bold text-gray-900">00:02:15</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-gray-900">100m Gaya Dada</span>
              <span className="text-[11px] font-bold text-gray-900">00:02:27</span>
            </div>
            
            <div className="flex justify-between items-center mt-2 pt-2 border-t border-[#D1F2DF]">
              <span className="text-[11px] font-bold text-gray-900">Pembayaran</span>
              <span className="text-[11px] font-extrabold text-[#198182]">Rp300.000</span>
            </div>
          </div>

          {/* Card Atlet 2 */}
          <div className="bg-[#E8F8F0]/50 rounded-xl p-4 flex flex-col gap-y-2">
            <h4 className="text-[11px] font-bold text-gray-800 border-b border-[#D1F2DF] pb-2 mb-1">Andi Santoso - Putra</h4>
            
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-gray-900">50m Gaya Bebas</span>
              <span className="text-[11px] font-bold text-gray-900">00:02:15</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-gray-900">100m Gaya Dada</span>
              <span className="text-[11px] font-bold text-gray-900">00:02:27</span>
            </div>
            
            <div className="flex justify-between items-center mt-2 pt-2 border-t border-[#D1F2DF]">
              <span className="text-[11px] font-bold text-gray-900">Pembayaran</span>
              <span className="text-[11px] font-extrabold text-[#198182]">Rp300.000</span>
            </div>
          </div>

        </div>

        {/* Footer Total */}
        <div className="flex justify-between items-center border-t border-gray-200 pt-4 mt-2">
          <span className="text-sm font-bold text-gray-900">Total Pembayaran</span>
          <span className="text-lg font-extrabold text-[#198182]">Rp2.400.000</span>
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
