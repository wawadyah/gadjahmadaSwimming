'use client'

import SidebarAdmin from '@/components/SidebarAdmin'
import React, { useState, useEffect, useCallback } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

// ─── Types ──────────────────────────────────────────────────────────

type TabKey = 'MENUNGGU_KURASI' | 'SEMENTARA' | 'FINAL'

interface CategoryItem {
  id: string
  name: string
  stroke: string
  distance_meters: number
  gender: 'MALE' | 'FEMALE' | 'MIXED'
  total_heats: number
  finished_heats: number
  is_curated: boolean
  is_final: boolean
}

interface Summary {
  menunggu_kurasi: number
  heat_telah_dikurasi: number
  nomor_telah_selesai: number
}

interface Pagination {
  page: number
  limit: number
  totalItems: number
  totalPages: number
}

interface PodiumRow {
  rank: number
  athlete_name: string
  institution: string
  finish_time: string | null
  heat_number?: number
}

interface HeatDetail {
  id: string
  heat_number: number
  status: string
  total_lanes: number
  top3: PodiumRow[]
}

interface CategoryDetail {
  category: {
    id: string
    name: string
    stroke: string
    distance_meters: number
    gender: string
    is_curated: boolean
    is_final: boolean
  }
  heats: HeatDetail[]
  overall_podium: PodiumRow[]
  total_heats: number
  finished_heats: number
}

const GENDER_LABEL: Record<string, string> = { MALE: 'Putra', FEMALE: 'Putri', MIXED: 'Campuran' }

function genderName(cat: CategoryItem) {
  return `${cat.distance_meters}m ${cat.stroke} ${GENDER_LABEL[cat.gender] ?? ''}`
}

