'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

interface PaymentSummary {
  pendingAmount: number
  pendingCount: number
  verifiedAmount: number
  verifiedCount: number
  loading: boolean
}

const AktivitasPembayaran = () => {
  const [summary, setSummary] = useState<PaymentSummary>({
    pendingAmount: 0,
    pendingCount: 0,
    verifiedAmount: 0,
    verifiedCount: 0,
    loading: true,
  })

  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const getPaymentData = useCallback(async () => {
    try {
      setSummary((prev) => ({ ...prev, loading: true }))
      
      const res = await fetchWithAuth('/api/payments?limit=1000', { method: 'GET' })
      
      if (res.ok) {
        const result = await res.json()
        const invoices = result.data || []

        let pendingAmount = 0
        let pendingCount = 0
        let verifiedAmount = 0
        let verifiedCount = 0

        invoices.forEach((invoice: any) => {
          if (invoice.status === 'PENDING') {
            pendingAmount += invoice.total_amount || 0
            pendingCount += 1
          } else if (invoice.status === 'SUCCESS' || invoice.status === 'VERIFIED') {
            verifiedAmount += invoice.total_amount || 0
            verifiedCount += 1
          }
        });

        setSummary({
          pendingAmount,
          pendingCount,
          verifiedAmount,
          verifiedCount,
          loading: false,
        })
      } else {
        setSummary((prev) => ({ ...prev, loading: false }))
      }
    } catch (error) {
      console.error('Gagal memuat aktivitas pembayaran:', error)
      setSummary((prev) => ({ ...prev, loading: false }))
    }
  }, [])

  useEffect(() => {
    getPaymentData()
  }, [getPaymentData])

  return (
    <div className="w-full drop-shadow-gsc col-span-2 bg-white rounded-2xl py-5 px-8 border border-gray-100 flex flex-col justify-between min-h-[220px] text-[#124747] font-bold">
      <p className="text-sm font-bold text-[#124747]">Aktivitas Pembayaran</p>
      
      <div className="grid grid-cols-2 gap-x-8 mt-2">
        
        {/* BLOK 1: MENUNGGU TINJAUAN */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#B37D14] bg-[#FFF8E6] px-3 py-1.5 rounded-md w-fit">
            <div className="w-4 h-4 rounded-full border-2 border-[#B37D14] flex items-center justify-center relative flex-shrink-0">
              <span className="absolute w-1.5 h-1.5 border-r-2 border-b-2 border-[#B37D14] top-0.5 left-0.5 rounded-br-2xs" />
            </div>
            <span>Menunggu Tinjauan</span>
          </div>
          
          <p className="text-[26px] font-bold text-[#124747] tracking-tight leading-none tabular-nums">
            {summary.loading ? 'Rp ...' : formatRupiah(summary.pendingAmount)}
          </p>
          
          {/* 🛠️ PERBAIKAN: Menggunakan summary.pendingCount */}
          <div className="text-xs font-bold text-white bg-[#198182] px-3 py-1.5 rounded-lg w-fit mt-1 flex items-center gap-2">
            <span className="text-sm">⇄</span> 
            <span>{summary.loading ? '...' : summary.pendingCount} Invoice</span>
          </div>
        </div>

        {/* BLOK 2: TOTAL TERVERIFIKASI */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1EAA44] bg-[#E8F9EE] px-3 py-1.5 rounded-md w-fit">
            <svg className="w-4 h-4 text-[#1EAA44]" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>Total Terverifikasi</span>
          </div>
          
          <p className="text-[26px] font-bold text-[#124747] tracking-tight leading-none tabular-nums">
            {summary.loading ? 'Rp ...' : formatRupiah(summary.verifiedAmount)}
          </p>
          
          {/* 🛠️ PERBAIKAN: Menggunakan summary.verifiedCount */}
          <div className="text-xs font-bold text-white bg-[#198182] px-3 py-1.5 rounded-lg w-fit mt-1 flex items-center gap-2">
            <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <span>{summary.loading ? '...' : summary.verifiedCount} Terbayar</span>
          </div>
        </div>

      </div>
    </div>
  )
}

export default AktivitasPembayaran