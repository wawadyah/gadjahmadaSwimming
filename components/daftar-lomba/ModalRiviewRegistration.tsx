'use client'
import React, { useState, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

interface ModalRiviewRegistrationProps {
  isOpen: boolean
  athleteId?: string
  onClose: () => void
  onConfirmPay: () => void
}

interface RegistrationItem {
  id: string
  category_id: string
  category_name: string
  stroke: string
  distance_meters: number
  seed_time: string
  fee_amount: number
}

interface SummaryData {
  athlete: { id: string; full_name: string; gender: 'MALE' | 'FEMALE' }
  registrations: RegistrationItem[]
  total_lomba: number
  total_amount: number
}

function formatCurrency(amount: number) {
  return `Rp${amount.toLocaleString('id-ID')}`
}

export default function ModalRiviewRegistration({ isOpen, athleteId, onClose, onConfirmPay }: ModalRiviewRegistrationProps) {
  const [data, setData] = useState<SummaryData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const fetchSummary = useCallback(async () => {
    if (!athleteId) return
    try {
      setIsLoading(true)
      setErrorMsg('')
      const res = await fetchWithAuth(`/api/registrations/summary/${athleteId}`, { method: 'GET' })
      const result = await res.json()
      if (!res.ok) throw new Error(result.message || 'Gagal memuat ringkasan pendaftaran')
      setData(result)
    } catch (error: any) {
      console.error('Gagal memuat ringkasan pendaftaran:', error)
      setErrorMsg(error.message || 'Gagal memuat ringkasan pendaftaran')
      setData(null)
    } finally {
      setIsLoading(false)
    }
  }, [athleteId])

  useEffect(() => {
    if (isOpen && athleteId) {
      fetchSummary()
    }
  }, [isOpen, athleteId, fetchSummary])

  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  if (!isOpen || !mounted) return null

  const modalContent = (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-[460px] rounded-3xl p-7 shadow-2xl relative flex flex-col gap-y-4 animate-in fade-in zoom-in-95 duration-200">

        {/* Header Modal */}
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#124747]">Ringkasan Pendaftaran</h3>
          <button
            onClick={onClose}
            className="text-gray-900 hover:text-red-500 text-xl font-black p-1 cursor-pointer transition-colors"
          >
            <Icon icon="mdi:close" />
          </button>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-xs text-gray-400 font-medium">Memuat ringkasan pendaftaran...</div>
        ) : errorMsg ? (
          <div className="py-8 flex flex-col items-center gap-y-2 text-center">
            <Icon icon="mdi:alert-circle-outline" className="text-3xl text-red-400" />
            <p className="text-xs text-red-500 font-medium">{errorMsg}</p>
          </div>
        ) : !data || data.registrations.length === 0 ? (
          <div className="py-12 flex flex-col items-center gap-y-2 text-center">
            <Icon icon="mdi:clipboard-text-off-outline" className="text-3xl text-gray-300" />
            <p className="text-xs text-gray-400 font-medium">Tidak ada nomor lomba yang menunggu pembayaran.</p>
          </div>
        ) : (
          <>
            {/* Informasi ID & Ringkasan Angka Utama */}
            <div className="flex flex-col border-b border-gray-100 pb-3">
              <h2 className="text-lg font-black text-gray-900 tracking-tight">{data.athlete.full_name}</h2>

              <div className="flex flex-col gap-y-1.5 mt-2 text-xs font-semibold text-gray-700">
                <div className="flex justify-between">
                  <span className="text-gray-500 font-medium">Jenis Kelamin</span>
                  <span className="text-gray-900 font-bold">{data.athlete.gender === 'FEMALE' ? 'Putri' : 'Putra'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 font-medium">Jumlah Nomor Lomba</span>
                  <span className="text-gray-900 font-bold">{data.total_lomba}</span>
                </div>
              </div>
            </div>

            {/* Area Scrollable List Nomor Lomba */}
            <div className="flex flex-col gap-y-3 max-h-[280px] overflow-y-auto pr-1">
              <div className="bg-[#E6F3F3]/40 border border-[#D1F2DF] rounded-2xl p-4 flex flex-col gap-y-3">
                <h4 className="text-xs font-bold text-gray-800">
                  {data.athlete.full_name}{' '}
                  <span className="text-gray-400 font-medium">
                    — {data.athlete.gender === 'FEMALE' ? 'Putri' : 'Putra'}
                  </span>
                </h4>

                <div className="flex flex-col gap-y-2 text-[11px] font-semibold text-gray-700">
                  {data.registrations.map((reg) => (
                    <div key={reg.id} className="flex justify-between items-center">
                      <span className="text-gray-900">{reg.distance_meters}m {reg.stroke}</span>
                      <span className="text-gray-500 tabular-nums font-mono">{reg.seed_time}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-200/50 my-0.5" />

                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-gray-500 font-medium">Pembayaran</span>
                  <span className="text-gray-900">{formatCurrency(data.total_amount)}</span>
                </div>
              </div>
            </div>

            {/* Footer Total Akumulasi Biaya */}
            <div className="border-t border-gray-100 pt-4 mt-1 flex justify-between items-center">
              <span className="text-sm font-semibold text-gray-800">Total Pembayaran</span>
              <span className="text-lg font-black text-gray-900 tracking-tight">{formatCurrency(data.total_amount)}</span>
            </div>

            {/* Tombol Konfirmasi Aksi Utama */}
            <div className="mt-2 flex justify-end">
              <button
                onClick={onConfirmPay}
                className="bg-[#198182] hover:bg-[#124747] text-white font-bold text-xs px-6 py-3 rounded-xl transition-all active:scale-98 shadow-sm cursor-pointer"
              >
                Bayar Pendaftaran
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  )

  return createPortal(modalContent, document.body)
}
