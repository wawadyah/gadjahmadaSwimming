'use client'
import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { Icon } from '@iconify/react'
import ModalUnduhHasil from '@/components/hasil-acara/ModalUnduhHasil'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import Image from 'next/image'
import * as XLSX from 'xlsx'

// --- Interfaces ---
interface CategoryItem {
  id: string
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

  useEffect(() => {
    const curatedTime = new Date(curatedAt).getTime();
    const displayEnd = curatedTime + DISPLAY_DURATION_MS;
    const systemEnd  = curatedTime + SYSTEM_DURATION_MS;

    const calculateTime = () => {
      const now = new Date().getTime();

      // Cek apakah 45 menit sudah habis (sistem)
      if (now >= systemEnd) {
        setTimeLeft('00:00');
        if (!isSystemExpired) {
          setIsSystemExpired(true);
          setIsDisplayExpired(true);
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

    if (calculateTime()) return;
    
    const interval = setInterval(() => {
      if (calculateTime()) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, [curatedAt, isSystemExpired, onExpire]);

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
  id: string
  rank: number
  lintasan: number
  nama: string
  kategori: string
  institusi: string
  waktu: string | null
  original_waktu: string | null
  is_disqualified: boolean
  is_sparing: boolean
  is_dns: boolean
}

interface FinalRow {
  id: string
  rank: number
  nama: string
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
  const [activeTab, setActiveTab] = useState<'sementara' | 'final'>('sementara')
  const [stats, setStats] = useState({ menunggu: 0, sementara: 0, final: 0 })
  const [menungguList, setMenungguList] = useState<MenungguKurasiItem[]>([])
  const [terkurasiList, setTerkurasiList] = useState<CategoryItem[]>([])
  
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('Semua Kategori')
  
  const [selectedMenungguId, setSelectedMenungguId] = useState<string | null>(null)
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)

  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 4
  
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
  const [isSavingEdit, setIsSavingEdit] = useState(false)

  // Modal Final state
  const [isModalFinalOpen, setIsModalFinalOpen] = useState(false)

  // Pagination for Sementara Detail
  const [sementaraPage, setSementaraPage] = useState(1)
  const itemsPerSementaraPage = 8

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

      if (result.terkurasi.length > 0 && !selectedCategoryId) {
        const cat = result.terkurasi[0]
        setSelectedCategoryId(cat.id)
        setSementaraPage(1)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoadingMain(false)
    }
  }, [selectedMenungguId, selectedCategoryId])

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
  useEffect(() => {
    async function fetchCategoryDetail() {
      if (!selectedCategoryId) return
      try {
        setIsLoadingDetail(true)
        const res = await fetchWithAuth(`/api/admin/hasil-acara/category/${selectedCategoryId}`, { method: 'GET' })
        if (!res.ok) throw new Error('Gagal memuat detail hasil')
        const result = await res.json()
        setDetailData(result)
      } catch (error) {
        console.error(error)
      } finally {
        setIsLoadingDetail(false)
      }
    }
    fetchCategoryDetail()
  }, [selectedCategoryId, activeTab])

  // --- Actions ---
  const handleDownloadResultExcel = async () => {
    try {
      const res = await fetchWithAuth('/api/admin/hasil-acara/export', { method: 'GET' })
      if (!res.ok) throw new Error('Gagal memuat data ekspor')
      const { data } = await res.json()
      
      if (!data || data.length === 0) {
        alert('Belum ada nomor lomba yang berstatus final.')
        return
      }

      const wb = XLSX.utils.book_new()
      
      // Agregasi Data
      const athletesStats: Record<string, any> = {}
      const instStats: Record<string, any> = {}

      data.forEach((cat: any) => {
        cat.results.forEach((r: any) => {
          let emas = 0, perak = 0, perunggu = 0, poin = 0
          if (r.rank === 1) { emas = 1; poin = 4; }
          else if (r.rank === 2) { perak = 1; poin = 3; }
          else if (r.rank === 3) { perunggu = 1; poin = 1; }

          if (emas === 0 && perak === 0 && perunggu === 0) return; // Hanya hitung peraih medali
          
          if (cat.gender !== 'MIXED') {
            const athKey = `${r.institution_type}_${cat.gender}_${r.athlete_id}`
            if (!athletesStats[athKey]) {
              athletesStats[athKey] = {
                name: r.athlete_name,
                institution: r.institution,
                education_level: r.institution_type,
                gender: cat.gender,
                emas: 0, perak: 0, perunggu: 0, poin: 0
              }
            }
            athletesStats[athKey].emas += emas
            athletesStats[athKey].perak += perak
            athletesStats[athKey].perunggu += perunggu
            athletesStats[athKey].poin += poin
          }

          const instKey = `${r.institution_type}_${r.institution}`
          if (!instStats[instKey]) {
            instStats[instKey] = {
              name: r.institution,
              education_level: r.institution_type,
              emas: 0, perak: 0, perunggu: 0, poin: 0
            }
          }
          instStats[instKey].emas += emas
          instStats[instKey].perak += perak
          instStats[instKey].perunggu += perunggu
          instStats[instKey].poin += poin
        })
      })

      const athList = Object.values(athletesStats)
      const instList = Object.values(instStats)

      const sortFn = (a: any, b: any) => {
        if (b.emas !== a.emas) return b.emas - a.emas;
        if (b.perak !== a.perak) return b.perak - a.perak;
        if (b.perunggu !== a.perunggu) return b.perunggu - a.perunggu;
        return a.name.localeCompare(b.name);
      }

      const sheets = [
        { title: 'Perenang Terbaik SMA Putra', data: athList.filter(x => x.education_level === 'SMA' && x.gender === 'MALE').sort(sortFn), type: 'athlete' },
        { title: 'Perenang Terbaik SMA Putri', data: athList.filter(x => x.education_level === 'SMA' && x.gender === 'FEMALE').sort(sortFn), type: 'athlete' },
        { title: 'Perenang Terbaik Universitas Putra', data: athList.filter(x => (x.education_level === 'PT' || x.education_level === 'PERGURUAN_TINGGI') && x.gender === 'MALE').sort(sortFn), type: 'athlete' },
        { title: 'Perenang Terbaik Universitas Putri', data: athList.filter(x => (x.education_level === 'PT' || x.education_level === 'PERGURUAN_TINGGI') && x.gender === 'FEMALE').sort(sortFn), type: 'athlete' },
        { title: 'Institusi Terbaik SMA', data: instList.filter(x => x.education_level === 'SMA').sort(sortFn), type: 'institution' },
        { title: 'Institusi Terbaik Universitas', data: instList.filter(x => (x.education_level === 'PT' || x.education_level === 'PERGURUAN_TINGGI')).sort(sortFn), type: 'institution' },
      ]

      const wsData: any[][] = []

      sheets.forEach(sheet => {
        wsData.push([sheet.title.toUpperCase()])
        if (sheet.type === 'athlete') {
          wsData.push(['Peringkat', 'Nama Atlet', 'Institusi', 'Medali Emas', 'Silver', 'Perunggu'])
          sheet.data.forEach((r, idx) => {
            wsData.push([idx + 1, r.name, r.institution, r.emas, r.perak, r.perunggu])
          })
        } else {
          wsData.push(['Peringkat', 'Nama Sekolah / Institusi', 'Medali Emas', 'Silver', 'Perunggu'])
          sheet.data.forEach((r, idx) => {
            wsData.push([idx + 1, r.name, r.emas, r.perak, r.perunggu])
          })
        }
        wsData.push([])
        wsData.push([])
      })

      const ws = XLSX.utils.aoa_to_sheet(wsData)
      XLSX.utils.book_append_sheet(wb, ws, "Rekap Klasemen")
      
      XLSX.writeFile(wb, `Rekap_Klasemen_GSC_${new Date().toISOString().split('T')[0]}.xlsx`)
    } catch (e: any) {
      console.error(e)
      alert(`Gagal mengekspor Excel: ${e.message}`)
    }
  }

  const handleDownloadSinglePdf = async () => {
    if (!detailData || !selectedCategoryMeta) return
    try {
      const { jsPDF } = await import('jspdf')
      const autoTable = (await import('jspdf-autotable')).default
      
      const doc = new jsPDF('p', 'mm', 'a4')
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
            r.rank.toString(),
            r.nama,
            r.institusi,
            r.is_disqualified ? 'DSQ' : r.is_sparing ? 'SP' : (r.waktu || '-')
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
    } catch (e) {
      console.error(e)
      alert('Gagal mengekspor PDF Hasil Lomba')
    }
  }

  const handleDownloadAllPdf = async () => {
    try {
      const res = await fetchWithAuth('/api/admin/hasil-acara/export', { method: 'GET' })
      if (!res.ok) throw new Error('Gagal memuat data ekspor')
      const { data } = await res.json()
      
      if (!data || data.length === 0) {
        alert('Belum ada nomor lomba yang berstatus final.')
        return
      }

      const { jsPDF } = await import('jspdf')
      const autoTable = (await import('jspdf-autotable')).default
      
      const doc = new jsPDF('p', 'mm', 'a4')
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
                r.rank.toString(),
                r.athlete_name,
                r.institution,
                r.is_disqualified ? 'DSQ' : r.is_sparing ? 'SP' : (r.finish_time || '-')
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

      doc.save(`Hasil_Keseluruhan_GSC_${new Date().toISOString().split('T')[0]}.pdf`)
    } catch (e: any) {
      console.error(e)
      alert(`Gagal mengekspor PDF Keseluruhan: ${e.message}`)
    }
  }

  const handleApproveHeat = async () => {
    if (!selectedMenungguId) return
    try {
      setIsApproving(true)
      const res = await fetchWithAuth(`/api/admin/hasil-acara/heat/${selectedMenungguId}/approve`, { method: 'POST' })
      if (!res.ok) throw new Error('Gagal menyetujui heat')
      await fetchMainData()
      setSelectedMenungguId(null)
    } catch (e) {
      alert('Gagal menyetujui heat')
    } finally {
      setIsApproving(false)
    }
  }

  // Approve heat from Hasil Sementara view — starts the 15-minute countdown
  const handleApproveHeatFromSementara = async () => {
    if (!selectedCategoryId) return
    try {
      setIsApproving(true)
      const res = await fetchWithAuth(`/api/admin/hasil-acara/category/${selectedCategoryId}/curate`, {
        method: 'PATCH',
        body: JSON.stringify({ action: 'CURATE' })
      })
      if (!res.ok) throw new Error('Gagal menyetujui heat')
      await fetchMainData()
      // Also refresh detail data so curated_at updates
      const res2 = await fetchWithAuth(`/api/admin/hasil-acara/category/${selectedCategoryId}`, { method: 'GET' })
      if (res2.ok) setDetailData(await res2.json())
    } catch (e) {
      alert('Gagal menyetujui heat')
    } finally {
      setIsApproving(false)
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
    setIsSavingEdit(true)
    try {
      const isEstafet = (selectedCategoryMeta?.stroke?.toLowerCase().match(/estafet|4x|4 x/i) || selectedCategoryMeta?.name?.toLowerCase().match(/estafet|4x|4 x/i));
      let finalEditTimes = { ...editTimes };
      let finalEditStatuses = { ...editStatuses };

      if (isEstafet && detailData) {
        const repByLane = new Map<number, string>();
        detailData.sementara.forEach(r => {
           if (!repByLane.has(r.lintasan)) repByLane.set(r.lintasan, r.id);
        });
        
        detailData.sementara.forEach(r => {
           const repId = repByLane.get(r.lintasan);
           if (repId && repId !== r.id) {
              finalEditTimes[r.id] = finalEditTimes[repId];
              finalEditStatuses[r.id] = finalEditStatuses[repId];
           }
        });
      }

      const promises = Object.entries(finalEditTimes).map(([id, time]) => 
        fetchWithAuth(`/api/admin/hasil-acara/result/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ 
            finish_time: time,
            is_disqualified: finalEditStatuses[id] === 'DQ',
            is_sparing: finalEditStatuses[id] === 'SP',
            is_dns: finalEditStatuses[id] === 'DNS'
          })
        })
      )
      await Promise.all(promises)
      
      // Refresh detail
      if (selectedCategoryId) {
        const res = await fetchWithAuth(`/api/admin/hasil-acara/category/${selectedCategoryId}`, { method: 'GET' })
        const result = await res.json()
        setDetailData(result)
      }
      setIsEditing(false)
      setEditTimes({})

      // Setelah simpan, cek apakah waktu 45 menit sudah lewat
      // Jika sudah, auto-finalize karena grace period editing sudah selesai
      if (selectedCategoryMeta?.curated_at && selectedCategoryId) {
        const now = new Date().getTime()
        const curatedTime = new Date(selectedCategoryMeta.curated_at).getTime()
        if ((now - curatedTime) >= SYSTEM_DURATION_MS) {
          await handleAutoFinalize(selectedCategoryId)
        }
      }
    } catch (error) {
      alert('Gagal menyimpan revisi')
    } finally {
      setIsSavingEdit(false)
    }
  }

  // --- UI Parts ---
  const selectedMenunggu = menungguList.find(m => m.id === selectedMenungguId)
  const selectedCategoryMeta = terkurasiList.find(c => c.id === selectedCategoryId)
  const isEstafet = selectedCategoryMeta ? (selectedCategoryMeta.stroke?.toLowerCase().match(/estafet|4x|4 x/i) || selectedCategoryMeta.name?.toLowerCase().match(/estafet|4x|4 x/i)) : false;

  const isRevisiExpired = useMemo(() => {
    if (!selectedCategoryId || !selectedCategoryMeta) return false
    if (selectedCategoryMeta.is_final) return true
    if (!selectedCategoryMeta.curated_at) return false
    if (expiredFlags[selectedCategoryId]) return true
    
    const now = new Date().getTime()
    const curatedTime = new Date(selectedCategoryMeta.curated_at).getTime()
    return (now - curatedTime) >= SYSTEM_DURATION_MS
  }, [selectedCategoryId, selectedCategoryMeta, expiredFlags])

  const renderMedal = (rank: number, inModal: boolean = false) => {
    if (rank === 1) return <span className="font-bold text-[#C98C07]">1</span>;
    if (rank === 2) return <span className="font-bold text-[#A5A5A5]">2</span>;
    if (rank === 3) return <span className="font-bold text-[#AD8A56]">3</span>;
    return <span className="text-gray-500 font-bold">{rank}</span>;
  }

  const currentList = terkurasiList.filter(item => {
    const categoryName = `${item.distance_meters}m ${item.stroke} ${GENDER_LABEL[item.gender]}`.toLowerCase();
    const searchMatch = categoryName.includes(searchQuery.toLowerCase());
    
    let filterMatch = true;
    if (categoryFilter !== 'Semua Kategori') {
      filterMatch = item.stroke.toLowerCase() === categoryFilter.toLowerCase() || GENDER_LABEL[item.gender].toLowerCase() === categoryFilter.toLowerCase();
    }
    
    return searchMatch && filterMatch;
  }).sort((a, b) => {
    const getPriority = (it: CategoryItem) => {
      if (it.has_result && !it.curated_at && !it.is_final) return 0; // Menunggu Persetujuan
      if (it.curated_at && !it.is_final) return 1; // Sedang Revisi
      if (it.is_final) return 2; // Sudah Selesai
      return 3; // Belum Dimulai
    };
    return getPriority(a) - getPriority(b);
  });
  const totalItems = currentList.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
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
      {/* Navbar space assuming it's handled outside or sticky */}
      <div className='w-full min-h-screen bg-gray-50 flex flex-col px-4 md:pl-[290px] md:pr-8 py-6 md:py-8'>
        {/* Title */}
        <div className='mb-6'>
          <h1 className='text-3xl font-extrabold text-[#198182] drop-shadow-sm'>Hasil Acara</h1>
          <p className='text-gray-500 mt-1'>Kelola persetujuan hasil waktu dan lihat heat yang telah terkurasi.</p>
        </div>

        {/* Stats Cards */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-start'>
          <div className='w-full drop-shadow-gsc bg-white rounded-2xl p-5 border border-gray-100 flex flex-col justify-between min-h-[160px]'>
            <div className='flex items-center gap-4 mb-4'>
              <div className='w-[45px] h-[45px] bg-[#FFF9E6] rounded-full flex items-center justify-center text-[#F39C12] text-2xl'>
                <Icon icon="mdi:alert" />
              </div>
              <div>
                <h2 className='text-[28px] font-bold text-[#198182] leading-none'>{stats.menunggu}</h2>
                <p className='text-xs font-semibold text-[#198182] mt-1'>Heat Menunggu Kurasi</p>
              </div>
            </div>
            <div className='bg-[#FFF9E6]/50 rounded-lg px-3 py-2'>
              <span className='text-[10px] font-medium text-gray-600 leading-tight block'>Belum diverifikasi admin, perlu segera ditinjau!</span>
            </div>
          </div>
          
          <div className='w-full drop-shadow-gsc bg-white rounded-2xl p-5 border border-gray-100 flex flex-col justify-between min-h-[160px]'>
            <div className='flex items-center gap-4 mb-4'>
              <div className='w-[45px] h-[45px] bg-[#E0FFFF] rounded-full flex items-center justify-center text-[#198182] text-2xl'>
                <Icon icon="mdi:swim" />
              </div>
              <div>
                <h2 className='text-[28px] font-bold text-[#198182] leading-none'>{stats.sementara}</h2>
                <p className='text-xs font-semibold text-[#198182] mt-1'>Heat Telah Terkurasi</p>
              </div>
            </div>
            <div className='bg-[#E6F3F3] rounded-lg px-3 py-2'>
              <span className='text-[10px] font-medium text-gray-600 leading-tight block'>Hasil heat siap masuk ke hasil sementara</span>
            </div>
          </div>
          
          <div className='w-full drop-shadow-gsc bg-white rounded-2xl p-5 border border-gray-100 flex flex-col justify-between min-h-[160px]'>
            <div className='flex items-center gap-4 mb-4'>
              <div className='w-[45px] h-[45px] bg-[#E8F8F0] rounded-full flex items-center justify-center text-[#2ECC71] text-2xl'>
                <Icon icon="mdi:trophy" />
              </div>
              <div>
                <h2 className='text-[28px] font-bold text-[#198182] leading-none'>{stats.final}</h2>
                <p className='text-xs font-semibold text-[#198182] mt-1'>Nomor Lomba Selesai</p>
              </div>
            </div>
            <div className='bg-[#E8F8F0]/50 rounded-lg px-3 py-2'>
              <span className='text-[10px] font-medium text-gray-600 leading-tight block'>Hasil final telah dipublikasikan</span>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className='bg-white rounded-2xl drop-shadow-gsc border border-gray-100 p-6 flex flex-col gap-y-4 flex-1'>
          {/* Tabs */}
          <div className='flex items-center gap-x-6 border-b border-gray-200'>
            <button onClick={() => { setActiveTab('sementara'); setCurrentPage(1); }} className={`text-[15px] font-bold pb-3 border-b-[3px] ${activeTab === 'sementara' ? 'text-[#198182] border-[#198182]' : 'text-gray-400 border-transparent hover:text-gray-600'}`}>Hasil Sementara</button>
            <button onClick={() => { setActiveTab('final'); setCurrentPage(1); }} className={`text-[15px] font-bold pb-3 border-b-[3px] ${activeTab === 'final' ? 'text-[#198182] border-[#198182]' : 'text-gray-400 border-transparent hover:text-gray-600'}`}>Hasil Final</button>
          </div>

          <div className='flex gap-x-6 items-start h-full'>
            {/* Left Column: List */}
            <div className='w-[350px] flex-shrink-0 flex flex-col h-full'>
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
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className='w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#198182]'
                  />
                </div>
                <div className='relative w-[130px]'>
                  <select 
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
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
                {paginatedList.length === 0 ? <p className='text-xs text-gray-400'>Kosong</p> :
                  paginatedList.map(item => {
                    const id = item.id;
                    const isSelected = selectedCategoryId === id;
                    const it = item as any; // Cast for generic access
                    return (
                      <button key={id} onClick={() => setSelectedCategoryId(id as string)} className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-4 ${isSelected ? 'bg-[#F4FAFA] border-[#198182]' : 'bg-gray-50/50 border-gray-100 hover:border-gray-200'}`}>
                         <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0 ${isSelected ? 'bg-[#E0FFFF] text-[#198182]' : 'bg-gray-200 text-gray-400'}`}>
                           <Icon icon="mdi:account-group" />
                         </div>
                         <div className='flex flex-col gap-y-1 flex-1'>
                           <span className={`text-[12px] font-bold ${isSelected ? 'text-gray-900' : 'text-gray-900'}`}>
                             {it.distance_meters}m {it.stroke} {GENDER_LABEL[it.gender]}
                           </span>
                           <span className='text-[10px] text-gray-500'>
                             Wasit {it.wasit || '003'}
                           </span>
                         </div>
                         <div className='flex flex-col items-end gap-y-2 ml-auto'>
                           {it.is_final ? (
                             <span className='text-[8px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-600'>Sudah Selesai</span>
                           ) : it.curated_at ? (
                             <span className='text-[8px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-600'>Sedang Revisi</span>
                           ) : it.has_result ? (
                             <span className='text-[8px] font-bold px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700'>Menunggu Persetujuan</span>
                           ) : (
                             <span className='text-[8px] font-bold px-2 py-0.5 rounded-full bg-gray-200 text-gray-500'>Belum Dimulai</span>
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
                <div className='mt-auto pt-4 pb-2 flex items-center justify-between border-t border-gray-100'>
                  <span className='text-[10px] text-gray-500 font-medium'>Menampilkan {startIndex + 1}-{endIndex} dari {totalItems} data</span>
                  <div className='flex items-center gap-x-2'>
                    <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className='text-gray-400 hover:text-teal-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors'><Icon icon="mdi:chevron-left" className="text-xl" /></button>
                    <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className='text-gray-400 hover:text-teal-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors'><Icon icon="mdi:chevron-right" className="text-xl" /></button>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Detail */}
            <div className='flex-1 border border-gray-100 rounded-xl bg-white shadow-sm flex flex-col p-6 min-h-[400px]'>


              {/* Hasil Sementara Detail */}
              {activeTab === 'sementara' && selectedCategoryMeta && detailData && (
                <>
                  <div className='bg-white rounded-2xl drop-shadow-gsc border border-gray-100 p-6 flex flex-col flex-1'>
                    <div className='flex items-center justify-between mb-6'>
                      <div className='flex items-center gap-x-3'>
                        <div className='w-12 h-12 bg-teal-50 rounded-full flex items-center justify-center text-teal-600 text-2xl'>
                          <Icon icon="mdi:swim" />
                        </div>
                        <div>
                          <h2 className='text-lg font-bold text-gray-800'>{selectedCategoryMeta.stroke} {selectedCategoryMeta.distance_meters}m {GENDER_LABEL[selectedCategoryMeta.gender]}</h2>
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

                    <div className='border border-gray-200 rounded-lg overflow-hidden'>
                      <table className='w-full text-left border-collapse'>
                        <thead>
                          <tr className='text-xs font-bold text-gray-800 bg-gray-100 border-b border-gray-200'>
                            <th className='py-3 px-4 w-16 text-center'>Rank</th>
                            {!isEstafet && <th className='py-3 px-4'>Atlet</th>}
                            <th className='py-3 px-4 border-r border-gray-200'>Asal Institusi</th>
                            <th className='py-3 px-4 border-r border-gray-200'>Jenjang</th>
                            <th className='py-3 px-4 text-center border-r border-gray-200'>Posisi</th>
                            <th className='py-3 px-4 text-center'>Waktu</th>
                          </tr>
                        </thead>
                        <tbody className='divide-y divide-gray-200'>
                          {(() => {
                            const isEstafet = (selectedCategoryMeta?.stroke?.toLowerCase().match(/estafet|4x|4 x/i) || selectedCategoryMeta?.name?.toLowerCase().match(/estafet|4x|4 x/i));
                            let displayRows = detailData.sementara;
                            if (isEstafet) {
                               const uniqueLanes = new Map();
                               displayRows.forEach(r => {
                                  if (!uniqueLanes.has(r.lintasan)) uniqueLanes.set(r.lintasan, r);
                               });
                               displayRows = Array.from(uniqueLanes.values());
                               const counts = new Map();
                               displayRows.forEach(r => counts.set(r.institusi, (counts.get(r.institusi) || 0) + 1));
                               const currCounts = new Map();
                               displayRows.forEach(r => {
                                  if ((counts.get(r.institusi) || 0) > 1) {
                                     const idx = (currCounts.get(r.institusi) || 0) + 1;
                                     currCounts.set(r.institusi, idx);
                                     (r as any)._teamName = `${r.institusi} TIM-${idx}`;
                                  } else {
                                     (r as any)._teamName = r.institusi;
                                  }
                               });
                            }
                            return displayRows.slice((sementaraPage - 1) * itemsPerSementaraPage, sementaraPage * itemsPerSementaraPage).map((r, i) => {
                              const athleteName = (r as any)._teamName ? (r as any)._teamName : r.nama;
                              return (
                              <tr key={r.id} className='bg-white'>
                                <td className='py-3 px-4 text-center'>
                                   {renderMedal(r.rank, false)}
                                </td>
                                {!isEstafet && <td className='py-3 px-4 text-xs font-bold text-gray-800'>{athleteName}</td>}
                              <td className='py-3 px-4 text-[11px] text-gray-600 border-r border-gray-200'>{r.institusi}</td>
                              <td className='py-3 px-4 text-[11px] text-gray-600 border-r border-gray-200'>{r.kategori}</td>
                              <td className='py-3 px-4 text-center text-xs font-bold text-gray-800 border-r border-gray-200'>{r.lintasan}</td>
                              <td className='py-3 px-4 text-center'>
                                <div className='flex items-center justify-center gap-x-2 relative group'>
                                  {isEditing ? (
                                    <>
                                      <input 
                                        value={editTimes[r.id] ?? (r.waktu || '')}
                                        onChange={e => handleEditTimeChange(r.id, e.target.value)}
                                        className='w-20 px-2 py-1 text-xs border rounded font-mono text-center focus:outline-none focus:border-teal-500'
                                      />
                                      <select
                                        value={editStatuses[r.id] || 'No'}
                                        onChange={(e) => setEditStatuses(prev => ({ ...prev, [r.id]: e.target.value }))}
                                        className={`w-14 text-[10px] font-bold px-1 py-1 border rounded focus:outline-none transition-colors ${(editStatuses[r.id] === 'DQ' || editStatuses[r.id] === 'SP' || editStatuses[r.id] === 'DNS') ? 'border-red-400 text-red-600' : 'border-gray-200 text-gray-500'}`}
                                      >
                                        <option value="No">No</option>
                                        <option value="DQ">DQ</option>
                                        <option value="SP">SP</option>
                                        <option value="DNS">DNS</option>
                                      </select>
                                    </>
                                  ) : (
                                    <>
                                      <span className='text-xs font-bold text-teal-600 font-mono'>{r.waktu}</span>
                                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${r.is_disqualified ? 'border-red-400 text-red-600' : r.is_sparing ? 'border-orange-400 text-orange-600' : r.is_dns ? 'border-gray-400 text-gray-600' : 'border-gray-300 text-gray-500'}`}>
                                        {r.is_disqualified ? 'DQ' : r.is_sparing ? 'SP' : r.is_dns ? 'DNS' : 'No'}
                                      </span>
                                    </>
                                  )}
                                  
                                  {!isEditing && <Icon icon="mdi:pencil" className='text-gray-400 text-xs' />}
                                </div>
                              </td>
                            </tr>
                            )
                          })
                        })()}
                        </tbody>
                      </table>
                    </div>
                    
                    {(!isRevisiExpired || isEditing) && (
                      <div className='flex justify-end gap-x-3 mt-6'>
                        {!selectedCategoryMeta.curated_at && detailData.sementara.length > 0 && (
                          <button 
                            onClick={handleApproveHeatFromSementara}
                            disabled={isApproving}
                            className='flex items-center gap-x-2 bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors'
                          >
                            {isApproving ? 'Menyetujui...' : 'Setujui Hasil Heat'}
                            <Icon icon="mdi:check-circle" />
                          </button>
                        )}
                        
                        {selectedCategoryMeta.curated_at && (
                          <button 
                            onClick={handleSaveEdits} 
                            disabled={!isEditing || isSavingEdit} 
                            className={`flex items-center gap-x-2 border border-gray-200 text-xs font-bold px-4 py-2 rounded-lg transition-colors ${isEditing ? 'bg-gray-100 hover:bg-gray-200 text-gray-800' : 'bg-gray-50 text-gray-400 cursor-not-allowed'}`}
                          >
                            {isSavingEdit ? 'Menyimpan...' : 'Simpan Hasil Perubahan'}
                            <Icon icon="mdi:content-save-outline" />
                          </button>
                        )}
                        
                        <button 
                          onClick={() => {
                            if (!isEditing) {
                              const initTimes: Record<string, string> = {}
                              const initStatuses: Record<string, string> = {}
                              detailData.sementara.forEach(x => { 
                                if(x.waktu) initTimes[x.id] = x.waktu 
                                initStatuses[x.id] = x.is_disqualified ? 'DQ' : (x.is_sparing ? 'SP' : 'No')
                              })
                              setEditTimes(initTimes)
                              setEditStatuses(initStatuses)
                            }
                            setIsEditing(!isEditing)
                          }} 
                          disabled={!selectedCategoryMeta.curated_at || detailData.sementara.length === 0}
                          className={`flex items-center gap-x-2 text-xs font-bold px-4 py-2 rounded-lg transition-colors ${
                            !selectedCategoryMeta.curated_at || detailData.sementara.length === 0
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-[#198182] hover:bg-[#14696a] text-white'
                          }`}
                        >
                          {isEditing ? 'Batal Revisi' : 'Revisi Hasil Waktu'}
                          <Icon icon={isEditing ? "mdi:close" : "mdi:arrow-right"} />
                        </button>
                      </div>
                    )}

                    {/* Pagination Arrows for Sementara */}
                    <div className='flex justify-end gap-x-2 mt-4 text-[#198182]'>
                      <button 
                        onClick={() => setSementaraPage(p => Math.max(1, p - 1))} 
                        disabled={sementaraPage === 1} 
                        className='disabled:opacity-30 disabled:cursor-not-allowed hover:text-[#124747] transition-colors'>
                        <Icon icon="mdi:chevron-left" className='text-xl' />
                      </button>
                      <button 
                        onClick={() => setSementaraPage(p => Math.min(Math.ceil(detailData.sementara.length / itemsPerSementaraPage), p + 1))} 
                        disabled={sementaraPage >= Math.ceil(detailData.sementara.length / itemsPerSementaraPage)} 
                        className='disabled:opacity-30 disabled:cursor-not-allowed hover:text-[#124747] transition-colors'>
                        <Icon icon="mdi:chevron-right" className='text-xl' />
                      </button>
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
                         <h2 className='text-lg font-bold text-gray-900'>{selectedCategoryMeta.distance_meters}m {selectedCategoryMeta.stroke} {GENDER_LABEL[selectedCategoryMeta.gender]}</h2>
                         <p className='text-xs text-gray-500'>Hasil akhir perlombaan</p>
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
                              <th className='py-3 px-4'>Asal Institusi</th>
                              <th className='py-3 px-4 text-center'>Waktu</th>
                            </tr>
                          </thead>
                          <tbody className='divide-y divide-gray-100'>
                            {(() => {
                            const isEstafet = (selectedCategoryMeta?.stroke?.toLowerCase().match(/estafet|4x|4 x/i) || selectedCategoryMeta?.name?.toLowerCase().match(/estafet|4x|4 x/i));
                            let displayRows = group.rows;
                            if (isEstafet) {
                               const uniqueLanes = new Map();
                               displayRows.forEach(r => {
                                  if (!uniqueLanes.has(r.waktu + '-' + r.institusi)) uniqueLanes.set(r.waktu + '-' + r.institusi, r);
                               });
                               displayRows = Array.from(uniqueLanes.values());
                               const counts = new Map();
                               displayRows.forEach(r => counts.set(r.institusi, (counts.get(r.institusi) || 0) + 1));
                               const currCounts = new Map();
                               displayRows.forEach(r => {
                                  if ((counts.get(r.institusi) || 0) > 1) {
                                     const idx = (currCounts.get(r.institusi) || 0) + 1;
                                     currCounts.set(r.institusi, idx);
                                     (r as any)._teamName = `${r.institusi} TIM-${idx}`;
                                  } else {
                                     (r as any)._teamName = r.institusi;
                                  }
                               });
                            }
                            return displayRows.slice(0, 3).map(r => {
                              const athleteName = (r as any)._teamName ? (r as any)._teamName : r.nama;
                              return (
                              <tr key={r.id}>
                                <td className='py-3 px-4 text-center'>
                                   {renderMedal(r.rank, false)}
                                </td>
                                {!isEstafet && <td className='py-3 px-4 text-xs font-bold text-gray-800'>{athleteName}</td>}
                                <td className='py-3 px-4 text-[11px] text-gray-500'>{r.institusi}</td>
                                <td className='py-3 px-4 text-center text-xs font-bold text-teal-600 font-mono'>{r.is_disqualified ? 'DSQ' : r.is_sparing ? 'SP' : r.waktu}</td>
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

            </div>
          </div>
        </div>
      </div>

      {/* MODAL HASIL FINAL */}
      {isModalFinalOpen && detailData && selectedCategoryMeta && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-3xl flex flex-col max-h-[85vh]">
            
            {/* Close Button Outside */}
            <button onClick={() => setIsModalFinalOpen(false)} className="absolute -top-10 -right-6 text-white hover:text-gray-300 transition-colors">
              <Icon icon="mdi:close-thick" className="text-4xl" />
            </button>

            <div className="bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col w-full h-full">
              {/* Modal Header */}
              <div className="bg-[#198182] px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-x-2">
                  <h2 className="text-white font-bold text-base">{selectedCategoryMeta.stroke} {selectedCategoryMeta.distance_meters}m</h2>
                  <span className="text-white/90 text-sm font-medium">{GENDER_LABEL[selectedCategoryMeta.gender]}</span>
                </div>
                <div className="flex items-center gap-x-4">
                  <span className="text-[#F39C12] font-bold text-sm">Hasil Final</span>
                  <button onClick={handleDownloadSinglePdf} className="bg-white/20 hover:bg-white/30 text-white rounded-full p-1.5 transition-colors" title="Unduh PDF per Jenjang">
                    <Icon icon="mdi:download" className="text-xl" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto bg-white custom-scrollbar flex flex-col">
                {detailData.final.map(group => (
                  <div key={group.kategori} className="flex flex-col">
                    {/* Header Jenjang */}
                    <div className="bg-[#E8F8F0] px-6 py-3 border-b border-[#D1E8DD]">
                      <h3 className="text-xs font-bold text-[#198182]">{group.kategori}</h3>
                    </div>
                    
                    <table className='w-full text-left border-collapse'>
                      <thead>
                        <tr className='text-[10px] font-bold text-[#198182] border-b border-gray-100 bg-white'>
                          <th className='py-3 px-6 w-20 text-center'>Rank</th>
                          <th className='py-3 px-6'>Nama Atlet</th>
                          <th className='py-3 px-6 text-center'>Institusi</th>
                          <th className='py-3 px-6 text-center'>Waktu</th>
                        </tr>
                      </thead>
                      <tbody className='divide-y divide-gray-100'>
                        {(() => {
                            const isEstafet = (selectedCategoryMeta?.stroke?.toLowerCase().match(/estafet|4x|4 x/i) || selectedCategoryMeta?.name?.toLowerCase().match(/estafet|4x|4 x/i));
                            let displayRows = group.rows;
                            if (isEstafet) {
                               const uniqueLanes = new Map();
                               displayRows.forEach(r => {
                                  if (!uniqueLanes.has(r.waktu + '-' + r.institusi)) uniqueLanes.set(r.waktu + '-' + r.institusi, r);
                               });
                               displayRows = Array.from(uniqueLanes.values());
                               const counts = new Map();
                               displayRows.forEach(r => counts.set(r.institusi, (counts.get(r.institusi) || 0) + 1));
                               const currCounts = new Map();
                               displayRows.forEach(r => {
                                  if ((counts.get(r.institusi) || 0) > 1) {
                                     const idx = (currCounts.get(r.institusi) || 0) + 1;
                                     currCounts.set(r.institusi, idx);
                                     (r as any)._teamName = `${r.institusi} TIM-${idx}`;
                                  } else {
                                     (r as any)._teamName = r.institusi;
                                  }
                               });
                            }
                            return displayRows.map(r => {
                              const isTop3 = r.rank <= 3;
                              const athleteName = (r as any)._teamName ? (r as any)._teamName : r.nama;
                              return (
                              <tr key={r.id} className={isTop3 ? 'bg-[#FEF6E8]' : 'bg-white'}>
                                <td className='py-3 px-6 text-center'>
                                   {renderMedal(r.rank, true)}
                                </td>
                                <td className={`py-3 px-6 text-[11px] font-bold ${isTop3 ? 'text-[#B45309]' : 'text-[#198182]'}`}>{athleteName}</td>
                              <td className={`py-3 px-6 text-[11px] text-center font-medium ${isTop3 ? 'text-[#B45309]' : 'text-[#198182]'}`}>{r.institusi}</td>
                              <td className={`py-3 px-6 text-center text-[11px] font-bold font-mono ${isTop3 ? 'text-[#B45309]' : 'text-[#198182]'}`}>{r.is_disqualified ? 'DSQ' : r.is_sparing ? 'SP' : r.waktu}</td>
                              </tr>
                            )
                          })
                        })()}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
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

