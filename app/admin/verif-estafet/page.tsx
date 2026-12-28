'use client'

import React from 'react'
import Link from 'next/link'
import { Icon } from '@iconify/react'
import { AdminPageLayout, AdminPageHeader } from '@/components/admin/ui'

export default function AdminVerifEstafetDisabledPage() {
  return (
    <AdminPageLayout>
      <AdminPageHeader
        title="Verifikasi Estafet Dinonaktifkan"
        showLogo={false}
      />

      <div className="gsc-card p-8 flex flex-col items-center text-center gap-y-4 max-w-xl mx-auto mt-4">
        <div className="w-14 h-14 rounded-2xl bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-3xl">
          <Icon icon="mdi:cash-check" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-base font-bold text-gray-900">
            Alur Estafet Kini Langsung ke Pembayaran
          </h2>
          <p className="text-xs text-gray-600 leading-relaxed">
            Persetujuan tim estafet secara terpisah sudah dimatikan. Begitu koordinator mengirim susunan 4 atlet, tim otomatis terkunci dan bukti transfernya masuk langsung ke halaman Verifikasi Pembayaran.
          </p>
        </div>
        <Link
          href="/admin/verif-payment"
          className="min-h-11 bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold px-5 py-2.5 rounded-xl inline-flex items-center gap-x-2 transition-colors"
        >
          Buka Verifikasi Pembayaran
          <Icon icon="mdi:arrow-right" className="text-base" />
        </Link>
      </div>
    </AdminPageLayout>
  )
}
