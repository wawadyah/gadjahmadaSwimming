'use client'

import SidebarAdmin from '@/components/SidebarAdmin'
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import ModalRingkasanPembayaran from '@/components/admin/ModalRingkasanPembayaran'
import ModalBuktiPembayaran from '@/components/admin/ModalBuktiPembayaran'

// ==================== Types ====================
// Bentuk respons mengikuti hasil grouping di GET /api/payments
interface PaymentItem {
  id: string
  registration_id: string
  amount: number
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REJECTED'
  rejection_reason: string | null
  athlete_name: string
  category_name: string
  stroke: string
  distance_meters: number
  bib_number: string | null
}

interface InvoiceData {
  invoice_key: string
  invoice_number: string
  manager: { id: string; name: string; institution: string | null } | null
  screenshot_path: string
  submitted_at: string
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REJECTED' | 'MIXED'
  total_amount: number
  total_athletes: number
  total_categories: number
  total_individual: number
  total_relay: number
  payments: PaymentItem[]
}

type TabKey = 'PENDING' | 'REVISI' | 'SUCCESS' | 'ALL'

// Tab UI -> query status di API
// "Perlu Revisi" mencakup 2 status sekaligus: REJECTED dan FAILED
const TAB_STATUS_MAP: Record<TabKey, string> = {
  PENDING: 'PENDING',
  REVISI: 'REJECTED,FAILED',
  SUCCESS: 'SUCCESS',
  ALL: '',
}

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Ditinjau',
  SUCCESS: 'Terverifikasi',
  REJECTED: 'Ditolak',
  FAILED: 'Gagal',
  MIXED: 'Sebagian Diproses',
}

const STATUS_BADGE_STYLE: Record<string, string> = {
  PENDING: 'text-[#F39C12] bg-[#FFF9E6]',
  SUCCESS: 'text-[#2ECC71] bg-[#E8F8F0]',
  REJECTED: 'text-[#E63946] bg-[#FCE8E6]',
  FAILED: 'text-[#E63946] bg-[#FCE8E6]',
  MIXED: 'text-gray-600 bg-gray-100',
}

function formatCurrency(amount: number) {
  return `Rp${amount.toLocaleString('id-ID')}`
}

