'use client'
import Image from 'next/image'
import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Icon } from '@iconify/react'
import ModalUnduhHasil from '@/components/hasil-acara/ModalUnduhHasil'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { prependCoverPage } from '@/lib/pdfCover'

interface CategoryItem {
  id: string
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

    const calculateTime = () => {
      const now = new Date().getTime();

      // Cek apakah 45 menit sudah habis (sistem)
      if (now >= systemEnd) {
        setTimeLeft('00:00');
        if (!isSystemExpired) {
          setIsSystemExpired(true);
          setIsDisplayExpired(true);
        }
        if (!hasTriggeredExpireRef.current) {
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

interface SementaraRow {
  team_key?: string
  heat_number?: number
  rank: number
  rank_heat?: number | null
  rank_jenjang?: number | null
  lintasan: number
  nama: string
  kategori: string
  institusi: string
  waktu: string | null
  is_disqualified: boolean
  is_sparing: boolean
  is_dns: boolean
}

interface FinalRow {
  team_key?: string
  rank: number
  nama: string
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

const GENDER_LABEL: Record<string, string> = { MALE: 'Putra', FEMALE: 'Putri', MIXED: 'Mix' }

export default function HasilAcaraPage() {
  const [isUnduhOpen, setIsUnduhOpen] = useState(false)
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'sementara' | 'final'>('final')
  const [detail, setDetail] = useState<DetailData | null>(null)
  const [isLoadingList, setIsLoadingList] = useState(true)
  const [isLoadingDetail, setIsLoadingDetail] = useState(false)
  const [isDownloadingTemp, setIsDownloadingTemp] = useState(false)

  const handleDownloadTempBook = async () => {
    if (categories.length === 0) {
      alert('Belum ada data hasil lomba untuk diunduh.')
      return
    }
    try {
      setIsDownloadingTemp(true)
      const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' })
      await prependCoverPage(doc, 'buku-hasil')

      let currentY = 18
      doc.setFont('helvetica', 'bold').setFontSize(14).setTextColor(25, 129, 130)
      doc.text('BUKU HASIL SEMENTARA — GADJAH MADA SWIMMING 2026', 14, currentY)
      currentY += 6
      doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(100)
      doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID')}`, 14, currentY)
      currentY += 8

      let renderedCount = 0
      for (const cat of categories) {
        const resDetail = await fetchWithAuth(`/api/manager/hasil-acara/category/${cat.id}`, { method: 'GET' })
        if (!resDetail.ok) continue
        const catDetail: DetailData = await resDetail.json()
        const rows = catDetail.sementara || []
        if (rows.length === 0) continue

        if (currentY > 245) {
          doc.addPage()
          currentY = 18
        }

        const statusTag = cat.is_final ? 'FINAL' : 'SEMENTARA'
        doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(25, 129, 130)
        doc.text(`${cat.distance_meters}m ${cat.stroke} ${GENDER_LABEL[cat.gender]} (${statusTag})`, 14, currentY)
        currentY += 3

        autoTable(doc, {
          startY: currentY,
          head: [['Seri', 'Lane', 'Nama Atlet', 'Institusi', 'Jenjang', 'Waktu', 'R.Heat', 'R.Jenjang']],
          body: rows.map((r) => [
            String(r.heat_number ?? 1),
            String(r.lintasan),
            r.nama,
            r.institusi || '-',
            r.kategori || '-',
            r.is_disqualified ? 'DQ' : r.is_sparing ? 'SP' : r.is_dns ? 'DNS' : (r.waktu || '-'),
            r.rank_heat ? String(r.rank_heat) : '-',
            r.rank_jenjang ? String(r.rank_jenjang) : '-',
          ]),
          theme: 'grid',
          headStyles: { fillColor: [25, 129, 130], fontSize: 8 },
          styles: { fontSize: 7.5, cellPadding: 2 },
        })
        currentY = (doc as any).lastAutoTable.finalY + 10
        renderedCount++
      }

      if (renderedCount === 0) {
        alert('Belum ada catatan hasil lomba yang tersedia.')
        return
      }

      doc.save(`Buku_Hasil_Temp_GSC_${new Date().toISOString().split('T')[0]}.pdf`)
    } catch (e) {
      console.error(e)
      alert('Gagal mendownload buku hasil sementara')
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
      if (list.length > 0) {
        setSelectedCategoryId(list[0].id)
        setActiveTab(list[0].is_final ? 'final' : 'sementara')
      }
    } catch (error) {
      console.error('Gagal memuat hasil acara manager:', error)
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
      console.error('Gagal memuat detail hasil acara:', error)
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
      <main className='px-4 md:pl-[290px] md:pr-8 py-6 md:py-8 w-full min-h-screen flex flex-col gap-y-6'>

        {/* Header Title */}
        <div className='flex flex-col sm:flex-row justify-between sm:items-center gap-4 w-full'>
          <div className='flex flex-col gap-y-1.5'>
          <h1 className='text-[26px] font-bold text-[#198182] tracking-tight'>Hasil Acara</h1>
          <p className='text-xs text-gray-500 font-medium'>Informasi lengkap mengenai data peserta terdaftar, nomor lomba, dan aktivitas pembayaran.</p>
        </div> 
          <Image src="/logo_gsc.png" alt="Logo" width={59} height={59} className="object-contain" />
        </div>

        {/* Content Two Columns */}
        <div className='flex flex-col xl:flex-row gap-6 items-start w-full min-w-0'>

          {/* Left Column: Daftar Hasil Lomba */}
          <div className='w-full xl:w-[300px] flex-shrink-0 bg-white rounded-2xl p-5 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col'>
            <div className='flex items-center justify-between mb-5'>
              <h3 className='text-[13px] font-bold text-gray-900'>Daftar Hasil Lomba</h3>
              <button
                onClick={handleDownloadTempBook}
                disabled={isDownloadingTemp}
                className='text-gray-900 hover:text-[#198182] transition-colors cursor-pointer disabled:opacity-50'
                title="Unduh Buku Hasil Sementara (Temp)"
              >
                <Icon icon={isDownloadingTemp ? 'mdi:loading' : 'material-symbols:upload-rounded'} className={`text-xl ${isDownloadingTemp ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className='flex flex-col gap-y-3 overflow-y-auto max-h-[600px] pr-1 custom-scrollbar'>
              {isLoadingList ? (
                <div className='text-center text-xs text-gray-400 py-8'>Memuat daftar hasil lomba...</div>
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
                            {item.distance_meters}m {item.stroke} {GENDER_LABEL[item.gender]}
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
                            onClick={() => handleSelectCategory(item, 'sementara')}
                            className={`flex justify-between items-center px-3 py-1.5 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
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
                          onClick={() => item.is_final && handleSelectCategory(item, 'final')}
                          disabled={!item.is_final}
                          className={`flex justify-between items-center px-3 py-1.5 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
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
          <div className='flex-1 w-full min-w-0 bg-white rounded-2xl border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] overflow-hidden flex flex-col'>
            {/* Header Right Column */}
            <div className='bg-[#198182] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2'>
              <div className='flex items-center gap-x-4'>
                <h2 className='text-sm font-bold text-white'>
                  {selectedCategoryMeta
                    ? `${selectedCategoryMeta.distance_meters}m ${selectedCategoryMeta.stroke}`
                    : 'Pilih nomor lomba'}
                </h2>
                {selectedCategoryMeta && (
                  <span className='text-xs font-medium text-white/80'>{GENDER_LABEL[selectedCategoryMeta.gender]}</span>
                )}
              </div>
              {selectedCategoryMeta && (
                <span className={`text-[11px] font-bold ${activeTab === 'final' ? 'text-[#F1C40F]' : 'text-white'}`}>
                  {activeTab === 'final' ? 'Hasil Final' : 'Hasil Sementara'}
                </span>
              )}
            </div>

            {/* Content Table (Scrollable) */}
            <div className='flex flex-col flex-1 overflow-y-auto max-h-[660px] custom-scrollbar'>

              {isLoadingDetail ? (
                <div className='py-16 text-center text-xs text-gray-400'>Memuat data hasil...</div>
              ) : !selectedCategoryId ? (
                <div className='py-16 text-center text-xs text-gray-400'>Pilih nomor lomba dari daftar di sebelah kiri.</div>
              ) : !detail ? (
                <div className='py-16 text-center text-xs text-gray-400'>Gagal memuat data hasil.</div>
              ) : activeTab === 'sementara' ? (
                detail.sementara.length === 0 ? (
                  <div className='py-16 text-center text-xs text-gray-400'>Belum ada data hasil sementara.</div>
                ) : (
                  <div className='w-full overflow-x-auto'>
                    <table className='w-full min-w-[680px] text-left border-collapse'>
                      <thead>
                        <tr className='text-[10px] font-bold text-gray-400 border-b border-gray-100'>
                          <th className='py-3 px-4 w-14 text-center'>Seri</th>
                          <th className='py-3 px-4 w-14 text-center'>Lane</th>
                          {!isEstafet && <th className='py-3 px-4'>Nama Atlet</th>}
                          <th className='py-3 px-4'>Institusi</th>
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
                            <td className='py-3 px-4 text-[11px] font-medium text-gray-500'>{row.institusi}</td>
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
                            <th className='py-3 px-4'>Institusi</th>
                            <th className='py-3 px-6 w-32'>Waktu</th>
                          </tr>
                        </thead>
                        <tbody className='divide-y divide-gray-100/50'>
                          {(() => {
                            const isEstafet = (selectedCategoryMeta?.stroke?.toLowerCase().match(/estafet|4x|4 x/i) || selectedCategoryMeta?.name?.toLowerCase().match(/estafet|4x|4 x/i));
                            let displayRows = group.rows;
                            
                            return displayRows.map((row, rIdx) => {
                              const athleteName = row.nama;
                              return (
                                <tr key={rIdx} className={`transition-colors ${getRankRowBg(row.rank)}`}>
                                  <td className='py-3 px-6 text-center'>
                                    {renderRankBadge(row.rank)}
                                  </td>
                                  {!isEstafet && <td className='py-3 px-4 text-xs font-bold text-gray-800'>{athleteName}</td>}
                                  <td className='py-3 px-4 text-[11px] font-medium text-gray-500'>{row.institusi}</td>
                                <td className='py-3 px-6 text-[11px] font-bold text-gray-700 tabular-nums'>
                                  <div className="flex items-center gap-x-2">
                                    <span>{row.waktu ?? '—'}</span>
                                    {row.is_disqualified && (
                                      <span className='px-1.5 py-0.5 border border-[#198182] text-[#198182] rounded text-[9px] font-extrabold'>DQ</span>
                                    )}
                                    {row.is_sparing && (
                                      <span className='px-1.5 py-0.5 border border-orange-500 text-orange-500 rounded text-[9px] font-extrabold'>SP</span>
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


