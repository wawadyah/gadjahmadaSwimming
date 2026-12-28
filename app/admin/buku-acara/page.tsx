'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { getCategoryNumber } from '@/lib/sortRundown'
import { normalizeInstitutionName } from '@/lib/formatInstitution'
import { toTitleCase } from '@/lib/formatName'
import { formatSeedTime } from '@/lib/formatTime'
import ModalApprovalBukuAcara from '@/components/admin/ModalApprovalBukuAcara'
import { ConfirmDialog, AppDialog } from '@/components/ui/overlays'
import { HoldToConfirmButton } from '@/components/ui/interaction'
import { TableSkeleton, Skeleton, ProgressIndicator } from '@/components/ui/loading'
import {
  AdminPageLayout,
  AdminPageHeader,
  AdminPagination,
} from '@/components/admin/ui'
import { notify } from '@/lib/toast'
import jsPDF from 'jspdf' // Menggunakan huruf kecil 'jspdf' agar tidak error module ts(2306)
import autoTable from 'jspdf-autotable'
import { prependCoverPage } from '@/lib/pdfCover'

type PageState = 'dibuka' | 'ditutup' | 'generated'

interface CategoryBukuAcara {
  id: string
  name: string
  stroke: string
  distance_meters: number
  gender: string
  is_curated: boolean   // Status verifikasi
  _count: {
    registrations: number
    race_heats: number
  }
}

interface Pagination {
  page: number
  limit: number
  totalItems: number
  totalPages: number
}