export default function HasilAcaraPage() {
  const router = useRouter()

  const [activeTab, setActiveTab] = useState<TabKey>('MENUNGGU_KURASI')
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [summary, setSummary] = useState<Summary>({ menunggu_kurasi: 0, heat_telah_dikurasi: 0, nomor_telah_selesai: 0 })
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 4, totalItems: 0, totalPages: 1 })
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)
  const [detail, setDetail] = useState<CategoryDetail | null>(null)
  const [isDetailLoading, setIsDetailLoading] = useState(false)
  const [isActionLoading, setIsActionLoading] = useState(false)

  // ── Fetch list kategori sesuai tab aktif ──────────────────────────
  const fetchCategories = useCallback(async (page = 1) => {
    try {
      setIsLoading(true)
      const url = `/api/admin/hasil-acara?tab=${activeTab}&page=${page}${searchQuery ? `&search=${encodeURIComponent(searchQuery)}` : ''}`
      const res = await fetchWithAuth(url, { method: 'GET' })

      if (res.status === 401) { localStorage.removeItem('token'); router.push('/login'); return }
      if (!res.ok) throw new Error('Gagal memuat data')

      const result = await res.json()
      setCategories(result.data || [])
      setSummary(result.summary || { menunggu_kurasi: 0, heat_telah_dikurasi: 0, nomor_telah_selesai: 0 })
      if (result.pagination) setPagination(result.pagination)

      // Auto-select kategori pertama di list (mengikuti pola UI di screenshot)
      if (result.data?.length > 0) {
        setSelectedCategoryId(result.data[0].id)
      } else {
        setSelectedCategoryId(null)
        setDetail(null)
      }
    } catch (error) {
      console.error('Gagal memuat hasil acara:', error)
    } finally {
      setIsLoading(false)
    }
  }, [activeTab, searchQuery, router])

  useEffect(() => {
    setCurrentPage(1)
    fetchCategories(1)
  }, [activeTab, searchQuery]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Fetch detail kategori terpilih ────────────────────────────────
  const fetchDetail = useCallback(async (categoryId: string) => {
    try {
      setIsDetailLoading(true)
      const res = await fetchWithAuth(`/api/admin/hasil-acara/category/${categoryId}`, { method: 'GET' })

      if (res.status === 401) { localStorage.removeItem('token'); router.push('/login'); return }
      if (!res.ok) throw new Error('Gagal memuat detail kategori')

      const result = await res.json()
      setDetail(result)
    } catch (error) {
      console.error('Gagal memuat detail kategori:', error)
      setDetail(null)
    } finally {
      setIsDetailLoading(false)
    }
  }, [router])

  useEffect(() => {
    if (selectedCategoryId) fetchDetail(selectedCategoryId)
  }, [selectedCategoryId, fetchDetail])

  // ── Aksi kurasi ────────────────────────────────────────────────────
  const handleCurateAction = async (action: 'CURATE' | 'FINALIZE' | 'REVERT') => {
    if (!selectedCategoryId) return
    try {
      setIsActionLoading(true)
      const res = await fetchWithAuth(`/api/admin/hasil-acara/category/${selectedCategoryId}/curate`, {
        method: 'PATCH',
        body: JSON.stringify({ action }),
      })

      if (res.status === 401) { localStorage.removeItem('token'); router.push('/login'); return }

      const result = await res.json()
      if (!res.ok) { alert(result.message || 'Gagal memproses aksi kurasi'); return }

      // Refresh list (kategori akan berpindah tab) + detail
      await fetchCategories(currentPage)
      await fetchDetail(selectedCategoryId)
    } catch (error) {
      console.error('Gagal melakukan aksi kurasi:', error)
      alert('Terjadi kesalahan saat memproses aksi kurasi')
    } finally {
      setIsActionLoading(false)
    }
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    fetchCategories(page)
  }

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'MENUNGGU_KURASI', label: 'Menunggu Kurasi' },
    { key: 'SEMENTARA', label: 'Hasil Sementara' },
    { key: 'FINAL', label: 'Hasil Final' },
  ]

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <SidebarAdmin />

      <main className='pl-[290px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>

        {/* Header */}
        <div className='flex items-start justify-between'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Hasil Acara</h1>
            <p className='text-xs text-gray-500 font-medium'>Informasi mengenai hasil perlombaan dan publikasi juara kompetisi.</p>
          </div>
          <div className='w-16 h-12 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0'>
            <Image src="/images/login/logo_gsc.png" alt="Logo" width={64} height={48} className="object-cover w-full h-full" />
          </div>
        </div>

        {/* 3 Top Cards */}
        <div className='grid grid-cols-3 gap-4'>
          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-3'>
            <div className='flex items-center gap-x-4'>
              <div className='w-10 h-10 rounded-full bg-[#FFF9E6] text-[#F39C12] flex items-center justify-center text-xl'>
                <Icon icon="mdi:alert" />
              </div>
              <div className='flex flex-col'>
                <span className='text-2xl font-extrabold text-[#198182]'>{isLoading ? '...' : summary.menunggu_kurasi}</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Heat<br/>Menunggu Kurasi</span>
              </div>
            </div>
            <p className='text-[9px] text-gray-400 font-medium'>Belum diverifikasi admin, perlu segera ditinjau</p>
          </div>

          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-3'>
            <div className='flex items-center gap-x-4'>
              <div className='w-10 h-10 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-xl'>
                <Icon icon="mdi:pool" />
              </div>
              <div className='flex flex-col'>
                <span className='text-2xl font-extrabold text-[#198182]'>{isLoading ? '...' : summary.heat_telah_dikurasi}</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Heat<br/>Telah Terkurasi</span>
              </div>
            </div>
            <p className='text-[9px] text-gray-400 font-medium'>Hasil heat siap masuk ke hasil sementara</p>
          </div>

          <div className='bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-3'>
            <div className='flex items-center gap-x-4'>
              <div className='w-10 h-10 rounded-full bg-[#E8F8F0] text-[#2ECC71] flex items-center justify-center text-xl'>
                <Icon icon="mdi:trophy" />
              </div>
              <div className='flex flex-col'>
                <span className='text-2xl font-extrabold text-[#198182]'>{isLoading ? '...' : summary.nomor_telah_selesai}</span>
                <span className='text-[11px] font-bold text-gray-500 leading-tight'>Nomor Lomba<br/>Telah Selesai</span>
              </div>
            </div>
            <p className='text-[9px] text-gray-400 font-medium'>Hasil final telah dipublikasikan</p>
          </div>
        </div>

        {/* Tabs & Search */}
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-x-1 bg-white p-1 rounded-xl border border-gray-100 shadow-sm w-fit'>
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`text-xs font-bold px-4 py-2 rounded-lg transition-colors ${
                  activeTab === t.key ? 'bg-[#198182] text-white' : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className='flex items-center gap-x-3'>
            <div className='relative'>
              <Icon icon="mdi:magnify" className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg' />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari atlet..."
                className='pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#198182] w-48'
              />
            </div>
            <button className='border border-gray-200 text-gray-700 text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-x-2'>
              <Icon icon="mdi:filter-variant" /> Lainnya
            </button>
            <button
              onClick={() => setSearchQuery('')}
              className='text-xs font-bold text-gray-500 flex items-center gap-x-1 hover:text-gray-700'
            >
              <Icon icon="mdi:refresh" /> Reset
            </button>
          </div>
        </div>

        {/* Body: 2-col */}
        <div className='grid grid-cols-[340px_1fr] gap-5'>

          {/* ── Left: Daftar Nomor Lomba ─────────────────────────── */}
          <div className='bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col'>
            <div className='p-4 border-b border-gray-50'>
              <h3 className='text-sm font-bold text-gray-900'>Daftar Nomor Lomba</h3>
            </div>

            <div className='flex flex-col gap-y-2 p-3 flex-1 overflow-y-auto max-h-[480px]'>
              {isLoading ? (
                <div className='text-center text-xs text-gray-400 py-8'>Memuat data...</div>
              ) : categories.length === 0 ? (
                <div className='text-center text-xs text-gray-400 py-8'>Tidak ada nomor lomba pada kategori ini.</div>
              ) : (
                categories.map((cat) => {
                  const active = selectedCategoryId === cat.id
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategoryId(cat.id)}
                      className={`w-full text-left bg-white rounded-xl border px-3 py-3 flex items-center justify-between gap-x-2 transition-all cursor-pointer ${
                        active ? 'border-[#198182] shadow-sm ring-1 ring-[#198182]/20' : 'border-gray-100 hover:border-[#198182]/40'
                      }`}
                    >
                      <div className='flex items-center gap-x-2.5 min-w-0'>
                        <div className='w-8 h-8 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center flex-shrink-0'>
                          <Icon icon="mdi:pool" className='text-sm' />
                        </div>
                        <div className='flex flex-col min-w-0'>
                          <span className='text-[11px] font-bold text-gray-800 truncate'>{genderName(cat)}</span>
                          <span className='text-[9px] text-gray-400 font-medium'>
                            Heat {cat.finished_heats} dari {cat.total_heats} • WIB
                          </span>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md w-fit mt-0.5 ${
                            cat.is_final
                              ? 'bg-[#E8F8F0] text-[#2ECC71]'
                              : cat.is_curated
                              ? 'bg-[#E6F3F3] text-[#198182]'
                              : 'bg-[#FFF9E6] text-[#F39C12]'
                          }`}>
                            {cat.is_final ? 'Hasil Final' : cat.is_curated ? 'Hasil Sementara' : 'Belum Dikurasi'}
                          </span>
                        </div>
                      </div>
                      <Icon icon="mdi:chevron-right" className='text-gray-300 text-lg flex-shrink-0' />
                    </button>
                  )
                })
              )}
            </div>

            {/* Footer pagination kiri */}
            <div className='px-4 py-3 border-t border-gray-100 flex items-center justify-between'>
              <span className='text-[10px] font-bold text-[#198182]'>
                Menampilkan {pagination.totalItems === 0 ? 0 : (currentPage - 1) * pagination.limit + 1}-
                {Math.min(currentPage * pagination.limit, pagination.totalItems)} dari {pagination.totalItems} data
              </span>
              <div className='flex items-center gap-x-2'>
                <button
                  disabled={currentPage <= 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                  className='text-gray-400 hover:text-[#198182] disabled:opacity-30 disabled:cursor-not-allowed transition-colors'
                >
                  <Icon icon="mdi:chevron-left" className='text-lg' />
                </button>
                <button
                  disabled={currentPage >= pagination.totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                  className='text-[#198182] hover:opacity-80 disabled:opacity-30 disabled:cursor-not-allowed transition-opacity'
                >
                  <Icon icon="mdi:chevron-right" className='text-lg' />
                </button>
              </div>
            </div>
          </div>

          {/* ── Right: Detail Heat & Podium ──────────────────────── */}
          <div className='bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col gap-y-5'>
            {!selectedCategoryId ? (
              <div className='flex-1 flex items-center justify-center text-xs text-gray-400 min-h-[300px]'>
                Pilih nomor lomba dari daftar di sebelah kiri.
              </div>
            ) : isDetailLoading || !detail ? (
              <div className='flex-1 flex items-center justify-center text-xs text-gray-400 min-h-[300px]'>
                Memuat detail hasil...
              </div>
            ) : (
              <>
                {/* Title bar */}
                <div className='flex items-center justify-between'>
                  <h2 className='text-lg font-extrabold text-gray-900'>
                    {detail.category.distance_meters}m {detail.category.stroke} {GENDER_LABEL[detail.category.gender]}
                  </h2>
                  <span className='bg-[#E8F8F0] text-[#198182] text-[11px] font-extrabold px-4 py-1.5 rounded-full'>
                    {detail.finished_heats}/{detail.total_heats} Heat telah selesai
                  </span>
                </div>

                {/* Info banner status saat ini */}
                <div className={`border rounded-xl px-4 py-2.5 flex items-center gap-x-2.5 ${
                  detail.category.is_final
                    ? 'bg-[#E8F8F0] border-[#B2DFDB]'
                    : detail.category.is_curated
                    ? 'bg-[#E6F3F3] border-[#B2DFDB]'
                    : 'bg-[#FFF9E6] border-[#FDEBD0]'
                }`}>
                  <Icon icon={detail.category.is_final ? 'mdi:check-circle' : 'mdi:information-outline'}
                    className={`text-base flex-shrink-0 ${detail.category.is_final ? 'text-[#2ECC71]' : 'text-[#198182]'}`} />
                  <p className='text-[11px] font-medium text-gray-700'>
                    {detail.category.is_final
                      ? 'Hasil perlombaan ini telah dipublikasikan secara final.'
                      : detail.category.is_curated
                      ? 'Hasil sementara sudah dipublikasikan ke manager. Tinjau kembali sebelum menjadikannya final.'
                      : 'Hasil belum dikurasi. Tinjau setiap heat sebelum mempublikasikan sebagai hasil sementara.'}
                  </p>
                </div>

                {/* Podium keseluruhan kategori */}
                {detail.overall_podium.length > 0 && (
                  <div className='flex flex-col gap-y-2'>
                    <span className='text-xs font-bold text-gray-700'>Podium Keseluruhan</span>
                    <table className='w-full text-left border-collapse'>
                      <thead>
                        <tr className='text-[10px] font-bold text-gray-500 border-b border-gray-100'>
                          <th className='py-2 px-2 w-12'>Rank</th>
                          <th className='py-2 px-2'>Atlet</th>
                          <th className='py-2 px-2'>Asal Institusi</th>
                          <th className='py-2 px-2 w-16 text-center'>Heat</th>
                          <th className='py-2 px-2 w-24 text-right'>Waktu</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detail.overall_podium.map((row) => (
                          <tr key={row.rank} className='border-b border-gray-50'>
                            <td className='py-2.5 px-2'>
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-extrabold ${
                                row.rank === 1 ? 'bg-[#FFF3CD] text-[#D4A017]' :
                                row.rank === 2 ? 'bg-gray-100 text-gray-500' :
                                'bg-[#FBE3D4] text-[#C2703D]'
                              }`}>
                                {row.rank}
                              </div>
                            </td>
                            <td className='py-2.5 px-2 text-xs font-bold text-gray-800'>{row.athlete_name}</td>
                            <td className='py-2.5 px-2 text-[11px] text-gray-500'>{row.institution}</td>
                            <td className='py-2.5 px-2 text-[11px] text-gray-500 text-center'>{row.heat_number}</td>
                            <td className='py-2.5 px-2 text-xs font-mono font-bold text-gray-800 text-right'>{row.finish_time ?? '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Per-heat top 3 */}
                <div className='flex flex-col gap-y-3 max-h-[260px] overflow-y-auto pr-1'>
                  {detail.heats.map((heat) => (
                    <div key={heat.id} className='border border-gray-100 rounded-xl p-3'>
                      <div className='flex items-center justify-between mb-2'>
                        <span className='text-[11px] font-bold text-gray-700'>Heat {heat.heat_number}</span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md ${
                          heat.status === 'FINISHED' ? 'bg-[#E8F8F0] text-[#2ECC71]' : 'bg-gray-100 text-gray-400'
                        }`}>
                          {heat.status}
                        </span>
                      </div>
                      <table className='w-full text-left border-collapse'>
                        <thead>
                          <tr className='text-[9px] font-bold text-gray-400'>
                            <th className='py-1 px-2 w-10'>Rank</th>
                            <th className='py-1 px-2'>Atlet</th>
                            <th className='py-1 px-2'>Institusi</th>
                            <th className='py-1 px-2 w-20 text-right'>Waktu</th>
                          </tr>
                        </thead>
                        <tbody>
                          {heat.top3.length === 0 ? (
                            <tr><td colSpan={4} className='py-2 px-2 text-[10px] text-gray-400'>Belum ada hasil.</td></tr>
                          ) : (
                            heat.top3.map((row) => (
                              <tr key={row.rank}>
                                <td className='py-1.5 px-2 text-[10px] font-bold text-gray-600'>#{row.rank}</td>
                                <td className='py-1.5 px-2 text-[11px] font-semibold text-gray-800'>{row.athlete_name}</td>
                                <td className='py-1.5 px-2 text-[10px] text-gray-500'>{row.institution}</td>
                                <td className='py-1.5 px-2 text-[11px] font-mono text-right'>{row.finish_time ?? '—'}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  ))}
                </div>

                {/* Action buttons sesuai status */}
                <div className='flex items-center justify-end gap-x-3 pt-2 border-t border-gray-100'>
                  {!detail.category.is_curated && (
                    <button
                      disabled={isActionLoading || detail.finished_heats !== detail.total_heats}
                      onClick={() => handleCurateAction('CURATE')}
                      className='bg-[#198182] hover:bg-[#124747] disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-x-2 transition-colors'
                    >
                      <Icon icon="mdi:check-circle-outline" /> Kurasi & Publikasikan Sementara
                    </button>
                  )}
                  {detail.category.is_curated && !detail.category.is_final && (
                    <>
                      <button
                        disabled={isActionLoading}
                        onClick={() => handleCurateAction('REVERT')}
                        className='border border-gray-300 text-gray-600 hover:bg-gray-50 text-xs font-bold px-5 py-2.5 rounded-xl transition-colors disabled:opacity-50'
                      >
                        Batalkan Kurasi
                      </button>
                      <button
                        disabled={isActionLoading}
                        onClick={() => handleCurateAction('FINALIZE')}
                        className='bg-[#2ECC71] hover:bg-[#27AE60] disabled:opacity-50 text-white text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-x-2 transition-colors'
                      >
                        <Icon icon="mdi:trophy" /> Jadikan Hasil Final
                      </button>
                    </>
                  )}
                  {detail.category.is_final && (
                    <span className='bg-[#E8F8F0] text-[#2ECC71] text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-x-2'>
                      <Icon icon="mdi:check-circle" /> Hasil Final Dipublikasikan
                    </span>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

      </main>
    </div>
  )
}
