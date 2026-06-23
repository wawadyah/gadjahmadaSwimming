'use client'
import React from 'react'
import { Icon } from '@iconify/react'

interface ModalSuccessSubmitProps {
  isOpen: boolean;
  onClose: () => void;
  heatInfo: string;
}

export default function ModalSuccessSubmit({ isOpen, onClose, heatInfo }: ModalSuccessSubmitProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-[400px] rounded-3xl p-8 shadow-2xl relative flex flex-col items-center gap-y-6 animate-in fade-in zoom-in-95 duration-200 text-center">
        
        <button 
          onClick={onClose}
          className="absolute right-6 top-6 text-gray-400 hover:text-gray-900 transition-colors"
        >
          <Icon icon="mdi:close" className="text-xl font-bold" />
        </button>

        <div className="w-24 h-24 bg-[#2ECC71] rounded-full flex items-center justify-center text-white mt-4 shadow-lg shadow-[#2ECC71]/30">
          <Icon icon="mdi:check-decagram" className="text-6xl" />
        </div>

        <h3 className="text-lg font-bold text-gray-900 leading-snug px-4">
          Data {heatInfo} berhasil dikirim!
        </h3>

        <button 
          onClick={onClose}
          className="bg-[#198182] hover:bg-[#124747] text-white font-bold text-xs py-3 px-8 rounded-xl transition-colors cursor-pointer shadow-md mt-2"
        >
          Lihat Data
        </button>

      </div>
    </div>
  )
}