export default function AdminBukuAcaraPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedLomba, setSelectedLomba] = useState<any>(null)
  const [categories, setCategories] = useState<CategoryBukuAcara[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isExporting, setIsExporting] = useState(false) 
  const [isPublishing, setIsPublishing] = useState(false)
  const [isRegenerateConfirmOpen, setIsRegenerateConfirmOpen] = useState(false)
  const [isPublishConfirmOpen, setIsPublishConfirmOpen] = useState(false)
  const [stats, setStats] = useState({ total_atlet: 0, total_heats: 0, total_kategori: 0 })

  const [mounted, setMounted] = useState(false)
  const [now, setNow] = useState(0)
  const [deadlineTime, setDeadlineTime] = useState(new Date("2026-08-20T23:59:59+07:00").getTime())
  const [displayDeadline, setDisplayDeadline] = useState("20 Agustus 2026, 23:59")

  useEffect(() => {
    setMounted(true)
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetchWithAuth(`/api/event-config?_t=${Date.now()}`, { method: 'GET', cache: 'no-store' })
        if (res.ok) {
          const result = await res.json()
          const dl = new Date(result.data.registration_close)
          setDeadlineTime(dl.getTime())
          
          // Format ke dalam bahasa Indonesia (contoh: 20 Agustus 2026, 23:59)
          const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }
          setDisplayDeadline(dl.toLocaleDateString('id-ID', options).replace(' pukul', ','))
        }
      } catch (err) {
        console.error('Gagal fetch event config:', err)
      }
    }
    fetchConfig()
  }, [])
  const diff = deadlineTime - now
  const isClosed = diff <= 0
  
  const days = Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)))
  const hours = Math.max(0, Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)))
  const minutes = Math.max(0, Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)))

  const isGenerated = categories.some(cat => (cat._count?.race_heats || 0) > 0)
  const derivedPageState: PageState = isGenerated ? 'generated' : (isClosed ? 'ditutup' : 'dibuka')

  const [isAllApproved, setIsAllApproved] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [pagination, setPagination] = useState<Pagination>({
    page: 1, limit: 5, totalItems: 0, totalPages: 1,
  })

  // Filter states
  const [filterGaya, setFilterGaya] = useState('')
  const [filterNomor, setFilterNomor] = useState('')
  const [filterGender, setFilterGender] = useState('')

  const fetchBukuAcaraData = useCallback(async (page = 1) => {
    try {
      setIsLoading(true)
      const res = await fetchWithAuth(
        `/api/admin/buku-acara?page=${page}&gaya=${encodeURIComponent(filterGaya)}&nomor=${encodeURIComponent(filterNomor)}&gender=${encodeURIComponent(filterGender)}`,
        { method: 'GET' }
      )
      if (res.ok) {
        const result = await res.json()
        setCategories(result.data || [])
        setIsAllApproved(result.all_approved || false)
        if (result.stats) setStats(result.stats)
        if (result.pagination) setPagination(result.pagination)
      }
    } catch (error) {
      console.error('Gagal memuat data buku acara:', error)
    } finally {
      setIsLoading(false)
    }
  }, [filterGaya, filterNomor, filterGender])

  useEffect(() => {
    fetchBukuAcaraData(currentPage)
  }, [fetchBukuAcaraData, currentPage])

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleGenerateBukuAcara = async () => {
    if (isLoading) return
    try {
      setIsLoading(true)
      const res = await fetchWithAuth('/api/admin/buku-acara/generate', { method: 'POST' })
      if (res.ok) {
        notify.success('Buku acara sukses di-generate!')
        await fetchBukuAcaraData(1)
      } else {
        const err = await res.json().catch(() => ({}))
        const message = err.message || 'Gagal membuat buku acara.'
        notify.error(message)
        throw new Error(message)
      }
    } catch (error) {
      console.error(error)
      if (!(error instanceof Error && error.message !== 'Failed to fetch')) {
        notify.error('Terjadi kesalahan saat membuat buku acara.')
      }
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const handleApproveClick = (lomba: CategoryBukuAcara) => {
    const catNum = getCategoryNumber(lomba.distance_meters, lomba.stroke, lomba.gender)
    setSelectedLomba({
      id: lomba.id,
      nomor: `#${catNum} — ${lomba.distance_meters}m ${lomba.stroke}`,
      kategoriGender: lomba.gender === 'MALE' ? 'Putra' : lomba.gender === 'FEMALE' ? 'Putri' : 'Campuran',
      isCurated: lomba.is_curated,
    })
    setIsModalOpen(true)
  }

  const handleAfterApproved = (id: string) => {
  setCategories(prev =>
    prev.map(cat =>
      cat.id === id ? { ...cat, is_curated: true } : cat
    )
  )
}

  const handlePublish = async () => {
    if (!isAllApproved || isPublishing) return
    try {
      setIsPublishing(true)
      const res = await fetchWithAuth('/api/admin/buku-acara/publish', { method: 'POST' })
      if (res.ok) {
        notify.success('Buku acara berhasil dipublikasikan ke manajer!')
        setIsPublishConfirmOpen(false)
        await fetchBukuAcaraData(currentPage)
      } else {
        const err = await res.json().catch(() => ({}))
        notify.error(err.message || 'Gagal mempublikasikan buku acara.')
      }
    } catch {
      notify.error('Terjadi kesalahan saat mempublikasikan buku acara.')
    } finally {
      setIsPublishing(false)
    }
  }

  // ─── FUNGSI EKSPOR DATA PDF (HANYA YANG TERVERIFIKASI & AMAN DARI CRASH 404) ───
  const downloadAllBukuAcaraPdf = async () => {
    try {
      setIsExporting(true)
      
      // Ambil seluruh data nomor lomba tanpa batasan pagination halaman agar terangkut semua
      const resCat = await fetchWithAuth(`/api/admin/buku-acara?page=1&limit=100`, { method: 'GET' })
      if (!resCat.ok) throw new Error("Gagal mengambil master data perlombaan")
      const resCatJson = await resCat.json()
      const allCategories: CategoryBukuAcara[] = resCatJson.data || []

      // FILTER NYATA: Hanya proses data yang is_curated === true (Terverifikasi)
      const verifiedCategories = allCategories.filter(cat => cat.is_curated === true)

      if (verifiedCategories.length === 0) {
        notify.warning('Tidak ada nomor lomba yang telah terverifikasi untuk diekspor saat ini.')
        return
      }

      const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' })
      await prependCoverPage(doc, 'buku-acara')
      let currentY = 20

      // Desain Header Dokumen PDF
      doc.setFont("helvetica", "bold").setFontSize(16).setTextColor(25, 129, 130)
      doc.text("Buku Acara Gadjah Mada Swimming Competition 2026", 14, currentY)
      doc.setFontSize(10).setFont("helvetica", "normal").setTextColor(100)
      doc.text(`Tanggal Ekspor: ${new Date().toLocaleDateString('id-ID')}`, 14, currentY + 7)
      
      currentY = 35
      let validTablesCount = 0

      // Iterasi data kategori terverifikasi
      for (const cat of verifiedCategories) {
        try {
          const resDetail = await fetchWithAuth(`/api/admin/buku-acara/category/${cat.id}`, { method: 'GET' })
          
          // Jika backend melempar 404 atau error lainnya, lewati item ini (mencegah aplikasi crash)
          if (!resDetail.ok) {
            console.warn(`Detail nomor lomba dengan ID ${cat.id} tidak ditemukan (404) atau error.`);
            continue
          }

          const detailJson = await resDetail.json()
          const rawHeats = detailJson.data || []
          if (rawHeats.length === 0) continue

          if (currentY > 230) { 
            doc.addPage()
            currentY = 20 
          }

          // Judul Sub-Bab Perlombaan
          doc.setFont("helvetica", "bold").setFontSize(12).setTextColor(25, 129, 130)
          const genderLabel = cat.gender === 'MALE' ? 'Putra' : cat.gender === 'FEMALE' ? 'Putri' : 'Campuran'
          const catNum = getCategoryNumber(cat.distance_meters, cat.stroke, cat.gender)
          doc.text(`#${catNum} - ${cat.distance_meters}m ${cat.stroke} (${genderLabel})`, 14, currentY)
          currentY += 5

          const heats = rawHeats.map((heat: any) => ({
            num: heat.heat_number,
            results: [...(heat.results || [])].sort((a, b) => a.lane_number - b.lane_number)
          }))

          const teamNamesMap = new Map<string, string>();
          const allTeams: { institution: string, lane: number, heatNum: number }[] = [];
          
          heats.forEach((h: any) => {
            const grouped = new Map<number, any[]>();
            h.results.forEach((r: any) => {
              if (!grouped.has(r.lane_number)) grouped.set(r.lane_number, []);
              grouped.get(r.lane_number)!.push(r);
            });
            
            grouped.forEach((members, lane) => {
              if (members.length > 1) {
                allTeams.push({
                  institution: normalizeInstitutionName(members[0].institution),
                  lane,
                  heatNum: h.num
                });
              }
            });
          });
          
          allTeams.sort((a, b) => {
            if (a.heatNum !== b.heatNum) return a.heatNum - b.heatNum;
            return a.lane - b.lane;
          });
          
          const counts = new Map<string, number>();
          allTeams.forEach(team => {
            counts.set(team.institution, (counts.get(team.institution) || 0) + 1);
          });
          
          const currentCounts = new Map<string, number>();
          allTeams.forEach(team => {
            const total = counts.get(team.institution) || 0;
            if (total > 1) {
              const idx = (currentCounts.get(team.institution) || 0) + 1;
              currentCounts.set(team.institution, idx);
              teamNamesMap.set(`${team.heatNum}-${team.lane}`, `${team.institution} TIM-${idx}`);
            } else {
              teamNamesMap.set(`${team.heatNum}-${team.lane}`, team.institution);
            }
          });

          heats.forEach((h: any) => {
            const isRelay =
              h.results.some((r: any) => Boolean(r.team_name) || (Array.isArray(r.relay_members) && r.relay_members.length > 0)) ||
              h.results.some((row: any, i: number, arr: any[]) => arr.indexOf(arr.find((r: any) => r.lane_number === row.lane_number)!) !== i);

            if (isRelay) {
              const grouped = new Map<number, any[]>();
              h.results.forEach((r: any) => {
                if (!grouped.has(r.lane_number)) grouped.set(r.lane_number, []);
                grouped.get(r.lane_number)!.push(r);
              });
              
              const relayBody: any[] = [];
              Array.from(grouped.entries()).forEach(([lane, members]) => {
                const namedTeam = members.find((m: any) => Boolean(m.team_name));
                const defaultTeamName = `${normalizeInstitutionName(members[0]?.institution)} - Tim ${lane}`;
                const teamName = namedTeam?.team_name || teamNamesMap.get(`${h.num}-${lane}`) || defaultTeamName;
                
                relayBody.push([
                  { content: teamName.toUpperCase(), colSpan: 4, styles: { fillColor: [230, 243, 243], fontStyle: 'bold', textColor: [25, 129, 130], halign: 'center' } },
                  { content: formatSeedTime(members[0]?.seed_time), styles: { fillColor: [230, 243, 243], fontStyle: 'bold', textColor: [25, 129, 130], halign: 'center' } }
                ]);
                
                if (namedTeam && Array.isArray(namedTeam.relay_members) && namedTeam.relay_members.length > 0) {
                  namedTeam.relay_members.forEach((rm: any) => {
                    relayBody.push([
                      namedTeam.lane_number.toString(),
                      toTitleCase(rm.full_name),
                      normalizeInstitutionName(rm.institution),
                      (rm.age !== null && rm.age !== undefined) ? rm.age.toString() : '-',
                      ""
                    ]);
                  });
                } else {
                  members.forEach((m: any) => {
                    relayBody.push([
                      m.lane_number.toString(),
                      toTitleCase(m.athlete_name),
                      normalizeInstitutionName(m.institution),
                      (m.age !== null && m.age !== undefined) ? m.age.toString() : '-',
                      ""
                    ]);
                  });
                }
              });
              
              autoTable(doc, {
                startY: currentY,
                head: [[`Heat ${h.num}`, 'Nama Atlet', 'Institusi', 'Usia', 'Seed Time']],
                body: relayBody,
                theme: 'striped',
                headStyles: { fillColor: [25, 129, 130] },
                styles: { fontSize: 8, cellPadding: 2 },
                columnStyles: { 
                  0: { halign: 'center', cellWidth: 15 },
                  1: { cellWidth: 60 },
                  2: { cellWidth: 65 },
                  3: { halign: 'center', cellWidth: 15 },
                  4: { font: 'courier', fontStyle: 'bold', halign: 'center', cellWidth: 27 } 
                }
              });
            } else {
              autoTable(doc, {
                startY: currentY,
                head: [[`Heat ${h.num}`, 'Nama Atlet', 'Institusi', 'Usia', 'Seed Time']],
                body: h.results.map((r: any) => [
                  r.lane_number.toString(), 
                  toTitleCase(r.athlete_name), 
                  normalizeInstitutionName(r.institution), 
                  (r.age !== null && r.age !== undefined) ? r.age.toString() : '-',
                  formatSeedTime(r.seed_time)
                ]),
                theme: 'striped',
                headStyles: { fillColor: [25, 129, 130] },
                styles: { fontSize: 8, cellPadding: 2 },
                columnStyles: { 
                  0: { halign: 'center', cellWidth: 15 },
                  1: { cellWidth: 60 },
                  2: { cellWidth: 65 },
                  3: { halign: 'center', cellWidth: 15 },
                  4: { font: 'courier', fontStyle: 'bold', halign: 'center', cellWidth: 27 } 
                }
              });
            }
            currentY = (doc as any).lastAutoTable.finalY + 8
          })
          
          currentY += 4
          validTablesCount++
        } catch (innerErr) {
          console.error(`Gagal memproses kategori ID ${cat.id}:`, innerErr)
        }
      }

      if (validTablesCount === 0) {
        notify.error('Gagal mengekspor: Data detail lintasan dari nomor lomba terkait belum siap/kosong di server.')
        return
      }

      doc.save(`Buku_Acara_Terverifikasi_${new Date().toISOString().split('T')[0]}.pdf`)
      notify.success('PDF Buku Acara berhasil diekspor!')
    } catch (err) {
      console.error(err)
      notify.error('Terjadi kesalahan sistem saat mengekspor PDF.')
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <>
      <AdminPageLayout>
        <AdminPageHeader title="Buku Acara" showLogo={false} />

        {/* Dynamic Content Based on State */}
        {derivedPageState !== 'generated' && (
          <div className='flex flex-col gap-y-6'>
            <div className='grid grid-cols-1 lg:grid-cols-5 gap-4 items-stretch'>
              {/* Left Card: Status Pendaftaran */}
              <div className='lg:col-span-3 gsc-card p-6 flex flex-col justify-center gap-y-6'>
                <div className='flex items-center justify-between'>
                  <h2 className='text-lg font-bold text-gray-900'>Status Pendaftaran</h2>
                  <span className={`text-[10px] font-bold px-3 py-1 rounded-lg ${derivedPageState === 'dibuka' ? 'bg-[#E8F8F0] text-[#2ECC71]' : 'bg-[#FCE8E6] text-[#E63946]'}`}>
                    Pendaftaran {derivedPageState === 'dibuka' ? 'Dibuka' : 'Ditutup'}
                  </span>
                </div>
                <div className='flex items-center gap-x-8'>
                  <div className='flex flex-col gap-y-2'>
                    <span className='text-[13px] text-gray-500 font-medium'>Deadline Pendaftaran</span>
                    <div className='text-[16px] font-bold text-gray-900'>{mounted ? displayDeadline : <Skeleton className="h-5 w-32 rounded inline-block align-middle" />}</div>
                  </div>
                  <div className='w-px h-12 bg-gray-200'></div>
                  <div className='flex flex-col gap-y-2'>
                    <span className='text-[13px] text-gray-500 font-medium'>Sisa Waktu</span>
                    <div className={`text-[16px] font-bold ${derivedPageState === 'dibuka' ? 'text-[#198182]' : 'text-[#E63946]'}`}>
                      {mounted ? `${days} Hari ${hours} Jam ${minutes} Menit` : <Skeleton className="h-5 w-36 rounded inline-block align-middle" />}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Card: Tentang Buku Acara */}
              <div className='lg:col-span-2 bg-[#E8F8F0]/40 rounded-2xl p-5 border border-[#D1F2DF] flex flex-col justify-between h-full'>
                <div>
                  <div className='flex items-center gap-x-2 text-[#124747]'>
                    <div className='w-5 h-5 rounded-full bg-[#124747] text-white flex items-center justify-center font-bold text-xs'>!</div>
                    <h2 className='text-[14px] font-bold'>Tentang Buku Acara</h2>
                  </div>
                  <p className='text-[12px] font-medium text-gray-600 leading-relaxed mt-2'>
                    Buku acara berisi informasi urutan pertandingan (heat & lane) yang disusun berdasarkan waktu terbaik (seed time). Setelah pendaftaran ditutup, sistem akan mengolah data dan Anda dapat membuat buku acara.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleGenerateBukuAcara().catch(() => {})}
                  disabled={derivedPageState === 'dibuka' || isLoading}
                  className={`mt-3 text-[11px] font-bold py-2.5 px-6 rounded-xl flex items-center justify-center gap-x-2 transition-all w-fit self-end ${
                    derivedPageState === 'dibuka' ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-[#124747] text-white hover:bg-[#198182] shadow-sm cursor-pointer'
                  }`}>
                  Generate Buku Acara <Icon icon="mdi:arrow-right" />
                </button>
              </div>
            </div>

            {/* 3 Stats Cards */}
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
              <div className='gsc-card p-5 flex items-center gap-x-4'>
                <div className='w-12 h-12 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-2xl flex-shrink-0'>
                  <Icon icon="mdi:users" />
                </div>
                <div className='flex flex-col'>
                  <span className='text-[11px] font-bold text-gray-900'>Total Atlet</span>
                  <span className='text-3xl font-extrabold text-[#198182] leading-tight mt-1'>{stats.total_atlet}</span>
                  <span className='text-[10px] font-medium text-gray-500 mt-1'>Terdaftar</span>
                </div>
              </div>
              <div className='gsc-card p-5 flex items-center gap-x-4'>
                <div className='w-12 h-12 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-2xl flex-shrink-0'>
                  <Icon icon="fa-solid:swimmer" />
                </div>
                <div className='flex flex-col'>
                  <span className='text-[11px] font-bold text-gray-900'>Total Pertandingan</span>
                  <span className='text-3xl font-extrabold text-[#198182] leading-tight mt-1'>{stats.total_heats}</span>
                  <span className='text-[10px] font-medium text-gray-500 mt-1'>Heat</span>
                </div>
              </div>
              <div className='gsc-card p-5 flex items-center gap-x-4'>
                <div className='w-12 h-12 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-2xl flex-shrink-0'>
                  <Icon icon="mdi:trophy" />
                </div>
                <div className='flex flex-col'>
                  <span className='text-[11px] font-bold text-gray-900'>Total Nomor Lomba</span>
                  <span className='text-3xl font-extrabold text-[#198182] leading-tight mt-1'>{stats.total_kategori}</span>
                  <span className='text-[10px] font-medium text-gray-500 mt-1'>Terdaftar</span>
                </div>
              </div>
            </div>

            {/* Bottom Alert */}
            {derivedPageState === 'dibuka' ? (
              <div className='bg-[#FFF9E6] border border-[#FDEBD0] rounded-xl p-4 flex items-center gap-x-4'>
                <Icon icon="mdi:alert" className='text-[#F39C12] text-2xl ml-2' />
                <div className='flex flex-col'>
                  <span className='text-xs font-bold text-gray-900'>Buku Acara Belum Tersedia</span>
                  <span className='text-[11px] font-medium text-gray-600 mt-0.5'>Buku acara dapat dibuat setelah pendaftaran ditutup.</span>
                </div>
              </div>
            ) : (
              <div className='bg-[#E8F8F0] border border-[#D1F2DF] rounded-xl p-4 flex items-center gap-x-4'>
                <Icon icon="mdi:alert" className='text-[#F39C12] text-2xl ml-2' />
                <div className='flex flex-col'>
                  <span className='text-xs font-bold text-gray-900'>Buku Acara Siap Disusun</span>
                  <span className='text-[11px] font-medium text-gray-600 mt-0.5'>Pendaftaran sudah ditutup. Klik Generate Buku Acara untuk menyusun jadwal.</span>
                </div>
              </div>
            )}
          </div>
        )}

        {derivedPageState === 'generated' && (
          <div className='flex flex-col gap-y-6'>
            <div className='grid grid-cols-1 lg:grid-cols-5 gap-4 items-stretch'>
              {/* Left Card: Status Buku Acara */}
            <div className='lg:col-span-3 gsc-card p-6 flex flex-col justify-center gap-y-6'>
              <div className='flex items-center justify-between'>
                <h2 className='text-lg font-bold text-gray-900'>Status Buku Acara</h2>
                <span className='bg-[#FFF9E6] text-[#F59E0B] text-[10px] font-bold px-3 py-1 rounded-lg'>
                  Pendaftaran Ditutup
                </span>
              </div>
              <div className='flex items-center gap-x-8'>
                <div className='flex flex-col gap-y-2'>
                  <span className='text-[13px] text-gray-500 font-medium'>Deadline Pendaftaran</span>
                  <div className='text-[16px] font-bold text-gray-900'>{mounted ? displayDeadline : <Skeleton className="h-5 w-32 rounded inline-block align-middle" />}</div>
                </div>
                <div className='w-px h-12 bg-gray-200'></div>
                <div className='flex flex-col gap-y-2'>
                  <span className='text-[13px] text-gray-500 font-medium'>Penyusun</span>
                  <p className='text-[16px] font-bold text-gray-900'>Panitia GSC</p>
                </div>
              </div>
            </div>

            {/* Right Card: Tentang Buku Acara */}
            <div className='lg:col-span-2 flex flex-col justify-between h-full'>
              <div className='bg-[#FFF9E6] rounded-xl p-5 border border-[#FDEBD0] flex flex-col gap-y-2'>
                <div className='flex items-center gap-x-2 text-[#F39C12]'>
                  <div className='w-5 h-5 rounded-full bg-[#F39C12] text-white flex items-center justify-center font-bold text-xs'>!</div>
                  <h2 className='text-[14px] font-bold'>Tentang Buku Acara</h2>
                </div>
                <p className='text-[12px] font-medium text-gray-700 leading-relaxed mt-1'>
                  Periksa seluruh nomor lomba sebelum dipublikasikan.
                </p>
              </div>
              <div className='flex flex-wrap items-center gap-2.5 mt-3'>
                <button
                  type="button"
                  onClick={() => setIsPublishConfirmOpen(true)}
                  disabled={!isAllApproved || isPublishing}
                  title={!isAllApproved ? 'Semua nomor lomba harus disetujui terlebih dahulu' : ''}
                  className={`flex-1 min-w-[130px] text-[12px] font-bold py-2.5 px-3 rounded-xl cursor-pointer transition-colors shadow-sm ${
                    isAllApproved && !isPublishing
                      ? 'bg-[#124747] hover:bg-[#198182] text-white'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {isPublishing ? 'Proses...' : 'Tampilkan Publik'}
                </button>
                <button 
                  type="button"
                  onClick={downloadAllBukuAcaraPdf}
                  disabled={isExporting}
                  className={`flex-1 min-w-[110px] bg-white text-[#198182] border border-[#198182] text-[12px] font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-x-1 transition-colors shadow-sm ${
                    isExporting ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#E8F8F0] cursor-pointer'
                  }`}
                >
                  <Icon icon="mdi:export-variant" className='text-sm' />
                  <span>{isExporting ? 'Memproses...' : 'Unduh PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsRegenerateConfirmOpen(true)}
                  disabled={isLoading}
                  className={`flex-1 min-w-[130px] bg-[#FCE8E6] text-[#E63946] border border-[#FCE8E6] text-[12px] font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-x-1 transition-colors shadow-sm hover:bg-[#F8D7DA] cursor-pointer`}
                >
                  <Icon icon="mdi:refresh" className='text-sm' />
                  <span>Generate Ulang</span>
                </button>
              </div>
            </div>
          </div>

                      </div>
        )}

{/* Tabel Daftar Kategori */}
            <div className='w-full gsc-table-card p-5 sm:p-6 flex flex-col gap-y-4 relative'>
              {isLoading && categories.length === 0 ? (
                <TableSkeleton rows={5} columns={5} showToolbar label="Memuat daftar buku acara..." />
              ) : (
                <>
              {isLoading && (
                <div className="flex justify-end">
                  <ProgressIndicator label="Memperbarui daftar buku acara..." />
                </div>
              )}
              <div className='flex flex-wrap items-center gap-2.5 mb-2'>
                <div className="relative w-full sm:w-auto">
                  <select 
                    value={filterGaya} 
                    onChange={e => {setFilterGaya(e.target.value); setCurrentPage(1)}}
                    className="w-full sm:w-auto h-10 appearance-none bg-white border border-gray-200 text-gray-700 text-xs font-semibold px-3.5 pr-8 rounded-xl focus:outline-none focus:border-[#198182] cursor-pointer">
                    <option value="">Semua Gaya</option>
                    <option value="Bebas">Gaya Bebas</option>
                    <option value="Dada">Gaya Dada</option>
                    <option value="Punggung">Gaya Punggung</option>
                    <option value="Kupu-kupu">Gaya Kupu-kupu</option>
                    <option value="Ganti">Gaya Ganti</option>
                  </select>
                  <Icon icon="mdi:chevron-down" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
                <div className="relative w-full sm:w-auto">
                  <select 
                    value={filterNomor} 
                    onChange={e => {setFilterNomor(e.target.value); setCurrentPage(1)}}
                    className="w-full sm:w-auto h-10 appearance-none bg-white border border-gray-200 text-gray-700 text-xs font-semibold px-3.5 pr-8 rounded-xl focus:outline-none focus:border-[#198182] cursor-pointer">
                    <option value="">Semua Kategori Nomor</option>
                    <option value="25">25m</option>
                    <option value="50">50m</option>
                    <option value="100">100m</option>
                    <option value="200">200m</option>
                    <option value="400">400m</option>
                    <option value="800">800m</option>
                    <option value="1500">1500m</option>
                    <option value="Individu">Individu</option>
                    <option value="Estafet">Estafet</option>
                  </select>
                  <Icon icon="mdi:chevron-down" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
                <div className="relative w-full sm:w-auto">
                  <select 
                    value={filterGender} 
                    onChange={e => {setFilterGender(e.target.value); setCurrentPage(1)}}
                    className="w-full sm:w-auto h-10 appearance-none bg-white border border-gray-200 text-gray-700 text-xs font-semibold px-3.5 pr-8 rounded-xl focus:outline-none focus:border-[#198182] cursor-pointer">
                    <option value="">Semua Jenis Kelamin</option>
                    <option value="MALE">Putra</option>
                    <option value="FEMALE">Putri</option>
                    <option value="MIXED">Campuran</option>
                  </select>
                  <Icon icon="mdi:chevron-down" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div className="w-full overflow-auto max-h-[60vh] custom-scrollbar">
                <table className='w-full text-left text-xs border-collapse'>
                  <thead className='sticky top-0 z-10'>
                    <tr className='bg-[#E8F8F0] border-b border-[#D1F2DF] text-[11px] font-bold text-gray-800 uppercase tracking-wider'>
                      <th className='py-4 px-6 text-center w-48'>Nomor Lomba</th>
                      <th className='py-4 px-6 text-center'>Kategori</th>
                      <th className='py-4 px-6 text-center'>Peserta</th>
                      <th className='py-4 px-6 text-center'>Total Heat</th>
                      <th className='py-4 px-6 text-center w-56'>Aksi</th>
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-gray-100 text-gray-700 font-medium'>
                    {categories.length === 0 && !isLoading ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-gray-400 text-xs">
                        Belum ada kategori lomba terdaftar.
                      </td>
                    </tr>
                  ) : (
                    categories.map((lomba) => {
                      const isEstafet = lomba.stroke.toLowerCase().includes('estafet') || lomba.name.toLowerCase().includes('estafet');
                      return (
                      <tr key={lomba.id} className='bg-white hover:bg-gray-50 transition-colors'>
                        <td className='py-4 px-6 text-center font-bold text-gray-800 text-[11px] whitespace-nowrap'>
                          <span className="text-[#198182] font-black mr-2 text-xs">#{getCategoryNumber(lomba.distance_meters, lomba.stroke, lomba.gender)}</span>
                          {lomba.distance_meters}m {lomba.stroke} {lomba.gender === 'MALE' ? 'Putra' : lomba.gender === 'FEMALE' ? 'Putri' : 'Campuran'}
                        </td>
                        <td className='py-4 px-6 text-center text-[11px] text-gray-800 font-bold'>
                          {isEstafet ? 'Estafet' : 'Individu'} — {lomba.gender === 'MALE' ? 'Putra' : lomba.gender === 'FEMALE' ? 'Putri' : 'Campuran'}
                        </td>
                        <td className='py-4 px-6 text-center text-[11px] font-bold text-gray-800'>
                          {lomba._count?.registrations || 0} {isEstafet ? 'Tim' : 'Peserta'}
                        </td>
                        <td className='py-4 px-6 text-center text-[11px] font-bold text-gray-800'>
                          {lomba._count?.race_heats || 0} Heat
                        </td>
                        <td className='py-4 px-6 text-center'>
                          <button
                            type="button"
                            onClick={() => handleApproveClick(lomba)}
                            className={`text-[10px] font-bold py-2 px-5 rounded-lg flex items-center justify-center gap-x-2 mx-auto transition-all cursor-pointer ${
                              lomba.is_curated
                                ? 'bg-[#E8F8F0] text-[#198182] border border-[#D1F2DF] hover:bg-[#D1F2DF]'
                                : 'bg-[#198182] hover:bg-[#124747] text-white shadow-sm'
                            }`}>
                            {lomba.is_curated ? 'Disetujui · Lihat' : 'Tinjau & Setujui'}
                            <Icon icon={lomba.is_curated ? 'mdi:eye-outline' : 'mdi:arrow-right'} className='text-sm' />
                          </button>
                        </td>
                      </tr>
                    );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
              {pagination.totalPages >= 1 && (
                <AdminPagination
                  currentPage={currentPage}
                  totalPages={pagination.totalPages}
                  totalItems={pagination.totalItems}
                  pageSize={pagination.limit}
                  onPageChange={handlePageChange}
                  sticky={false}
                />
              )}
                </>
              )}
            </div>
      </AdminPageLayout>

      <ConfirmDialog
        open={isRegenerateConfirmOpen}
        onOpenChange={setIsRegenerateConfirmOpen}
        variant="destructive"
        title="Generate Ulang Buku Acara?"
        description="Perhatian! Men-generate ulang akan menyusun ulang seluruh heat dan lintasan serta menghapus semua status kurasi/verifikasi (Approved) Buku Acara yang ada."
        confirmLabel="Ya, Generate Ulang"
        cancelLabel="Batal"
        loading={isLoading}
        onConfirm={handleGenerateBukuAcara}
      />

      <AppDialog
        open={isPublishConfirmOpen}
        onOpenChange={(open) => {
          if (isPublishing && !open) return
          setIsPublishConfirmOpen(open)
        }}
        size="sm"
        disableBackdropDismiss={isPublishing}
        hideCloseButton={isPublishing}
        title="Publikasikan Buku Acara ke Manajer?"
        description="Setelah dipublikasikan, seluruh susunan heat dan lintasan dapat dilihat oleh semua manajer tim. Tindakan ini tidak dapat dibatalkan."
        footer={
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
            <button
              type="button"
              disabled={isPublishing}
              onClick={() => setIsPublishConfirmOpen(false)}
              className="min-h-11 px-4 py-2 rounded-xl border border-blue-gsc/20 bg-white text-sm font-semibold text-hijau-tua hover:bg-abu transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
              Batal
            </button>
            <HoldToConfirmButton
              variant="default"
              label="Tahan untuk Publikasikan"
              holdingLabel="Menahan... lepaskan untuk batal"
              pendingLabel="Mempublikasikan..."
              loading={isPublishing}
              disabled={!isAllApproved || isPublishing}
              onConfirm={handlePublish}
            />
          </div>
        }
      >
        <p className="text-sm text-input-gray leading-relaxed">
          Pastikan seluruh nomor lomba sudah diperiksa dan berstatus <strong className="text-hijau-tua">Approved</strong>. Tahan tombol di bawah untuk mengonfirmasi publikasi.
        </p>
      </AppDialog>

      {selectedLomba && (
        <ModalApprovalBukuAcara
          isOpen={isModalOpen}
          onClose={() => { setIsModalOpen(false); setSelectedLomba(null) }}
          onApproved={handleAfterApproved}
          lombaData={selectedLomba}
          readOnly={Boolean(selectedLomba.isCurated)}
        />
      )}
    
  
    </>
  )
}
