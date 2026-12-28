'use client'
import React from 'react'
import Link from 'next/link'
import { Icon } from '@iconify/react'
import { AppDialog } from '@/components/ui/overlays'

interface ModalSuccessPaymentProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ModalSuccessPayment({ isOpen, onClose }: ModalSuccessPaymentProps) {
  return (
    <AppDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title="Pembayaran Terkirim"
      size="sm"
    >
      <div className="flex flex-col items-center justify-center text-center gap-y-5 py-2">
        <div className="mt-2">
          <Icon icon="mdi:check-decagram" className="w-28 h-28 text-[#2ECC71] drop-shadow-[0_10px_20px_rgba(46,204,113,0.25)]" />
        </div>

        <div className="flex flex-col gap-y-2 px-2">
          <h2 className="text-lg font-extrabold text-gray-950 leading-snug tracking-tight">
            Pembayaran anda berhasil terkirim dan sedang divalidasi!
          </h2>
        </div>

        <div className="w-full mt-1">
          <Link
            href="/ringkasan-pembayaran"
            className="min-h-11 flex items-center justify-center w-full text-center bg-[#198182] hover:bg-[#124747] text-white font-bold text-xs py-3 px-4 rounded-xl transition-all active:scale-98 shadow-md cursor-pointer"
          >
            Lihat Laman Peninjauan
          </Link>
        </div>
      </div>
    </AppDialog>
  )
}