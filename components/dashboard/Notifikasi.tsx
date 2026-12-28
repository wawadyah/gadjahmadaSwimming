'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { Icon } from '@iconify/react'
import { CardSkeleton } from '@/components/ui/loading'
import { notify } from '@/lib/toast'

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
      } else {
        notify.error('Gagal memuat notifikasi terbaru.')
      }
    } catch (error) {
      console.error('Gagal mengambil data dari tabel notifikasi:', error)
      notify.error('Gagal memuat notifikasi terbaru.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchNotifications()
  }, [fetchNotifications])

  // Helper fungsi untuk memformat waktu 
  const formatTime = (dateString: string) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return ''

    const today = new Date()
    const isToday = 
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()

    if (isToday) {
      return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.')
    } else {
      return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
    }
  }

  // Helper fungsi untuk memetakan type dari tabel database ke ikon Iconify
  const getIconConfig = (type: string) => {
    switch (type) {
      case 'DOCUMENT_REJECTED':
        return { icon: 'ion:document', color: 'text-red-500' }
      case 'PAYMENT_REJECTED':
      case 'PAYMENT_LESS':
        return { icon: 'mingcute:card-pay-fill', color: 'text-orange-500' }
      case 'RACE_RESULT_OUT':
        return { icon: 'fa6-solid:file-import', color: 'text-blue-500' }
      case 'ATHLETE_VERIFIED':
        return { icon: 'material-symbols:verified-rounded', color: 'text-green-500' }
      default:
        return { icon: 'mdi:bell', color: 'text-gray-500' }
    }
  }

  return (
    <div className="w-full gsc-card col-span-2 py-6 px-8 flex flex-col gap-y-4">
      {/* Header dengan tombol refresh kecil */}
      <div className="flex items-center justify-between">
        <p className="text-base font-bold text-blue-gsc">Notifikasi Terbaru</p>
        <button
          type="button"
          onClick={fetchNotifications}
          aria-label="Muat ulang notifikasi"
          className="min-h-10 px-3 inline-flex items-center text-xs font-semibold text-gray-400 hover:text-blue-gsc transition-colors cursor-pointer rounded-lg"
        >
          Refresh
        </button>
      </div>
      
      <div className="flex flex-col gap-y-3.5 max-h-[450px] overflow-y-auto pr-1">
        {isLoading ? (
          <div className="space-y-3">
            <CardSkeleton lines={2} showAvatar minHeightClass="min-h-[80px]" label="Memuat notifikasi..." />
            <CardSkeleton lines={2} showAvatar minHeightClass="min-h-[80px]" label="Memuat notifikasi..." />
          </div>
        ) : notifications.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-6">Tidak ada notifikasi dari tabel database.</p>
        ) : (
          notifications.map((notif) => {
            const iconConfig = getIconConfig(notif.type)
            
            return (
              <div 
                key={notif.id} 
                className="effect-glass shadow-glass flex justify-between items-center p-4 rounded-xl transition-all hover:scale-[1.01]"
              >
                {/* Sisi Kiri: Ikon Dinamis dan Blok Teks */}
                <div className="flex items-center gap-x-4">
                  <div className="w-12 h-12 flex-shrink-0 relative flex items-center justify-center">
                    <Icon icon={iconConfig.icon} className={`text-[40px] ${iconConfig.color}`} />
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