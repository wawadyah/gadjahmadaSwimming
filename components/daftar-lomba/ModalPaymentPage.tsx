'use client'
import React from 'react'
import { Icon } from '@iconify/react'

interface ModalPaymentPageProps {
  isOpen: boolean;
  onClose: () => void;
  onVerifySuccess: () => void;
}

export default function ModalPaymentPage({ isOpen, onClose, onVerifySuccess}: ModalPaymentPageProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      
      {/* Kontainer Utama Card Modal Pembayaran */}
      <div className="bg-white w-full max-w-[460px] rounded-3xl p-7 shadow-2xl relative flex flex-col gap-y-5 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#124747]">Laman Pembayaran</h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 text-base font-bold p-1 cursor-pointer transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Informasi Ringkasan Atas */}
        <div className="flex flex-col border-b border-gray-100 pb-3 text-xs font-semibold text-gray-700">
          <h2 className="text-lg font-black text-gray-900 tracking-tight mb-2">#ID-1A0001</h2>
          <div className="flex justify-between">
            <span className="text-gray-500 font-medium">Atlet Mendaftar</span>
            <span className="text-gray-900 font-bold">8</span>
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-gray-500 font-medium">Jumlah Nomor Lomba</span>
            <span className="text-gray-900 font-bold">12</span>
          </div>
        </div>

        {/* Total Pembayaran */}
        <div className="flex justify-between items-center py-1 border-b border-gray-100 pb-4">
          <span className="text-sm font-semibold text-gray-800">Total Pembayaran</span>
          <span className="text-base font-black text-gray-900 tracking-tight">Rp2.400.000</span>
        </div>

        {/* Detail Rekening Bank Transfer */}
        <div className="flex flex-col items-center justify-center text-center py-2 px-4">
          <span className="text-xs font-semibold text-gray-800">Rekening</span>
          <h3 className="text-xl font-bold text-gray-900 tracking-wider mt-1.5 tabular-nums">
            09378273629216
          </h3>
          <p className="text-[13px] font-medium text-gray-800 mt-1.5">
            a.n. Farrel Raditya BANK MANDIRI
          </p>
          <button className="text-[10px] font-medium text-gray-400 underline mt-2 hover:text-[#198182] transition-colors cursor-pointer">
            Lihat contoh bukti transfer yang akurat dan benar
          </button>
        </div>

        {/* Kotak File Upload (Attach Bukti Transfer) */}
        <div className="flex flex-col gap-y-2 mt-1">
          <div className="border border-dashed border-gray-400 hover:border-[#198182] rounded-md p-6 flex flex-row items-center justify-center gap-x-3 bg-white transition-colors cursor-pointer group">
            <span className="text-gray-400 group-hover:text-[#198182] transition-colors text-lg">
              <Icon icon="ph:upload-simple" />
            </span>
            <span className="text-[11px] font-medium text-gray-500 group-hover:text-[#198182] transition-colors">
              Upload Additional file
            </span>
          </div>
          <span className="text-[9px] font-medium text-gray-400 leading-normal">
            Attach file. File size of your documents should not exceed 10MB
          </span>
        </div>

        {/* Tombol Verifikasi Pendaftaran */}
        <div className="mt-1 flex justify-end">
          <button 
            onClick={onVerifySuccess}
            className="bg-[#198182] hover:bg-[#124747] text-white font-bold text-xs px-6 py-2.5 rounded-md transition-all active:scale-98 shadow-sm cursor-pointer"
          >
            Verifikasi Pendaftaran
          </button>
        </div>

      </div>
    </div>
  )
}