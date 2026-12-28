'use client'
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { Icon } from '@iconify/react'
import { ConfirmDialog, AppDialog } from '@/components/ui/overlays'
import { CardSkeleton, TableSkeleton } from '@/components/ui/loading'
import {
  AdminPageLayout,
  AdminPageHeader,
  AdminStatCard,
  AdminPagination,
} from '@/components/admin/ui'
import { notify } from '@/lib/toast'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import {
  computeRaceRankings,
  detectAnomalousSwimTime,
  isRelayCategoryName,
  isValidSwimTimeFormat,
  normalizeSwimTimeInput,
} from '@/lib/ranking'
import { prependCoverPage } from '@/lib/pdfCover'
import { appendStandingsPagesToPdf } from '@/lib/pdfStandings'
import { buildStandingsExcelRows } from '@/lib/excelStandings'
import { KlasemenPanel } from '@/components/standings/KlasemenPanel'
import { compareHasilAcara, type CanonicalEventStatus } from '@/lib/eventStatus'
import * as XLSX from 'xlsx'

// --- Interfaces ---
interface CategoryItem {
  id: string
  event_number?: number
  event_status?: CanonicalEventStatus
  name: string
  stroke: string
  distance_meters: number
  gender: 'MALE' | 'FEMALE' | 'MIXED'
  total_heats: number
  finished_heats: number
  is_final: boolean
  is_curated?: boolean
  has_result?: boolean
  curated_at?: string | null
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

interface MenungguKurasiItem {
  id: string
  category_id: string
  category_name: string
  stroke: string
  distance_meters: number
  gender: 'MALE' | 'FEMALE' | 'MIXED'
  heat_number: number
  total_heats: number
  finished_at: string
  wasit: string
}

interface HeatResultItem {
  id: string
  lane_number: number
  finish_time: string | null
  is_disqualified: boolean
  is_sparing: boolean
  athlete_name: string
  institution: string
  institution_type: string
}

interface SementaraRow {
  team_key?: string
  id: string
  heat_id?: string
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
  original_waktu: string | null
  is_disqualified: boolean
  is_sparing: boolean
  is_dns: boolean
}

interface FinalRow {
  team_key?: string
  id: string
  rank: number | null
  rank_heat?: number | null
  rank_overall?: number | null
  rank_jenjang?: number | null
  nama: string
  team_name?: string | null
  institusi: string
  waktu: string | null
  original_waktu: string | null
  is_disqualified: boolean
  is_sparing: boolean
  is_dns: boolean
}

interface FinalGroup {
  kategori: string
  rows: FinalRow[]
}

interface DetailData {
  category: CategoryItem
  sementara: SementaraRow[]
  final: FinalGroup[]
}

const GENDER_LABEL: Record<string, string> = { MALE: 'Putra', FEMALE: 'Putri', MIXED: 'Mix' }

export default function HasilAcaraPage() {
  const [activeTab, setActiveTab] = useState<'sementara' | 'final' | 'klasemen'>('sementara')
  const [stats, setStats] = useState({ menunggu: 0, sementara: 0, final: 0 })
  const [menungguList, setMenungguList] = useState<MenungguKurasiItem[]>([])
  const [terkurasiList, setTerkurasiList] = useState<CategoryItem[]>([])
  
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('Semua Kategori')
  
  const [selectedMenungguId, setSelectedMenungguId] = useState<string | null>(null)
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)

  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(5)
  
  const [heatResults, setHeatResults] = useState<HeatResultItem[]>([])
  const [detailData, setDetailData] = useState<DetailData | null>(null)
  
  const [isLoadingMain, setIsLoadingMain] = useState(true)
  const [isLoadingDetail, setIsLoadingDetail] = useState(false)
  const [isApproving, setIsApproving] = useState(false)
  const [isUnduhOpen, setIsUnduhOpen] = useState(false)

  // Edit Mode state
  const [isEditing, setIsEditing] = useState(false)
  const [editTimes, setEditTimes] = useState<Record<string, string>>({})
  const [editStatuses, setEditStatuses] = useState<Record<string, string>>({})
  const [editReason, setEditReason] = useState('')
  const [isSavingEdit, setIsSavingEdit] = useState(false)
  const [pendingCategoryId, setPendingCategoryId] = useState<string | null>(null)

  // Modal Final state
  const [isModalFinalOpen, setIsModalFinalOpen] = useState(false)
  const [isCurateConfirmOpen, setIsCurateConfirmOpen] = useState(false)
  const [isFinalizeConfirmOpen, setIsFinalizeConfirmOpen] = useState(false)
  const [isFinalizing, setIsFinalizing] = useState(false)

  // Pagination for Sementara Detail (per Seri / Heat)
  const [sementaraPage, setSementaraPage] = useState(1)

  const [expiredFlags, setExpiredFlags] = useState<Record<string, boolean>>({})

  // --- Fetches ---
  const fetchMainData = useCallback(async () => {
    try {
      setIsLoadingMain(true)
      const res = await fetchWithAuth('/api/admin/hasil-acara', { method: 'GET' })
      if (!res.ok) throw new Error('Gagal memuat data')
      const result = await res.json()
      
      setStats({
        menunggu: result.stats.menunggu_kurasi_count,
        sementara: result.stats.telah_terkurasi_count,
        final: result.stats.telah_selesai_count
      })
      setMenungguList(result.menungguKurasi)
      setTerkurasiList(result.terkurasi)
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoadingMain(false)
    }
  }, [])

  useEffect(() => { fetchMainData() }, [fetchMainData])

  // Fetch Heat Results (Menunggu) - NOW UNUSED but let's just make it safely return or remove it.
  useEffect(() => {
    async function fetchHeatResults() {
      if (!selectedMenungguId) return
      try {
        setIsLoadingDetail(true)
        const res = await fetchWithAuth(`/api/admin/hasil-acara/heat/${selectedMenungguId}/results`, { method: 'GET' })
        if (!res.ok) throw new Error('Gagal memuat detail hasil')
        const data = await res.json()
        setHeatResults(data.data)
      } catch (error) {
        console.error(error)
      } finally {
        setIsLoadingDetail(false)
      }
    }
    fetchHeatResults()
  }, [selectedMenungguId])

  // Fetch Category Details for Sementara & Final
  const activeTabCategories = useMemo(() => {
    if (activeTab === 'sementara') {
      return terkurasiList.filter((item) => !item.is_final)
    }
    if (activeTab === 'final') {
      return terkurasiList.filter((item) => item.is_final)
    }
    return []
  }, [terkurasiList, activeTab])

  const currentList = useMemo(() => {
    return activeTabCategories
      .filter((item) => {
        const evNumStr = item.event_number != null ? `#${item.event_number} no. ${item.event_number} ${item.event_number}` : ''
        const categoryName = `${evNumStr} ${item.distance_meters}m ${item.stroke} ${GENDER_LABEL[item.gender]}`.toLowerCase()
        const searchMatch = categoryName.includes(searchQuery.toLowerCase())

        let filterMatch = true
        if (categoryFilter !== 'Semua Kategori') {
          filterMatch =
            item.stroke.toLowerCase() === categoryFilter.toLowerCase() ||
            GENDER_LABEL[item.gender].toLowerCase() === categoryFilter.toLowerCase()
        }

        return searchMatch && filterMatch
      })
      .sort((a, b) =>
        compareHasilAcara(
          {
            event_status: a.event_status ?? (a.is_final ? 'FINISHED' : 'SCHEDULED'),
            event_number: a.event_number,
            distance_meters: a.distance_meters,
            stroke: a.stroke,
            gender: a.gender,
          },
          {
            event_status: b.event_status ?? (b.is_final ? 'FINISHED' : 'SCHEDULED'),
            event_number: b.event_number,
            distance_meters: b.distance_meters,
            stroke: b.stroke,
            gender: b.gender,
          }
        )
      )
  }, [activeTabCategories, searchQuery, categoryFilter])

