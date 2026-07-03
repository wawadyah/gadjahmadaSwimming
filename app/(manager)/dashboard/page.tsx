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
    hasSelectedRace: 0,
    notSelectedRace: 0,
  })
  const [totalRegistrations, setTotalRegistrations] = useState(0)
  const [loading, setLoading] = useState(true)

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true)

      const resAthletes = await fetchWithAuth('/api/athletes?limit=200', { method: 'GET' })
      if (resAthletes.ok) {
        const result = await resAthletes.json()
        const athletesList = result.data || []
        const total = athletesList.length
        const verified = athletesList.filter((a: any) => a.status === 'VERIFIED').length
        const hasSelectedRace = athletesList.filter((a: any) => a.registrations && a.registrations.length > 0).length
        const notSelectedRace = total - hasSelectedRace
        setAthleteStats({ total, verified, hasSelectedRace, notSelectedRace })
      }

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
      <main className="lg:pl-[265px] px-4 sm:px-6 lg:pr-8 py-6 lg:py-8 w-full min-h-screen">
        {/* Header */}
        <div className='mb-6 flex flex-wrap items-center justify-between gap-3'>
          <div>
            <h1 className='text-2xl lg:text-3xl font-bold text-[#124747]'>Dashboard</h1>
            <p className='text-xs text-gray-400 mt-1'>Ringkasan Informasi pendaftaran dan aktivitas tim Anda</p>
          </div>
          <div className='flex items-center gap-3'>
            <button
              onClick={fetchDashboardData}
              className="px-4 py-2 bg-white border border-gray-200 text-xs font-semibold text-gray-600 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Refresh Data
            </button>
            <Image src="/logo_gsc.png" alt="Logo" width={48} height={48} className="object-contain hidden sm:block" />
          </div>
        </div>

        {/* Grid Kartu */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5 items-start">
          <CardAtlet stats={athleteStats} isLoading={loading} />

          <CardLomba
            count={totalRegistrations}
            hasSelectedCount={athleteStats.hasSelectedRace}
            notSelectedCount={athleteStats.notSelectedRace}
            isLoading={loading}
          />

          <div className="sm:col-span-2">
            <AktivitasPembayaran />
          </div>

          <div className="sm:col-span-2 lg:col-span-2">
            <Notifikasi />
          </div>

          <div className='sm:col-span-2 lg:col-span-2 flex flex-col gap-y-4 drop-shadow-gsc'>
            <CardTimer />
            <CardRevision />
          </div>

          <div className="col-span-1 sm:col-span-2 lg:col-span-4 mt-2">
            <AlertFooter />
          </div>
        </div>
      </main>
    </div>
  )
}
