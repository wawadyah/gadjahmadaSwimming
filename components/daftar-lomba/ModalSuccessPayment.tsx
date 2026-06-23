'use client'
import React from 'react'
import Link from 'next/link'
import { Icon } from '@iconify/react'

interface ModalSuccessPaymentProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ModalSuccessPayment({ isOpen, onClose }: ModalSuccessPaymentProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      
      {/* Kontainer Utama Card Modal Sukses */}
      <div className="bg-white w-full max-w-[420px] rounded-3xl p-8 shadow-2xl relative flex flex-col items-center justify-center text-center gap-y-6 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Tombol Close Sisi Kanan Atas */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-gray-400 hover:text-gray-700 text-base font-bold p-1 cursor-pointer transition-colors"
        >
          ✕
        </button>

        {/* Badge / Ilustrasi Centang Sukses Hijau Besar (Ukuran Sesuai Desain Figma) */}
        <div className="mt-4 animate-bounce duration-1000">
          <Icon icon="mdi:check-decagram" className="w-[140px] h-[140px] text-[#2ECC71] drop-shadow-[0_10px_20px_rgba(46,204,113,0.3)]" />
        </div>

        {/* Teks Pesan Keberhasilan */}
        <div className="flex flex-col gap-y-2 px-2">
          <h2 className="text-xl font-extrabold text-gray-950 leading-snug tracking-tight">
            Pembayaran anda berhasil terkirim dan sedang divalidasi!!
          </h2>
        </div>

        {/* Tombol Aksi Utama */}
        <div className="w-full mt-2">
          <Link 
            href="/ringkasan-pembayaran"
            className="block w-full text-center bg-[#198182] hover:bg-[#124747] text-white font-bold text-xs py-3.5 rounded-xl transition-all active:scale-98 shadow-md cursor-pointer"
          >
            Lihat Laman Peninjauan
          </Link>
        </div>

      </div>
    </div>
  )
}