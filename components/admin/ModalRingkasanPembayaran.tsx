'use client'
import React from 'react'
import { Icon } from '@iconify/react'

interface PaymentItem {
  id: string
registration_id: string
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

export default function ModalRingkasanPembayaran({ isOpen, onClose, invoice, onVerifyPayment }: ModalRingkasanPembayaranProps) {
  if (!isOpen || !invoice) return null

  const athleteGroups = groupByAthlete(invoice.payments)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-[400px] rounded-3xl p-7 shadow-2xl relative flex flex-col gap-y-4 animate-in fade-in zoom-in-95 duration-200">

        {/* Header Modal */}
        <div className="flex items-center justify-between pb-1">
          <h3 className="text-sm font-bold text-[#124747]">Ringkasan Pembayaran</h3>
          <button
            onClick={onClose}
            className="text-gray-900 hover:text-red-500 text-xl font-black p-1 cursor-pointer transition-colors"
          >
            <Icon icon="mdi:close" />
          </button>
        </div>

        {/* Info Tagihan */}
        <div className="flex flex-col gap-y-2 border-b border-gray-100 pb-4">
          <h2 className="text-lg font-bold text-gray-900">{invoice.invoice_number}</h2>

          <div className="flex justify-between items-center mt-2">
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
                      {item.distance_meters}m {item.stroke}
                    </span>
                    <span className={`text-[8px] font-bold mt-0.5 px-1.5 py-0.5 rounded w-fit ${
                      item.status === 'SUCCESS' ? 'bg-[#E8F8F0] text-[#2ECC71]' :
                      item.status === 'REJECTED' || item.status === 'FAILED' ? 'bg-[#FCE8E6] text-[#E63946]' :
                      'bg-[#FFF9E6] text-[#F39C12]'
                    }`}>
                      {item.status === 'SUCCESS' ? 'Terverifikasi' :
                       item.status === 'REJECTED' || item.status === 'FAILED' ? 'Ditolak' :
                       'Menunggu Verifikasi'}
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
    </div>
  )
}
