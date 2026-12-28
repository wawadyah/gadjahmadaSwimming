'use client'
import React, { useState, useEffect, useRef } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { CardSkeleton } from '@/components/ui/loading'
import { notify } from '@/lib/toast'
import { AdminPageLayout, AdminPageHeader } from '@/components/admin/ui'

function InputField({
  label,
  type = 'text',
  value,
  onChange,
  hint,
}: {
  label: string
  type?: string
  value: string
  onChange: (v: string) => void
  hint?: string
}) {
  return (
    <div className="flex flex-col gap-y-1.5">
      <label className="text-xs font-bold text-[#198182]">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 border border-gray-200 rounded-xl px-3.5 text-xs font-medium text-gray-700 focus:outline-none focus:border-[#198182] bg-white"
      />
      {hint && <p className="text-[10px] text-gray-400">{hint}</p>}
    </div>
  )
}

export default function PengaturanEventPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const saveLockRef = useRef(false)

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
    if (saveLockRef.current || saving) return
    if (!form.registration_close) {
      notify.warning('Deadline pendaftaran wajib diisi.')
      return
    }

    saveLockRef.current = true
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
      const result = await res.json().catch(() => ({}))
      if (res.ok) {
        notify.success('Pengaturan event berhasil disimpan.')
      } else {
        notify.error(result.message || 'Gagal menyimpan pengaturan event.')
      }
    } catch {
      notify.error('Terjadi kesalahan saat menyimpan pengaturan event.')
    } finally {
      saveLockRef.current = false
      setSaving(false)
    }
  }

  return (
    <AdminPageLayout>
      <AdminPageHeader title="Pengaturan Event" showLogo={false} />

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CardSkeleton minHeightClass="min-h-[280px]" lines={4} label="Memuat informasi event..." />
            <CardSkeleton minHeightClass="min-h-[280px]" lines={4} label="Memuat jadwal pendaftaran..." />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Card Info Event */}
            <div className="gsc-card p-6 flex flex-col gap-y-4">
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
            <div className="gsc-card p-6 flex flex-col gap-y-4">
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
                label="Deadline Pendaftaran *"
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
                  type="button"
                  role="switch"
                  aria-checked={form.is_registration_open}
                  aria-label="Toggle status pendaftaran"
                  onClick={() => setForm(f => ({ ...f, is_registration_open: !f.is_registration_open }))}
                  className={`relative w-12 h-7 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-gsc cursor-pointer ${
                    form.is_registration_open ? 'bg-[#198182]' : 'bg-gray-300'
                  }`}>
                  <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-all ${
                    form.is_registration_open ? 'left-6' : 'left-1'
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
              type="button"
              onClick={handleSave}
              disabled={saving}
              aria-busy={saving}
              className="min-h-11 bg-[#198182] hover:bg-[#124747] disabled:opacity-50 text-white text-xs font-bold px-6 py-3 rounded-xl flex items-center gap-x-2 transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer">
              <Icon icon={saving ? 'mdi:loading' : 'fluent:save-24-filled'} className={`text-base ${saving ? 'animate-spin motion-reduce:animate-none' : ''}`} />
              {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </button>
          </div>
        )}
    </AdminPageLayout>
  )
}

