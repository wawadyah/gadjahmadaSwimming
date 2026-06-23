'use client'
import React from 'react'
import { Icon } from '@iconify/react'

interface ModalUnduhBukuAcaraProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ModalUnduhBukuAcara({ isOpen, onClose }: ModalUnduhBukuAcaraProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-[400px] rounded-3xl p-7 shadow-2xl relative flex flex-col gap-y-5 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <h3 className="text-base font-bold text-[#124747]">Unduh Buku Acara</h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-red-500 text-xl font-bold p-1 cursor-pointer transition-colors"
          >
            <Icon icon="material-symbols:cancel-outline-rounded" />
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-col gap-y-4">
          <p className="text-xs font-medium text-gray-500">
            Pilih format file dokumen buku acara yang ingin Anda unduh.
          </p>

          <div className="flex flex-col gap-y-2">
            <label className="text-[11px] font-bold text-gray-700">Format Dokumen</label>
            <div className="relative">
              <select className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-xs font-medium text-gray-700 focus:outline-none focus:border-[#198182] transition-colors appearance-none cursor-pointer">
                <option value="pdf">PDF Document (.pdf)</option>
                <option value="excel">Excel Spreadsheet (.xlsx)</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                <Icon icon="ep:arrow-up-bold" className="rotate-180 text-sm" />
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-2">
          <button 
            onClick={onClose}
            className="w-full bg-[#198182] hover:bg-[#124747] text-white font-bold text-xs py-3.5 rounded-xl flex items-center justify-center gap-x-2 transition-all active:scale-98 shadow-sm cursor-pointer"
          >
            <Icon icon="material-symbols:upload-rounded" className="text-base" /> Unduh Dokumen
          </button>
        </div>

      </div>
    </div>
  )
}