export default function VerifPaymentPage() {
  const router = useRouter()

  const [invoices, setInvoices] = useState<InvoiceData[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [errorMsg, setErrorMsg] = useState<string>('')

  const [activeTab, setActiveTab] = useState<TabKey>('PENDING')
  const [searchQuery, setSearchQuery] = useState<string>('')

  const [isRingkasanOpen, setIsRingkasanOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceData | null>(null)

  const [isBuktiOpen, setIsBuktiOpen] = useState(false)

  // Untuk aksi Terima/Tolak yang sedang diproses (disable tombol saat loading)
  const [processingKey, setProcessingKey] = useState<string | null>(null)

  const fetchPayments = async () => {
    try {
      setLoading(true)
      setErrorMsg('')
      const statusQuery = TAB_STATUS_MAP[activeTab]
      const url = `/api/payments?limit=100${statusQuery ? `&status=${statusQuery}` : ''}`
      const res = await fetchWithAuth(url, { method: 'GET' })

      if (res.status === 401) {
        // Token expired / tidak valid — fetchWithAuth tidak menangani ini otomatis
        localStorage.removeItem('token')
        router.push('/login')
        return
      }
      if (!res.ok) throw new Error('Gagal memuat data pembayaran')

      const result = await res.json()
      setInvoices(result.data || [])
    } catch (error) {
      console.error('Gagal memuat data pembayaran:', error)
      setErrorMsg('Gagal memuat data pembayaran. Silakan coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPayments()
  }, [activeTab])

  const handleOpenRingkasan = (invoice: InvoiceData) => {
    setSelectedInvoice(invoice)
    setIsRingkasanOpen(true)
  }

  const handleOpenBukti = (invoice: InvoiceData) => {
    setSelectedInvoice(invoice)
    setIsBuktiOpen(true)
  }

  // Terima / Tolak — sesuai keputusan sebelumnya, aksi ini berlaku
  // untuk SELURUH payment dalam 1 invoice sekaligus (PATCH /api/payments)
  const handleVerifikasi = async (
    invoice: InvoiceData,
    status: 'SUCCESS' | 'REJECTED',
    rejectionReason?: string
  ) => {
    if (!invoice.manager) return
    try {
      setProcessingKey(invoice.invoice_key)
      const res = await fetchWithAuth('/api/payments', {
        method: 'PATCH',
        body: JSON.stringify({
          manager_id: invoice.manager.id,
          screenshot_path: invoice.screenshot_path,
          status,
          rejection_reason: rejectionReason,
        }),
      })

      if (res.status === 401) {
        localStorage.removeItem('token')
        router.push('/login')
        return
      }
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.message || 'Gagal memproses verifikasi')
      }
      await fetchPayments()
    } catch (error: any) {
      console.error('Gagal verifikasi pembayaran:', error)
      alert(error.message || 'Gagal memproses verifikasi')
    } finally {
      setProcessingKey(null)
    }
  }

  const handleTolak = (invoice: InvoiceData) => {
    const reason = window.prompt('Alasan penolakan pembayaran:')
    if (!reason) return // batal jika kosong
    handleVerifikasi(invoice, 'REJECTED', reason)
  }

  const filteredInvoices = invoices.filter((inv) => {
    const q = searchQuery.toLowerCase()
    if (!q) return true
    return (
      inv.invoice_number.toLowerCase().includes(q) ||
      inv.manager?.name?.toLowerCase().includes(q) ||
      inv.payments.some((p) => p.athlete_name.toLowerCase().includes(q))
    )
  })

  // ---------- Ringkasan angka untuk 4 card atas ----------
  const countPending = invoices.filter((i) => i.status === 'PENDING').length
  const countRevisi = invoices.filter((i) => i.status === 'REJECTED' || i.status === 'FAILED').length
  const countVerified = invoices.filter((i) => i.status === 'SUCCESS').length
  const totalTagihanPending = invoices
    .filter((i) => i.status === 'PENDING')
    .reduce((sum, i) => sum + i.total_amount, 0)
  const totalNomorIndividuPending = invoices
    .filter((i) => i.status === 'PENDING')
    .reduce((sum, i) => sum + i.total_individual, 0)
  const totalNomorRelayPending = invoices
    .filter((i) => i.status === 'PENDING')
    .reduce((sum, i) => sum + i.total_relay, 0)

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <SidebarAdmin />

      <main className='pl-[290px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>

        {/* Header Title & Top Right Logo */}
        <div className='flex items-start justify-between'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Verifikasi Pembayaran</h1>
            <p className='text-xs text-gray-500 font-medium'>Ringkasan Informasi pendaftaran dan aktivitas tim Anda</p>
          </div>
          <div className='w-16 h-12 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0'>
             <Image src="/images/login/logo_gsc.png" alt="Logo" width={64} height={48} className="object-cover w-full h-full" />
          </div>
        </div>

        {/* 4 Top Cards */}
        <div className='grid grid-cols-4 gap-4'>
          {/* Card 1 */}
          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-10 h-10 rounded-full bg-[#FFF9E6] text-[#F39C12] flex items-center justify-center text-xl'>
                <Icon icon="mdi:alert" />
              </div>
              <div className='flex flex-col'>
                <span className='text-2xl font-extrabold text-[#198182]'>{countPending}</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Pembayaran<br/>Menunggu Verif</span>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[9px] font-bold text-gray-700'>{countPending} Invoice menunggu ditinjau</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-3 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-10 h-10 rounded-full bg-[#FCE8E6] text-[#E63946] flex items-center justify-center text-xl'>
                <Icon icon="mdi:clock-outline" />
              </div>
              <div className='flex flex-col'>
                <span className='text-2xl font-extrabold text-[#198182]'>{countRevisi}</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Pembayaran<br/>Perlu Revisi</span>
              </div>
            </div>
            <div className='bg-[#FFF9E6]/50 rounded-lg px-3 py-2 flex flex-col gap-y-0.5'>
              <span className='text-[9px] font-bold text-[#124747]'>{countRevisi} Invoice ditolak/gagal</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4 justify-between'>
            <div className='flex items-center gap-x-4'>
              <div className='w-10 h-10 rounded-full bg-[#E8F8F0] text-[#2ECC71] flex items-center justify-center text-xl'>
                <Icon icon="ep:success-filled" />
              </div>
              <div className='flex flex-col'>
                <span className='text-2xl font-extrabold text-[#198182]'>{countVerified}</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Pembayaran<br/>Terverifikasi</span>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[9px] font-medium text-gray-500 leading-tight block'>Dokumen telah diverifikasi karena sudah sesuai dengan ketentuan</span>
            </div>
          </div>

          {/* Card 4 - Tagihan */}
          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col justify-between items-start gap-y-2'>
            <div className='flex items-center gap-x-3'>
              <div className='w-10 h-10 rounded-full bg-[#FCE8E6] text-[#E63946] flex items-center justify-center text-xl flex-shrink-0'>
                <Icon icon="mdi:clock-outline" />
              </div>
              <div className='flex flex-col'>
                <span className='text-lg font-extrabold text-[#C20003]'>{formatCurrency(totalTagihanPending)}</span>
                <span className='text-[9px] font-bold text-[#198182] leading-tight'>Pembayaran<br/>Menunggu Verifikasi</span>
              </div>
            </div>
            <div className='bg-[#FCE8E6]/50 border border-[#FADBD8] rounded-lg px-3 py-2 mt-auto w-full'>
              <span className='text-[9px] font-bold text-gray-700 block'>{totalNomorIndividuPending} Nomor Lomba Individu</span>
              <span className='text-[9px] font-bold text-gray-700 block'>{totalNomorRelayPending} Nomor Lomba Estafet</span>
            </div>
          </div>
        </div>

        {/* Content Container */}
        <div className='bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-6'>

          {/* Tabs & Search Filter */}
          <div className='flex items-center justify-between border-b border-gray-100'>
            <div className='flex items-center gap-x-8'>
              <button
                onClick={() => setActiveTab('PENDING')}
                className={`text-xs font-bold pb-3 px-2 ${activeTab === 'PENDING' ? 'text-[#198182] border-b-2 border-[#198182]' : 'text-gray-400'}`}
              >
                Menunggu Verifikasi
              </button>
              <button
                onClick={() => setActiveTab('REVISI')}
                className={`text-xs font-bold pb-3 px-2 ${activeTab === 'REVISI' ? 'text-[#198182] border-b-2 border-[#198182]' : 'text-gray-400'}`}
              >
                Perlu Revisi
              </button>
              <button
                onClick={() => setActiveTab('SUCCESS')}
                className={`text-xs font-bold pb-3 px-2 ${activeTab === 'SUCCESS' ? 'text-[#198182] border-b-2 border-[#198182]' : 'text-gray-400'}`}
              >
                Terverifikasi
              </button>
              <button
                onClick={() => setActiveTab('ALL')}
                className={`text-xs font-bold pb-3 px-2 ${activeTab === 'ALL' ? 'text-[#198182] border-b-2 border-[#198182]' : 'text-gray-400'}`}
              >
                Semua
              </button>
            </div>
            <div className='flex items-center gap-x-3 pb-3'>
              <div className='relative'>
                <Icon icon="mdi:magnify" className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg' />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari atlet, manager, invoice..."
                  className='pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#198182]'
                />
              </div>
              <button
                onClick={fetchPayments}
                className='border border-gray-200 text-gray-700 text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-x-2'
              >
                <Icon icon="mdi:refresh" /> Muat Ulang
              </button>
            </div>
          </div>

          {/* Error State */}
          {errorMsg && (
            <div className='bg-[#FCE8E6] text-[#E63946] text-xs font-bold px-4 py-3 rounded-xl'>
              {errorMsg}
            </div>
          )}

          {/* Loading State */}
          {loading ? (
            <div className='flex items-center justify-center py-16 text-gray-400 text-xs font-bold gap-x-2'>
              <Icon icon="mdi:loading" className='text-xl animate-spin' /> Memuat data pembayaran...
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-16 text-gray-400 gap-y-2'>
              <Icon icon="mdi:file-search-outline" className='text-3xl' />
              <span className='text-xs font-bold'>Tidak ada data pembayaran pada kategori ini</span>
            </div>
          ) : (
            /* Cards Grid */
            <div className='grid grid-cols-3 gap-5'>
              {filteredInvoices.map((invoice) => (
                <div key={invoice.invoice_key} className='bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex flex-col gap-y-3'>

                  <div className='flex items-center justify-between border-b border-gray-100 pb-2'>
                    <span className='text-sm font-extrabold text-gray-900'>{invoice.invoice_number}</span>
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-md flex items-center gap-x-1 ${STATUS_BADGE_STYLE[invoice.status]}`}>
                      <Icon icon="mdi:alert" /> {STATUS_LABEL[invoice.status]}
                    </span>
                  </div>

                  <div className='flex items-center gap-x-3'>
                    <div className='flex-1 flex flex-col gap-y-2'>
                      <div className='flex flex-col'>
                        <span className='text-[9px] font-medium text-gray-500'>Manager</span>
                        <span className='text-[11px] font-bold text-[#198182] flex items-center gap-x-1'>
                          <Icon icon="mdi:account" /> {invoice.manager?.name ?? '-'}
                        </span>
                      </div>

                      <div className='flex items-center gap-x-4'>
                        <div className='flex flex-col'>
                          <span className='text-[9px] font-medium text-gray-500'>Nomor Individu</span>
                          <span className='text-[11px] font-bold text-gray-900'>{invoice.total_individual} nomor</span>
                        </div>
                        <div className='flex flex-col'>
                          <span className='text-[9px] font-medium text-gray-500'>Nomor Estafet</span>
                          <span className='text-[11px] font-bold text-gray-900'>{invoice.total_relay} nomor</span>
                        </div>
                      </div>

                      <div className='flex flex-col mt-1'>
                        <span className='text-[9px] font-medium text-gray-500'>Total Tagihan</span>
                        <span className='text-sm font-extrabold text-[#198182]'>{formatCurrency(invoice.total_amount)}</span>
                      </div>
                    </div>

                    {/* Kotak Lihat Bukti */}
                    <div
                      onClick={() => handleOpenBukti(invoice)}
                      className='w-24 h-28 bg-[#5F7F7A] rounded-xl flex flex-col items-center justify-center text-white cursor-pointer hover:bg-[#4E6C68] transition-colors'
                    >
                      <Icon icon="mdi:eye" className='text-3xl mb-1' />
                      <span className='text-[10px] font-bold'>Lihat Bukti</span>
                    </div>
                  </div>

                  {/* Buttons Action */}
                  <div className='flex items-center gap-x-2 mt-2 pt-3 border-t border-gray-100'>
                    <button
                      onClick={() => handleOpenRingkasan(invoice)}
                      className='flex-1 bg-[#198182] hover:bg-[#124747] text-white text-[10px] font-bold py-2 rounded-lg flex items-center justify-center gap-x-1 transition-colors'
                    >
                      Lihat Detail <Icon icon="mdi:arrow-right" />
                    </button>

                    {invoice.status === 'PENDING' && (
                      <>
                        <button
                          disabled={processingKey === invoice.invoice_key}
                          onClick={() => handleTolak(invoice)}
                          className='border border-[#E63946] text-[#E63946] hover:bg-[#FCE8E6] text-[10px] font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-x-1 transition-colors disabled:opacity-50'
                        >
                          Tolak <Icon icon="mdi:close-circle-outline" />
                        </button>
                        <button
                          disabled={processingKey === invoice.invoice_key}
                          onClick={() => handleVerifikasi(invoice, 'SUCCESS')}
                          className='border border-[#2ECC71] text-[#2ECC71] hover:bg-[#E8F8F0] text-[10px] font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-x-1 transition-colors disabled:opacity-50'
                        >
                          Terima <Icon icon="mdi:check" />
                        </button>
                      </>
                    )}
                  </div>

                </div>
              ))}
            </div>
          )}

        </div>

      </main>

      <ModalRingkasanPembayaran
        isOpen={isRingkasanOpen}
        onClose={() => setIsRingkasanOpen(false)}
        invoice={selectedInvoice}
      />

      <ModalBuktiPembayaran
        isOpen={isBuktiOpen}
        onClose={() => setIsBuktiOpen(false)}
        invoiceNumber={selectedInvoice?.invoice_number ?? ''}
        screenshotUrl={selectedInvoice?.screenshot_path ?? ''}
        manager={selectedInvoice?.manager?.name}
        total={selectedInvoice ? formatCurrency(selectedInvoice.total_amount) : ''}
      />
    </div>
  )
}
