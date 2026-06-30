'use client'

import SidebarSuperadmin from '@/components/SidebarSuperadmin'
import React, { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

export default function SuperadminWaktuPertandinganPage() {
  const [deadline, setDeadline] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Fetch data pertama kali
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetchWithAuth('/api/event-config', { method: 'GET' })
        if (res.ok) {
          const result = await res.json()
          if (result.data?.registration_close) {
            // Format to YYYY-MM-DDTHH:MM for datetime-local input
            const dl = new Date(result.data.registration_close)
            // Offset for local timezone
            dl.setMinutes(dl.getMinutes() - dl.getTimezoneOffset())
            setDeadline(dl.toISOString().slice(0, 16))
          }
        }
      } catch (err) {
        console.error('Gagal fetch event config:', err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchConfig()
  }, [])

  const handleSave = async () => {
    if (!deadline) {
      alert('Harap pilih tanggal dan waktu terlebih dahulu.')
      return
    }

    setIsSaving(true)
    try {
      const payload = {
        registration_close: new Date(deadline).toISOString()
      }

      const res = await fetchWithAuth('/api/event-config', {
        method: 'PUT',
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        alert('Tenggat waktu pendaftaran berhasil disimpan! Dashboard manajer akan langsung ter-update.')
      } else {
        const data = await res.json()
        alert(data.message || 'Gagal menyimpan deadline.')
      }
    } catch (err) {
      console.error(err)
      alert('Terjadi kesalahan pada server.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <SidebarSuperadmin />
      
      <main className='pl-[290px] pr-8 py-8 w-full max-w-full min-h-screen flex flex-col gap-y-6 overflow-x-hidden'>
        
        {/* Header Title & Top Right Logo */}
        <div className='flex items-start justify-between'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Waktu Pertandingan</h1>
            <p className='text-xs text-gray-500 font-medium'>Atur tenggat waktu penutupan pendaftaran perlombaan</p>
          </div>
          <div className='w-16 h-12 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0'>
             <Image src="/images/login/logo_gsc.png" alt="Logo" width={64} height={48} className="object-cover w-full h-full" />
          </div>
        </div>

        {/* Form Card */}
        <div className='bg-white rounded-2xl drop-shadow-gsc p-6 border border-gray-100 flex flex-col gap-y-4 max-w-2xl'>
            <div className='flex items-center gap-x-3 text-[#198182] border-b border-gray-100 pb-4'>
                <Icon icon="mdi:calendar-clock" className='text-2xl' />
                <h2 className='text-base font-bold text-gray-900'>Batas Waktu Pendaftaran</h2>
            </div>
            
            <p className='text-xs text-gray-500 font-medium leading-relaxed mb-2'>
              Tentukan tanggal dan jam penutupan pendaftaran. Batas waktu ini akan langsung memengaruhi 
              penghitung waktu mundur <i>(countdown)</i> pada Dashboard Manajer Tim.
            </p>
            
            <div className='flex flex-col gap-y-2 mb-4'>
                <label className='text-[10px] font-bold text-gray-500 uppercase tracking-wider'>Tanggal & Jam Penutupan</label>
                <div className='relative max-w-xs'>
                    {isLoading ? (
                        <div className="h-10 bg-gray-100 rounded-xl w-full animate-pulse" />
                    ) : (
                        <>
                            <Icon icon="mdi:calendar-end" className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg' />
                            <input 
                                type="datetime-local" 
                                value={deadline}
                                onChange={(e) => setDeadline(e.target.value)}
                                className='w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-800 focus:outline-none focus:border-[#198182] focus:ring-1 focus:ring-[#198182] transition-all'
                            />
                        </>
                    )}
                </div>
            </div>

            <button 
                onClick={handleSave}
                disabled={isSaving || isLoading}
                className='mt-2 bg-[#124747] hover:bg-[#198182] text-white text-xs font-bold px-5 py-3 rounded-xl flex items-center gap-x-2 transition-all cursor-pointer shadow-sm disabled:opacity-50 w-fit'
            >
                {isSaving ? (
                    <><Icon icon="eos-icons:loading" className="text-base" /> Menyimpan...</>
                ) : (
                    <><Icon icon="mdi:content-save" className="text-base" /> Simpan Perubahan</>
                )}
            </button>
        </div>

      </main>
    </div>
  )
}
