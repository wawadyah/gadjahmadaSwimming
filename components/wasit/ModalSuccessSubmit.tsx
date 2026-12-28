'use client'
import React from 'react'
import { Icon } from '@iconify/react'
import { AppDialog } from '@/components/ui/overlays'

interface ModalSuccessSubmitProps {
  isOpen: boolean;
  onClose: () => void;
  heatInfo: string;
}

export default function ModalSuccessSubmit({ isOpen, onClose, heatInfo }: ModalSuccessSubmitProps) {
  return (
    <AppDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title="Data Berhasil Dikirim"
      size="sm"
    >
      <div className="flex flex-col items-center gap-y-5 text-center py-2">
        <div className="w-24 h-24 bg-[#2ECC71] rounded-full flex items-center justify-center text-white mt-2 shadow-lg shadow-[#2ECC71]/30">
          <Icon icon="mdi:check-decagram" className="text-6xl" />
        </div>

        <h3 className="text-lg font-bold text-gray-900 leading-snug px-4">
          Data {heatInfo} berhasil dikirim!
        </h3>

        <button
          type="button"
          onClick={onClose}
          className="w-full sm:w-auto min-h-11 bg-[#198182] hover:bg-[#124747] text-white font-bold text-xs py-3 px-8 rounded-xl transition-colors cursor-pointer shadow-md mt-1"
        >
          Lihat Data
        </button>
      </div>
    </AppDialog>
  )
}