  const effectiveSelectedCategoryId = useMemo(() => {
    if (activeTab === 'klasemen') return null
    if (
      selectedCategoryId &&
      currentList.some((c) => c.id === selectedCategoryId)
    ) {
      return selectedCategoryId
    }
    return currentList[0]?.id ?? null
  }, [activeTab, currentList, selectedCategoryId])

  useEffect(() => {
    let active = true
    async function fetchCategoryDetail() {
      if (!effectiveSelectedCategoryId) {
        setDetailData(null)
        return
      }
      try {
        setIsLoadingDetail(true)
        const res = await fetchWithAuth(`/api/admin/hasil-acara/category/${effectiveSelectedCategoryId}`, { method: 'GET' })
        if (!res.ok) throw new Error('Gagal memuat detail hasil')
        const result = await res.json()
        if (active) setDetailData(result)
      } catch (error) {
        console.error(error)
      } finally {
        if (active) setIsLoadingDetail(false)
      }
    }
    fetchCategoryDetail()
    return () => {
      active = false
    }
  }, [effectiveSelectedCategoryId, activeTab])

  // --- Actions ---
  const handleDownloadResultExcel = async () => {
    try {
      const res = await fetchWithAuth('/api/admin/hasil-acara/export', { method: 'GET' })
      if (!res.ok) throw new Error('Gagal memuat data ekspor')
      const { data, standings, rules, generated_at } = await res.json()

      if ((!data || data.length === 0) || !standings) {
        notify.warning('Belum ada nomor lomba yang berstatus final.')
        return
      }

      // Gunakan objek standings server yang sudah menerapkan Dynamic Competition Rules (kuorum)
      // secara identik dengan /api/standings, /api/export/medals, PublicationSnapshot, dan PDF.
      const wsData = buildStandingsExcelRows(standings, {
        rules,
        generatedAt: generated_at,
      })

      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.aoa_to_sheet(wsData)
      XLSX.utils.book_append_sheet(wb, ws, 'Rekap Klasemen')

      XLSX.writeFile(wb, `Rekap_Klasemen_GSC_${new Date().toISOString().split('T')[0]}.xlsx`)
      notify.success('Rekap klasemen Excel berhasil diunduh!')
    } catch (e: unknown) {
      console.error(e)
      const msg = e instanceof Error ? e.message : 'Terjadi kesalahan'
      notify.error(`Gagal mengekspor Excel: ${msg}`)
    }
  }

  const handleDownloadSinglePdf = async () => {
    if (!detailData || !selectedCategoryMeta) return
    try {
      const { jsPDF } = await import('jspdf')
      const autoTable = (await import('jspdf-autotable')).default
      
      const doc = new jsPDF('p', 'mm', 'a4')
      await prependCoverPage(doc, 'buku-hasil')
      const pageWidth = doc.internal.pageSize.getWidth()
      let currentY = 15

      // Header Lomba
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(16)
      doc.setTextColor(25, 129, 130)
      const title = `${selectedCategoryMeta.distance_meters}m ${selectedCategoryMeta.stroke} ${GENDER_LABEL[selectedCategoryMeta.gender]}`
      doc.text(title, pageWidth / 2, currentY, { align: 'center' })
      currentY += 8
      doc.setFontSize(11)
      doc.setTextColor(100, 100, 100)
      doc.text('Hasil Akhir Perlombaan', pageWidth / 2, currentY, { align: 'center' })
      currentY += 15

      // Gambar setiap jenjang
      detailData.final.forEach((group: any) => {
        if (currentY > 260) {
          doc.addPage()
          currentY = 15
        }

        // Judul Jenjang (misal: SMA, PT)
        doc.setFontSize(12)
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(25, 129, 130)
        doc.text(`Kategori: ${group.kategori}`, 14, currentY)
        currentY += 5

        const tableData = group.rows.map((r: any) => {
          return [
            r.rank != null ? r.rank.toString() : '-',
            r.nama,
            r.institusi,
            r.is_disqualified ? 'DSQ' : r.is_sparing ? 'SP' : r.is_dns ? 'DNS' : (r.waktu || '-')
          ]
        })

        autoTable(doc, {
          startY: currentY,
          head: [['Rank', 'Nama Atlet', 'Asal Institusi', 'Waktu']],
          body: tableData,
          theme: 'striped',
          headStyles: { fillColor: [25, 129, 130] },
          styles: { fontSize: 9, cellPadding: 3 },
          columnStyles: { 
            0: { halign: 'center', cellWidth: 20 },
            1: { cellWidth: 70 },
            2: { cellWidth: 60 },
            3: { halign: 'center', cellWidth: 30, fontStyle: 'bold', textColor: [25, 129, 130] } 
          }
        })
        currentY = (doc as any).lastAutoTable.finalY + 15
      })

      const fileName = `Hasil_Final_${title.replace(/\s+/g, '_')}.pdf`
      doc.save(fileName)
      notify.success('PDF Hasil Lomba berhasil diunduh!')
    } catch (e) {
      console.error(e)
      notify.error('Gagal mengekspor PDF Hasil Lomba')
    }
  }

  const handleDownloadAllPdf = async () => {
    try {
      const res = await fetchWithAuth('/api/admin/hasil-acara/export', { method: 'GET' })
      if (!res.ok) throw new Error('Gagal memuat data ekspor')
      const { data, standings, generated_at } = await res.json()
      
      if (!data || data.length === 0) {
        notify.warning('Belum ada nomor lomba yang berstatus final.')
        return
      }

      const { jsPDF } = await import('jspdf')
      const autoTable = (await import('jspdf-autotable')).default
      
      const doc = new jsPDF('p', 'mm', 'a4')
      await prependCoverPage(doc, 'buku-hasil')
      const pageWidth = doc.internal.pageSize.getWidth()
      let currentY = 15

      // Group categories by category_name (which represents Event Number/Lomba)
      const groupedData: Record<string, any[]> = {}
      
      data.forEach((cat: any) => {
        if (!groupedData[cat.category_name]) groupedData[cat.category_name] = []
        groupedData[cat.category_name].push(cat)
      })

      let isFirst = true

      Object.entries(groupedData).forEach(([catName, cats]) => {
        if (!isFirst) {
          doc.addPage()
          currentY = 15
        }
        isFirst = false

        // Header Lomba
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(16)
        doc.setTextColor(25, 129, 130)
        doc.text(catName, pageWidth / 2, currentY, { align: 'center' })
        currentY += 8
        doc.setFontSize(11)
        doc.setTextColor(100, 100, 100)
        doc.text('Hasil Akhir Perlombaan', pageWidth / 2, currentY, { align: 'center' })
        currentY += 15

        // Sort jenjang
        cats.forEach((c: any) => {
          if (c.results.length === 0) return

          // Group by institution_type
          const groupedResults: Record<string, any[]> = {}
          c.results.forEach((r: any) => {
            const key = r.institution_type || 'SMA'
            if (!groupedResults[key]) groupedResults[key] = []
            groupedResults[key].push(r)
          })

          Object.keys(groupedResults).forEach(eduLevel => {
            if (currentY > 260) {
              doc.addPage()
              currentY = 15
            }

            const eduLevelLabel = eduLevel === 'PERGURUAN_TINGGI' ? 'PT' : eduLevel

            doc.setFontSize(12)
            doc.setFont('helvetica', 'bold')
            doc.setTextColor(25, 129, 130)
            doc.text(`Kategori: ${eduLevelLabel}`, 14, currentY)
            currentY += 5

            const tableData = groupedResults[eduLevel].map((r: any) => {
              return [
                r.rank != null ? r.rank.toString() : '-',
                r.athlete_name,
                r.institution,
                r.is_disqualified ? 'DSQ' : r.is_sparing ? 'SP' : r.is_dns ? 'DNS' : (r.finish_time || '-')
              ]
            })

            autoTable(doc, {
              startY: currentY,
              head: [['Rank', 'Nama Atlet', 'Asal Institusi', 'Waktu']],
              body: tableData,
              theme: 'striped',
              headStyles: { fillColor: [25, 129, 130] },
              styles: { fontSize: 9, cellPadding: 3 },
              columnStyles: { 
                0: { halign: 'center', cellWidth: 20 },
                1: { cellWidth: 70 },
                2: { cellWidth: 60 },
                3: { halign: 'center', cellWidth: 30, fontStyle: 'bold', textColor: [25, 129, 130] } 
              }
            })
            currentY = (doc as any).lastAutoTable.finalY + 15
          })
        })
      })

      // Lampirkan halaman Klasemen resmi dari snapshot yang sama setelah seluruh hasil nomor lomba
      if (standings) {
        appendStandingsPagesToPdf(doc, autoTable, standings, generated_at)
      }

      doc.save(`Hasil_Keseluruhan_GSC_${new Date().toISOString().split('T')[0]}.pdf`)
      notify.success('PDF Hasil Keseluruhan berhasil diunduh!')
    } catch (e: any) {
      console.error(e)
      notify.error(`Gagal mengekspor PDF Keseluruhan: ${e.message}`)
    }
  }

