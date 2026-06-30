'use client'

import React, { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

export default function CardRevision() {
  const [stats, setStats] = useState({
    rejectedDocsCount: 0,
    rejectedPaymentsCount: 0,
    loading: true,
  })

  const fetchRevisions = useCallback(async () => {
    try {
      setStats((prev) => ({ ...prev, loading: true }))

      // 1. Hitung dokumen atlet yang berstatus REJECTED
      const resAthletes = await fetchWithAuth('/api/athletes?limit=100', { method: 'GET' })
      let rejectedDocs = 0
      
      if (resAthletes.ok) {
        const athletesData = await resAthletes.json()
        const athletes = athletesData.data || []
        
        // Iterasi semua atlet, lalu hitung dokumen di dalamnya yang statusnya REJECTED
        athletes.forEach((athlete: any) => {
          if (Array.isArray(athlete.documents)) {
            const rejectedInAthlete = athlete.documents.filter((doc: any) => doc.status === 'REJECTED').length
            rejectedDocs += rejectedInAthlete
          }
        })
      }

      // 2. Hitung batch invoice pembayaran yang berstatus REJECTED
      const resPayments = await fetchWithAuth('/api/payments?limit=100', { method: 'GET' })
      let rejectedPayments = 0

      if (resPayments.ok) {
        const paymentsData = await resPayments.json()
        const invoices = paymentsData.data || []
        
        // Cari invoice yang statusnya REJECTED atau FAILED
        rejectedPayments = invoices.filter((invoice: any) => invoice.status === 'REJECTED' || invoice.status === 'FAILED').length
      }

      setStats({
        rejectedDocsCount: rejectedDocs,
        rejectedPaymentsCount: rejectedPayments,
        loading: false,
      })
    } catch (error) {
      console.error('Gagal mengambil data revisi:', error)
      setStats((prev) => ({ ...prev, loading: false }))
    }
  }, [])

  useEffect(() => {
    fetchRevisions()
  }, [fetchRevisions])

  // Jika sedang memuat data atau tidak ada data yang direvisi/ditolak, card tidak perlu muncul
  if (stats.loading || (stats.rejectedDocsCount === 0 && stats.rejectedPaymentsCount === 0)) {
    return null
  }

  return (
    <div className="w-full bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-y-4 items-stretch animate-fade-in">
      
      {/* Baris Pesan Peringatan Utama */}
      <div className="flex items-start gap-x-4 mb-2">
        <div className="w-10 h-10 flex-shrink-0 relative">
          <Image 
            src="/images/dashboard/revision.png" 
            alt="Warning" 
            fill 
            className="object-contain"
          />
        </div>
        <p className="text-[20px] font-semibold text-gray-900 leading-snug max-w-md">
          Segera perbaiki dan unggah ulang dokumen yang direvisi!
        </p>
      </div>

      {/* Daftar Tombol Tindakan Berkas Tertolak */}
      <div className="flex flex-col gap-y-3">
        
        {/* Item 1: Dokumen Tertolak (Hanya muncul jika rejectedDocsCount > 0) */}
        {stats.rejectedDocsCount > 0 && (
          <Link href="/data-peserta"
            className="w-full bg-[#FFF8E6] hover:bg-[#FFF2CC] p-3 rounded-xl flex items-center justify-between transition-all group text-left cursor-pointer">
            <div className="flex items-center gap-x-4">
              <div className="w-10 h-10 bg-[#FFEAA7]/40 rounded-full flex items-center justify-center flex-shrink-0">
                <Image 
                  alt='reject-yellow'
                  width={51} 
                  height={51}
                  src='/images/dashboard/rejected_yellow.png'
                />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900">{stats.rejectedDocsCount} Dokumen Ditolak</p>
                <p className="text-[10px] font-medium text-gray-400 mt-0.5">Unggah ulang dokumen yang belum terverifikasi</p>
              </div>
            </div>
            <Image 
              alt='arrow-yellow'
              width={28} 
              height={28}
              src='/images/dashboard/arrow_yellow.png'
            />
          </Link>
        )}

        {/* Item 2: Bukti Pembayaran Tertolak (Hanya muncul jika rejectedPaymentsCount > 0) */}
        {stats.rejectedPaymentsCount > 0 && (
          <Link href="/ringkasan-pembayaran" 
            className="w-full bg-[#FCE8E6] hover:bg-[#FADBD8] p-3 rounded-xl flex items-center justify-between transition-all group text-left cursor-pointer">
            <div className="flex items-center gap-x-4">
              <div className="w-10 h-10 bg-[#F5B7B1]/40 rounded-full flex items-center justify-center flex-shrink-0">
                <Image 
                  alt='reject-red'
                  width={51} 
                  height={51}
                  src='/images/dashboard/rejected_red.png'
                />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900">{stats.rejectedPaymentsCount} Bukti Pembayaran Ditolak</p>
                <p className="text-[10px] font-medium text-gray-400 mt-0.5">Unggah ulang bukti dengan gambar yang jelas</p>
              </div>
            </div>
            <Image 
              alt='arrow-red'
              width={28} 
              height={28}
              src='/images/dashboard/arrrow_red.png'
            />
          </Link>
        )}

      </div>
    </div>
  )
}