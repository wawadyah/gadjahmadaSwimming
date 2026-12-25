'use client'
import Image from 'next/image'
import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { getCategoryNumber } from '@/lib/sortRundown'
import { toTitleCase } from '@/lib/formatName'
import { normalizeInstitutionName } from '@/lib/formatInstitution'
import { formatSeedTime } from '@/lib/formatTime'
// Impor pustaka untuk membuat dokumen PDF
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { prependCoverPage } from '@/lib/pdfCover'

// ─── Types ────────────────────────────────────────────────────────────────────

interface CategoryItem {
  id: string
  name: string
  stroke: string
  distance_meters: number
  gender: string
  heat_count: number
  is_curated: boolean
  is_published: boolean
}

interface AthleteRow {
  lane_number: number
  athlete_name: string
  institution: string
  institution_type: string // 'SMA' | 'Perguruan Tinggi'
  student_id: string
  bib_number?: string
  seed_time?: string | null
}

interface HeatGroup {
  heat_number: number
  results: AthleteRow[]
}

interface Pagination {
  page: number
  limit: number
  totalItems: number
  totalPages: number
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function BukuAcaraPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [activeCategory, setActiveCategory] = useState<CategoryItem | null>(null)
  const [heatGroups, setHeatGroups] = useState<HeatGroup[]>([])
  const [isLoadingCategories, setIsLoadingCategories] = useState(true)
  const [isLoadingDetail, setIsLoadingDetail] = useState(false)
  const [isExporting, setIsExporting] = useState(false) // State indikator unduh PDF
  const [isPublished, setIsPublished] = useState(false) // apakah sudah dipublikasi admin

  // Pagination untuk daftar nomor lomba
  const [currentPage, setCurrentPage] = useState(1)
  const [pagination, setPagination] = useState<Pagination>({
    page: 1, limit: 8, totalItems: 0, totalPages: 1,
  })

  // ── Fetch daftar nomor lomba yang sudah di-curated (is_curated = true) ──
  const fetchCategories = useCallback(async (page = 1) => {
    try {
      setIsLoadingCategories(true)
      const res = await fetchWithAuth(
        `/api/manager/buku-acara?page=${page}&limit=8`,
        { method: 'GET' }
      )
      if (res.ok) {
        const result = await res.json()
        const data: CategoryItem[] = result.data || []
        setCategories(data)
        setIsPublished(result.is_published === true)
        if (result.pagination) setPagination(result.pagination)

        if (data.length > 0 && !activeCategory) {
          setActiveCategory(data[0])
        }
      }
    } catch (err) {
      console.error('Gagal memuat daftar kategori:', err)
    } finally {
      setIsLoadingCategories(false)
    }
  }, [activeCategory])

  useEffect(() => {
    fetchCategories(currentPage)
  }, [currentPage])

  // ── Fetch detail heat ketika kategori dipilih ──
  const fetchDetail = useCallback(async (categoryId: string) => {
    try {
      setIsLoadingDetail(true)
      setHeatGroups([])
      const res = await fetchWithAuth(
        `/api/manager/buku-acara/${categoryId}`,
        { method: 'GET' }
      )
      if (!res.ok) {
        setHeatGroups([])
        return
      }
      const result = await res.json()

      const heats: HeatGroup[] = (result.data || []).map((heat: any) => {
        const sorted = [...(heat.results || [])].sort(
          (a: AthleteRow, b: AthleteRow) => a.lane_number - b.lane_number
        )
        return {
          heat_number: heat.heat_number,
          results: sorted,
        }
      })
      setHeatGroups(heats)
    } catch (err) {
      console.error('Gagal memuat detail heat:', err)
    } finally {
      setIsLoadingDetail(false)
    }
  }, [])

  useEffect(() => {
    if (activeCategory?.id) {
      fetchDetail(activeCategory.id)
    }
  }, [activeCategory?.id, fetchDetail])

