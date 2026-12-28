'use client'
import React from 'react'
import { AppDialog } from '@/components/ui/overlays'

interface PaymentItem {
  id: string
  registration_id: string
  payment_kind?: 'REGULAR' | 'RELAY'
  amount: number
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REJECTED'
  rejection_reason: string | null
  athlete_name: string
  institution: string
  category_name: string
  stroke: string
  distance_meters: number
  bib_number: string | null
}

interface InvoiceData {
  invoice_key: string
  invoice_number: string | null
  manager: { id: string; name: string; phone: string | null } | null
  screenshot_path: string
  submitted_at: string
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REJECTED'
  total_amount: number
  total_athletes: number
  total_categories: number
  total_individual: number
  total_relay: number
  payments: PaymentItem[]
}

interface ModalRingkasanPembayaranProps {
  isOpen: boolean
  onClose: () => void
  invoice: InvoiceData | null
  onVerifyPayment: (paymentId: string, status: 'REJECTED' | 'SUCCESS', rejectionReason?: string) => Promise<void>
}

function formatCurrency(amount: number) {
  return `Rp${amount.toLocaleString('id-ID')}`
}

function formatDateTime(iso: string) {
  const d = new Date(iso)
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Kelompokkan payments per atlet supaya tampilannya sama seperti mockup
// (1 card per atlet, berisi semua nomor lomba milik atlet itu)
function groupByAthlete(payments: PaymentItem[]) {
  const map = new Map<string, { athleteName: string, institution: string, items: PaymentItem[] }>()
  for (const p of payments) {
    const groupKey = `${p.athlete_name} - ${p.institution}`
    if (!map.has(groupKey)) map.set(groupKey, { athleteName: p.athlete_name, institution: p.institution, items: [] })
    map.get(groupKey)!.items.push(p)
  }
  return Array.from(map.values()).map((group) => ({
    athleteName: group.athleteName,
    institution: group.institution,
    items: group.items,
    subtotal: group.items.reduce((sum, p) => sum + Number(p.amount), 0),
  }))
}

export default function ModalRingkasanPembayaran({ isOpen, onClose, invoice }: ModalRingkasanPembayaranProps) {
  if (!invoice) return null

  const athleteGroups = groupByAthlete(invoice.payments)

  return (
    <AppDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title="Ringkasan Pembayaran"
      description={invoice.invoice_number ?? undefined}
      size="sm"
    >
      <div className="flex flex-col gap-y-4">

        {/* Info Tagihan */}
        <div className="flex flex-col gap-y-2 border-b border-gray-100 pb-4">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-medium text-gray-500">Atlet Mendaftar</span>
            <span className="text-[11px] font-bold text-gray-900">{invoice.total_athletes}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-medium text-gray-500">Jumlah Nomor Lomba</span>
            <span className="text-[11px] font-bold text-gray-900">{invoice.total_categories}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-medium text-gray-500">Waktu Pengiriman Dokumen</span>
            <span className="text-[11px] font-medium text-gray-700">{formatDateTime(invoice.submitted_at)}</span>
          </div>
        </div>

        {/* List Rincian */}
        <div className="flex flex-col gap-y-3 overflow-y-auto max-h-[200px] pr-1 custom-scrollbar pb-2">
          {athleteGroups.map((group) => (
            <div key={group.athleteName} className="bg-[#E8F8F0]/50 rounded-xl p-4 flex flex-col gap-y-2">
              <h4 className="text-[11px] font-bold text-gray-800 border-b border-[#D1F2DF] pb-2 mb-1 flex items-center justify-between">
                <span>{group.athleteName}</span>
                <span className="text-[9px] font-medium text-gray-500 bg-white px-2 py-0.5 rounded-full border border-gray-100">{group.institution}</span>
              </h4>

              {group.items.map((item) => (
                <div key={item.id} className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-gray-900">
                      {item.payment_kind === 'RELAY'
                        ? item.category_name
                        : `${item.distance_meters}m ${item.stroke}`}
                    </span>
                    <span className={`text-[8px] font-bold mt-0.5 px-1.5 py-0.5 rounded w-fit ${
                      item.status === 'SUCCESS' ? 'bg-[#E8F8F0] text-[#2ECC71]' :
                      item.status === 'REJECTED' || item.status === 'FAILED' ? 'bg-[#FCE8E6] text-[#E63946]' :
                      'bg-[#FFF9E6] text-[#F39C12]'
                    }`}>
                      {item.status === 'SUCCESS' ? 'Terverifikasi' :
                       item.status === 'REJECTED' || item.status === 'FAILED' ? 'Ditolak' :
                       'Menunggu'}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-gray-600">{formatCurrency(item.amount)}</span>
                </div>
              ))}

              <div className="flex justify-between items-center mt-2 pt-2 border-t border-[#D1F2DF]">
                <span className="text-[11px] font-bold text-gray-900">Pembayaran</span>
                <span className="text-[11px] font-extrabold text-[#198182]">{formatCurrency(group.subtotal)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Total */}
        <div className="flex justify-between items-center border-t border-gray-200 pt-4 mt-2">
          <span className="text-sm font-bold text-gray-900">Total Pembayaran</span>
          <span className="text-lg font-extrabold text-[#198182]">{formatCurrency(invoice.total_amount)}</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-11 bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold py-2.5 rounded-xl transition-colors cursor-pointer"
        >
          Tutup
        </button>

      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent; 
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e5e7eb; 
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #d1d5db; 
        }
      `}} />
    </AppDialog>
  )
}