  const handleApproveHeat = async () => {
    if (!selectedMenungguId || isApproving) return
    try {
      setIsApproving(true)
      const res = await fetchWithAuth(`/api/admin/hasil-acara/heat/${selectedMenungguId}/approve`, { method: 'POST' })
      if (!res.ok) throw new Error('Gagal menyetujui heat')
      await fetchMainData()
      setSelectedMenungguId(null)
      notify.success('Heat berhasil disetujui.')
    } catch {
      notify.error('Gagal menyetujui heat')
    } finally {
      setIsApproving(false)
    }
  }

  // Approve heat from Hasil Sementara view — starts the 30-minute display countdown
  const handleApproveHeatFromSementara = async (): Promise<boolean> => {
    if (!effectiveSelectedCategoryId || isApproving) return false
    if (
      selectedCategoryMeta &&
      (selectedCategoryMeta.total_heats === 0 ||
        selectedCategoryMeta.finished_heats < selectedCategoryMeta.total_heats)
    ) {
      notify.warning(
        `Tidak dapat menyetujui hasil sebelum semua heat selesai (${selectedCategoryMeta.finished_heats}/${selectedCategoryMeta.total_heats} heat selesai).`
      )
      return false
    }
    try {
      setIsApproving(true)
      const res = await fetchWithAuth(`/api/admin/hasil-acara/category/${effectiveSelectedCategoryId}/curate`, {
        method: 'PATCH',
        body: JSON.stringify({ action: 'CURATE' })
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        const msg = err.message || 'Gagal menyetujui hasil heat'
        notify.error(msg)
        return false
      }
      await fetchMainData()
      // Also refresh detail data so curated_at updates
      const res2 = await fetchWithAuth(`/api/admin/hasil-acara/category/${effectiveSelectedCategoryId}`, { method: 'GET' })
      if (res2.ok) setDetailData(await res2.json())
      notify.success('Hasil heat disetujui sebagai Hasil Sementara. Waktu revisi 30 menit dimulai.')
      return true
    } catch (e) {
      const msg = e instanceof Error && e.message ? e.message : 'Gagal menyetujui hasil heat'
      notify.error(msg)
      return false
    } finally {
      setIsApproving(false)
    }
  }

  const handleManualFinalize = async (): Promise<boolean> => {
    if (!effectiveSelectedCategoryId || isFinalizing || isEditing) return false
    if (
      selectedCategoryMeta &&
      (selectedCategoryMeta.total_heats === 0 ||
        selectedCategoryMeta.finished_heats < selectedCategoryMeta.total_heats)
    ) {
      notify.warning(
        `Tidak dapat memfinalisasi sebelum semua heat selesai (${selectedCategoryMeta.finished_heats}/${selectedCategoryMeta.total_heats} heat selesai).`
      )
      return false
    }
    try {
      setIsFinalizing(true)
      const res = await fetchWithAuth(`/api/admin/hasil-acara/category/${effectiveSelectedCategoryId}/curate`, {
        method: 'PATCH',
        body: JSON.stringify({ action: 'FINALIZE' })
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        const msg = err.message || 'Gagal memfinalisasi hasil lomba'
        notify.error(msg)
        return false
      }
      await fetchMainData()
      notify.success('Hasil lomba resmi difinalisasi dan dipindahkan ke tab Hasil Final.')
      return true
    } catch (e) {
      const msg = e instanceof Error && e.message ? e.message : 'Gagal memfinalisasi hasil lomba'
      notify.error(msg)
      return false
    } finally {
      setIsFinalizing(false)
    }
  }

  const handleAutoFinalize = useCallback(async (categoryId: string) => {
    // Jika admin sedang mengedit, jangan auto-finalize
    // Admin bisa simpan dulu, baru setelah itu tombol revisi hilang
    if (isEditing) return
    try {
      await fetchWithAuth(`/api/admin/hasil-acara/category/${categoryId}/curate`, {
        method: 'PATCH',
        body: JSON.stringify({ action: 'FINALIZE' })
      })
      await fetchMainData()
    } catch (e) {
      console.error('Auto finalize failed', e)
    }
  }, [fetchMainData, isEditing])

  const handleEditTimeChange = (id: string, val: string) => {
    let digits = val.replace(/\D/g, '').slice(0, 6)
    if (digits.length >= 1 && parseInt(digits[0], 10) >= 6) digits = '5' + digits.slice(1)
    if (digits.length >= 3 && parseInt(digits[2], 10) >= 6) digits = digits.slice(0, 2) + '5' + digits.slice(3)
    let formatted = ''
    if (digits.length > 0) formatted += digits.slice(0, 2)
    if (digits.length > 2) formatted += ':' + digits.slice(2, 4)
    if (digits.length > 4) formatted += '.' + digits.slice(4, 6)
    setEditTimes(prev => ({ ...prev, [id]: formatted }))
  }

  const handleSaveEdits = async () => {
    if (isSavingEdit || !detailData) return

    // Validasi setiap input waktu yang sedang direvisi sebelum dikirim ke server
    const changedRows = detailData.sementara.filter((row) => {
      const origTime = row.waktu || ''
      const origStatus = row.is_dns ? 'DNS' : row.is_disqualified ? 'DQ' : row.is_sparing ? 'SP' : 'No'
      const nextTime = editTimes[row.id] ?? origTime
      const nextStatus = editStatuses[row.id] ?? origStatus
      return nextTime !== origTime || nextStatus !== origStatus
    })

    if (changedRows.length === 0) {
      setIsEditing(false)
      setEditTimes({})
      return
    }

    for (const row of changedRows) {
      const nextStatus = editStatuses[row.id] || 'No'
      const nextTime = normalizeSwimTimeInput(editTimes[row.id] ?? row.waktu ?? '')
      if (nextStatus === 'No' && nextTime && !isValidSwimTimeFormat(nextTime)) {
        notify.warning(`Format waktu Seri ${row.heat_number ?? 1} Lane ${row.lintasan} tidak valid. Gunakan mm:ss.cc.`)
        return
      }
    }

    const trimmedReason = editReason.trim()
    if (trimmedReason.length < 3) {
      notify.warning('Alasan revisi wajib diisi minimal 3 karakter sebelum menyimpan.')
      return
    }

    setIsSavingEdit(true)
    try {
      // Setiap baris di `detailData.sementara` sudah mewakili 1 tim/peserta unik pada (heat_id, lane_number).
      // Backend PATCH /api/admin/hasil-acara/result/[id] otomatis menyinkronkan sibling row legacy di heat+lane yang sama.
      const responses = await Promise.all(
        changedRows.map((row) => {
          const nextTime = normalizeSwimTimeInput(editTimes[row.id] ?? row.waktu ?? '')
          const nextStatus = editStatuses[row.id] || 'No'
          return fetchWithAuth(`/api/admin/hasil-acara/result/${row.id}`, {
            method: 'PATCH',
            body: JSON.stringify({
              finish_time: nextTime,
              is_disqualified: nextStatus === 'DQ',
              is_sparing: nextStatus === 'SP',
              is_dns: nextStatus === 'DNS',
              reason: trimmedReason,
            })
          })
        })
      )
      if (responses.some(r => !r.ok)) {
        const failed = responses.find(r => !r.ok)
        const errBody = failed ? await failed.json().catch(() => ({})) : {}
        throw new Error(errBody.message || 'Sebagian revisi gagal disimpan ke server')
      }
      
      // Refresh detail
      if (effectiveSelectedCategoryId) {
        const res = await fetchWithAuth(`/api/admin/hasil-acara/category/${effectiveSelectedCategoryId}`, { method: 'GET' })
        const result = await res.json()
        setDetailData(result)
      }
      setIsEditing(false)
      setEditTimes({})
      setEditReason('')
      notify.success('Revisi hasil waktu berhasil disimpan.')

      // Setelah simpan, cek apakah waktu 45 menit sudah lewat
      // Jika sudah, auto-finalize karena grace period editing sudah selesai
      if (selectedCategoryMeta?.curated_at && effectiveSelectedCategoryId) {
        const now = new Date().getTime()
        const curatedTime = new Date(selectedCategoryMeta.curated_at).getTime()
        if ((now - curatedTime) >= SYSTEM_DURATION_MS) {
          await handleAutoFinalize(effectiveSelectedCategoryId)
        }
      }
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'Gagal menyimpan revisi')
    } finally {
      setIsSavingEdit(false)
    }
  }

  // --- UI Parts ---
  const selectedMenunggu = menungguList.find(m => m.id === selectedMenungguId)
  const selectedCategoryMeta = currentList.find(c => c.id === effectiveSelectedCategoryId)
  const isEstafet = selectedCategoryMeta ? isRelayCategoryName(selectedCategoryMeta.stroke, selectedCategoryMeta.name) : false;

  const isRevisiExpired = useMemo(() => {
    if (!effectiveSelectedCategoryId || !selectedCategoryMeta) return false
    if (selectedCategoryMeta.is_final) return true
    if (!selectedCategoryMeta.curated_at) return false
    if (expiredFlags[effectiveSelectedCategoryId]) return true
    
    const now = new Date().getTime()
    const curatedTime = new Date(selectedCategoryMeta.curated_at).getTime()
    return (now - curatedTime) >= SYSTEM_DURATION_MS
  }, [effectiveSelectedCategoryId, selectedCategoryMeta, expiredFlags])

  const hasUnsavedChanges = useMemo(() => {
    if (!isEditing || !detailData) return false
    return detailData.sementara.some((row) => {
      const origTime = row.waktu || ''
      const origStatus = row.is_dns ? 'DNS' : row.is_disqualified ? 'DQ' : row.is_sparing ? 'SP' : 'No'
      const curTime = editTimes[row.id] ?? origTime
      const curStatus = editStatuses[row.id] ?? origStatus
      return curTime !== origTime || curStatus !== origStatus
    })
  }, [isEditing, detailData, editTimes, editStatuses])

  const handleSelectCategory = (id: string) => {
    if (id === effectiveSelectedCategoryId) return
    if (isEditing && hasUnsavedChanges) {
      setPendingCategoryId(id)
      return
    }
    if (isEditing) {
      setIsEditing(false)
      setEditTimes({})
      setEditStatuses({})
    }
    setSelectedCategoryId(id)
    setSementaraPage(1)
  }

  const renderMedal = (rank: number | null | undefined, inModal: boolean = false) => {
    if (rank === null || rank === undefined) return <span className="text-gray-400 font-bold">-</span>;
    if (rank === 1) {
      return (
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]/50 text-xs font-black">
          1
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#E5E7EB] text-[#374151] border border-[#9CA3AF]/50 text-xs font-black">
          2
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#FED7AA]/80 text-[#9A3412] border border-[#C2410C]/40 text-xs font-black">
          3
        </span>
      );
    }
    return (
      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white text-gray-700 border border-gray-200 text-xs font-bold">
        {rank}
      </span>
    );
  }

