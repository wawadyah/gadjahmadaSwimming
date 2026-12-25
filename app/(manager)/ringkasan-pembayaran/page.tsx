'use client'

import { Icon } from '@iconify/react'
import Link from 'next/link'
import Image from 'next/image'
import React, { useState, useEffect, useCallback, useRef } from 'react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

export default function RingkasanPembayaranPage() {
  const [invoices, setInvoices] = useState<any[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const activePaymentIdRef = useRef<string | null>(null)
  const activeManagerIdRef = useRef<string>('')

  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const formatTanggal = (dateString: string) => {
    if (!dateString) return '-'
    const date = new Date(dateString)
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }) + ' WIB'
  }

  const getPaymentSummary = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetchWithAuth('/api/payments?limit=100', { method: 'GET' })
      if (res.ok) {
        const result = await res.json()
        // Mengambil langsung data hasil grouping terstruktur dari backend Anda
        setInvoices(result.data || [])
      }
    } catch (error) {
      console.error('Gagal mengambil ringkasan pembayaran:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    getPaymentSummary()
  }, [getPaymentSummary])

  const handleUploadClick = (paymentId: string, managerId: string) => {
    if (!paymentId) {
      alert('ID Pembayaran tidak valid.')
      return
    }
    activePaymentIdRef.current = paymentId
    activeManagerIdRef.current = managerId
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    const paymentId = activePaymentIdRef.current
    const managerId = activeManagerIdRef.current

    if (!file || !paymentId) return

    // Validasi tipe file — hanya PNG, JPG, JPEG
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg']
    if (!allowedTypes.includes(file.type)) {
      alert('Format file tidak didukung. Harap unggah file dengan format PNG, JPG, atau JPEG.')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    // Validasi ukuran file — maksimal 5MB
    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran file terlalu besar. Maksimal 5MB.')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    try {
      setUploadingId(paymentId)
      const formData = new FormData()
      formData.append('payment_proof', file)

      const res = await fetchWithAuth(`/api/payments/${paymentId}/re-upload`, {
        method: 'POST',
        headers: { 'x-user-id': managerId },
        body: formData, 
      })

      if (res.ok) {
        alert('Bukti pembayaran baru berhasil diunggah! Status kelompok invoice dialihkan kembali ke PENDING.')
        getPaymentSummary() 
      } else {
        const errData = await res.json()
        alert(errData.message || 'Gagal mengunggah bukti baru.')
      }
    } catch (error) {
      console.error('Error saat re-upload file:', error)
      alert('Terjadi kendala koneksi saat mengunggah dokumen.')
    } finally {
      setUploadingId(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const getStatusUIMapping = (status: string) => {
    switch (String(status || '').toUpperCase()) {
      case 'SUCCESS':
      case 'VERIFIED':
        return {
          label: 'Pembayaran Berhasil',
          color: 'text-[#2ECC71]',
          bg: 'bg-[#E8F8F0]',
          icon: 'mdi:check-circle',
          desc: 'Telah diverifikasi oleh Admin',
          catatanBorder: 'border-gray-200',
          catatanBg: 'bg-white',
        }
      case 'REJECTED':
      case 'FAILED':
        return {
          label: 'Pembayaran Ditolak',
          color: 'text-[#E63946]',
          bg: 'bg-[#FCE8E6]',
          icon: 'mdi:close-circle',
          desc: 'Ditolak, silakan upload bukti baru',
          catatanBorder: 'border-[#E63946]',
          catatanBg: 'bg-[#FCE8E6]/50',
        }

      case 'PENDING':
      default:
        return {
          label: 'Menunggu Verifikasi',
          color: 'text-[#F39C12]',
          bg: 'bg-[#FFF3CD]',
          icon: 'mdi:clock-time-four',
          desc: 'Sedang ditinjau oleh pihak panitia',
          catatanBorder: 'border-gray-200',
          catatanBg: 'bg-white',
        }
    }
  }

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <main className='px-4 md:pl-[290px] md:pr-8 py-6 md:py-8 w-full min-h-screen flex flex-col gap-y-6'>
        
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/png, image/jpeg, image/jpg" 
          className="hidden" 
        />

        {/* Header */}
        <div className='flex items-center gap-x-2'>
          <Link href="/daftar-lomba" className='text-[#124747] text-2xl font-bold cursor-pointer hover:opacity-80 transition-opacity'>
            <Icon icon="mdi:chevron-left" />
          </Link>
          <div className='flex flex-col'>
            <h1 className='text-2xl font-bold text-[#124747]'>Ringkasan Tinjauan Pembayaran</h1>
            <p className='text-xs text-gray-500 font-medium'>Informasi lengkap mengenai data kelompok invoice & status peninjauan berkas.</p>
          </div>
          <div className="ml-auto">
            <Image src="/logo_gsc.png" alt="Logo" width={59} height={59} className="object-contain" />
          </div>
</div>

        {/* List of Grouped Tickets */}
        <div className='flex flex-col gap-y-6 mt-4'>
          {loading ? (
            <div className="w-full bg-white rounded-2xl p-12 text-center text-xs font-semibold text-gray-400 border border-gray-100 shadow-sm">
              Memuat data aktivitas pendaftaran manajer...
            </div>
          ) : invoices.length === 0 ? (
            <div className="w-full bg-white rounded-2xl p-12 text-center text-xs font-semibold text-gray-400 border border-gray-100 shadow-sm">
              Belum menemukan riwayat invoice pembayaran.
            </div>
          ) : (
            invoices.map((invoice, index) => {
              const ui = getStatusUIMapping(invoice.status)
              const isRejected = (invoice.status === 'REJECTED' || invoice.status === 'FAILED')
              
              // Ambil ID dari salah satu item payment di dalam array untuk target re-upload
              const representativeId = invoice.payments?.[0]?.id || 'UNKNOWN'
              const managerId = invoice.manager?.id || activeManagerIdRef.current || ''
              const invoiceDisplay = invoice.invoice_number || `INV-INDIVIDUAL-${(representativeId || '').substring(0, 8).toUpperCase()}`

              // Mengambil alasan penolakan dari payment pertama yang ditolak, jika ada
              const rejectedPaymentWithReason = invoice.payments?.find((p: any) => p.rejection_reason)
              const catatanAdmin = rejectedPaymentWithReason?.rejection_reason || 'Pembayaran dalam pengecekan validasi sistem.'

              return (
                <div key={invoice.invoice_key || index} className='relative w-full bg-white rounded-2xl flex shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-gray-100 overflow-hidden'>
                  
                  {/* Left Column (Status & Info) */}
                  <div className='w-[240px] flex-shrink-0 p-6 flex flex-col relative'>
                    <div className={`w-fit flex items-center gap-x-1.5 px-3 py-1.5 rounded-full ${ui.bg} ${ui.color} text-[11px] font-bold`}>
                      <Icon icon={ui.icon} className='text-sm' />
                      <span>{ui.label}</span>
                    </div>

                    <div className='mt-6 flex flex-col gap-y-1'>
                      <span className='text-[10px] text-gray-400 font-medium'>Nomor Invoice / ID</span>
                      <div className='flex items-center gap-x-2'>
                        <span className='text-xs font-black text-gray-900 tracking-tight truncate max-w-[150px]'>{invoiceDisplay}</span>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(invoiceDisplay)
                            alert('ID Invoice disalin!')
                          }}
                          className='text-gray-400 hover:text-gray-700 cursor-pointer text-xs'
                        >
                          <Icon icon="lucide:copy" />
                        </button>
                      </div>
                    </div>

                    <div className='mt-5 flex flex-col gap-y-1'>
                      <span className='text-[10px] text-gray-400 font-medium'>Waktu Pengiriman</span>
                      <div className='flex items-center gap-x-1.5 text-xs font-bold text-gray-900'>
                        <Icon icon="lucide:calendar-days" className='text-sm text-gray-600' />
                        {formatTanggal(invoice.submitted_at)}
                      </div>
                    </div>

                    <div className='mt-auto pt-6'>
                      <span className={`text-[10px] font-bold ${ui.color}`}>
                        {ui.desc}
                      </span>
                    </div>

                    <div className="absolute top-0 right-0 bottom-0 w-[2px] border-r-[2px] border-dashed border-gray-200"></div>
                  </div>

                  {/* Ticket Cutouts */}
                  <div className="absolute top-0 left-[240px] -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-[#F4F9F9] rounded-full shadow-inner z-10 border-b border-gray-100"></div>
                  <div className="absolute bottom-0 left-[240px] -translate-x-1/2 translate-y-1/2 w-6 h-6 bg-[#F4F9F9] rounded-full shadow-inner z-10 border-t border-gray-100"></div>

                  {/* Middle Column (Rincian Menggunakan struktur array 'payments' dari Backend) */}
                  <div className='flex-1 p-6 flex flex-col border-r border-gray-100'>
                    <h3 className='text-[13px] font-bold text-gray-800 mb-4'>Rincian Item Pembayaran</h3>
                    <div className='flex-1 flex flex-col w-full'>
                      <div className='grid grid-cols-12 gap-2 text-[10px] font-bold text-gray-400 pb-2 border-b border-gray-100'>
                        <div className='col-span-5'>Nama Atlet</div>
                        <div className='col-span-4'>Nomor Lomba</div>
                        <div className='col-span-3 text-right'>Subtotal</div>
                      </div>
                      
                      <div className='flex flex-col py-2 gap-y-2.5 flex-1 max-h-[160px] overflow-y-auto custom-scrollbar'>
                        {invoice.payments && invoice.payments.map((pmnt: any, rIdx: number) => (
                          <div key={pmnt.id || rIdx} className='grid grid-cols-12 gap-2 text-[10px] font-semibold text-gray-700 items-start'>
                            <div className='col-span-5 truncate'>{pmnt.athlete_name}</div>
                            <div className='col-span-4 leading-tight truncate'>
                              {pmnt.category_name} {pmnt.distance_meters ? `(${pmnt.distance_meters}m)` : ''}
                            </div>
                            <div className='col-span-3 text-right font-bold'>{formatRupiah(Number(pmnt.amount))}</div>
                          </div>
                        ))}
                      </div>

                      <div className='grid grid-cols-12 gap-2 text-xs font-black text-gray-900 pt-3 border-t border-gray-100 mt-auto'>
                        <div className='col-span-8 text-gray-800'>Total Pembayaran Kelompok</div>
                        <div className='col-span-4 text-right tracking-tight text-[#1A40C4]'>{formatRupiah(invoice.total_amount)}</div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column (Bukti & Catatan) */}
                  <div className='w-[260px] flex-shrink-0 p-6 flex flex-col gap-y-4'>
                    <div className='flex flex-col gap-y-2'>
                      <span className='text-[11px] font-bold text-gray-800'>Bukti Pembayaran</span>
                      <div className='flex items-center gap-x-2'>
                        <a 
                          href={invoice.screenshot_path || '#'} 
                          target="_blank" 
                          rel="noreferrer"
                          className='flex-1 bg-[#728A8A] hover:bg-[#5E7272] text-white text-[11px] font-bold py-2 rounded-lg flex items-center justify-center gap-x-1.5 transition-colors shadow-sm text-center'
                        >
                          <Icon icon="mdi:play-circle" className='text-sm' /> Lihat Bukti
                        </a>
                        
                        <button 
                          onClick={() => handleUploadClick(representativeId, managerId)} 
                          disabled={!isRejected || uploadingId === representativeId}
                          className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 border transition-colors ${
                            isRejected 
                              ? 'bg-[#198182] text-white border-transparent hover:bg-[#124747] cursor-pointer' 
                              : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                          }`}
                        >
                          {uploadingId === representativeId ? (
                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Icon icon="ph:upload-simple" className='text-sm' />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className='flex flex-col gap-y-2 flex-1'>
                      <span className='text-[11px] font-bold text-gray-800'>Catatan</span>
                      <div className={`flex-1 rounded-xl border p-3 text-[10px] font-medium text-gray-600 ${ui.catatanBorder} ${ui.catatanBg}`}>
                        {isRejected ? catatanAdmin : invoice.status === 'SUCCESS' || invoice.status === 'VERIFIED' ? 'Pembayaran sukses terverifikasi.' : 'Pembayaran kelompok sedang ditinjau panitia.'}
                      </div>
                    </div>

                    <button 
                      onClick={() => window.open('https://wa.me/6289665874949', '_blank')}
                      disabled={!isRejected}
                      className={`w-full py-2.5 rounded-xl text-[10px] font-bold border transition-colors shadow-sm flex justify-center items-center gap-x-1.5 ${isRejected ? 'bg-[#E8F8F0] border-[#2ECC71] text-[#2ECC71] hover:bg-[#D1F2DF] cursor-pointer' : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'}`}
                    >
                      <Icon icon="mdi:chat-processing" className='text-sm' /> Hubungi Panitia Sekarang
                    </button>
                  </div>

                </div>
              )
            })
          )}
        </div>

      </main>
    </div>
  )
}

