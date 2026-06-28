'use client'

import Image from 'next/image'
import React, { useState, useEffect, useCallback } from 'react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

// Definisikan Interface sesuai dengan schema tabel database Anda
interface NotificationItem {
  id: string
  title: string
  description: string
  type: 'DOCUMENT_REJECTED' | 'PAYMENT_LESS' | 'RACE_RESULT_OUT' | 'ATHLETE_VERIFIED' | 'PAYMENT_REJECTED'
  createdAt: string
}

const Notifikasi = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)

  // Fungsi untuk mengambil data dari tabel notifikasi backend
  const fetchNotifications = useCallback(async () => {
    try {
      setIsLoading(true)
      const res = await fetchWithAuth('/api/notifications', { method: 'GET' })
      if (res.ok) {
        const result = await res.json()
        setNotifications(result.data || [])
      }
    } catch (error) {
      console.error('Gagal mengambil data dari tabel notifikasi:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchNotifications()
  }, [fetchNotifications])

  // Helper fungsi untuk memformat waktu ISO dari DB menjadi format jam Anda (HH.MM)
  const formatTime = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.')
    } catch {
      return '--.--'
    }
  }

  // Helper fungsi untuk memetakan type dari tabel database ke ikon image lokal Anda
  const getIconPath = (type: string) => {
    switch (type) {
      case 'DOCUMENT_REJECTED':
        return '/images/dashboard/alert.png'
      case 'PAYMENT_LESS':
      case 'PAYMENT_REJECTED':
        return '/images/dashboard/delay_yellow.png'
      case 'RACE_RESULT_OUT':
        return '/images/dashboard/raport.png'
      case 'ATHLETE_VERIFIED':
        return '/images/dashboard/verification.png'
      default:
        return '/images/dashboard/verification.png'
    }
  }

  return (
    <div className="w-full drop-shadow-gsc col-span-2 bg-white rounded-2xl py-6 px-8 flex flex-col gap-y-4">
      {/* Header dengan tombol refresh kecil */}
      <div className="flex items-center justify-between">
        <p className="text-base font-bold text-blue-gsc">Notifikasi Terbaru</p>
        <button 
          onClick={fetchNotifications}
          className="text-xs font-semibold text-gray-400 hover:text-blue-gsc transition-colors"
        >
          Refresh
        </button>
      </div>
      
      <div className="flex flex-col gap-y-3.5 max-h-[450px] overflow-y-auto pr-1">
        {isLoading ? (
          <p className="text-xs text-gray-400 text-center py-6">Memuat data dari database...</p>
        ) : notifications.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-6">Tidak ada notifikasi dari tabel database.</p>
        ) : (
          notifications.map((notif) => {
            return (
              <div 
                key={notif.id} 
                className="effect-glass shadow-glass flex justify-between items-center p-4 rounded-xl transition-all hover:scale-[1.01]"
              >
                {/* Sisi Kiri: Ikon Dinamis dan Blok Teks */}
                <div className="flex items-center gap-x-4">
                  <div className="w-12 h-12 flex-shrink-0 relative flex items-center justify-center">
                    <Image 
                      src={getIconPath(notif.type)}
                      alt='Status Icon'
                      width={44}
                      height={44}
                      className="object-contain"
                    />
                  </div>
                  <div className="flex flex-col gap-y-0.5">
                    <p className="text-sm font-semibold text-gray-900 leading-snug">{notif.title}</p>
                    <p className="text-xs font-medium text-gray-400">{notif.description}</p>
                  </div>
                </div>
                
                {/* Sisi Kanan: Waktu Notifikasi Dinamis */}
                <p className="text-xs font-bold text-gray-900 flex-shrink-0 ml-6 align-middle">
                  {formatTime(notif.createdAt)}
                </p>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default Notifikasi