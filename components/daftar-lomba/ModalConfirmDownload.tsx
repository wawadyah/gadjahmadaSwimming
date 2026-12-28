'use client'

import React from 'react'
import { Icon } from '@iconify/react'
import { AppDialog } from '@/components/ui/overlays'

interface ModalConfirmDownloadProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
}

export default function ModalConfirmDownload({ isOpen, onClose, onConfirm }: ModalConfirmDownloadProps) {
  return (
    <AppDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title="Konfirmasi Unduhan"
      size="sm"
    >
      <div className="flex flex-col gap-y-6">
        <p className="text-sm font-medium text-gray-600 leading-relaxed">
          Apakah Anda yakin ingin mengunduh <span className="font-bold text-[#198182]">Laporan Pendaftaran Lomba Atlet</span> ini dalam format PDF?
        </p>

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-11 border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700 font-bold text-xs py-3 px-4 rounded-xl transition-colors cursor-pointer"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={() => {
              onConfirm()
              onClose()
            }}
            className="flex-1 min-h-11 bg-[#198182] hover:bg-[#124747] text-white font-bold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-x-2 transition-colors cursor-pointer shadow-md"
          >
            <Icon icon="material-symbols:upload-rounded" className="text-base" /> Unduh Laporan
          </button>
        </div>
      </div>
    </AppDialog>
  )
}
