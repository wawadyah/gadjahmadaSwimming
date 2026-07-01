'use client'

import Image from 'next/image'
import React, { useState, useEffect, useCallback } from 'react'
import CardAtlet from '@/components/dashboard/CardAtlet'
import CardLomba from '@/components/dashboard/CardLomba'
import AktivitasPembayaran from '@/components/dashboard/AktivitasPembayaran'
import Notifikasi from '@/components/dashboard/Notifikasi'
import CardTimer from '@/components/dashboard/CardTimer'
import CardRevision from '@/components/dashboard/CardRevision'
import AlertFooter from '@/components/dashboard/AlertFooter'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

export default function DashboardPage() {
 const [athleteStats, setAthleteStats] = useState({
  total: 0,
  verified: 0,
  hasSelectedRace: 0, // Atlet yang sudah memilih minimal 1 nomor lomba
  notSelectedRace: 0, // Atlet yang belum memilih nomor lomba sama sekali
})
  const [totalRegistrations, setTotalRegistrations] = useState(0)
  const [loading, setLoading] = useState(true)

  const fetchDashboardData = useCallback(async () => {
  try {
    setLoading(true)

    // 1. Ambil data atlet
    const resAthletes = await fetchWithAuth('/api/athletes?limit=200', { method: 'GET' })
    if (resAthletes.ok) {
      const result = await resAthletes.json()
      const athletesList = result.data || []

      const total = athletesList.length
      const verified = athletesList.filter((a: any) => a.status === 'VERIFIED').length
      
      // Filter berdasarkan relasi registrations dari API Anda
      const hasSelectedRace = athletesList.filter((a: any) => a.registrations && a.registrations.length > 0).length
      const notSelectedRace = total - hasSelectedRace

      setAthleteStats({ total, verified, hasSelectedRace, notSelectedRace })
    }

    // 2. Ambil data registrasi (Total slot nomor lomba yang dipilih)
    const resRegistrations = await fetchWithAuth('/api/registrations', { method: 'GET' })
    if (resRegistrations.ok) {
      const result = await resRegistrations.json()
      setTotalRegistrations(result.data?.length || 0)
    }

    setLoading(false)
  } catch (error) {
    console.error(error)
    setLoading(false)
  }
}, [])
  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <main className="pl-[265px] pr-8 py-8 w-full min-h-screen">
        <div className='mb-6 flex items-center justify-between'>
          <div>
            <h1 className='text-3xl font-bold text-[#124747]'>Dashboard</h1>
            <p className='text-xs text-gray-400 mt-1'>Ringkasan Informasi pendaftaran dan aktivitas tim Anda</p>
          </div>
          <button 
            onClick={fetchDashboardData}
            className="px-4 py-2 bg-white border border-gray-200 text-xs font-semibold text-gray-600 rounded-xl hover:bg-gray-50 transition-colors"
          >
            Refresh Data
          </button>
          <Image src="/logo_gsc.png" alt="Logo" width={59} height={59} className="object-contain" />
</div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 items-start">
          {/* Oper data objek stat lengkap ke CardAtlet */}
          <CardAtlet stats={athleteStats} isLoading={loading} />
          
          <CardLomba 
            count={totalRegistrations} 
            hasSelectedCount={athleteStats.hasSelectedRace} 
            notSelectedCount={athleteStats.notSelectedRace} 
            isLoading={loading} 
          />
          
          <div className="md:col-span-2">
            <AktivitasPembayaran />
          </div>

          <Notifikasi />
          
          <div className='md:col-span-2 flex flex-col gap-y-4 drop-shadow-gsc'>
            <CardTimer />
            <CardRevision />
          </div>    
            
          <div className="col-span-1 md:col-span-4 mt-2">
            <AlertFooter />
          </div>
        </div>
      </main>
    </div>
  )
}

