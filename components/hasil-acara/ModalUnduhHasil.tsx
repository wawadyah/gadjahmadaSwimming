'use client'
import React from 'react'
import { Icon } from '@iconify/react'

interface ModalUnduhHasilProps {
  isOpen: boolean;
  onClose: () => void;
  fileName?: string;
  fileSize?: string;
}

export default function ModalUnduhHasil({ 
  isOpen, 
  onClose, 
  fileName = "Hasil Perlombaan Final 50m Gaya Bebas.pdf",
  fileSize = "25MB"
}: ModalUnduhHasilProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-[420px] rounded-3xl p-8 shadow-2xl relative flex flex-col items-center text-center gap-y-6 animate-in fade-in zoom-in-95 duration-200">
        
        <h3 className="text-[15px] font-bold text-gray-900 leading-relaxed px-2">
          Anda yakin ingin mengunduh <span className="text-[#198182]">"{fileName}"</span> sebesar {fileSize}?
        </h3>

        <div className="flex items-center justify-center gap-x-4 w-full mt-2">
          <button 
            onClick={onClose}
            className="flex-1 border border-[#E63946] text-[#E63946] hover:bg-[#FCE8E6]/50 font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-x-1.5 transition-colors cursor-pointer"
          >
            Tidak, Batalkan <Icon icon="material-symbols:cancel-outline-rounded" className="text-sm" />
          </button>
          
          <button 
            onClick={onClose}
            className="flex-1 bg-[#198182] hover:bg-[#124747] text-white font-bold text-xs py-3 rounded-xl flex items-center justify-center transition-colors shadow-sm cursor-pointer"
          >
            Ya, Download
          </button>
        </div>

      </div>
    </div>
  )
}
