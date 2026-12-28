'use client'
import Image from 'next/image'
import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Icon } from '@iconify/react'
import ModalUnduhHasil from '@/components/hasil-acara/ModalUnduhHasil'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { prependCoverPage } from '@/lib/pdfCover'
import { appendStandingsPagesToPdf } from '@/lib/pdfStandings'
import { CardSkeleton, TableSkeleton, ProgressIndicator } from '@/components/ui/loading'
import { KlasemenPanel } from '@/components/standings/KlasemenPanel'
import { notify } from '@/lib/toast'
import type { DetailedStandingsResult } from '@/lib/medalTally'

interface CategoryItem {
  id: string
  event_number?: number
  name: string
  stroke: string
  distance_meters: number
  gender: 'MALE' | 'FEMALE' | 'MIXED'
  total_heats: number
  finished_heats: number
  is_final: boolean
  curated_at: string | null
}

const DISPLAY_DURATION_MS = 30 * 60 * 1000  // 30 menit — waktu yang ditampilkan di UI
const SYSTEM_DURATION_MS  = 45 * 60 * 1000  // 45 menit — waktu sebenarnya di sistem

const CountdownBadge = ({ curatedAt, onExpire }: { curatedAt: string, onExpire?: () => void }) => {
  const [timeLeft, setTimeLeft] = useState('');
  const [isDisplayExpired, setIsDisplayExpired] = useState(false);
  const [isSystemExpired, setIsSystemExpired] = useState(false);
  const hasTriggeredExpireRef = useRef(false);

  useEffect(() => {
    hasTriggeredExpireRef.current = false;
  }, [curatedAt]);

  useEffect(() => {
    const curatedTime = new Date(curatedAt).getTime();
    const displayEnd = curatedTime + DISPLAY_DURATION_MS;
    const systemEnd  = curatedTime + SYSTEM_DURATION_MS;

    const calculateTime = (fromInterval: boolean) => {
      const now = new Date().getTime();

      // Cek apakah 45 menit sudah habis (sistem)
      if (now >= systemEnd) {
        setTimeLeft('00:00');
        setIsSystemExpired(true);
        setIsDisplayExpired(true);
        if (fromInterval && !hasTriggeredExpireRef.current) {
          hasTriggeredExpireRef.current = true;
          onExpire?.();
        }
        return true; // stop interval
      }

      // Cek apakah 30 menit sudah habis (tampilan)
      if (now >= displayEnd) {
        setTimeLeft('00:00');
        setIsDisplayExpired(true);
        return false; // masih lanjut interval sampai 45 menit
      }

      // Hitung sisa waktu tampilan (30 menit)
      const diff = displayEnd - now;
      const m = Math.floor(diff / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
      return false;
    };

    if (calculateTime(false)) return;
    
    const interval = setInterval(() => {
      if (calculateTime(true)) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, [curatedAt, onExpire]);

  if (isDisplayExpired) {
    return <span className='text-[10px] font-bold bg-red-500 text-white px-2 py-1 rounded-md'>00:00</span>
  }
  return <span className='text-[10px] font-bold bg-[#198182] text-white px-2 py-1 rounded-md'>{timeLeft || '30:00'}</span>
}

interface SementaraRow {
  team_key?: string
  heat_number?: number
  rank: number | null
  rank_heat?: number | null
  rank_overall?: number | null
  rank_jenjang?: number | null
  lintasan: number
  nama: string
  team_name?: string | null
  kategori: string
  institusi: string
  waktu: string | null
  is_disqualified: boolean
  is_sparing: boolean
  is_dns: boolean
}

interface FinalRow {
  team_key?: string
  rank: number | null
  rank_heat?: number | null
  rank_overall?: number | null
  rank_jenjang?: number | null
  nama: string
  team_name?: string | null
  institusi: string
  waktu: string | null
  is_disqualified: boolean
  is_sparing: boolean
  is_dns: boolean
}

interface FinalGroup {
  kategori: string
  rows: FinalRow[]
}

interface DetailData {
  category: {
    id: string
    name: string
    stroke: string
    distance_meters: number
    gender: string
    is_final: boolean
  }
  sementara: SementaraRow[]
  final: FinalGroup[]
}

const renderRankBadge = (rank: number | null | undefined) => {
  if (rank === null || rank === undefined) {
    return <span className='text-xs font-bold text-gray-400'>—</span>
  }
  if (rank === 1) {
    return (
      <span className='inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]/50 text-xs font-black mx-auto'>
        1
      </span>
    )
  }
  if (rank === 2) {
    return (
      <span className='inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#E5E7EB] text-[#374151] border border-[#9CA3AF]/50 text-xs font-black mx-auto'>
        2
      </span>
    )
  }
  if (rank === 3) {
    return (
      <span className='inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#FED7AA]/80 text-[#9A3412] border border-[#C2410C]/40 text-xs font-black mx-auto'>
        3
      </span>
    )
  }
  return (
    <span className='inline-flex items-center justify-center w-7 h-7 rounded-full bg-white text-gray-700 border border-gray-200 text-xs font-bold mx-auto'>
      {rank}
    </span>
  )
}

const getRankRowBg = (rank: number | null | undefined) => {
  if (rank === 1) return 'bg-[#FFFBEB]'
  if (rank === 2) return 'bg-[#F9FAFB]'
  if (rank === 3) return 'bg-[#FFF7ED]'
  return 'bg-white'
}

const GENDER_LABEL: Record<string, string> = { MALE: 'Putra', FEMALE: 'Putri', MIXED: 'Campuran' }

function formatEventTitleText(cat: Pick<CategoryItem, 'distance_meters' | 'stroke' | 'gender'>): string {
  const strokeLower = (cat.stroke || '').toLowerCase()
  const alreadyHasRelayDistance = strokeLower.includes('4 x') || strokeLower.includes('4x')
  const base = alreadyHasRelayDistance ? cat.stroke : `${cat.distance_meters}m ${cat.stroke}`
  const genderText = GENDER_LABEL[cat.gender] ?? cat.gender
  return `${base} ${genderText}`.trim()
}

function formatExportTimestampWib(date: Date): string {
  const dayDate = date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const time = date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  return `${dayDate} pukul ${time} WIB`
}

export default function HasilAcaraPage() {
  const [viewMode, setViewMode] = useState<'hasil' | 'klasemen'>('hasil')
  const [isUnduhOpen, setIsUnduhOpen] = useState(false)
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [eventMeta, setEventMeta] = useState({ totalEvents: 0, runningEvents: 0 })
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'sementara' | 'final'>('final')
  const [detail, setDetail] = useState<DetailData | null>(null)
  const [isLoadingList, setIsLoadingList] = useState(true)
  const [isLoadingDetail, setIsLoadingDetail] = useState(false)
  const [isDownloadingTemp, setIsDownloadingTemp] = useState(false)

  const handleDownloadTempBook = async () => {
    if (isDownloadingTemp) return
    if (categories.length === 0) {
      notify.warning('Belum ada data hasil lomba untuk diunduh.')
      return
    }
    try {
      setIsDownloadingTemp(true)
      const exportNow = new Date()
      const exportTimestamp = formatExportTimestampWib(exportNow)

      // Ambil klasemen resmi terbaru secara paralel
      const standingsPromise = fetchWithAuth('/api/standings', { method: 'GET' })
        .then(async (res) => {
          if (!res.ok) return null
          const json = await res.json().catch(() => null)
          return (json?.data?.standings as DetailedStandingsResult | undefined) ?? null
        })
        .catch(() => null)

      const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' })
      await prependCoverPage(doc, 'buku-hasil')

      const totalEvents = eventMeta.totalEvents > 0 ? eventMeta.totalEvents : categories.length
      const runningEvents =
        eventMeta.runningEvents > 0 ? eventMeta.runningEvents : categories.length

      let currentY = 18
      doc.setFont('helvetica', 'bold').setFontSize(13.5).setTextColor(25, 129, 130)
      doc.text('BUKU HASIL SEMENTARA — GADJAH MADA SWIMMING 2026', 14, currentY)
      currentY += 6
      doc.setFont('helvetica', 'bold').setFontSize(9.5).setTextColor(18, 71, 71)
      doc.text(
        `Jumlah Lomba Berjalan: ${runningEvents} / ${totalEvents} Nomor Lomba`,
        14,
        currentY
      )
      currentY += 5
      doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(95)
      doc.text(`Diekspor pada: ${exportTimestamp}`, 14, currentY)
      currentY += 4
      doc.setDrawColor(200, 225, 225)
      doc.line(14, currentY, 196, currentY)
      currentY += 7

      let renderedCount = 0
      for (const cat of categories) {
        const resDetail = await fetchWithAuth(`/api/manager/hasil-acara/category/${cat.id}`, { method: 'GET' })
        if (!resDetail.ok) continue
        const catDetail: DetailData = await resDetail.json()
        const rows = catDetail.sementara || []
        if (rows.length === 0) continue

        if (currentY > 238) {
          doc.addPage()
          currentY = 18
        }

        const statusTag = cat.is_final ? 'FINAL' : 'SEMENTARA'
        const evNumPrefix = cat.event_number != null ? `No. ${cat.event_number} — ` : ''
        const titleText = `${evNumPrefix}${formatEventTitleText(cat)} (${statusTag})`
        const isCatEstafet = Boolean(
          cat.stroke?.toLowerCase().match(/estafet|4x|4 x/i) ||
            cat.name?.toLowerCase().match(/estafet|4x|4 x/i)
        )

        doc.setFont('helvetica', 'bold').setFontSize(10.5).setTextColor(25, 129, 130)
        doc.text(titleText, 14, currentY)
        currentY += 3

        autoTable(doc, {
          startY: currentY,
          rowPageBreak: 'avoid',
          showHead: 'everyPage',
          head: [
            isCatEstafet
              ? ['Seri', 'Lane', 'Nama Tim', 'Institusi', 'Jenjang', 'Waktu', 'R.Heat', 'R.Jenjang']
              : ['Seri', 'Lane', 'Nama Atlet', 'Institusi', 'Jenjang', 'Waktu', 'R.Heat', 'R.Jenjang'],
          ],
          body: rows.map((r) => {
            const displayParticipant = isCatEstafet
              ? (r.team_name?.trim() || r.nama)
              : r.nama
            const displayInst = isCatEstafet
              ? (r.institusi || '-').replace(/\s+TIM-\d+$/i, '').trim()
              : (r.institusi || '-')
            const jenjangShort =
              r.kategori === 'PERGURUAN TINGGI' || r.kategori === 'PERGURUAN_TINGGI'
                ? 'PT'
                : r.kategori || '-'
            return [
              String(r.heat_number ?? 1),
              String(r.lintasan),
              displayParticipant,
              displayInst,
              jenjangShort,
              r.is_disqualified ? 'DQ' : r.is_sparing ? 'SP' : r.is_dns ? 'DNS' : (r.waktu || '-'),
              r.rank_heat ? String(r.rank_heat) : '-',
              r.rank_jenjang ? String(r.rank_jenjang) : '-',
            ]
          }),
          theme: 'grid',
          headStyles: { fillColor: [25, 129, 130], fontSize: 8, halign: 'center' },
          styles: { fontSize: 7.5, cellPadding: 2, valign: 'middle' },
          columnStyles: {
            0: { halign: 'center', cellWidth: 11 },
            1: { halign: 'center', cellWidth: 11 },
            2: { cellWidth: 46 },
            3: { cellWidth: 50 },
            4: { halign: 'center', cellWidth: 18 },
            5: { halign: 'center', cellWidth: 18 },
            6: { halign: 'center', cellWidth: 14 },
            7: { halign: 'center', cellWidth: 14 },
          },
        })
        currentY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 9
        renderedCount++
      }

      if (renderedCount === 0) {
        notify.warning('Belum ada catatan hasil lomba yang tersedia.')
        return
      }

      // Tambahkan halaman Klasemen Perolehan Medali (SMA & Perguruan Tinggi terpisah) di halaman berikutnya
      const standings = await standingsPromise
      if (standings) {
        appendStandingsPagesToPdf(doc, autoTable, standings, exportNow.toISOString())
      }

      doc.save(`Buku_Hasil_Temp_GSC_${exportNow.toISOString().split('T')[0]}.pdf`)
      notify.success('Buku Hasil Sementara beserta Klasemen berhasil diunduh!')
    } catch (e) {
      console.error(e)
      notify.error('Gagal mendownload buku hasil sementara')
    } finally {
      setIsDownloadingTemp(false)
    }
  }

  const fetchCategories = useCallback(async () => {
    try {
      setIsLoadingList(true)
      const res = await fetchWithAuth('/api/manager/hasil-acara', { method: 'GET' })
      if (!res.ok) throw new Error('Gagal memuat daftar hasil lomba')
      const result = await res.json()
      const list: CategoryItem[] = result.data || []
      setCategories(list)
      if (result.meta) {
        setEventMeta({
          totalEvents: Number(result.meta.total_events || list.length),
          runningEvents: Number(result.meta.running_events || list.length),
        })
      }
      if (list.length > 0) {
        setSelectedCategoryId(list[0].id)
        setActiveTab(list[0].is_final ? 'final' : 'sementara')
      }
    } catch (error) {
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        console.warn('Koneksi ke server terputus saat memuat hasil acara manager.')
      } else {
        console.error('Gagal memuat hasil acara manager:', error)
      }
    } finally {
      setIsLoadingList(false)
    }
  }, [])

  useEffect(() => { fetchCategories() }, [fetchCategories])

  const fetchDetail = useCallback(async (categoryId: string) => {
    try {
      setIsLoadingDetail(true)
      const res = await fetchWithAuth(`/api/manager/hasil-acara/category/${categoryId}`, { method: 'GET' })
      if (!res.ok) throw new Error('Gagal memuat detail hasil')
      const result = await res.json()
      setDetail(result)
    } catch (error) {
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        console.warn('Koneksi ke server terputus saat memuat detail hasil acara.')
      } else {
        console.error('Gagal memuat detail hasil acara:', error)
      }
      setDetail(null)
    } finally {
      setIsLoadingDetail(false)
    }
  }, [])

  useEffect(() => {
    if (selectedCategoryId) fetchDetail(selectedCategoryId)
  }, [selectedCategoryId, fetchDetail])

  const handleSelectCategory = (cat: CategoryItem, tab?: 'sementara' | 'final') => {
    setSelectedCategoryId(cat.id)
    setActiveTab(tab ?? (cat.is_final ? 'final' : 'sementara'))
  }

  const selectedCategoryMeta = categories.find((c) => c.id === selectedCategoryId)
  const isEstafet = selectedCategoryMeta ? (selectedCategoryMeta.stroke?.toLowerCase().match(/estafet|4x|4 x/i) || selectedCategoryMeta.name?.toLowerCase().match(/estafet|4x|4 x/i)) : false;

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <main
        className={`px-4 md:pl-[290px] md:pr-8 pt-20 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:py-8 w-full min-h-screen flex flex-col gap-y-6 overflow-x-hidden ${
          viewMode === 'hasil' ? 'xl:h-screen xl:overflow-hidden' : ''
        }`}
      >

        {/* Header Title */}
        <div className='flex flex-col sm:flex-row justify-between sm:items-center gap-4 w-full'>
          <div className='flex flex-col gap-y-2'>
            <h1 className='text-[26px] font-bold text-[#198182] tracking-tight'>Hasil Acara</h1>
            <div className='inline-flex items-center gap-1.5 bg-white p-1 rounded-xl border border-gray-200 w-fit'>
              <button
                type="button"
                onClick={() => setViewMode('hasil')}
                className={`h-9 px-4 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  viewMode === 'hasil'
                    ? 'bg-[#198182] text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                Hasil Lomba
              </button>
              <button
                type="button"
                onClick={() => setViewMode('klasemen')}
                className={`h-9 px-4 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'klasemen'
                    ? 'bg-[#198182] text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon icon="mdi:trophy-award" className="text-sm" />
                Klasemen
              </button>
            </div>
          </div>
          <Image src="/logo_gsc.png" alt="Logo" width={59} height={59} className="object-contain" />
        </div>

        {viewMode === 'klasemen' ? (
          <div className='gsc-card p-5 sm:p-6 w-full'>
            <KlasemenPanel />
          </div>
        ) : (
        /* Content Two Columns */
        <div className='flex flex-col xl:flex-row gap-6 items-start xl:items-stretch xl:flex-1 xl:min-h-0 w-full min-w-0'>

          {/* Left Column: Daftar Hasil Lomba */}
          <div className='w-full xl:w-[300px] flex-shrink-0 gsc-card p-5 flex flex-col xl:h-full xl:min-h-0'>
            <div className='flex items-center justify-between mb-5'>
              <h3 className='text-[13px] font-bold text-gray-900'>Daftar Hasil Lomba</h3>
              <button
                type="button"
                aria-label="Unduh Buku Hasil Sementara"
                onClick={handleDownloadTempBook}
                disabled={isDownloadingTemp}
                className='min-h-11 min-w-11 inline-flex items-center justify-center rounded-xl text-gray-900 hover:text-[#198182] hover:bg-abu transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer disabled:opacity-50'
                title="Unduh Buku Hasil Sementara & Klasemen (PDF)"
              >
                <Icon icon={isDownloadingTemp ? 'mdi:loading' : 'mdi:download'} className={`text-xl ${isDownloadingTemp ? 'animate-spin motion-reduce:animate-none' : ''}`} />
              </button>
            </div>

            {isLoadingList && categories.length > 0 && (
              <div className='mb-3'>
                <ProgressIndicator label="Memperbarui daftar hasil..." />
              </div>
            )}

            <div className='flex flex-col gap-y-3 overflow-y-auto max-h-[600px] xl:max-h-none xl:flex-1 xl:min-h-0 pr-1 custom-scrollbar'>
              {isLoadingList && categories.length === 0 ? (
                <>
                  <CardSkeleton minHeightClass="min-h-[120px]" lines={2} label="Memuat daftar hasil lomba..." />
                  <CardSkeleton minHeightClass="min-h-[120px]" lines={2} label="Memuat daftar hasil lomba..." />
                  <CardSkeleton minHeightClass="min-h-[120px]" lines={2} label="Memuat daftar hasil lomba..." />
                </>
              ) : categories.length === 0 ? (
                <div className='text-center text-xs text-gray-400 py-8'>
                  Belum ada hasil yang dikurasi admin.
                </div>
              ) : (
                categories.map((item) => {
                  const isActiveMenu = selectedCategoryId === item.id
                  return (
                    <div
                      key={item.id}
                      className={`w-full flex flex-col p-4 rounded-xl border transition-all ${isActiveMenu && activeTab === 'final' ? 'bg-white border-[#F39C12] shadow-sm' : 'bg-white border-gray-100'}`}
                    >
                      <div className='flex items-center justify-between'>
                        <div className='flex flex-col gap-y-1 text-left'>
                          <span className={`text-[11px] font-bold ${isActiveMenu ? 'text-[#124747]' : 'text-gray-800'}`}>
                            {item.event_number != null && (
                              <span className='text-[#198182] font-black mr-1.5 tabular-nums'>
                                #{item.event_number}
                              </span>
                            )}
                            {formatEventTitleText(item)}
                          </span>
                          <span className='text-[10px] font-semibold text-[#198182]'>
                            {item.finished_heats}/{item.total_heats} Heat
                          </span>
                        </div>
                        {/* Countdown Badge for Revision Time */}
                        {!item.is_final && item.curated_at && (
                          <div className='flex flex-col items-end gap-1'>
                            <span className='text-[8px] text-gray-500 font-medium'>Sisa Waktu Revisi</span>
                            <CountdownBadge curatedAt={item.curated_at} onExpire={fetchCategories} />
                          </div>
                        )}
                      </div>

                      <div className='flex flex-col gap-y-2 mt-3'>
                        {/* Hasil Sementara */}
                        {!item.is_final && (
                          <button
                            type="button"
                            onClick={() => handleSelectCategory(item, 'sementara')}
                            className={`min-h-11 flex justify-between items-center px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer ${
                              isActiveMenu && activeTab === 'sementara'
                                ? 'bg-[#198182] text-white'
                                : 'bg-transparent border border-[#198182] text-[#198182] hover:bg-teal-50'
                            }`}
                          >
                            Hasil Sementara <Icon icon="mdi:chevron-right" className="text-sm" />
                          </button>
                        )}
                        {/* Hasil Final — disabled kalau belum is_final */}
                        <button
                          type="button"
                          onClick={() => item.is_final && handleSelectCategory(item, 'final')}
                          disabled={!item.is_final}
                          className={`min-h-11 flex justify-between items-center px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer ${
                            !item.is_final
                              ? 'bg-gray-100 text-gray-400 border-none cursor-not-allowed'
                              : isActiveMenu && activeTab === 'final'
                              ? 'bg-transparent border border-[#2ECC71] text-[#2ECC71]'
                              : 'bg-transparent border border-[#2ECC71] text-[#2ECC71] hover:bg-[#E8F8F0]'
                          }`}
                        >
                          {item.is_final ? 'Hasil Final' : 'Belum Final'} <Icon icon="mdi:chevron-right" className="text-sm" />
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>

          {/* Right Column: Detail Table */}
          <div className='flex-1 w-full min-w-0 gsc-table-card flex flex-col xl:h-full xl:min-h-0'>
            {/* Header Right Column */}
            <div className='bg-[#198182] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0'>
              <div className='flex items-center gap-x-3 flex-wrap'>
                <h2 className='text-sm font-bold text-white'>
                  {selectedCategoryMeta
                    ? `${selectedCategoryMeta.event_number != null ? `#${selectedCategoryMeta.event_number} ` : ''}${formatEventTitleText(selectedCategoryMeta)}`
                    : 'Pilih nomor lomba'}
                </h2>
              </div>
              {selectedCategoryMeta && (
                <span className={`text-[11px] font-bold ${activeTab === 'final' ? 'text-[#F1C40F]' : 'text-white'}`}>
                  {activeTab === 'final' ? 'Hasil Final' : 'Hasil Sementara'}
                </span>
              )}
            </div>

            {/* Content Table (Scrollable) */}
            <div className='flex flex-col flex-1 min-h-0 overflow-y-auto max-h-[660px] xl:max-h-none custom-scrollbar'>

              {isLoadingDetail ? (
                <div className='p-4'>
                  <TableSkeleton rows={6} columns={6} label="Memuat data hasil..." />
                </div>
              ) : !selectedCategoryId ? (
                <div className='py-16 text-center text-xs text-gray-400'>Pilih nomor lomba dari daftar di sebelah kiri.</div>
              ) : !detail ? (
                <div className='py-16 text-center text-xs text-gray-400'>Gagal memuat data hasil.</div>
              ) : activeTab === 'sementara' ? (
                detail.sementara.length === 0 ? (
                  <div className='py-16 text-center text-xs text-gray-400'>Belum ada data hasil sementara.</div>
                ) : (
                  <div className='w-full overflow-x-auto'>
                    <table className='w-full min-w-[740px] text-left border-collapse'>
                      <thead>
                        <tr className='text-[10px] font-bold text-gray-400 border-b border-gray-100'>
                          <th className='py-3 px-4 w-14 text-center'>Seri</th>
                          <th className='py-3 px-4 w-14 text-center'>Lane</th>
                          {!isEstafet && <th className='py-3 px-4'>Nama Atlet</th>}
                          <th className='py-3 px-4'>{isEstafet ? 'Tim / Institusi' : 'Institusi'}</th>
                          <th className='py-3 px-4'>Jenjang</th>
                          <th className='py-3 px-4 w-28 text-center'>Waktu</th>
                          <th className='py-3 px-4 w-24 text-center'>Rank Heat</th>
                          <th className='py-3 px-4 w-28 text-center'>Rank Jenjang</th>
                        </tr>
                      </thead>
                      <tbody className='divide-y divide-gray-100/50'>
                        {detail.sementara.map((row, rIdx) => (
                          <tr key={rIdx} className='hover:bg-gray-50/50 transition-colors'>
                            <td className='py-3 px-4 text-center text-xs font-bold text-gray-600'>{row.heat_number ?? 1}</td>
                            <td className='py-3 px-4 text-center text-xs font-bold text-gray-800'>{row.lintasan}</td>
                            {!isEstafet && <td className='py-3 px-4 text-xs font-bold text-gray-800'>{row.nama}</td>}
                            <td className='py-3 px-4 text-[11px] font-medium text-gray-500'>
                              {isEstafet && row.team_name ? (
                                <div className='flex flex-col'>
                                  <span className='font-bold text-gray-800'>{row.team_name}</span>
                                  <span className='text-[10px] text-gray-500'>{row.institusi}</span>
                                </div>
                              ) : (
                                row.institusi
                              )}
                            </td>
                            <td className='py-3 px-4 text-[11px] font-medium text-gray-500'>{row.kategori}</td>
                            <td className='py-3 px-4 text-center text-[11px] font-bold text-gray-700 tabular-nums'>
                              <div className="flex items-center justify-center gap-x-1.5">
                                <span>{row.waktu ?? '—'}</span>
                                {row.is_disqualified && (
                                  <span className='px-1.5 py-0.5 border border-[#198182] text-[#198182] rounded text-[9px] font-extrabold'>DQ</span>
                                )}
                                {row.is_sparing && (
                                  <span className='px-1.5 py-0.5 border border-orange-500 text-orange-500 rounded text-[9px] font-extrabold'>SP</span>
                                )}
                                {row.is_dns && (
                                  <span className='px-1.5 py-0.5 border border-gray-400 text-gray-500 rounded text-[9px] font-extrabold'>DNS</span>
                                )}
                              </div>
                            </td>
                            <td className='py-3 px-4 text-center'>
                              {renderRankBadge(row.rank_heat)}
                            </td>
                            <td className='py-3 px-4 text-center'>
                              {renderRankBadge(row.rank_jenjang)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              ) : (
                detail.final.length === 0 ? (
                  <div className='py-16 text-center text-xs text-gray-400'>Belum ada data hasil final.</div>
                ) : (
                  detail.final.map((group, idx) => (
                    <div key={idx} className='flex flex-col w-full'>
                      <div className='bg-[#E8F8F0] px-6 py-2.5 border-y border-[#D1F2DF]'>
                        <h4 className='text-[11px] font-bold text-[#198182]'>{group.kategori}</h4>
                      </div>

                      <div className='w-full overflow-x-auto'>
                        <table className='w-full min-w-[600px] text-left border-collapse'>
                          <thead>
                          <tr className='text-[10px] font-bold text-gray-400 border-b border-gray-100'>
                            <th className='py-3 px-6 w-20 text-center'>Rank</th>
                            {!isEstafet && <th className='py-3 px-4 w-[35%]'>Nama Atlet</th>}
                            <th className='py-3 px-4'>{isEstafet ? 'Tim / Institusi' : 'Institusi'}</th>
                            <th className='py-3 px-6 w-32'>Waktu</th>
                          </tr>
                        </thead>
                        <tbody className='divide-y divide-gray-100/50'>
                          {(() => {
                            const displayRows = group.rows;
                            
                            return displayRows.map((row, rIdx) => {
                              const athleteName = row.nama;
                              return (
                                <tr key={rIdx} className={`transition-colors ${getRankRowBg(row.rank)}`}>
                                  <td className='py-3 px-6 text-center'>
                                    {renderRankBadge(row.rank)}
                                  </td>
                                  {!isEstafet && <td className='py-3 px-4 text-xs font-bold text-gray-800'>{athleteName}</td>}
                                  <td className='py-3 px-4 text-[11px] font-medium text-gray-500'>
                                    {isEstafet && row.team_name ? (
                                      <div className='flex flex-col'>
                                        <span className='font-bold text-gray-800'>{row.team_name}</span>
                                        <span className='text-[10px] text-gray-500'>{row.institusi}</span>
                                      </div>
                                    ) : (
                                      row.institusi
                                    )}
                                  </td>
                                <td className='py-3 px-6 text-[11px] font-bold text-gray-700 tabular-nums'>
                                  <div className="flex items-center gap-x-2">
                                    <span>{row.waktu ?? '—'}</span>
                                    {row.is_disqualified && (
                                      <span className='px-1.5 py-0.5 border border-[#198182] text-[#198182] rounded text-[9px] font-extrabold'>DQ</span>
                                    )}
                                    {row.is_sparing && (
                                      <span className='px-1.5 py-0.5 border border-orange-500 text-orange-500 rounded text-[9px] font-extrabold'>SP</span>
                                    )}
                                    {row.is_dns && (
                                      <span className='px-1.5 py-0.5 border border-gray-400 text-gray-500 rounded text-[9px] font-extrabold'>DNS</span>
                                    )}
                                  </div>
                                </td>
                                                            </tr>
                            )
                          })
                        })()}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  ))
                )
              )}

            </div>

          </div>

        </div>
        )}

      </main>

      <ModalUnduhHasil
        isOpen={isUnduhOpen}
        onClose={() => setIsUnduhOpen(false)}
        activeTab={activeTab}
        detailData={detail}
      />

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e5e7eb;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #d1d5db;
        }
      `}} />
    </div>
  )
}


