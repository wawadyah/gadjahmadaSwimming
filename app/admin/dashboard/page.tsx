'use client'

import React, { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import Link from 'next/link'
import NumberFlow, { usePrefersReducedMotion } from '@number-flow/react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Skeleton } from '@/components/ui/loading'
import {
  AdminPageLayout,
  AdminPageHeader,
  AdminStatCard,
  AdminPagination,
} from '@/components/admin/ui'
import { notify } from '@/lib/toast'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

// Struktur interface TypeScript agar sesuai dengan data API
interface LogWasit {
  id: string
  pesan: string
  jam: string
  tanggal?: string
}

interface DashboardData {
  laporanSingkat: {
    totalPendaftaran: number
    totalUangTerverifikasi: number
  }
  statistik: {
    totalAtlet: number
    totalManajer: number
    manajerAktif: number
    manajerNonAktif: number
    totalWasit: number
    totalKlub: number
  }
  perluTindakan: {
    dokumenPerluDitinjau: number
    dokumenHarusDirevisi: number
    pembayaranMenunggu?: number
    estafetMenunggu?: number
    hasilMenungguKurasi?: number
  }
  aktivitasWasit: LogWasit[]
}

export default function AdminDashboard() {
  // State untuk menyimpan data dan status loading
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [logPage, setLogPage] = useState<number>(1)
  const [logsPerPage, setLogsPerPage] = useState<number>(5)

  const prefersReducedMotion = useReducedMotion()
  const numberReducedMotion = usePrefersReducedMotion()
  const disableNumberAnim = Boolean(prefersReducedMotion || numberReducedMotion)

  // Ambil data secara real-time saat komponen dimuat
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setErrorMsg(null)
        const response = await fetchWithAuth('/api/admin/dashboard', { method: 'GET' })
        if (response.ok) {
          const result = await response.json()
          if (result.success) {
            setData(result.data)
            return
          }
        }
        throw new Error('Gagal memuat data dashboard admin.')
      } catch (error) {
        console.error('Gagal mengambil data dashboard:', error)
        setErrorMsg('Gagal memuat data dashboard. Silakan muat ulang halaman.')
        notify.error('Gagal memuat data dashboard admin.')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const allLogs = data?.aktivitasWasit ?? []
  const totalLogPages = Math.max(1, Math.ceil(allLogs.length / logsPerPage))
  const safeLogPage = Math.min(logPage, totalLogPages)
  const paginatedLogs = allLogs.slice(
    (safeLogPage - 1) * logsPerPage,
    safeLogPage * logsPerPage
  )

  return (
    <AdminPageLayout>
      <AdminPageHeader title="Dashboard" showLogo={false} />

      {errorMsg && (
        <div role="alert" className='bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-4 py-3 rounded-xl'>
          {errorMsg}
        </div>
      )}

      {/* 4 Top Cards */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'
      >
        <AdminStatCard
          label="Total Atlet"
          icon="mdi:users"
          tone="info"
          value={
            loading ? <Skeleton className="h-7 w-16 rounded-lg" /> : (
              <NumberFlow value={data?.statistik.totalAtlet || 0} locales="id-ID" animated={!disableNumberAnim} />
            )
          }
        />

        <AdminStatCard
          label="Manajer Terdaftar"
          icon="gridicons:user"
          tone="success"
          value={
            loading ? <Skeleton className="h-7 w-16 rounded-lg" /> : (
              <NumberFlow value={data?.statistik.totalManajer || 0} locales="id-ID" animated={!disableNumberAnim} />
            )
          }
          meta={
            loading ? <Skeleton className="h-3.5 w-28 rounded" /> : (
              <span className="flex items-center gap-2 tabular-nums">
                <span className="text-[#C20003] font-semibold">
                  <NumberFlow value={data?.statistik.manajerNonAktif || 0} locales="id-ID" animated={!disableNumberAnim} /> nonaktif
                </span>
                <span className="text-gray-300">·</span>
                <span>
                  <NumberFlow value={data?.statistik.manajerAktif || 0} locales="id-ID" animated={!disableNumberAnim} /> aktif
                </span>
              </span>
            )
          }
        />

        <AdminStatCard
          label="Total Wasit"
          icon="mdi:whistle"
          tone="warning"
          value={
            loading ? <Skeleton className="h-7 w-16 rounded-lg" /> : (
              <NumberFlow value={data?.statistik.totalWasit || 0} locales="id-ID" animated={!disableNumberAnim} />
            )
          }
        />

        <AdminStatCard
          label="Klub / Tim"
          icon="mdi:flag-variant"
          tone="info"
          value={
            loading ? <Skeleton className="h-7 w-16 rounded-lg" /> : (
              <NumberFlow value={data?.statistik.totalKlub || 0} locales="id-ID" animated={!disableNumberAnim} />
            )
          }
        />
      </motion.div>

        {/* Main Content Grid */}
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 items-start'>
          
          {/* Left Panel: Aktivitas Wasit (Dinamis) */}
          <div className='col-span-1 lg:col-span-1 flex flex-col gap-y-4'>
            <h2 className='text-lg font-bold text-gray-900 ml-1'>Aktivitas Wasit</h2>
            <div className='gsc-card overflow-hidden flex flex-col'>
              <div className='p-6 flex flex-col gap-y-5 min-h-[280px]'>
                {loading ? (
                  // Skeleton Loading saat data sedang diambil
                  [1, 2, 3, 4, 5].map((n) => (
                    <div key={n} className='animate-pulse flex items-start gap-x-4 pb-4 border-b border-gray-50 last:border-0 last:pb-0'>
                      <div className='w-10 h-10 bg-gray-200 rounded-xl flex-shrink-0'></div>
                      <div className='flex-1 space-y-2 py-1'>
                        <div className='h-3 bg-gray-200 rounded w-3/4'></div>
                        <div className='h-2 bg-gray-200 rounded w-1/2'></div>
                      </div>
                    </div>
                  ))
                ) : paginatedLogs.length > 0 ? (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${safeLogPage}-${logsPerPage}`}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className='flex flex-col gap-y-4'
                    >
                      {paginatedLogs.map((log) => (
                        <div key={log.id} className='flex items-start gap-x-3.5 border-b border-gray-100/80 pb-3.5 last:border-0 last:pb-0'>
                          <div className='w-9 h-9 rounded-xl bg-[#DFFFFF] flex items-center justify-center text-[#198182] text-lg flex-shrink-0'>
                            <Icon icon="fa7-solid:file-import" />
                          </div>
                          <div className='flex flex-col flex-1 mt-0.5 min-w-0'>
                            <p className='text-[13px] font-bold text-gray-800 leading-snug'>
                              {log.pesan}
                            </p>
                          </div>
                          <div className='flex flex-col items-end shrink-0 mt-0.5 tabular-nums'>
                            <span className='text-[11px] font-bold text-gray-900'>{log.jam}</span>
                            {log.tanggal && (
                              <span className='text-[10px] font-medium text-gray-400'>{log.tanggal}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  </AnimatePresence>
                ) : (
                  <p className='text-xs text-gray-400 text-center py-8'>Belum ada aktivitas wasit tercatat.</p>
                )}
              </div>

              {!loading && allLogs.length > 0 && (
                <AdminPagination
                  currentPage={safeLogPage}
                  totalPages={totalLogPages}
                  totalItems={allLogs.length}
                  pageSize={logsPerPage}
                  onPageChange={setLogPage}
                  onPageSizeChange={(size) => {
                    setLogsPerPage(size)
                    setLogPage(1)
                  }}
                  pageSizeOptions={[3, 5, 10]}
                  sticky={false}
                />
              )}
            </div>
          </div>

          {/* Right Panel: Laporan Singkat (Dinamis) & Perlu Tindakan */}
          <div className='col-span-1 lg:col-span-1 flex flex-col gap-y-6'>
            
            {/* Laporan Singkat */}
            <div className='flex flex-col gap-y-3'>
              <h2 className='text-lg font-bold text-gray-900 ml-1'>Laporan Singkat</h2>
              <div className='gsc-card p-5 flex flex-col gap-y-4'>
                <div className='flex items-center justify-between gap-x-2'>
                  
                  {/* Item 1 */}
                  <div className='flex items-center gap-x-3 flex-1'>
                    <div className='w-12 h-12 md:w-14 md:h-14 rounded-full bg-[#E0F7FA] text-[#198182] flex items-center justify-center text-2xl md:text-3xl flex-shrink-0'>
                      <Icon icon="mdi:account-group" />
                    </div>
                    <div className='flex flex-col'>
                      <div className='text-3xl md:text-[34px] font-bold text-[#198182] leading-none mb-1 tracking-tight tabular-nums'>
                        {loading ? <Skeleton className="h-8 w-16 rounded-lg mb-1" /> : (
                          <NumberFlow value={data?.laporanSingkat.totalPendaftaran || 0} locales="id-ID" animated={!disableNumberAnim} />
                        )}
                      </div>
                      <span className='text-[10px] md:text-[11px] text-[#198182] leading-tight'>
                        Total Pendaftaran<br/><span className='font-bold'>Nomor Lomba</span>
                      </span>
                    </div>
                  </div>

                  {/* Separator Dashed */}
                  <div className='border-l-2 border-dashed border-gray-400 h-16 mx-2 opacity-50'></div>

                  {/* Item 2 */}
                  <div className='flex items-center gap-x-3 flex-1 pl-2'>
                    <div className='w-12 h-12 md:w-14 md:h-14 rounded-full bg-[#E8F8F5] flex items-center justify-center flex-shrink-0'>
                      <div className='w-7 h-7 md:w-9 md:h-9 rounded-full bg-[#16A085] text-white flex items-center justify-center text-lg md:text-xl shadow-sm'>
                        <Icon icon="mdi:check" />
                      </div>
                    </div>
                    <div className='flex flex-col'>
                      <span className='text-[10px] md:text-[11px] font-bold text-gray-600 leading-none mb-1'>Pembayaran Terverifikasi</span>
                      <div className='text-lg md:text-[22px] font-bold text-[#198182] tracking-tight leading-none mb-1.5 tabular-nums' title={loading ? 'Memuat...' : new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(data?.laporanSingkat.totalUangTerverifikasi || 0)}>
                        {loading ? <Skeleton className="h-6 w-28 rounded-lg mb-1" /> : (
                          <NumberFlow
                            value={data?.laporanSingkat.totalUangTerverifikasi || 0}
                            locales="id-ID"
                            format={{ style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }}
                            animated={!disableNumberAnim}
                          />
                        )}
                      </div>
                      <span className='bg-[#E8F8F0] text-[#2ECC71] text-[10px] font-bold px-2.5 py-0.5 rounded-full w-fit'>
                        Lunas
                      </span>
                    </div>
                  </div>
                </div>

                <div className='border-t border-gray-100 mt-2 mb-1'></div>
                
                <button 
                  type="button"
                  onClick={() => window.open('/api/export-excel', '_blank')}
                  className='w-full h-10 bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-x-2 cursor-pointer'
                >
                  <Icon icon="mdi:file-excel-box" className="text-base" /> Unduh Data Excel
                </button>
              </div>
            </div>

            {/* Perlu Tindakan */}
            <div className='flex flex-col gap-y-3'>
              <h2 className='text-lg font-bold text-gray-900 ml-1'>Perlu Tindakan</h2>
              <div className='gsc-card p-5 flex flex-col gap-y-2.5'>
                {[
                  {
                    href: '/admin/verif-docs',
                    icon: 'ion:document',
                    count: data?.perluTindakan.dokumenPerluDitinjau ?? 0,
                    label: 'Dokumen Menunggu',
                    wrap: 'bg-[#FFF9E6] border-[#FDEBD0] hover:bg-[#FFF5D6]',
                    badge: 'bg-[#FAD7A1] text-[#D35400]',
                    arrow: 'text-[#D35400]',
                  },
                  {
                    href: '/admin/verif-docs',
                    icon: 'ion:document',
                    count: data?.perluTindakan.dokumenHarusDirevisi ?? 0,
                    label: 'Dokumen Perlu Revisi',
                    wrap: 'bg-[#FCE8E6] border-[#FADBD8] hover:bg-[#FADBD8]/70',
                    badge: 'bg-[#F5B7B1] text-[#C20003]',
                    arrow: 'text-[#C20003]',
                  },
                  {
                    href: '/admin/verif-payment',
                    icon: 'mdi:cash-clock',
                    count: data?.perluTindakan.pembayaranMenunggu ?? 0,
                    label: 'Pembayaran Menunggu',
                    wrap: 'bg-[#FFF9E6] border-[#FDEBD0] hover:bg-[#FFF5D6]',
                    badge: 'bg-[#FAD7A1] text-[#D35400]',
                    arrow: 'text-[#D35400]',
                  },
                  {
                    href: '/admin/hasil-acara',
                    icon: 'mdi:trophy-outline',
                    count: data?.perluTindakan.hasilMenungguKurasi ?? 0,
                    label: 'Hasil Menunggu Kurasi',
                    wrap: 'bg-[#E6F3F3] border-[#CBE7E7] hover:bg-[#D9EFEF]',
                    badge: 'bg-[#BFE3E3] text-[#124747]',
                    arrow: 'text-[#198182]',
                  },
                ].map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`border rounded-xl p-3 flex items-center justify-between cursor-pointer transition-colors ${item.wrap}`}
                  >
                    <div className='flex items-center gap-x-3'>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-base flex-shrink-0 ${item.badge}`}>
                        <Icon icon={item.icon} />
                      </div>
                      <div className='text-xs font-bold text-gray-900 tabular-nums'>
                        {loading ? <Skeleton className="h-3.5 w-36 rounded inline-block" /> : (
                          <><NumberFlow value={item.count} locales="id-ID" animated={!disableNumberAnim} /> {item.label}</>
                        )}
                      </div>
                    </div>
                    <Icon icon="mdi:arrow-right" className={item.arrow} />
                  </Link>
                ))}
              </div>
            </div>

          </div>
        </div>

    </AdminPageLayout>
  )
}

