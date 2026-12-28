'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import ModalRingkasanPembayaran from '@/components/admin/ModalRingkasanPembayaran'
import ModalBuktiPembayaran from '@/components/admin/ModalBuktiPembayaran'
import { ConfirmDialog, AppDialog } from '@/components/ui/overlays'
import { CardSkeleton, ProgressIndicator } from '@/components/ui/loading'
import {
  AdminPageLayout,
  AdminPageHeader,
  AdminStatCard,
  AdminPagination,
} from '@/components/admin/ui'
import { notify } from '@/lib/toast'

// ==================== Types ====================
interface PaymentItem {
  id: string
  registration_id: string
  payment_kind?: 'REGULAR' | 'RELAY'
  amount: number
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REJECTED'
  rejection_reason: string | null
  athlete_name: string
  institution: string
  category_name: string
  stroke: string
  distance_meters: number
  bib_number: string | null
}

interface InvoiceData {
  invoice_key: string
  invoice_number: string | null
  payment_kind?: 'REGULAR' | 'RELAY'
  relay_payment_id?: string
  relay_team_id?: string
  relay_team_name?: string
  participation_type?: 'OFFICIAL' | 'SPARING'
  manager: { id: string; name: string; phone: string | null } | null
  screenshot_path: string
  submitted_at: string
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REJECTED'
  status_breakdown: string[]
  total_amount: number
  total_athletes: number
  total_categories: number
  total_individual: number
  total_relay: number
  payments: PaymentItem[]
}

type TabKey = 'PENDING' | 'REVISI' | 'SUCCESS' | 'ALL'

// Tab "Perlu Revisi" sekarang tetap butuh 2 fetch (REJECTED + FAILED) karena
// itu 2 status berbeda secara semantik, tapi server-side sudah benar
// memfilter "invoice memiliki >=1 payment dengan status ini" — jadi tidak
// ada lagi invoice yang hilang akibat status invoice di-collapse.
const TAB_STATUS_MAP: Record<TabKey, string> = {
  PENDING: 'PENDING',
  REVISI:  'REJECTED', // digabung dengan FAILED di fetchPayments
  SUCCESS: 'SUCCESS',
  ALL:     '',
}

const STATUS_LABEL: Record<string, string> = {
  PENDING:  'Ditinjau',
  SUCCESS:  'Terverifikasi',
  REJECTED: 'Ditolak',
  FAILED:   'Gagal',
}

const STATUS_BADGE: Record<string, string> = {
  PENDING:  'text-[#F39C12] bg-[#FFF9E6]',
  SUCCESS:  'text-[#2ECC71] bg-[#E8F8F0]',
  REJECTED: 'text-[#E63946] bg-[#FCE8E6]',
  FAILED:   'text-[#E63946] bg-[#FCE8E6]',
}

const STATUS_ICON: Record<string, string> = {
  PENDING:  'mdi:clock-outline',
  SUCCESS:  'ep:success-filled',
  REJECTED: 'mdi:close-circle',
  FAILED:   'mdi:alert-circle',
}

