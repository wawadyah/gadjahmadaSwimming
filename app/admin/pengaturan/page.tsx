'use client'
import React, { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import SidebarAdmin from '@/components/SidebarAdmin'
import Image from 'next/image'

export default function PengaturanEventPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    event_name: '',
    registration_open: '',
    registration_close: '',
    event_date: '',
    location: '',
    is_registration_open: true,
  })

  // Format Date ke nilai input datetime-local: "2026-07-30T23:59"
  const toInputValue = (iso: string) => {
    if (!iso) return ''
    return new Date(iso).toISOString().slice(0, 16)
  }

  useEffect(() => {
    const fetch_ = async () => {
      try {
        const res = await fetchWithAuth('/api/event-config', { method: 'GET' })
        if (res.ok) {
          const result = await res.json()
          const d = result.data
          setForm({
            event_name: d.event_name || '',
            registration_open: toInputValue(d.registration_open),
            registration_close: toInputValue(d.registration_close),
            event_date: toInputValue(d.event_date),
            location: d.location || '',
            is_registration_open: d.is_registration_open ?? true,
          })
        }
      } finally {
        setLoading(false)
      }
    }
    fetch_()
  }, [])

  const handleSave = async () => {
    if (!form.registration_close) {
      alert('Deadline pendaftaran wajib diisi')
      return
    }

    setSaving(true)
    try {
      const res = await fetchWithAuth('/api/event-config', {
        method: 'PUT',
        body: JSON.stringify({
          ...form,
          registration_open: form.registration_open
            ? new Date(form.registration_open).toISOString()
            : null,
          registration_close: new Date(form.registration_close).toISOString(),
          event_date: form.event_date
            ? new Date(form.event_date).toISOString()
            : null,
        }),
      })
      const result = await res.json()
      if (res.ok) {
        alert('✅ Konfigurasi event berhasil disimpan!')
      } else {
        alert(`❌ ${result.message}`)
      }
    } finally {
      setSaving(false)
    }
  }

  const InputField = ({
    label, type = 'text', value, onChange, hint,
  }: {
    label: string
    type?: string
    value: string
    onChange: (v: string) => void
    hint?: string
  }) => (
    <div className="flex flex-col gap-y-1.5">
      <label className="text-xs font-bold text-[#198182]">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-medium text-gray-700 focus:outline-none focus:border-[#198182] bg-white"
      />
      {hint && <p className="text-[9px] text-gray-400">{hint}</p>}
    </div>
  )

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <SidebarAdmin />
      <main className='pl-[290px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>

        <div className='flex items-start justify-between'>
          <div>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Pengaturan Event</h1>
            <p className='text-xs text-gray-500 font-medium'>Atur jadwal dan konfigurasi kompetisi renang</p>
          </div>
          <div className='w-16 h-12 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0'>
            <Image src="/images/login/logo_gsc.png" alt="Logo" width={64} height={48} className="object-cover w-full h-full" />
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-xs text-gray-400">Memuat konfigurasi...</div>
        ) : (
          <div className="grid grid-cols-2 gap-6">

            {/* Card Info Event */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col gap-y-4">
              <div className="flex items-center gap-x-2 border-b border-gray-100 pb-3">
                <Icon icon="mdi:trophy-outline" className="text-[#198182] text-lg" />
                <h2 className="text-sm font-bold text-[#124747]">Informasi Event</h2>
              </div>

              <InputField
                label="Nama Event"
                value={form.event_name}
                onChange={(v) => setForm(f => ({ ...f, event_name: v }))}
              />
              <InputField
                label="Lokasi Pelaksanaan"
                value={form.location}
                onChange={(v) => setForm(f => ({ ...f, location: v }))}
              />
              <InputField
                label="Tanggal Pelaksanaan Lomba"
                type="datetime-local"
                value={form.event_date}
                onChange={(v) => setForm(f => ({ ...f, event_date: v }))}
              />
            </div>

            {/* Card Jadwal Pendaftaran */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col gap-y-4">
              <div className="flex items-center gap-x-2 border-b border-gray-100 pb-3">
                <Icon icon="mdi:calendar-clock" className="text-[#198182] text-lg" />
                <h2 className="text-sm font-bold text-[#124747]">Jadwal Pendaftaran</h2>
              </div>

              <InputField
                label="Pendaftaran Dibuka"
                type="datetime-local"
                value={form.registration_open}
                onChange={(v) => setForm(f => ({ ...f, registration_open: v }))}
                hint="Waktu pendaftaran mulai dibuka"
              />

              <InputField
                label="Deadline Pendaftaran ✱"
                type="datetime-local"
                value={form.registration_close}
                onChange={(v) => setForm(f => ({ ...f, registration_close: v }))}
                hint="Countdown di dashboard manajer akan menghitung mundur ke waktu ini"
              />

              {/* Toggle status pendaftaran */}
              <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                <div>
                  <p className="text-xs font-bold text-gray-700">Status Pendaftaran</p>
                  <p className="text-[9px] text-gray-400 mt-0.5">
                    {form.is_registration_open ? 'Pendaftaran saat ini dibuka' : 'Pendaftaran saat ini ditutup'}
                  </p>
                </div>
                <button
                  onClick={() => setForm(f => ({ ...f, is_registration_open: !f.is_registration_open }))}
                  className={`relative w-12 h-6 rounded-full transition-colors cursor-pointer ${
                    form.is_registration_open ? 'bg-[#198182]' : 'bg-gray-300'
                  }`}>
                  <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${
                    form.is_registration_open ? 'left-6' : 'left-0.5'
                  }`} />
                </button>
              </div>

              {/* Preview countdown */}
              {form.registration_close && (
                <div className="bg-[#E6F3F3] rounded-xl px-4 py-3">
                  <p className="text-[10px] font-bold text-[#198182]">Preview Deadline</p>
                  <p className="text-xs font-bold text-[#124747] mt-1">
                    {new Date(form.registration_close).toLocaleDateString('id-ID', {
                      weekday: 'long', day: 'numeric', month: 'long',
                      year: 'numeric', hour: '2-digit', minute: '2-digit',
                    })} WIB
                  </p>
                </div>
              )}
            </div>

          </div>
        )}

        {/* Tombol Simpan */}
        {!loading && (
          <div className="flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-[#198182] hover:bg-[#124747] disabled:opacity-50 text-white text-xs font-bold px-6 py-3 rounded-xl flex items-center gap-x-2 transition-colors cursor-pointer shadow-sm">
              <Icon icon="fluent:save-24-filled" className="text-base" />
              {saving ? 'Menyimpan...' : 'Simpan Konfigurasi'}
            </button>
          </div>
        )}

      </main>
    </div>
  )
}
