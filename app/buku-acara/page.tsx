'use client'
import Sidebar from '@/components/Sidebar'
import React, { useState, useEffect, useCallback } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
// Impor pustaka untuk membuat dokumen PDF
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

// ─── Types ────────────────────────────────────────────────────────────────────

interface CategoryItem {
  id: string
  name: string
  stroke: string
  distance_meters: number
  gender: string
  heat_count: number
  is_curated: boolean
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
  sma: AthleteRow[]
  perguruanTinggi: AthleteRow[]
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
      if (!res.ok) throw new Error('Gagal memuat detail')
      const result = await res.json()

      const heats: HeatGroup[] = (result.data || []).map((heat: any) => {
        const sorted = [...(heat.results || [])].sort(
          (a: AthleteRow, b: AthleteRow) => a.lane_number - b.lane_number
        )
        return {
          heat_number: heat.heat_number,
          sma: sorted.filter((r: AthleteRow) => r.institution_type === 'SMA'),
          perguruanTinggi: sorted.filter((r: AthleteRow) => r.institution_type !== 'SMA'),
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

      // 2. Inisialisasi Dokumen PDF (Ukuran A4)
      const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
      
      // Judul Cover / Header Utama Dokumen
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.setTextColor(25, 129, 130); // Warna Utama #198182
      doc.text("BUKU ACARA PERLOMBAAN", 14, 20);
      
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
            sma: sorted.filter((r: any) => r.institution_type === 'SMA'),
            perguruanTinggi: sorted.filter((r: any) => r.institution_type !== 'SMA'),
          };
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
          // Render Sub-Header Heat
          if (currentY > 250) { doc.addPage(); currentY = 20; }
          doc.setFont("helvetica", "bold");
          doc.setFontSize(10);
          doc.setTextColor(50);
          doc.text(`• Heat ${heat.heat_number}`, 16, currentY);
          currentY += 4;

          // Fungsi pembantu generate baris data tabel jspdf
          const mapRowsToPdfData = (rows: AthleteRow[]) => 
            rows.map(r => [r.lane_number.toString(), `${r.athlete_name}\n(${r.student_id})`, r.institution, r.seed_time || '—']);

          // Sub Tabel SMA jika ada datanya
          if (heat.sma.length > 0) {
            autoTable(doc, {
              startY: currentY,
              head: [['Lintasan', 'Nama Atlet / ID', 'Institusi (SMA)', 'Seed Time']],
              body: mapRowsToPdfData(heat.sma),
              theme: 'striped',
              headStyles: { fillColor: [126, 34, 206] }, // Warna Ungu khas SMA Anda
              styles: { fontSize: 9, cellPadding: 2 },
              columnStyles: { 0: { halign: 'center', cellWidth: 20 }, 3: { font: 'courier', fontStyle: 'bold', cellWidth: 30 } }
            });
            currentY = (doc as any).lastAutoTable.finalY + 6;
          }

          // Sub Tabel Perguruan Tinggi jika ada datanya
          if (heat.perguruanTinggi.length > 0) {
            if (currentY > 250) { doc.addPage(); currentY = 20; }
            autoTable(doc, {
              startY: currentY,
              head: [['Lintasan', 'Nama Atlet / ID', 'Institusi (PT)', 'Seed Time']],
              body: mapRowsToPdfData(heat.perguruanTinggi),
              theme: 'striped',
              headStyles: { fillColor: [29, 78, 216] }, // Warna Biru khas Perguruan Tinggi Anda
              styles: { fontSize: 9, cellPadding: 2 },
              columnStyles: { 0: { halign: 'center', cellWidth: 20 }, 3: { font: 'courier', fontStyle: 'bold', cellWidth: 30 } }
            });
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

  // ─── Tabel satu kelompok ──────────────────────────────────────────────────
  const AthleteTable = ({ rows, label, colorClass }: {
    rows: AthleteRow[]
    label: string
    colorClass: string
  }) => {
    if (rows.length === 0) return null
    return (
      <div>
        <div className={`px-6 py-1.5 flex items-center gap-x-2 border-y ${colorClass}`}>
          <Icon icon="mdi:school-outline" className='text-sm' />
          <span className='text-[10px] font-bold'>{label}</span>
        </div>
        <table className='w-full text-left border-collapse'>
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
                  {row.seed_time || '—'}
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
      <Sidebar />
      <main className='pl-[265px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>

        {/* Header Title */}
        <div className='flex flex-col gap-y-1.5'>
          <h1 className='text-[26px] font-bold text-[#198182] tracking-tight'>Buku Acara</h1>
          <p className='text-xs text-gray-500 font-medium'>
            Informasi urutan heat dan lintasan per nomor perlombaan yang telah diverifikasi.
          </p>
        </div>

        <div className='flex gap-x-6 items-start'>

          {/* ── Kiri: Daftar Nomor Lomba ────────────────────────────────── */}
          <div className='w-[300px] flex-shrink-0 bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col'>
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
                  return (
                    <button
                      key={cat.id}
                      onClick={() => handleSelectCategory(cat)}
                      className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer text-left ${
                        isActive
                          ? 'bg-[#E8F8F0]/60 border-[#C5EAD5] shadow-sm'
                          : 'bg-white border-gray-100 hover:border-gray-200 hover:bg-gray-50/50'
                      }`}>
                      <div className='flex flex-col gap-y-1'>
                        <span className={`text-[11px] font-bold ${isActive ? 'text-[#198182]' : 'text-gray-800'}`}>
                          {cat.distance_meters}m {cat.stroke}
                        </span>
                        <span className={`text-[10px] font-semibold ${isActive ? 'text-[#198182]/80' : 'text-gray-500'}`}>
                          {genderLabel(cat.gender)} • {cat.heat_count} Heat
                        </span>
                      </div>
                      <Icon
                        icon="mdi:chevron-right"
                        className={`text-lg ${isActive ? 'text-[#198182]' : 'text-gray-400'}`}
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
          <div className='flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col'>
            {activeCategory ? (
              <div className='bg-[#198182] px-6 py-4 flex items-center justify-between flex-shrink-0'>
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
            ) : (
              <div className='bg-[#198182] px-6 py-4'>
                <p className='text-white/60 text-xs'>Pilih nomor lomba di sebelah kiri</p>
              </div>
            )}

            <div className='flex flex-col flex-1 overflow-y-auto max-h-[660px] custom-scrollbar'>
              {isLoadingDetail ? (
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
                heatGroups.map((heat) => (
                  <div key={heat.heat_number} className='flex flex-col w-full'>
                    <div className='bg-[#E8F8F0] px-6 py-2.5 border-y border-[#D1F2DF] flex items-center gap-x-2'>
                      <Icon icon="mdi:water-polo" className='text-[#198182] text-sm' />
                      <h4 className='text-xs font-bold text-[#198182]'>Heat {heat.heat_number}</h4>
                    </div>

                    <AthleteTable
                      rows={heat.sma}
                      label="SMA"
                      colorClass="bg-purple-50/60 border-purple-100 text-purple-700"
                    />

                    <AthleteTable
                      rows={heat.perguruanTinggi}
                      label="Perguruan Tinggi"
                      colorClass="bg-blue-50/60 border-blue-100 text-blue-700"
                    />

                    {heat.sma.length === 0 && heat.perguruanTinggi.length === 0 && (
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