'use client'

import { Icon } from '@iconify/react'
import Link from 'next/link'
import Image from 'next/image'
import React, { useState, useEffect, useCallback, useRef } from 'react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { CardSkeleton } from '@/components/ui/loading'
import { notify } from '@/lib/toast'

interface PaymentItem {
  id?: string
  athlete_name?: string
  category_name?: string
  distance_meters?: number
  amount?: number | string
  rejection_reason?: string | null
}

interface InvoiceGroup {
  invoice_key?: string
  invoice_number?: string
  payment_kind?: 'REGULAR' | 'RELAY'
  relay_team_id?: string
  relay_team_name?: string
  status: string
  submitted_at: string
  total_amount: number
  screenshot_path?: string | null
  manager?: { id?: string }
  payments?: PaymentItem[]
}

export default function RingkasanPembayaranPage() {
  const [invoices, setInvoices] = useState<InvoiceGroup[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const activePaymentIdRef = useRef<string | null>(null)
  const activeManagerIdRef = useRef<string>('')
  const activePaymentKindRef = useRef<'REGULAR' | 'RELAY'>('REGULAR')
  const activeRelayTeamIdRef = useRef<string | null>(null)
  const uploadLockRef = useRef(false)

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

  const getPaymentSummary = useCallback(async (options?: { background?: boolean }) => {
    const isBg = options?.background ?? false
    try {
      if (!isBg) setLoading(true)
      const res = await fetchWithAuth('/api/payments?limit=100', { method: 'GET' })
      if (!res.ok) {
        throw new Error('Gagal memuat ringkasan pembayaran.')
      }
      const result = await res.json()
      // Mengambil langsung data hasil grouping terstruktur dari backend Anda
      setInvoices(result.data || [])
    } catch (error) {
      console.error('Gagal mengambil ringkasan pembayaran:', error)
      notify.error('Gagal memuat ringkasan pembayaran.')
    } finally {
      if (!isBg) setLoading(false)
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(() => getPaymentSummary())
  }, [getPaymentSummary])

  const handleUploadClick = (
    paymentId: string,
    managerId: string,
    paymentKind: 'REGULAR' | 'RELAY' = 'REGULAR',
    relayTeamId?: string
  ) => {
    if (uploadLockRef.current || uploadingId) return
    if (!paymentId) {
      notify.error('ID Pembayaran tidak valid.')
      return
    }
    activePaymentIdRef.current = paymentId
    activeManagerIdRef.current = managerId
    activePaymentKindRef.current = paymentKind
    activeRelayTeamIdRef.current = relayTeamId || null
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    const paymentId = activePaymentIdRef.current
    const paymentKind = activePaymentKindRef.current
    const relayTeamId = activeRelayTeamIdRef.current

    if (!file || !paymentId || uploadLockRef.current) return

    // Validasi tipe file — hanya PNG, JPG, JPEG
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg']
    if (!allowedTypes.includes(file.type)) {
      notify.warning('Format file tidak didukung. Harap unggah file dengan format PNG, JPG, atau JPEG.')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    // Validasi ukuran file — maksimal 5MB
    if (file.size > 5 * 1024 * 1024) {
      notify.warning('Ukuran file terlalu besar. Maksimal 5MB.')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    uploadLockRef.current = true
    try {
      setUploadingId(paymentId)

      if (paymentKind === 'RELAY' && relayTeamId) {
        const uploadForm = new FormData()
        uploadForm.append('file', file)
        uploadForm.append('doc_type', 'PAYMENT_PROOF')
        const uploadRes = await fetchWithAuth('/api/upload', {
          method: 'POST',
          body: uploadForm,
        })
        const uploadJson = await uploadRes.json().catch(() => ({}))
        if (!uploadRes.ok || !uploadJson.imageUrl) {
          throw new Error(uploadJson.message || 'Gagal mengunggah bukti baru.')
        }

        const relayPayRes = await fetchWithAuth(`/api/relay-teams/${relayTeamId}/payment`, {
          method: 'POST',
          body: JSON.stringify({ screenshot_path: uploadJson.imageUrl }),
        })
        if (relayPayRes.ok) {
          notify.success('Bukti pembayaran tim estafet berhasil diunggah ulang dan menunggu verifikasi.')
          await getPaymentSummary({ background: true })
        } else {
          const errData = await relayPayRes.json().catch(() => ({}))
          notify.error(errData.message || 'Gagal memperbarui pembayaran tim estafet.')
        }
        return
      }

      const formData = new FormData()
      formData.append('payment_proof', file)

      const res = await fetchWithAuth(`/api/payments/${paymentId}/re-upload`, {
        method: 'POST',
        body: formData, 
      })

      if (res.ok) {
        notify.success('Bukti pembayaran baru berhasil diunggah! Status kelompok invoice dialihkan kembali ke PENDING.')
        await getPaymentSummary({ background: true })
      } else {
        const errData = await res.json().catch(() => ({}))
        notify.error(errData.message || 'Gagal mengunggah bukti baru.')
      }
    } catch (error) {
      console.error('Error saat re-upload file:', error)
      notify.error(error instanceof Error ? error.message : 'Terjadi kendala koneksi saat mengunggah dokumen.')
    } finally {
      uploadLockRef.current = false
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
          label: 'Menunggu',
          color: 'text-[#F39C12]',
          bg: 'bg-[#FFF3CD]',
          icon: 'mdi:clock-time-four',
          desc: 'Sedang ditinjau panitia',
          catatanBorder: 'border-gray-200',
          catatanBg: 'bg-white',
        }
    }
  }

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <main className='px-4 md:pl-[290px] md:pr-8 pt-20 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:py-8 w-full min-h-screen flex flex-col gap-y-6 overflow-x-hidden'>
        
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
          {loading && invoices.length === 0 ? (
            <>
              <CardSkeleton minHeightClass="min-h-[240px]" showAvatar showFooter lines={3} label="Memuat ringkasan pembayaran..." />
              <CardSkeleton minHeightClass="min-h-[240px]" showAvatar showFooter lines={3} label="Memuat ringkasan pembayaran..." />
            </>
          ) : invoices.length === 0 ? (
            <div className="w-full gsc-card p-12 text-center text-xs font-semibold text-gray-400">
              Belum menemukan riwayat invoice pembayaran.
            </div>
          ) : (
            invoices.map((invoice, index) => {
              const ui = getStatusUIMapping(invoice.status)
              const isRejected = (invoice.status === 'REJECTED' || invoice.status === 'FAILED')
              
              // Ambil ID dari salah satu item payment di dalam array untuk target re-upload
              const representativeId = invoice.payments?.[0]?.id || 'UNKNOWN'
              const managerId = invoice.manager?.id || ''
              const invoiceDisplay = invoice.invoice_number || `INV-INDIVIDUAL-${(representativeId || '').substring(0, 8).toUpperCase()}`

              // Mengambil alasan penolakan dari payment pertama yang ditolak, jika ada
              const rejectedPaymentWithReason = invoice.payments?.find((p) => p.rejection_reason)
              const catatanAdmin = rejectedPaymentWithReason?.rejection_reason || 'Pembayaran dalam pengecekan validasi sistem.'

              return (
                <div key={invoice.invoice_key || index} className='relative w-full gsc-table-card flex flex-col lg:flex-row'>
                  
                  {/* Left Column (Status & Info) */}
                  <div className='w-full lg:w-[240px] flex-shrink-0 p-5 md:p-6 flex flex-col relative border-b lg:border-b-0 border-gray-100'>
                    <div className={`w-fit flex items-center gap-x-1.5 px-3 py-1.5 rounded-full ${ui.bg} ${ui.color} text-[11px] font-bold`}>
                      <Icon icon={ui.icon} className='text-sm' />
                      <span>{ui.label}</span>
                    </div>

                    <div className='mt-6 flex flex-col gap-y-1'>
                      <div className='flex items-center gap-1.5'>
                        <span className='text-[10px] text-gray-400 font-medium'>Nomor Invoice / ID</span>
                        {invoice.payment_kind === 'RELAY' && (
                          <span className='text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#E6F3F3] text-[#124747]'>
                            Tim Estafet
                          </span>
                        )}
                      </div>
                      <div className='flex items-center gap-x-2'>
                        <span className='text-xs font-black text-gray-900 tracking-tight truncate max-w-[150px]'>{invoiceDisplay}</span>
                        <button
                          type="button"
                          aria-label={`Salin ID Invoice ${invoiceDisplay}`}
                          onClick={() => {
                            navigator.clipboard.writeText(invoiceDisplay)
                            notify.success('ID Invoice disalin!')
                          }}
                          className='min-h-9 min-w-9 inline-flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-abu focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer text-xs'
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

                    <div className="hidden lg:block absolute top-0 right-0 bottom-0 w-[2px] border-r-[2px] border-dashed border-gray-200"></div>
                  </div>

                  {/* Ticket Cutouts */}
                  <div className="hidden lg:block absolute top-0 left-[240px] -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-[#F4F9F9] rounded-full shadow-inner z-10 border-b border-gray-100"></div>
                  <div className="hidden lg:block absolute bottom-0 left-[240px] -translate-x-1/2 translate-y-1/2 w-6 h-6 bg-[#F4F9F9] rounded-full shadow-inner z-10 border-t border-gray-100"></div>

                  {/* Middle Column (Rincian Menggunakan struktur array 'payments' dari Backend) */}
                  <div className='flex-1 p-5 md:p-6 flex flex-col border-b lg:border-b-0 lg:border-r border-gray-100'>
                    <h3 className='text-[13px] font-bold text-gray-800 mb-4'>Rincian Item Pembayaran</h3>
                    <div className='flex-1 flex flex-col w-full'>
                      <div className='grid grid-cols-12 gap-2 text-[10px] font-bold text-gray-400 pb-2 border-b border-gray-100'>
                        <div className='col-span-5'>Nama Atlet</div>
                        <div className='col-span-4'>Nomor Lomba</div>
                        <div className='col-span-3 text-right'>Subtotal</div>
                      </div>
                      
                      <div className='flex flex-col py-2 gap-y-2.5 flex-1 max-h-[160px] overflow-y-auto custom-scrollbar'>
                        {invoice.payments && invoice.payments.map((pmnt, rIdx: number) => (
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
                  <div className='w-full lg:w-[260px] flex-shrink-0 p-5 md:p-6 flex flex-col gap-y-4'>
                    <div className='flex flex-col gap-y-2'>
                      <span className='text-[11px] font-bold text-gray-800'>Bukti Pembayaran</span>
                      <div className='flex items-center gap-x-2'>
                        <a 
                          href={invoice.screenshot_path || '#'} 
                          target="_blank" 
                          rel="noreferrer"
                          className='flex-1 min-h-12 bg-[#728A8A] hover:bg-[#5E7272] text-white text-[11px] font-bold py-2 rounded-xl flex items-center justify-center gap-x-1.5 transition-colors shadow-sm text-center focus-visible:outline-2 focus-visible:outline-blue-gsc'
                        >
                          <Icon icon="mdi:play-circle" className='text-sm' /> Lihat Bukti
                        </a>
                        
                        <button
                          type="button"
                          aria-label="Unggah ulang bukti pembayaran"
                          onClick={() =>
                            handleUploadClick(
                              representativeId,
                              managerId,
                              invoice.payment_kind === 'RELAY' ? 'RELAY' : 'REGULAR',
                              invoice.relay_team_id
                            )
                          }
                          disabled={!isRejected || uploadingId === representativeId}
                          className={`min-h-12 min-w-12 rounded-xl flex items-center justify-center flex-shrink-0 border transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc ${
                            isRejected 
                              ? 'bg-[#198182] text-white border-transparent hover:bg-[#124747] cursor-pointer' 
                              : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                          }`}
                        >
                          {uploadingId === representativeId ? (
                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin motion-reduce:animate-none" />
                          ) : (
                            <Icon icon="ph:upload-simple" className='text-base' />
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
                      type="button"
                      onClick={() => window.open('https://wa.me/6289665874949', '_blank')}
                      disabled={!isRejected}
                      className={`w-full min-h-12 py-2.5 rounded-xl text-[11px] font-bold border transition-colors shadow-sm flex justify-center items-center gap-x-1.5 focus-visible:outline-2 focus-visible:outline-blue-gsc ${isRejected ? 'bg-[#E8F8F0] border-[#2ECC71] text-[#2ECC71] hover:bg-[#D1F2DF] cursor-pointer' : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'}`}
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