// ==================== Component ====================
function formatCurrency(amount: number) {
  return `Rp${Number(amount).toLocaleString('id-ID')}`
}
export default function VerifPaymentPage() {
  const router = useRouter()

  const [invoices, setInvoices] = useState<InvoiceData[]>([])
  const [summary, setSummary] = useState({
    pending_count: 0,
    revisi_count: 0,
    verified_count: 0,
    pending_total_amount: 0,
    pending_individual_count: 0,
    pending_relay_count: 0,
  })
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  const [activeTab, setActiveTab] = useState<TabKey>('PENDING')
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(12)

  const [isRingkasanOpen, setIsRingkasanOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceData | null>(null)
  const [isBuktiOpen, setIsBuktiOpen] = useState(false)

  const [processingKey, setProcessingKey] = useState<string | null>(null)
  const [approveInvoiceTarget, setApproveInvoiceTarget] = useState<InvoiceData | null>(null)
  const verifyLockRef = useRef(false)

  const [rejectTarget, setRejectTarget] = useState<InvoiceData | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  // ── Fetch data ──────────────────────────────────────────────────────────────
  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true)
      setErrorMsg('')

      let allInvoicesResult: InvoiceData[] = []

      if (activeTab === 'REVISI') {
        const [resR, resF] = await Promise.all([
          fetchWithAuth('/api/payments?limit=9999&status=REJECTED', { method: 'GET' }),
          fetchWithAuth('/api/payments?limit=9999&status=FAILED',   { method: 'GET' }),
        ])

        if (resR.status === 401 || resF.status === 401) {
          localStorage.removeItem('token')
          router.push('/login')
          return
        }

        const [dataR, dataF] = await Promise.all([resR.json(), resF.json()])

        const merged = new Map<string, InvoiceData>()
        for (const inv of [...(dataR.data || []), ...(dataF.data || [])]) {
          merged.set(inv.invoice_key, inv)
        }
        allInvoicesResult = Array.from(merged.values())

        // Summary identik di kedua response (server menghitungnya dari
        // SELURUH data, independen dari statusFilter query) — ambil salah satu.
        if (dataR.summary) setSummary(dataR.summary)
      } else {
        const statusQuery = TAB_STATUS_MAP[activeTab]
        const url = `/api/payments?limit=9999${statusQuery ? `&status=${statusQuery}` : ''}`
        const res = await fetchWithAuth(url, { method: 'GET' })

        if (res.status === 401) {
          localStorage.removeItem('token')
          router.push('/login')
          return
        }
        if (!res.ok) throw new Error('Gagal memuat data pembayaran')

        const result = await res.json()
        allInvoicesResult = result.data || []
        if (result.summary) setSummary(result.summary)
      }

      allInvoicesResult.sort(
        (a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime()
      )
      setInvoices(allInvoicesResult)
    } catch (error: unknown) {
      console.error('Gagal memuat data pembayaran:', error)
      setErrorMsg('Gagal memuat data. Silakan coba lagi.')
    } finally {
      setLoading(false)
    }
  }, [activeTab, router])

  useEffect(() => {
    fetchPayments()
  }, [fetchPayments])

  // ── Verifikasi (per payment, BUKAN per invoice) ─────────────────────────────
  // PENTING: karena 1 invoice bisa berisi payment dengan status campuran,
  // verifikasi sebaiknya dilakukan per-payment, bukan menimpa status seluruh
  // invoice. Endpoint PATCH di bawah ini perlu menerima registration_id atau
  // payment_id spesifik, bukan manager_id+screenshot_path seperti versi lama
  // (yang akan keliru menimpa SEMUA payment milik manager itu).
  const handleVerifikasiPayment = async (
    paymentId: string,
    status: 'SUCCESS' | 'REJECTED',
    rejectionReason?: string,
    skipFetch = false,
    paymentKind: 'REGULAR' | 'RELAY' = 'REGULAR'
  ) => {
    if (!skipFetch && (verifyLockRef.current || processingKey !== null)) return
    if (!skipFetch) verifyLockRef.current = true
    try {
      setProcessingKey(paymentId)

      const res =
        paymentKind === 'RELAY'
          ? await fetchWithAuth(`/api/admin/relay-payments/${paymentId}/verify`, {
              method: 'PATCH',
              body: JSON.stringify({
                action: status === 'SUCCESS' ? 'APPROVE' : 'REJECT',
                rejection_reason: rejectionReason || undefined,
              }),
            })
          : await fetchWithAuth('/api/payments', {
              method: 'PATCH',
              body: JSON.stringify({
                payment_id: paymentId,
                status,
                rejection_reason: rejectionReason || null,
              }),
            })

      if (res.status === 401) {
        localStorage.removeItem('token')
        router.push('/login')
        return
      }

      const result = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(result.message || 'Gagal memproses verifikasi')

      if (!skipFetch) {
        notify.success(
          status === 'SUCCESS'
            ? 'Pembayaran berhasil diverifikasi.'
            : 'Pembayaran ditolak dan dikembalikan untuk revisi.'
        )
        await fetchPayments()
      }
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Gagal memproses verifikasi'
      notify.error(msg)
      if (skipFetch) throw error
    } finally {
      if (!skipFetch) {
        verifyLockRef.current = false
        setProcessingKey(null)
      }
    }
  }

  // Verifikasi SEMUA payment PENDING dalam 1 invoice sekaligus (tombol cepat di card)
  const handleVerifikasiInvoice = async (invoice: InvoiceData, status: 'SUCCESS' | 'REJECTED', rejectionReason?: string) => {
    if (verifyLockRef.current || processingKey !== null) return
    const targets = invoice.payments.filter((p) => p.status === 'PENDING')
    if (targets.length === 0) return
    verifyLockRef.current = true
    try {
      setProcessingKey(invoice.invoice_key)
      const isRelayInvoice = invoice.payment_kind === 'RELAY'
      for (const p of targets) {
        await handleVerifikasiPayment(
          p.id,
          status,
          rejectionReason,
          true,
          isRelayInvoice || p.payment_kind === 'RELAY' ? 'RELAY' : 'REGULAR'
        )
      }
      notify.success(
        status === 'SUCCESS'
          ? `${targets.length} item pembayaran pada invoice ${invoice.invoice_number ?? ''} berhasil diverifikasi.`
          : `Pembayaran pada invoice ${invoice.invoice_number ?? ''} ditolak untuk revisi.`
      )
      await fetchPayments()
    } finally {
      verifyLockRef.current = false
      setProcessingKey(null)
    }
  }

  const handleTolakConfirm = async () => {
    if (!rejectTarget) return
    if (!rejectReason.trim()) {
      notify.warning('Alasan penolakan wajib diisi.')
      return
    }
    try {
      await handleVerifikasiInvoice(rejectTarget, 'REJECTED', rejectReason)
      setRejectTarget(null)
      setRejectReason('')
    } catch {
      // Keep modal open so admin can retry or inspect error toast.
    }
  }

  // ── Filter ──────────────────────────────────────────────────────────────────
  const filteredInvoices = invoices.filter((inv) => {
    const q = searchQuery.toLowerCase()
    if (!q) return true
    return (
      inv.invoice_number?.toLowerCase().includes(q) ||
      inv.relay_team_name?.toLowerCase().includes(q) ||
      inv.manager?.name?.toLowerCase().includes(q) ||
      inv.payments.some((p) => p.athlete_name.toLowerCase().includes(q))
    )
  })

  const totalPages = Math.max(1, Math.ceil(filteredInvoices.length / rowsPerPage))
  const safePage = Math.min(currentPage, totalPages)

  const paginatedInvoices = filteredInvoices.slice(
    (safePage - 1) * rowsPerPage,
    safePage * rowsPerPage
  )

  // ── Summary cards ───────────────────────────────────────────────────────────
  // PENTING: summary TIDAK dihitung dari `invoices` (yang isinya berubah
  // sesuai tab aktif) — diambil langsung dari field `summary` response server,
  // yang dihitung dari SELURUH data sebelum difilter status. Ini mencegah
  // angka di 4 card berubah-ubah setiap kali pindah tab.

  return (
    <>
      <AdminPageLayout>
        <AdminPageHeader title="Verifikasi Pembayaran" showLogo={false} />

        {/* Top Cards */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
          {loading && invoices.length === 0 ? (
            <>
              <CardSkeleton minHeightClass="min-h-[112px]" showAvatar lines={1} label="Memuat statistik menunggu..." />
              <CardSkeleton minHeightClass="min-h-[112px]" showAvatar lines={1} label="Memuat statistik perlu revisi..." />
              <CardSkeleton minHeightClass="min-h-[112px]" showAvatar lines={1} label="Memuat statistik terverifikasi..." />
              <CardSkeleton minHeightClass="min-h-[112px]" showAvatar lines={1} label="Memuat total tagihan..." />
            </>
          ) : (
            <>
              <AdminStatCard
                label="Menunggu"
                value={loading ? '—' : summary.pending_count}
                icon="mdi:alert"
                tone="warning"
                actionRequired={summary.pending_count > 0}
              />
              <AdminStatCard
                label="Perlu Revisi"
                value={loading ? '—' : summary.revisi_count}
                icon="mdi:clock-outline"
                tone="danger"
              />
              <AdminStatCard
                label="Terverifikasi"
                value={loading ? '—' : summary.verified_count}
                icon="ep:success-filled"
                tone="success"
              />
              <AdminStatCard
                label="Total Menunggu"
                value={loading ? '—' : formatCurrency(summary.pending_total_amount)}
                icon="mdi:cash-clock"
                tone="danger"
                meta={`${summary.pending_individual_count} Individu · ${summary.pending_relay_count} Estafet`}
              />
            </>
          )}
        </div>

        {/* Content */}
        <div className='gsc-card p-6 flex flex-col gap-y-5'>

          {/* Tabs & Search */}
          <div className='flex flex-col xl:flex-row xl:items-center justify-between border-b border-gray-100 gap-y-4'>
            <div className='flex items-center gap-x-4 sm:gap-x-6 overflow-x-auto w-full xl:w-auto no-scrollbar'>
              {([
                { key: 'PENDING',  label: 'Menunggu' },
                { key: 'REVISI',   label: 'Perlu Revisi' },
                { key: 'SUCCESS',  label: 'Terverifikasi' },
                { key: 'ALL',      label: 'Semua' },
              ] as { key: TabKey; label: string }[]).map(tab => (
                <button key={tab.key}
                  onClick={() => { setActiveTab(tab.key); setSearchQuery(''); setCurrentPage(1); }}
                  className={`text-xs font-bold pb-3 px-1 whitespace-nowrap transition-all ${
                    activeTab === tab.key
                      ? 'text-[#198182] border-b-2 border-[#198182]'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}>
                  {tab.label}
                </button>
              ))}
            </div>

            <div className='flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pb-3 w-full xl:w-auto'>
              <div className='relative flex-1 sm:flex-none'>
                <Icon icon="mdi:magnify" className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg' />
                <input type="text" value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  placeholder="Cari atlet, manager, invoice..."
                  className='h-10 pl-9 pr-4 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#198182] w-full sm:w-56' />
              </div>
              <button type="button" onClick={fetchPayments}
                className='h-10 border border-gray-200 justify-center text-gray-600 text-xs font-bold px-3.5 rounded-xl flex items-center gap-x-1.5 hover:border-[#198182] hover:text-[#198182] transition-colors cursor-pointer flex-shrink-0'>
                <Icon icon="mdi:refresh" /> Muat Ulang
              </button>
              <a href="/api/export-excel/payments"
                className='h-10 bg-[#198182] text-white text-xs font-bold px-3.5 rounded-xl flex items-center justify-center gap-x-1.5 hover:bg-[#124747] transition-colors cursor-pointer flex-shrink-0'>
                <Icon icon="mdi:download" className="text-base" /> Unduh Data
              </a>
            </div>
          </div>

          {errorMsg && (
            <div className='bg-[#FCE8E6] text-[#E63946] text-xs font-bold px-4 py-3 rounded-xl flex items-center gap-x-2'>
              <Icon icon="mdi:alert-circle" /> {errorMsg}
            </div>
          )}

          <div className='relative min-h-[200px] flex flex-col gap-y-4'>
            {loading && invoices.length > 0 && (
              <ProgressIndicator label="Memperbarui data pembayaran..." />
            )}

            {loading && invoices.length === 0 ? (
              <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5'>
                <CardSkeleton minHeightClass="min-h-[240px]" showFooter lines={3} label="Memuat daftar invoice..." />
                <CardSkeleton minHeightClass="min-h-[240px]" showFooter lines={3} label="Memuat daftar invoice..." />
                <CardSkeleton minHeightClass="min-h-[240px]" showFooter lines={3} label="Memuat daftar invoice..." />
              </div>
            ) : filteredInvoices.length === 0 ? (
              <div className='flex flex-col items-center justify-center py-16 text-gray-400 gap-y-3'>
                <Icon icon="mdi:file-search-outline" className='text-4xl' />
                <span className='text-xs font-bold'>Tidak ada data pembayaran pada kategori ini</span>
              </div>
            ) : (
              <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5'>
                {paginatedInvoices.map((invoice) => {
                const isProcessing = processingKey === invoice.invoice_key
                const pendingCount = invoice.payments.filter((p) => p.status === 'PENDING').length

                return (
                  <div key={invoice.invoice_key}
                    className='gsc-card p-4 flex flex-col gap-y-3'>

                    {/* Invoice header */}
                    <div className='flex items-center justify-between gap-2 border-b border-gray-100 pb-2'>
                      <div className='flex items-center gap-1.5 min-w-0'>
                        <span className='text-xs font-extrabold text-gray-900 truncate max-w-[140px]'>
                          {invoice.invoice_number ?? 'Invoice Lama'}
                        </span>
                        {invoice.payment_kind === 'RELAY' && (
                          <span className='text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#E6F3F3] text-[#124747] shrink-0'>
                            Estafet
                          </span>
                        )}
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-x-1 flex-shrink-0 ${STATUS_BADGE[invoice.status]}`}>
                        <Icon icon={STATUS_ICON[invoice.status]} />
                        {STATUS_LABEL[invoice.status]}
                      </span>
                    </div>

                    <div className='flex items-start gap-x-3'>
                      <div className='flex-1 flex flex-col gap-y-2 min-w-0'>
                        <div>
                          <span className='text-[9px] font-medium text-gray-500'>
                            {invoice.payment_kind === 'RELAY' ? 'Koordinator Tim' : 'Manager'}
                          </span>
                          <p className='text-[11px] font-bold text-[#198182] flex items-center gap-x-1'>
                            <Icon icon="mdi:account" className="flex-shrink-0" />
                            <span className="truncate">{invoice.manager?.name ?? '-'}</span>
                          </p>
                          {invoice.relay_team_name && (
                            <p className='text-[10px] font-semibold text-gray-700 truncate mt-0.5'>
                              Tim: {invoice.relay_team_name}
                            </p>
                          )}
                        </div>
                        <div className='flex items-center gap-x-4'>
                          <div>
                            <span className='text-[9px] font-medium text-gray-500'>Individu</span>
                            <p className='text-[11px] font-bold text-gray-900'>{invoice.total_individual} nomor</p>
                          </div>
                          <div>
                            <span className='text-[9px] font-medium text-gray-500'>Estafet</span>
                            <p className='text-[11px] font-bold text-gray-900'>{invoice.total_relay} nomor</p>
                          </div>
                        </div>
                        <div>
                          <span className='text-[9px] font-medium text-gray-500'>Total Tagihan</span>
                          <p className='text-sm font-extrabold text-[#198182]'>
                            {formatCurrency(Number(invoice.total_amount))}
                          </p>
                        </div>
                        <div>
                          <span className='text-[9px] font-medium text-gray-500'>Dikirim</span>
                          <p className='text-[9px] text-gray-500'>
                            {new Date(invoice.submitted_at).toLocaleDateString('id-ID', {
                              day: 'numeric', month: 'short', year: 'numeric',
                              hour: '2-digit', minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => { setSelectedInvoice(invoice); setIsBuktiOpen(true) }}
                        disabled={!invoice.screenshot_path}
                        className='w-24 h-28 bg-[#5F7F7A] hover:bg-[#4E6C68] disabled:opacity-40 disabled:cursor-not-allowed rounded-xl flex flex-col items-center justify-center text-white transition-colors cursor-pointer flex-shrink-0 gap-y-1'>
                        <Icon icon="mdi:eye" className='text-3xl' />
                        <span className='text-[10px] font-bold'>Lihat Bukti</span>
                      </button>
                    </div>

                    {['REJECTED', 'FAILED', 'MIXED'].includes(invoice.status) && (
                      <div className='bg-[#FCE8E6] rounded-lg px-3 py-2'>
                        <p className='text-[9px] font-bold text-[#E63946]'>
                          {invoice.payments.find(p => p.rejection_reason)?.rejection_reason
                            || 'Sebagian pembayaran ditolak'}
                        </p>
                      </div>
                    )}

                    <div className='flex flex-wrap items-center gap-2 pt-3 border-t border-gray-100'>
                      <button
                        type="button"
                        onClick={() => { setSelectedInvoice(invoice); setIsRingkasanOpen(true) }}
                        className='flex-1 min-h-11 bg-[#198182] hover:bg-[#124747] text-white text-[11px] font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-x-1 transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer'>
                        Lihat Detail <Icon icon="mdi:arrow-right" />
                      </button>

                      {/* Tombol cepat hanya muncul jika MASIH ADA payment PENDING di invoice ini */}
                      {pendingCount > 0 && (
                        <>
                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() => { setRejectTarget(invoice); setRejectReason('') }}
                            className='min-h-11 border border-[#E63946] text-[#E63946] hover:bg-[#FCE8E6] disabled:opacity-50 text-[11px] font-bold py-2 px-3 rounded-xl flex items-center gap-x-1 transition-colors focus-visible:outline-2 focus-visible:outline-merah cursor-pointer'>
                            Tolak <Icon icon="mdi:close-circle-outline" />
                          </button>
                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() => setApproveInvoiceTarget(invoice)}
                            className='min-h-11 border border-[#2ECC71] text-[#2ECC71] hover:bg-[#E8F8F0] disabled:opacity-50 text-[11px] font-bold py-2 px-3 rounded-xl flex items-center gap-x-1 transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer'>
                            {isProcessing
                              ? <Icon icon="mdi:loading" className="animate-spin motion-reduce:animate-none" />
                              : <><Icon icon="mdi:check" /> Terima ({pendingCount})</>}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
              </div>
            )}
          </div>

          {/* Pagination Controls */}
          {!loading && filteredInvoices.length > 0 && (
            <div className='mt-2'>
              <AdminPagination
                currentPage={safePage}
                totalPages={totalPages}
                totalItems={filteredInvoices.length}
                pageSize={rowsPerPage}
                onPageChange={setCurrentPage}
                onPageSizeChange={(size) => { setRowsPerPage(size); setCurrentPage(1) }}
                pageSizeOptions={[6, 12, 24, 50]}
              />
            </div>
          )}

        </div>
      </AdminPageLayout>

      <ModalRingkasanPembayaran
        isOpen={isRingkasanOpen}
        onClose={() => { setIsRingkasanOpen(false); setSelectedInvoice(null) }}
        invoice={selectedInvoice}
        onVerifyPayment={handleVerifikasiPayment}
      />

      <ModalBuktiPembayaran
        isOpen={isBuktiOpen}
        onClose={() => { setIsBuktiOpen(false); setSelectedInvoice(null) }}
        invoiceNumber={selectedInvoice?.invoice_number ?? 'Invoice Lama'}
        screenshotUrl={selectedInvoice?.screenshot_path ?? ''}
        manager={selectedInvoice?.manager?.name}
        total={selectedInvoice ? formatCurrency(Number(selectedInvoice.total_amount)) : ''}
      />

      <ConfirmDialog
        open={Boolean(approveInvoiceTarget)}
        onOpenChange={(open) => {
          if (!open && !processingKey) setApproveInvoiceTarget(null)
        }}
        variant="default"
        title="Verifikasi Pembayaran Invoice?"
        description={
          approveInvoiceTarget
            ? `Seluruh item pembayaran berstatus PENDING (${approveInvoiceTarget.payments.filter((p) => p.status === 'PENDING').length} item) pada invoice ${approveInvoiceTarget.invoice_number ?? 'Invoice Lama'} sebesar ${formatCurrency(Number(approveInvoiceTarget.total_amount))} akan ditandai terverifikasi.`
            : 'Pembayaran pada invoice ini akan ditandai terverifikasi.'
        }
        confirmLabel="Ya, Verifikasi"
        cancelLabel="Batal"
        loading={Boolean(approveInvoiceTarget && processingKey === approveInvoiceTarget.invoice_key)}
        onConfirm={async () => {
          if (!approveInvoiceTarget) return
          await handleVerifikasiInvoice(approveInvoiceTarget, 'SUCCESS')
          setApproveInvoiceTarget(null)
        }}
      />

      <AppDialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open && !(rejectTarget && processingKey === rejectTarget.invoice_key)) {
            setRejectTarget(null)
          }
        }}
        title="Alasan Penolakan"
        description={rejectTarget ? (rejectTarget.invoice_number ?? 'Invoice Lama') : undefined}
        size="sm"
        disableBackdropDismiss={Boolean(rejectTarget && processingKey === rejectTarget.invoice_key)}
      >
        {rejectTarget && (
          <div className="flex flex-col gap-y-4">
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Tulis alasan penolakan pembayaran ini..."
              className="w-full border border-gray-200 rounded-xl p-3 text-xs font-medium text-gray-700 outline-none focus:border-[#198182] resize-none h-24"
            />

            <div className="flex flex-col-reverse sm:flex-row gap-3">
              <button
                type="button"
                disabled={processingKey === rejectTarget.invoice_key}
                onClick={() => setRejectTarget(null)}
                className="flex-1 min-h-11 border border-gray-200 text-gray-500 text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleTolakConfirm}
                disabled={!rejectReason.trim() || processingKey === rejectTarget.invoice_key}
                aria-busy={processingKey === rejectTarget.invoice_key}
                className="flex-1 min-h-11 bg-[#E63946] hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer transition-colors flex items-center justify-center gap-x-1"
              >
                {processingKey === rejectTarget.invoice_key
                  ? <><Icon icon="mdi:loading" className="animate-spin" /> Memproses...</>
                  : 'Konfirmasi Tolak'}
              </button>
            </div>
          </div>
        )}
      </AppDialog>
    
  
    </>
  )
}