  const liveSementaraRows = useMemo(() => {
    if (!detailData?.sementara) return [];
    const gender = selectedCategoryMeta?.gender ?? 'ALL';
    const eventId = selectedCategoryMeta?.id ?? 'EVENT';
    const prepared = detailData.sementara.map((r) => {
      const currentStatus = isEditing
        ? (editStatuses[r.id] || 'No')
        : (r.is_dns ? 'DNS' : r.is_disqualified ? 'DQ' : r.is_sparing ? 'SP' : 'NO');
      const currentTime = isEditing
        ? (editTimes[r.id] ?? r.waktu ?? '')
        : r.waktu;
      const anomaly =
        currentStatus.toUpperCase() === 'NO'
          ? detectAnomalousSwimTime(currentTime, {
              distanceMeters: selectedCategoryMeta?.distance_meters,
              isRelay: isEstafet,
            })
          : { isAnomalous: false, reason: null };
      return {
        ...r,
        event_id: eventId,
        heat_id: r.heat_id,
        heat_number: r.heat_number ?? 1,
        lane_number: r.lintasan,
        jenjang: r.kategori,
        gender,
        finish_time: currentTime,
        status: currentStatus.toUpperCase() === 'NO' ? 'NO' : currentStatus.toUpperCase(),
        anomalyWarning: anomaly.isAnomalous ? anomaly.reason : null,
      };
    });
    return computeRaceRankings(prepared);
  }, [detailData, selectedCategoryMeta, isEditing, editTimes, editStatuses, isEstafet]);

  const sementaraHeatGroups = useMemo(() => {
    const map = new Map<number, typeof liveSementaraRows>();
    for (const row of liveSementaraRows) {
      const heatNo = row.heat_number ?? 1;
      if (!map.has(heatNo)) map.set(heatNo, []);
      map.get(heatNo)!.push(row);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([heatNumber, rows]) => ({
        heatNumber,
        rows: [...rows].sort((a, b) => a.lintasan - b.lintasan),
      }));
  }, [liveSementaraRows]);

  const totalSementaraPages = Math.max(1, sementaraHeatGroups.length);
  const safeSementaraPage = Math.min(sementaraPage, totalSementaraPages);
  const activeSementaraHeatGroup = sementaraHeatGroups[safeSementaraPage - 1] ?? null;

  const totalItems = currentList.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const paginatedList = currentList.slice(startIndex, endIndex);

  const sortedHeatResults = [...heatResults].sort((a, b) => {
    const aLast = a.is_disqualified || a.is_sparing;
    const bLast = b.is_disqualified || b.is_sparing;
    if (aLast && !bLast) return 1;
    if (!aLast && bLast) return -1;
    if (!a.finish_time && !b.finish_time) return 0;
    if (!a.finish_time) return 1;
    if (!b.finish_time) return -1;
    return a.finish_time.localeCompare(b.finish_time);
  });