  const teamNamesMap = useMemo(() => {
    const map = new Map<string, string>();
    const allTeams: { institution: string, lane: number, heatNum: number }[] = [];
    
    heatGroups.forEach(heat => {
      const grouped = new Map<number, any[]>();
      heat.results.forEach(r => {
        if (!grouped.has(r.lane_number)) grouped.set(r.lane_number, []);
        grouped.get(r.lane_number)!.push(r);
      });
      
      grouped.forEach((members, lane) => {
        if (members.length > 1) { // Estafet
          allTeams.push({
            institution: normalizeInstitutionName(members[0].institution),
            lane,
            heatNum: heat.heat_number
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
        map.set(`${team.heatNum}-${team.lane}`, `${team.institution} Tim-${idx}`);
      } else {
        map.set(`${team.heatNum}-${team.lane}`, team.institution);
      }
    });
    
    return map;
  }, [heatGroups]);

  const handleSelectCategory = (cat: CategoryItem) => {
    setActiveCategory(cat)
  }

  const genderLabel = (g: string) => {
    if (g === 'MALE') return 'Putra'
    if (g === 'FEMALE') return 'Putri'
    return 'Campuran'
  }

  // ─── FUNGSI UNDUH PDF SEMUA NOMOR LOMBA ────────────────────────────────────
  const downloadAllBukuAcara = async () => {
    try {
      setIsExporting(true);
      
      // 1. Ambil data internal seluruh list kategori perlombaan tanpa batasan page (bypass limit)
      const resCat = await fetchWithAuth(`/api/manager/buku-acara?page=1&limit=100`, { method: 'GET' });
      if (!resCat.ok) throw new Error("Gagal mengambil data kategori eksport");
      const resCatJson = await resCat.json();
      const allCategories: CategoryItem[] = resCatJson.data || [];

      if (allCategories.length === 0) {
        alert("Tidak ada nomor lomba yang bisa diunduh.");
        return;
      }

      // 2. Inisialisasi Dokumen PDF (Ukuran A4) + Cover halaman pertama
      const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
      await prependCoverPage(doc, 'buku-acara');
      
      // Judul Cover / Header Utama Dokumen
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.setTextColor(25, 129, 130); // Warna Utama #198182
      doc.text("Buku Acara Gadjah Mada Swimming Competition 2026", 14, 20);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID')}`, 14, 26);
      doc.line(14, 29, 196, 29); // Garis pembatas horizontal

      let currentY = 35;

      // 3. Loop setiap kategori untuk diambil detail lintasan dan dijadikan tabel di PDF
      for (let i = 0; i < allCategories.length; i++) {
        const cat = allCategories[i];
        
        // Ambil detail heat untuk kategori ini
        const resDetail = await fetchWithAuth(`/api/manager/buku-acara/${cat.id}`, { method: 'GET' });
        if (!resDetail.ok) continue;
        const detailJson = await resDetail.json();
        
        const heats = (detailJson.data || []).map((heat: any) => {
          const sorted = [...(heat.results || [])].sort((a: any, b: any) => a.lane_number - b.lane_number);
          return {
            heat_number: heat.heat_number,
            results: sorted,
          };
        });
        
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
                heatNum: h.heat_number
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

        // Cek space halaman jika sudah terlalu penuh, buat halaman baru
        if (currentY > 240) {
          doc.addPage();
          currentY = 20;
        }

        // Tulis subjudul nomor perlombaan
        doc.setFont("helvetica", "bold");
        doc.setFontSize(13);
        doc.setTextColor(25, 129, 130);
        doc.text(`${cat.distance_meters}m ${cat.stroke} (${genderLabel(cat.gender)})`, 14, currentY);
        currentY += 5;

        // Loop setiap Kelompok Heat
        heats.forEach((heat: any) => {
          if (currentY > 250) { doc.addPage(); currentY = 20; }
          doc.setFont("helvetica", "bold");
          doc.setFontSize(10);
          doc.setTextColor(50);
          doc.text(`— Heat ${heat.heat_number}`, 16, currentY);
          currentY += 4;

          const isRelay = heat.results.some((row: any, i: number, arr: any[]) => arr.indexOf(arr.find((r: any) => r.lane_number === row.lane_number)!) !== i);

          if (heat.results.length > 0) {
            if (isRelay) {
              const grouped = new Map<number, any[]>();
              heat.results.forEach((r: any) => {
                if (!grouped.has(r.lane_number)) grouped.set(r.lane_number, []);
                grouped.get(r.lane_number)!.push(r);
              });
              
              const relayBody: any[] = [];
              Array.from(grouped.entries()).forEach(([lane, members]) => {
                const defaultTeamName = `${normalizeInstitutionName(members[0]?.institution)} - Tim ${lane}`;
                const teamName = teamNamesMap.get(`${heat.heat_number}-${lane}`) || defaultTeamName;
                
                relayBody.push([
                  { content: teamName.toUpperCase(), colSpan: 3, styles: { fillColor: [230, 243, 243], fontStyle: 'bold', textColor: [25, 129, 130], halign: 'center' } },
                  { content: formatSeedTime(members[0]?.seed_time), styles: { fillColor: [230, 243, 243], fontStyle: 'bold', textColor: [25, 129, 130], halign: 'center' } }
                ]);
                
                members.forEach((m: any) => {
                  relayBody.push([
                    m.lane_number.toString(),
                    toTitleCase(m.athlete_name) + `\n(${m.student_id})`,
                    normalizeInstitutionName(m.institution),
                    ""
                  ]);
                });
              });
              
              autoTable(doc, {
                startY: currentY,
                head: [['Lintasan', 'Nama Atlet / ID', 'Institusi', 'Seed Time']],
                body: relayBody,
                theme: 'striped',
                headStyles: { fillColor: [25, 129, 130] },
                styles: { fontSize: 9, cellPadding: 2 },
                columnStyles: { 0: { halign: 'center', cellWidth: 20 }, 3: { font: 'courier', fontStyle: 'bold', cellWidth: 30 } }
              });
            } else {
              autoTable(doc, {
                startY: currentY,
                head: [['Lintasan', 'Nama Atlet / ID', 'Institusi', 'Seed Time']],
                body: heat.results.map((r: any) => [
                    r.lane_number.toString(),
                    toTitleCase(r.athlete_name) + `\n(${r.student_id})`,
                    normalizeInstitutionName(r.institution),
                    formatSeedTime(r.seed_time)
                ]),
                theme: 'striped',
                headStyles: { fillColor: [25, 129, 130] },
                styles: { fontSize: 9, cellPadding: 2 },
                columnStyles: { 0: { halign: 'center', cellWidth: 20 }, 3: { font: 'courier', fontStyle: 'bold', cellWidth: 30 } }
              });
            }
            currentY = (doc as any).lastAutoTable.finalY + 6;
          }
        });

        currentY += 6; // Beri ruang sebelum lanjut ke nomor perlombaan berikutnya
      }

      // 4. Unduh File langsung ke Browser komputer pendaftar
      doc.save(`Buku_Acara_Official_${new Date().toISOString().split('T')[0]}.pdf`);

    } catch (error) {
      console.error("Gagal mengunduh berkas PDF buku acara:", error);
      alert("Terjadi kesalahan sistem saat memproses berkas PDF.");
    } finally {
      setIsExporting(false);
    }
  };

  const AthleteTable = ({ rows, heatNum }: {
    rows: AthleteRow[]
    heatNum: number
  }) => {
    if (!rows || rows.length === 0) return null

    // Cek apakah ada lintasan yang digunakan lebih dari 1 orang (indikasi Estafet)
    const isRelay = rows.some((row, i, arr) => arr.indexOf(arr.find(r => r.lane_number === row.lane_number)!) !== i)

    if (isRelay) {
      // Group berdasarkan lane_number
      const grouped = new Map<number, AthleteRow[]>()
      rows.forEach(r => {
        if (!grouped.has(r.lane_number)) grouped.set(r.lane_number, [])
        grouped.get(r.lane_number)!.push(r)
      })

      // Hitung urutan _001, _002 per institusi
      const instCount = new Map<string, number>()
      const getTeamName = (institution: string, lane: number) => {
        // Kita gunakan lane_number sebagai basis, karena semua anggota tim punya lane yang sama
        // Tapi kita hitung urutannya saat map, hmm lebih aman gunakan array groups
      }
      return (
        <div className='w-full overflow-x-auto'>
          <table className='w-full min-w-[600px] text-left border-collapse'>
            <thead>
              <tr className='text-[10px] font-bold text-gray-500 border-b border-gray-100 bg-gray-50/50'>
                <th className='py-2.5 px-6 w-20 text-center'>Lintasan</th>
                <th className='py-2.5 px-4'>Nama Atlet</th>
                <th className='py-2.5 px-4'>Institusi</th>
                <th className='py-2.5 px-6 w-32'>Waktu</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-100/50'>
              {Array.from(grouped.entries()).map(([lane, members]) => {
                const institution = members[0]?.institution || 'Lainnya'
                const defaultTeamName = `${institution} - Tim ${lane}`
                const teamName = teamNamesMap.get(`${heatNum}-${lane}`) || defaultTeamName;
                const seedTime = formatSeedTime(members[0]?.seed_time)
  
                return (
                  <React.Fragment key={lane}>
                    <tr className='bg-[#E6F3F3]/50 border-b border-white'>
                      <td className='py-3 px-6 text-[12px] font-bold text-[#198182] text-center w-16'>{lane}</td>
                      <td colSpan={2} className='py-3 px-6 text-[11px] font-bold text-[#198182] text-left uppercase'>
                        {teamName}
                      </td>
                      <td className='py-3 px-6 text-[11px] font-bold text-[#198182] text-left tabular-nums font-mono'>
                        {seedTime}
                      </td>
                    </tr>
                    {members.map((row, idx) => (
                      <tr key={idx} className='hover:bg-gray-50/50 transition-colors'>
                        <td className='py-3 px-6 text-center'>
                          <span className='text-xs font-bold text-[#2ECC71]'>{row.lane_number}</span>
                        </td>
                        <td className='py-3 px-4'>
                          <p className='text-xs font-bold text-gray-800'>{row.athlete_name}</p>
                          <p className='text-[9px] text-gray-400'>{row.student_id}</p>
                        </td>
                        <td className='py-3 px-4 text-[11px] font-medium text-gray-500'>
                          {row.institution}
                        </td>
                        <td className='py-3 px-6 text-[11px] font-bold text-gray-700 tabular-nums font-mono'>
                          
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      )
    }

    return (
      <div className='w-full overflow-x-auto'>
        <table className='w-full min-w-[600px] text-left border-collapse'>
          <thead>
            <tr className='text-[10px] font-bold text-gray-500 border-b border-gray-100 bg-gray-50/50'>
              <th className='py-2.5 px-6 w-20 text-center'>Lintasan</th>
              <th className='py-2.5 px-4'>Nama Atlet</th>
              <th className='py-2.5 px-4'>Institusi</th>
              <th className='py-2.5 px-6 w-32'>Seed Time</th>
            </tr>
          </thead>
          <tbody className='divide-y divide-gray-100/50'>
            {rows.map((row, idx) => (
              <tr key={idx} className='hover:bg-gray-50/50 transition-colors'>
                <td className='py-3 px-6 text-center'>
                  <span className='text-xs font-bold text-[#198182]'>{row.lane_number}</span>
                </td>
                <td className='py-3 px-4'>
                  <p className='text-xs font-bold text-gray-800'>{row.athlete_name}</p>
                  <p className='text-[9px] text-gray-400'>{row.student_id}</p>
                </td>
                <td className='py-3 px-4 text-[11px] font-medium text-gray-500'>
                  {row.institution}
                </td>
                  <td className='py-3 px-6 text-[11px] font-bold text-gray-700 tabular-nums font-mono'>
                    {formatSeedTime(row.seed_time)}
                  </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <main className='px-4 md:pl-[290px] md:pr-8 py-6 md:py-8 w-full min-h-screen flex flex-col gap-y-6'>

        {/* Header Title */}
        <div className='flex flex-col sm:flex-row justify-between sm:items-center gap-4 w-full'>
          <div className='flex flex-col gap-y-1.5'>
          <h1 className='text-[26px] font-bold text-[#198182] tracking-tight'>Buku Acara</h1>
          <p className='text-xs text-gray-500 font-medium'>
            Informasi urutan heat dan lintasan per nomor perlombaan yang telah diverifikasi.
          </p>
        </div> 
          <Image src="/logo_gsc.png" alt="Logo" width={59} height={59} className="object-contain" />
        </div>

        <div className='flex flex-col xl:flex-row gap-6 items-start w-full min-w-0'>

          {/* ── Kiri: Daftar Nomor Lomba ────────────────────────────────── */}
          <div className='w-full xl:w-[300px] flex-shrink-0 bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col'>
            {/* Bagian Header yang Ditambahkan Icon Download sesuai lampiran gambar */}
            <div className='flex items-center justify-between mb-4'>
              <h3 className='text-[13px] font-bold text-gray-900'>Daftar Nomor Lomba</h3>
              <button 
                onClick={downloadAllBukuAcara}
                disabled={isExporting}
                title="Unduh Seluruh Buku Acara (PDF)"
                className={`p-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 hover:text-[#198182] transition-colors cursor-pointer ${isExporting ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                <Icon icon={isExporting ? "material-symbols:upload-rounded" : "material-symbols:upload-rounded"} className="text-base transform rotate-180" />
              </button>
            </div>

            {isLoadingCategories ? (
              <div className='py-8 text-center text-xs text-gray-400'>Memuat...</div>
            ) : categories.length === 0 ? (
              <div className='py-8 text-center flex flex-col items-center gap-y-2'>
                <Icon icon="mdi:calendar-clock-outline" className='text-gray-200 text-4xl' />
                <p className='text-xs text-gray-400 font-medium text-center'>
                  Belum ada nomor lomba yang diverifikasi admin.
                </p>
              </div>
            ) : (
              <div className='flex flex-col gap-y-2 overflow-y-auto max-h-[600px] pr-1 custom-scrollbar'>
                {categories.map((cat) => {
                  const isActive = activeCategory?.id === cat.id
                  const isDisabled = !isPublished
                  return (
                    <button
                      key={cat.id}
                      onClick={() => !isDisabled && handleSelectCategory(cat)}
                      disabled={isDisabled}
                      className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left ${
                        isDisabled
                          ? 'bg-gray-50 border-gray-100 cursor-not-allowed opacity-60'
                          : isActive
                          ? 'bg-[#E8F8F0]/60 border-[#C5EAD5] shadow-sm cursor-pointer'
                          : 'bg-white border-gray-100 hover:border-gray-200 hover:bg-gray-50/50 cursor-pointer'
                      }`}>
                      <div className='flex flex-col gap-y-1'>
                        <span className={`text-[11px] font-bold ${isDisabled ? 'text-gray-400' : isActive ? 'text-[#198182]' : 'text-gray-800'}`}>
                          {cat.distance_meters}m {cat.stroke}
                        </span>
                        <span className={`text-[10px] font-semibold ${isDisabled ? 'text-gray-300' : isActive ? 'text-[#198182]/80' : 'text-gray-500'}`}>
                          {genderLabel(cat.gender)} • {cat.heat_count} Heat
                        </span>
                      </div>
                      <Icon
                        icon="mdi:chevron-right"
                        className={`text-lg ${isDisabled ? 'text-gray-200' : isActive ? 'text-[#198182]' : 'text-gray-400'}`}
                      />
                    </button>
                  )
                })}
              </div>
            )}

            {/* Pagination list kategori */}
            {pagination.totalPages > 1 && (
              <div className='flex justify-between items-center mt-4 pt-4 border-t border-gray-100'>
                <span className='text-[10px] text-gray-400'>
                  {pagination.page}/{pagination.totalPages}
                </span>
                <div className='flex gap-x-2'>
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => p - 1)}
                    className={`text-lg transition-colors ${
                      currentPage === 1 ? 'text-gray-200 cursor-not-allowed' : 'text-gray-400 hover:text-[#198182] cursor-pointer'
                    }`}>
                    <Icon icon="mdi:chevron-left" />
                  </button>
                  <button
                    disabled={currentPage === pagination.totalPages}
                    onClick={() => setCurrentPage(p => p + 1)}
                    className={`text-lg transition-colors ${
                      currentPage === pagination.totalPages ? 'text-gray-200 cursor-not-allowed' : 'text-[#198182] hover:opacity-80 cursor-pointer'
                    }`}>
                    <Icon icon="mdi:chevron-right" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── Kanan: Detail Heat & Lintasan ───────────────────────────── */}
          <div className='flex-1 w-full min-w-0 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col'>
            {/* Header */}
            {(!isPublished || !activeCategory) ? (
              <div className='bg-[#198182] px-6 py-4'>
                <p className='text-white/60 text-xs'>Pilih nomor lomba di sebelah kiri</p>
              </div>
            ) : (
              <div className='bg-[#198182] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between flex-shrink-0 gap-2'>
                <div className='flex items-center gap-x-4'>
                  <h2 className='text-sm font-bold text-white'>
                    {activeCategory.distance_meters}m {activeCategory.stroke}
                  </h2>
                  <span className='text-xs font-medium text-white/80'>
                    {genderLabel(activeCategory.gender)}
                  </span>
                </div>
                <span className='text-white/60 text-xs'>
                  {activeCategory.heat_count} Heat
                </span>
              </div>
            )}

            <div className='flex flex-col flex-1 overflow-y-auto max-h-[660px] custom-scrollbar'>
              {/* Belum dipublikasi */}
              {!isPublished ? (
                <div className='py-20 text-center flex flex-col items-center gap-y-4'>
                  <div className='w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center'>
                    <Icon icon="mdi:lock-clock" className='text-gray-300 text-4xl' />
                  </div>
                  <div className='flex flex-col gap-y-1'>
                    <p className='text-sm font-bold text-gray-500'>Data Belum Dipublikasikan</p>
                    <p className='text-xs text-gray-400 font-medium max-w-[260px] text-center leading-relaxed'>
                      Admin belum mempublikasikan buku acara. Silakan tunggu konfirmasi dari panitia.
                    </p>
                  </div>
                </div>
              ) : isLoadingDetail ? (
                <div className='py-16 text-center text-xs text-gray-400'>
                  Memuat lintasan...
                </div>
              ) : heatGroups.length === 0 ? (
                <div className='py-16 text-center flex flex-col items-center gap-y-3'>
                  <Icon icon="mdi:swim" className='text-gray-200 text-5xl' />
                  <p className='text-xs text-gray-400 font-medium'>
                    {activeCategory
                      ? 'Belum ada data heat untuk nomor lomba ini.'
                      : 'Pilih nomor lomba untuk melihat detail lintasan.'}
                  </p>
                </div>
              ) : (
                heatGroups.map((heat, heatIdx) => (
                  <div key={`${heat.heat_number}-${heatIdx}`} className='flex flex-col w-full'>
                    <div className='bg-[#E8F8F0] px-6 py-2.5 border-y border-[#D1F2DF] flex items-center gap-x-2'>
                      <Icon icon="mdi:water-polo" className='text-[#198182] text-sm' />
                      <h4 className='text-xs font-bold text-[#198182]'>Heat {heatIdx + 1}</h4>
                    </div>

                    <AthleteTable
                      rows={heat.results || []}
                      heatNum={heat.heat_number}
                    />

                    {(heat.results || []).length === 0 && (
                      <div className='py-6 text-center text-xs text-gray-400'>
                        Belum ada atlet di heat ini.
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #d1d5db; }
      `}} />
    </div>
  )
}

