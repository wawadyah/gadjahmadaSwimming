'use client'

import React from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '@iconify/react'

interface ModalConfirmDownloadProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
}

export default function ModalConfirmDownload({ isOpen, onClose, onConfirm }: ModalConfirmDownloadProps) {
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!isOpen || !mounted) return null

  const modalContent = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-[400px] flex flex-col rounded-3xl p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between mb-4 shrink-0">
          <h3 className="text-[17px] font-black text-[#124747]">Konfirmasi Unduhan</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-red-500 text-2xl font-black p-1 cursor-pointer transition-colors"
          >
            <Icon icon="mdi:close" />
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-col gap-y-3 mb-8">
          <p className="text-sm font-medium text-gray-600 leading-relaxed">
            Apakah Anda yakin ingin mengunduh <span className="font-bold text-[#198182]">Laporan Pendaftaran Lomba Atlet</span> ini dalam format PDF?
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-x-3 mt-auto shrink-0 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700 font-bold text-xs py-3.5 rounded-xl transition-colors cursor-pointer"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={() => {
              onConfirm()
              onClose()
            }}
            className="flex-1 bg-[#198182] hover:bg-[#124747] text-white font-bold text-xs py-3.5 rounded-xl flex items-center justify-center gap-x-2 transition-colors cursor-pointer shadow-md"
          >
            <Icon icon="material-symbols:upload-rounded" className="text-base" /> Unduh Laporan
          </button>
        </div>

      </div>
    </div>
  )

  return createPortal(modalContent, document.body)
}