  return (
    <>
      <AdminPageLayout>
        <AdminPageHeader title="Hasil Acara" showLogo={false} />

        {/* Stats Cards */}
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
          {isLoadingMain && terkurasiList.length === 0 ? (
            <>
              <CardSkeleton minHeightClass="min-h-[112px]" showAvatar lines={1} label="Memuat statistik menunggu kurasi..." />
              <CardSkeleton minHeightClass="min-h-[112px]" showAvatar lines={1} label="Memuat statistik terkurasi..." />
              <CardSkeleton minHeightClass="min-h-[112px]" showAvatar lines={1} label="Memuat statistik final..." />
            </>
          ) : (
            <>
              <AdminStatCard
                label="Menunggu Kurasi"
                value={stats.menunggu}
                icon="mdi:alert"
                tone="warning"
                actionRequired={stats.menunggu > 0}
              />
              <AdminStatCard
                label="Telah Terkurasi"
                value={stats.sementara}
                icon="mdi:swim"
                tone="info"
              />
              <AdminStatCard
                label="Nomor Lomba Selesai"
                value={stats.final}
                icon="mdi:trophy"
                tone="success"
              />
            </>
          )}
        </div>

        {/* Content Section */}
        <div className='gsc-card p-5 sm:p-6 flex flex-col gap-y-5'>
          {/* Tabs */}
          <div className='flex items-center gap-x-6 border-b border-gray-200 overflow-x-auto no-scrollbar'>
            <button
              type="button"
              onClick={() => {
                setActiveTab('sementara')
                setCurrentPage(1)
                setSementaraPage(1)
              }}
              className={`text-sm sm:text-[15px] font-bold pb-3 border-b-[3px] whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${activeTab === 'sementara' ? 'text-[#198182] border-[#198182]' : 'text-gray-400 border-transparent hover:text-gray-600'}`}
            >
              <span>Hasil Sementara</span>
              <span className='text-[11px] px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600 tabular-nums'>
                {stats.sementara}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('final')
                setCurrentPage(1)
                setSementaraPage(1)
              }}
              className={`text-sm sm:text-[15px] font-bold pb-3 border-b-[3px] whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${activeTab === 'final' ? 'text-[#198182] border-[#198182]' : 'text-gray-400 border-transparent hover:text-gray-600'}`}
            >
              <span>Hasil Final</span>
              <span className='text-[11px] px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600 tabular-nums'>
                {stats.final}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('klasemen')
                setCurrentPage(1)
              }}
              className={`text-sm sm:text-[15px] font-bold pb-3 border-b-[3px] whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${activeTab === 'klasemen' ? 'text-[#198182] border-[#198182]' : 'text-gray-400 border-transparent hover:text-gray-600'}`}
            >
              <Icon icon="mdi:trophy-award" className="text-base" />
              Klasemen
            </button>
          </div>

          {activeTab === 'klasemen' ? (
            <KlasemenPanel canForceRefresh />
          ) : (
          <div className='flex flex-col xl:flex-row gap-6 items-start'>
            {/* Left Column: List */}
            <div className='w-full xl:w-[360px] flex-shrink-0 flex flex-col'>
              <div className='flex items-center justify-between mb-3'>
                <h3 className='text-sm font-bold text-gray-800'>
                  Daftar Nomor Lomba
                </h3>
                {activeTab === 'final' && (
                  <div className='flex items-center gap-x-2'>
                    <button
                      onClick={handleDownloadResultExcel}
                      className='text-gray-900 hover:text-[#198182] transition-colors cursor-pointer'
                      title="Unduh Rekap Medali (Excel)"
                    >
                      <Icon icon="material-symbols:upload-rounded" className='text-xl' />
                    </button>
                    <button
                      onClick={handleDownloadAllPdf}
                      className='text-gray-900 hover:text-[#198182] transition-colors cursor-pointer'
                      title="Unduh PDF Keseluruhan Lomba"
                    >
                      <Icon icon="mdi:file-pdf-box" className='text-xl' />
                    </button>
                  </div>
                )}
              </div>
              
              <div className='flex items-center gap-2 mb-4'>
                <div className='relative flex-1'>
                  <Icon icon="mdi:magnify" className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg' />
                  <input 
                    type='text' 
                    placeholder='Cari nomor lomba...' 
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                    className='w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#198182]'
                  />
                </div>
                <div className='relative w-[130px]'>
                  <select 
                    value={categoryFilter}
                    onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
                    className='w-full pl-3 pr-8 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#198182] appearance-none bg-white text-[#198182] font-semibold'
                  >
                    <option value="Semua Kategori">Semua Kategori</option>
                    <option value="Putra">Putra</option>
                    <option value="Putri">Putri</option>
                    <option value="Mix">Mix</option>
                  </select>
                  <Icon icon="mdi:chevron-down" className='absolute right-2 top-1/2 -translate-y-1/2 text-[#198182] text-lg pointer-events-none' />
                </div>
              </div>

              <div className='flex flex-col gap-y-3 overflow-y-auto max-h-[550px] pr-1 custom-scrollbar'>
                {paginatedList.length === 0 ? (
                  <p className='text-xs text-gray-400 py-6 text-center'>
                    {activeTab === 'final'
                      ? 'Belum ada nomor lomba yang berstatus final.'
                      : 'Tidak ada nomor lomba pada tab Hasil Sementara.'}
                  </p>
                ) :
                  paginatedList.map(item => {
                    const id = item.id;
                    const isSelected = effectiveSelectedCategoryId === id;
                    const it = item as any; // Cast for generic access
                    return (
                      <button key={id} onClick={() => handleSelectCategory(id as string)} className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-4 ${isSelected ? 'bg-[#F4FAFA] border-[#198182]' : 'bg-gray-50/50 border-gray-100 hover:border-gray-200'}`}>
                         <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0 ${isSelected ? 'bg-[#E0FFFF] text-[#198182]' : 'bg-gray-200 text-gray-400'}`}>
                           <Icon icon="mdi:account-group" />
                         </div>
                         <div className='flex flex-col gap-y-1 flex-1'>
                           <span className={`text-[12px] font-bold ${isSelected ? 'text-gray-900' : 'text-gray-900'}`}>
                             {it.event_number != null && (
                               <span className='text-[#198182] font-black mr-1.5 tabular-nums'>
                                 #{it.event_number}
                               </span>
                             )}
                             {it.distance_meters}m {it.stroke} {GENDER_LABEL[it.gender]}
                           </span>
                           <span className='text-[10px] text-gray-500'>
                             {it.wasit ? `Wasit ${it.wasit}` : 'Belum ada wasit'}
                           </span>
                         </div>
                         <div className='flex flex-col items-end gap-y-2 ml-auto'>
                           {it.is_final ? (
                             <span className='text-[9px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-600'>Final</span>
                           ) : it.curated_at ? (
                             <span className='text-[9px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-600'>Revisi</span>
                           ) : it.has_result ? (
                             <span className='text-[9px] font-bold px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700'>Menunggu</span>
                           ) : (
                             <span className='text-[9px] font-bold px-2 py-0.5 rounded-full bg-gray-200 text-gray-500'>Belum Dimulai</span>
                           )}
                           
                           <div className='flex items-center gap-2'>
                             {it.is_final ? (
                               <span className='text-[10px] font-bold bg-red-600 text-white px-2 py-0.5 rounded'>00:00</span>
                             ) : it.curated_at ? (
                               <CountdownBadge 
                                 curatedAt={it.curated_at} 
                                 onExpire={() => {
                                   setExpiredFlags(prev => ({ ...prev, [it.id]: true }))
                                   handleAutoFinalize(it.id)
                                 }} 
                               />
                             ) : (
                               <span className='text-[10px] font-bold bg-gray-200 text-gray-500 px-2 py-0.5 rounded'>30:00</span>
                             )}
                             <Icon icon="mdi:chevron-right" className={`text-lg ${isSelected ? 'text-[#198182]' : 'text-gray-400'}`} />
                           </div>
                         </div>
                      </button>
                    )
                  })
                }
              </div>
              
              {/* Pagination Controls */}
              {totalItems > 0 && (
                <div className='mt-3'>
                  <AdminPagination
                    currentPage={safePage}
                    totalPages={totalPages}
                    totalItems={totalItems}
                    pageSize={itemsPerPage}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={(size) => { setItemsPerPage(size); setCurrentPage(1); }}
                    pageSizeOptions={[5, 10, 15, 25]}
                    sticky={false}
                  />
                </div>
              )}
            </div>

            {/* Right Column: Detail */}
            <div className='flex-1 w-full min-w-0 flex flex-col'>
              {isLoadingDetail ? (
                <TableSkeleton rows={6} columns={6} showToolbar label="Memuat detail hasil acara..." />
              ) : !selectedCategoryMeta ? (
                <div className='rounded-2xl border border-dashed border-gray-200 bg-gray-50/40 p-10 text-center flex flex-col items-center justify-center gap-y-2'>
                  <Icon
                    icon={activeTab === 'final' ? 'mdi:trophy-outline' : 'mdi:clipboard-text-clock-outline'}
                    className='text-3xl text-gray-300'
                  />
                  <p className='text-xs font-bold text-gray-600'>
                    {activeTab === 'final'
                      ? 'Belum ada nomor lomba yang difinalisasi.'
                      : 'Tidak ada nomor lomba sementara yang tersedia.'}
                  </p>
                  <p className='text-[11px] text-gray-400 max-w-sm'>
                    {activeTab === 'final'
                      ? 'Selesaikan kurasi dan klik Finalisasi Hasil pada tab Hasil Sementara agar nomor lomba muncul di sini.'
                      : 'Seluruh nomor lomba yang tersedia sudah difinalisasi atau belum cocok dengan filter pencarian.'}
                  </p>
                </div>
              ) : (
                <>


              {/* Hasil Sementara Detail */}
              {activeTab === 'sementara' && selectedCategoryMeta && detailData && (
                <>
                  <div className='rounded-2xl border border-gray-100 bg-gray-50/40 p-5 flex flex-col'>
                    <div className='flex items-center justify-between mb-6'>
                      <div className='flex items-center gap-x-3'>
                        <div className='w-12 h-12 bg-teal-50 rounded-full flex items-center justify-center text-teal-600 text-2xl'>
                          <Icon icon="mdi:swim" />
                        </div>
                        <div>
                          <h2 className='text-lg font-bold text-gray-800'>
                            {selectedCategoryMeta.event_number != null && (
                              <span className='text-[#198182] font-black mr-2 tabular-nums'>
                                #{selectedCategoryMeta.event_number}
                              </span>
                            )}
                            {selectedCategoryMeta.stroke} {selectedCategoryMeta.distance_meters}m {GENDER_LABEL[selectedCategoryMeta.gender]}
                          </h2>
                          <p className='text-xs font-semibold text-teal-600 mt-0.5'>{detailData.sementara.length} Atlet Terdaftar</p>
                        </div>
                      </div>
                      <div className='bg-red-50 text-red-600 px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-x-1 border border-red-100'>
                        <Icon icon="mdi:alert-circle" />
                        Hasil Sementara
                      </div>
                    </div>
                    
                    <div className='bg-teal-50/50 rounded-lg p-3 flex items-start gap-x-2 mb-6 border border-teal-100/50'>
                      <div className='mt-0.5 text-teal-600'>
                         <Icon icon="mdi:information" className='text-[14px]' />
                      </div>
                      <p className='text-[10px] text-teal-800 font-medium leading-relaxed'>
                        Waktu untuk revisi hanya berlaku 30 menit sejak data ditampilkan ke manajer
                      </p>
                    </div>

                    <div className='border border-gray-200 rounded-lg overflow-x-auto'>
                      <table className='w-full text-left border-collapse'>
                        <thead>
                          <tr className='text-xs font-bold text-gray-800 bg-gray-100 border-b border-gray-200'>
                            <th className='py-3 px-3 w-14 text-center'>Seri</th>
                            <th className='py-3 px-3 w-14 text-center border-r border-gray-200'>Lane</th>
                            {!isEstafet && <th className='py-3 px-4'>Atlet</th>}
                            <th className='py-3 px-4 border-r border-gray-200'>
                              {isEstafet ? 'Tim / Asal Institusi' : 'Asal Institusi'}
                            </th>
                            <th className='py-3 px-3 border-r border-gray-200'>Jenjang</th>
                            <th className='py-3 px-4 text-center border-r border-gray-200'>Waktu</th>
                            <th className='py-3 px-3 w-24 text-center border-r border-gray-200'>Rank Heat</th>
                            <th className='py-3 px-3 w-24 text-center'>Rank Jenjang</th>
                          </tr>
                        </thead>
                        <tbody className='divide-y divide-gray-200'>
                          {(activeSementaraHeatGroup?.rows ?? []).map((r) => {
                              const athleteName = r.nama;
                              return (
                              <tr key={r.id} className={r.anomalyWarning ? 'bg-amber-50/40' : 'bg-white'}>
                                <td className='py-3 px-3 text-center text-xs font-bold text-gray-600'>{r.heat_number ?? 1}</td>
                                <td className='py-3 px-3 text-center text-xs font-bold text-gray-800 border-r border-gray-200'>{r.lintasan}</td>
                                {!isEstafet && <td className='py-3 px-4 text-xs font-bold text-gray-800'>{athleteName}</td>}
                              <td className='py-3 px-4 text-[11px] text-gray-600 border-r border-gray-200'>
                                {isEstafet && r.team_name ? (
                                  <div className='flex flex-col'>
                                    <span className='font-bold text-gray-800'>{r.team_name}</span>
                                    <span className='text-[10px] text-gray-500'>{r.institusi}</span>
                                  </div>
                                ) : (
                                  r.institusi
                                )}
                              </td>
                              <td className='py-3 px-3 text-[11px] text-gray-600 border-r border-gray-200'>{r.kategori}</td>
                              <td className='py-3 px-4 text-center border-r border-gray-200'>
                                <div className='flex items-center justify-center gap-x-2 relative group'>
                                  {isEditing ? (
                                    <>
                                      <input 
                                        value={editTimes[r.id] ?? (r.waktu || '')}
                                        onChange={e => handleEditTimeChange(r.id, e.target.value)}
                                        className={`w-20 px-2 py-1 text-xs border rounded font-mono text-center text-gray-800 bg-white focus:outline-none focus:border-teal-500 ${r.anomalyWarning ? 'border-amber-400 bg-amber-50' : ''}`}
                                      />
                                      <select
                                        value={editStatuses[r.id] || 'No'}
                                        onChange={(e) => setEditStatuses(prev => ({ ...prev, [r.id]: e.target.value }))}
                                        className={`w-14 text-[10px] font-bold px-1 py-1 border rounded bg-white focus:outline-none transition-colors ${(editStatuses[r.id] === 'DQ' || editStatuses[r.id] === 'SP' || editStatuses[r.id] === 'DNS') ? 'border-red-400 text-red-600' : 'border-gray-200 text-gray-700'}`}
                                      >
                                        <option value="No">No</option>
                                        <option value="DQ">DQ</option>
                                        <option value="SP">SP</option>
                                        <option value="DNS">DNS</option>
                                      </select>
                                    </>
                                  ) : (
                                    <>
                                      <span className='text-xs font-bold text-teal-600 font-mono'>{r.waktu || '-'}</span>
                                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${r.is_disqualified ? 'border-red-400 text-red-600' : r.is_sparing ? 'border-orange-400 text-orange-600' : r.is_dns ? 'border-gray-400 text-gray-600' : 'border-gray-300 text-gray-500'}`}>
                                        {r.is_disqualified ? 'DQ' : r.is_sparing ? 'SP' : r.is_dns ? 'DNS' : 'No'}
                                      </span>
                                    </>
                                  )}
                                  {r.anomalyWarning && (
                                    <span title={r.anomalyWarning} className='inline-flex text-amber-500'>
                                      <Icon icon="mdi:alert-outline" className='text-sm' />
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className='py-3 px-3 text-center text-xs border-r border-gray-200'>
                                {renderMedal(r.rank_heat, false)}
                              </td>
                              <td className='py-3 px-3 text-center text-xs'>
                                {renderMedal(r.rank_jenjang, false)}
                              </td>
                            </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                    
                    {(!isRevisiExpired || isEditing) && (() => {
                      const allHeatsFinished =
                        selectedCategoryMeta.total_heats > 0 &&
                        selectedCategoryMeta.finished_heats === selectedCategoryMeta.total_heats
                      return (
                      <div className='flex flex-col items-end gap-2 mt-6'>
                        {isEditing && (
                          <div className='w-full flex flex-col sm:flex-row sm:items-center gap-2 bg-white border border-gray-200 rounded-xl px-3.5 py-2.5'>
                            <label htmlFor='revision-reason-input' className='text-[11px] font-bold text-gray-700 whitespace-nowrap'>
                              Alasan Revisi (Wajib):
                            </label>
                            <input
                              id='revision-reason-input'
                              type='text'
                              value={editReason}
                              onChange={(e) => setEditReason(e.target.value)}
                              placeholder='Contoh: Koreksi pencatatan stopwatch berdasarkan protes resmi'
                              className='flex-1 text-xs px-2.5 py-1.5 border border-gray-200 rounded-lg focus:outline-none focus:border-[#198182]'
                            />
                          </div>
                        )}
                        {!allHeatsFinished && detailData.sementara.length > 0 && (
                          <p className='text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg'>
                            Menunggu seluruh heat selesai sebelum kurasi/finalisasi ({selectedCategoryMeta.finished_heats}/{selectedCategoryMeta.total_heats} heat selesai).
                          </p>
                        )}
                      <div className='flex flex-wrap justify-end gap-3'>
                        {!selectedCategoryMeta.curated_at && detailData.sementara.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setIsCurateConfirmOpen(true)}
                            disabled={isApproving || !allHeatsFinished}
                            title={!allHeatsFinished ? 'Seluruh heat wajib selesai (FINISHED) sebelum persetujuan.' : undefined}
                            className='flex items-center gap-x-2 bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'
                          >
                            {isApproving ? 'Menyetujui...' : 'Setujui Hasil Heat'}
                            <Icon icon="mdi:check-circle" />
                          </button>
                        )}
                        
                        {selectedCategoryMeta.curated_at && (
                          <button
                            type="button"
                            onClick={handleSaveEdits} 
                            disabled={!isEditing || isSavingEdit} 
                            className={`flex items-center gap-x-2 border border-gray-200 text-xs font-bold px-4 py-2 rounded-lg transition-colors ${isEditing ? 'bg-gray-100 hover:bg-gray-200 text-gray-800 cursor-pointer' : 'bg-gray-50 text-gray-400 cursor-not-allowed'}`}
                          >
                            {isSavingEdit ? 'Menyimpan...' : 'Simpan Perubahan'}
                            <Icon icon="mdi:content-save-outline" />
                          </button>
                        )}
                        
                        {selectedCategoryMeta.curated_at && detailData.sementara.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              if (!isEditing) {
                                const initTimes: Record<string, string> = {}
                                const initStatuses: Record<string, string> = {}
                                detailData.sementara.forEach(x => { 
                                  if(x.waktu) initTimes[x.id] = x.waktu 
                                  initStatuses[x.id] = x.is_dns ? 'DNS' : x.is_disqualified ? 'DQ' : (x.is_sparing ? 'SP' : 'No')
                                })
                                setEditTimes(initTimes)
                                setEditStatuses(initStatuses)
                              }
                              setIsEditing(!isEditing)
                            }} 
                            className='flex items-center gap-x-2 text-xs font-bold px-4 py-2 rounded-lg transition-colors bg-[#198182] hover:bg-[#14696a] text-white cursor-pointer'
                          >
                            {isEditing ? 'Batal Revisi' : 'Revisi Waktu'}
                            <Icon icon={isEditing ? "mdi:close" : "mdi:arrow-right"} />
                          </button>
                        )}

                        {selectedCategoryMeta.curated_at && !selectedCategoryMeta.is_final && !isEditing && (
                          <button
                            type="button"
                            onClick={() => setIsFinalizeConfirmOpen(true)}
                            disabled={isFinalizing || !allHeatsFinished}
                            title={!allHeatsFinished ? 'Seluruh heat wajib selesai (FINISHED) sebelum finalisasi.' : undefined}
                            className='flex items-center gap-x-2 bg-[#124747] hover:bg-[#198182] text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'
                          >
                            {isFinalizing ? 'Memfinalisasi...' : 'Finalisasi Hasil'}
                            <Icon icon="mdi:flag-checkered" />
                          </button>
                        )}
                      </div>
                      </div>
                      )
                    })()}

                    {/* Pagination per Seri (Heat) for Sementara */}
                    <div className='flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-gray-100 text-[#198182]'>
                      <div className='flex items-center gap-2'>
                        {activeSementaraHeatGroup && (
                          <span className='text-xs font-bold bg-[#E8F8F0] text-[#198182] px-2.5 py-1 rounded-lg tabular-nums'>
                            Seri {activeSementaraHeatGroup.heatNumber}
                          </span>
                        )}
                        <span className='text-[11px] font-semibold text-gray-500 tabular-nums'>
                          Halaman {sementaraPage} dari {totalSementaraPages}
                        </span>
                      </div>
                      <div className='flex items-center gap-x-1.5'>
                        <button
                          type="button"
                          aria-label="Halaman hasil sementara sebelumnya"
                          onClick={() => setSementaraPage(p => Math.max(1, p - 1))}
                          disabled={safeSementaraPage <= 1}
                          className='min-h-10 min-w-10 rounded-lg border border-gray-200 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#E6F3F3] transition-colors cursor-pointer'
                        >
                          <Icon icon="mdi:chevron-left" className='text-xl' />
                        </button>
                        {sementaraHeatGroups.map((g, idx) => {
                          const pageNum = idx + 1
                          return (
                            <button
                              key={g.heatNumber}
                              type="button"
                              onClick={() => setSementaraPage(pageNum)}
                              className={`min-h-10 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer tabular-nums ${
                                pageNum === safeSementaraPage
                                  ? 'bg-[#198182] border-[#198182] text-white'
                                  : 'border-gray-200 text-gray-600 hover:bg-[#E6F3F3]'
                              }`}
                            >
                              Seri {g.heatNumber}
                            </button>
                          )
                        })}
                        <button
                          type="button"
                          aria-label="Halaman hasil sementara berikutnya"
                          onClick={() => setSementaraPage(p => Math.min(totalSementaraPages, p + 1))}
                          disabled={safeSementaraPage >= totalSementaraPages}
                          className='min-h-10 min-w-10 rounded-lg border border-gray-200 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#E6F3F3] transition-colors cursor-pointer'
                        >
                          <Icon icon="mdi:chevron-right" className='text-xl' />
                        </button>
                      </div>
                    </div>

                  </div>
                </>
              )}

              {/* Hasil Final Detail */}
              {activeTab === 'final' && selectedCategoryMeta && detailData && (
                <>
                  <div className='flex items-center justify-between mb-6'>
                     <div className='flex items-center gap-x-3'>
                       <div className='w-10 h-10 bg-teal-50 rounded-full flex items-center justify-center text-teal-500'><Icon icon="mdi:swim" className="text-xl"/></div>
                       <div>
                         <h2 className='text-lg font-bold text-gray-900'>
                           {selectedCategoryMeta.event_number != null && (
                             <span className='text-[#198182] font-black mr-2 tabular-nums'>
                               #{selectedCategoryMeta.event_number}
                             </span>
                           )}
                           {selectedCategoryMeta.distance_meters}m {selectedCategoryMeta.stroke} {GENDER_LABEL[selectedCategoryMeta.gender]}
                         </h2>
                       </div>
                     </div>
                     <span className='px-3 py-1 bg-green-50 text-green-600 text-[10px] font-bold rounded-lg border border-green-200 flex items-center gap-x-1'><Icon icon="mdi:check-circle" /> Hasil Final</span>
                  </div>

                  {detailData.final.length === 0 ? (
                    <p className='text-center text-xs text-gray-400 py-8'>Belum ada data final</p>
                  ) : (
                    detailData.final.map(group => (
                      <div key={group.kategori} className='mb-8'>
                        <h3 className='text-sm font-bold text-gray-800 mb-3 bg-gray-50 px-4 py-2 rounded-lg inline-block border border-gray-100'>Kategori: {group.kategori}</h3>
                        <table className='w-full text-left border-collapse'>
                          <thead>
                            <tr className='text-[10px] font-bold text-gray-400 border-b border-gray-100'>
                              <th className='py-3 px-4 w-16 text-center'>Rank</th>
                              {!isEstafet && <th className='py-3 px-4'>Atlet</th>}
                              <th className='py-3 px-4'>{isEstafet ? 'Tim / Asal Institusi' : 'Asal Institusi'}</th>
                              <th className='py-3 px-4 text-center'>Waktu</th>
                            </tr>
                          </thead>
                          <tbody className='divide-y divide-gray-100'>
                            {(() => {
                            const displayRows = group.rows;
                            
                            return displayRows.slice(0, 3).map(r => {
                              const athleteName = r.nama;
                              return (
                              <tr key={r.id}>
                                <td className='py-3 px-4 text-center'>
                                   {renderMedal(r.rank, false)}
                                </td>
                                {!isEstafet && <td className='py-3 px-4 text-xs font-bold text-gray-800'>{athleteName}</td>}
                                <td className='py-3 px-4 text-[11px] text-gray-500'>
                                  {isEstafet && r.team_name ? (
                                    <div className='flex flex-col'>
                                      <span className='font-bold text-gray-800'>{r.team_name}</span>
                                      <span className='text-[10px] text-gray-500'>{r.institusi}</span>
                                    </div>
                                  ) : (
                                    r.institusi
                                  )}
                                </td>
                                <td className='py-3 px-4 text-center text-xs font-bold text-teal-600 font-mono'>{r.is_disqualified ? 'DSQ' : r.is_sparing ? 'SP' : r.is_dns ? 'DNS' : (r.waktu || '-')}</td>
                                </tr>
                              )
                            })
                          })()}
                          </tbody>
                        </table>
                        {group.rows.length > 3 && (
                          <div className='flex justify-center mt-3'>
                            <button onClick={() => setIsModalFinalOpen(true)} className='text-[10px] font-bold text-[#198182] hover:text-teal-700 bg-teal-50 px-4 py-1.5 rounded-full border border-teal-100 transition-colors'>
                              Selengkapnya
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </>
              )}

                </>
              )}
            </div>
          </div>
          )}
        </div>
      </AdminPageLayout>

      <ConfirmDialog
        open={Boolean(pendingCategoryId)}
        onOpenChange={(open) => {
          if (!open) setPendingCategoryId(null)
        }}
        variant="destructive"
        title="Perubahan Belum Disimpan"
        description="Perubahan waktu atau status pada nomor lomba ini belum disimpan. Buang perubahan dan pindah ke nomor lomba lain?"
        confirmLabel="Buang & Pindah"
        cancelLabel="Tetap Edit"
        onConfirm={() => {
          if (!pendingCategoryId) return
          const nextId = pendingCategoryId
          setPendingCategoryId(null)
          setIsEditing(false)
          setEditTimes({})
          setEditStatuses({})
          setSelectedCategoryId(nextId)
          setSementaraPage(1)
        }}
      />

      <ConfirmDialog
        open={isCurateConfirmOpen}
        onOpenChange={setIsCurateConfirmOpen}
        variant="default"
        title="Setujui Hasil Heat?"
        description="Hasil lomba akan dipublikasikan ke manajer sebagai Hasil Sementara dan masa revisi 30 menit akan dimulai."
        confirmLabel="Ya, Setujui"
        cancelLabel="Batal"
        loading={isApproving}
        onConfirm={handleApproveHeatFromSementara}
      />

      <ConfirmDialog
        open={isFinalizeConfirmOpen}
        onOpenChange={setIsFinalizeConfirmOpen}
        variant="destructive"
        title="Finalisasi Hasil Resmi?"
        description="Finalisasi akan mengunci hasil perlombaan dan langsung memengaruhi peringkat resmi, perolehan medali, serta rekap ekspor. Pastikan tidak ada lagi revisi waktu."
        confirmLabel="Ya, Finalisasi Hasil"
        cancelLabel="Batal"
        loading={isFinalizing}
        onConfirm={handleManualFinalize}
      />

      {/* MODAL HASIL FINAL */}
      {detailData && selectedCategoryMeta && (
        <AppDialog
          open={isModalFinalOpen}
          onOpenChange={(open) => {
            if (!open) setIsModalFinalOpen(false)
          }}
          title={`${selectedCategoryMeta.event_number != null ? `#${selectedCategoryMeta.event_number} — ` : ''}${selectedCategoryMeta.stroke} ${selectedCategoryMeta.distance_meters}m — ${GENDER_LABEL[selectedCategoryMeta.gender]}`}
          description="Hasil Final"
          size="xl"
        >
          <div className="flex flex-col gap-y-3">
            <div className="flex items-center justify-between bg-[#198182] px-4 py-3 rounded-xl">
              <span className="text-[#FDE68A] font-bold text-xs uppercase tracking-wide">Hasil Final Resmi</span>
              <button
                type="button"
                onClick={handleDownloadSinglePdf}
                className="min-h-10 px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white rounded-lg text-xs font-bold inline-flex items-center gap-x-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                title="Unduh PDF per Jenjang"
                aria-label="Unduh PDF per Jenjang"
              >
                <Icon icon="mdi:download" className="text-base" />
                <span>Unduh PDF</span>
              </button>
            </div>

            <div className="max-h-[65vh] overflow-y-auto bg-white custom-scrollbar flex flex-col rounded-xl border border-gray-100">
              {detailData.final.map(group => (
                <div key={group.kategori} className="flex flex-col">
                  {/* Header Jenjang */}
                  <div className="bg-[#E8F8F0] px-6 py-3 border-b border-[#D1E8DD]">
                    <h3 className="text-xs font-bold text-[#198182]">{group.kategori}</h3>
                  </div>

                  <div className="overflow-x-auto">
                    <table className='w-full text-left border-collapse min-w-[520px]'>
                      <thead>
                        <tr className='text-[10px] font-bold text-[#198182] border-b border-gray-100 bg-white'>
                          <th className='py-3 px-6 w-20 text-center'>Rank</th>
                          <th className='py-3 px-6'>Nama Atlet</th>
                          <th className='py-3 px-6 text-center'>Institusi</th>
                          <th className='py-3 px-6 text-center'>Waktu</th>
                        </tr>
                      </thead>
                      <tbody className='divide-y divide-gray-100'>
                        {group.rows.map(r => {
                          const rowBg = r.rank === 1 ? 'bg-[#FFFBEB]' : r.rank === 2 ? 'bg-[#F9FAFB]' : r.rank === 3 ? 'bg-[#FFF7ED]' : 'bg-white';
                          return (
                            <tr key={r.id} className={rowBg}>
                              <td className='py-3 px-6 text-center'>
                                {renderMedal(r.rank, true)}
                              </td>
                              <td className='py-3 px-6 text-[11px] font-bold text-[#198182]'>{r.nama}</td>
                              <td className='py-3 px-6 text-[11px] text-center font-medium text-[#198182]'>{r.institusi}</td>
                              <td className='py-3 px-6 text-center text-[11px] font-bold font-mono text-[#198182]'>{r.is_disqualified ? 'DSQ' : r.is_sparing ? 'SP' : r.is_dns ? 'DNS' : (r.waktu || '-')}</td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </AppDialog>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #d1d5db; }
      `}} />
    </>
  )
}

