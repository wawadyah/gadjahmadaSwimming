'use client'

import SidebarAdmin from '@/components/SidebarAdmin'
import React, { useState, useEffect, useCallback } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import ModalApprovalBukuAcara from '@/components/admin/ModalApprovalBukuAcara'
import jsPDF from 'jspdf' // Menggunakan huruf kecil 'jspdf' agar tidak error module ts(2306)
import autoTable from 'jspdf-autotable'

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
  const [pageState, setPageState] = useState<PageState>('generated')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedLomba, setSelectedLomba] = useState<any>(null)
  const [categories, setCategories] = useState<CategoryBukuAcara[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isExporting, setIsExporting] = useState(false) 

  const [currentPage, setCurrentPage] = useState(1)
  const [pagination, setPagination] = useState<Pagination>({
    page: 1, limit: 5, totalItems: 0, totalPages: 1,
  })

  const fetchBukuAcaraData = useCallback(async (page = 1) => {
    try {
      setIsLoading(true)
      const res = await fetchWithAuth(
        `/api/admin/buku-acara?page=${page}`,
        { method: 'GET' }
      )
      if (res.ok) {
        const result = await res.json()
        setCategories(result.data || [])
        if (result.pagination) setPagination(result.pagination)
      }
    } catch (error) {
      console.error('Gagal memuat data buku acara:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchBukuAcaraData(currentPage)
  }, [fetchBukuAcaraData, currentPage])

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleGenerateBukuAcara = async () => {
    try {
      setIsLoading(true)
      const res = await fetchWithAuth('/api/admin/buku-acara/generate', { method: 'POST' })
      if (res.ok) {
        alert('Buku acara sukses di-generate!')
        setPageState('generated')
        fetchBukuAcaraData(1)
      } else {
        const err = await res.json()
        alert(err.message || 'Gagal membuat buku acara.')
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleApproveClick = (lomba: CategoryBukuAcara) => {
    setSelectedLomba({
      id: lomba.id,
      nomor: `${lomba.distance_meters}m ${lomba.stroke} - ${lomba.name}`,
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
        alert("Tidak ada nomor lomba yang telah terverifikasi untuk diekspor saat ini.")
        return
      }

      const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' })
      let currentY = 20

      // Desain Header Dokumen PDF
      doc.setFont("helvetica", "bold").setFontSize(18).setTextColor(25, 129, 130)
      doc.text("BUKU ACARA OFFICIAL (TERVERIFIKASI)", 14, currentY)
      doc.setFontSize(10).setFont("helvetica", "normal").setTextColor(100)
      doc.text(`Tanggal Ekspor: ${new Date().toLocaleDateString('id-ID')}`, 14, currentY + 7)
      
      currentY = 35
      let validTablesCount = 0

      // Iterasi data kategori terverifikasi
      for (const cat of verifiedCategories) {
        try {
          const resDetail = await fetchWithAuth(`/api/admin/buku-acara/${cat.id}`, { method: 'GET' })
          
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
          doc.text(`${cat.distance_meters}m ${cat.stroke} (${genderLabel})`, 14, currentY)
          currentY += 5

          const heats = rawHeats.map((heat: any) => ({
            num: heat.heat_number,
            results: [...(heat.results || [])].sort((a, b) => a.lane_number - b.lane_number)
          }))

          heats.forEach((h: any) => {
            autoTable(doc, {
              startY: currentY,
              head: [[`Heat ${h.num}`, 'Nama Atlet / ID', 'Institusi', 'Seed Time']],
              body: h.results.map((r: any) => [
                r.lane_number.toString(), 
                `${r.athlete_name}\n(${r.student_id || '-'})`, 
                r.institution || '-', 
                r.seed_time || '-'
              ]),
              theme: 'striped',
              headStyles: { fillColor: [25, 129, 130] },
              styles: { fontSize: 8, cellPadding: 2 },
              columnStyles: { 
                0: { halign: 'center', cellWidth: 18 }, // Menggunakan cellWidth yang aman bagi ts(2353)
                3: { font: 'courier', fontStyle: 'bold', cellWidth: 25 } 
              }
            })
            currentY = (doc as any).lastAutoTable.finalY + 8
          })
          
          currentY += 4
          validTablesCount++
        } catch (innerErr) {
          console.error(`Gagal memproses kategori ID ${cat.id}:`, innerErr)
        }
      }

      if (validTablesCount === 0) {
        alert("Gagal mengekspor: Data detail lintasan dari nomor lomba terkait belum siap/kosong di server.")
        return
      }

      doc.save(`Buku_Acara_Terverifikasi_${new Date().toISOString().split('T')[0]}.pdf`)
    } catch (err) {
      console.error(err)
      alert("Terjadi kesalahan sistem saat mengekspor PDF.")
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <SidebarAdmin />

      <main className='pl-[290px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6'>

        {/* Header */}
        <div className='flex items-start justify-between'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Buku Acara</h1>
            <p className='text-xs text-gray-500 font-medium'>Informasi urutan heat dan lane sebelum pertandingan dimulai</p>
          </div>
          
          <div className="flex items-center gap-x-4 flex-shrink-0">
            {/* Tombol ekspor di sini sudah dihapus karena dipindahkan ke card kuning */}
            <div className='w-16 h-12 bg-gray-200 rounded-lg overflow-hidden'>
              <Image src="/images/login/logo_gsc.png" alt="Logo" width={64} height={48} className="object-cover w-full h-full" />
            </div>
          </div>
        </div>

        {/* Dev Controls */}
        <div className="flex gap-x-2 bg-gray-100 p-2 rounded-xl border border-gray-200 w-fit">
          <span className="text-xs font-bold text-gray-500 self-center mr-2">Simulasi:</span>
          {(['dibuka', 'ditutup', 'generated'] as PageState[]).map(s => (
            <button key={s} type="button" onClick={() => setPageState(s)}
              className={`text-[10px] px-3 py-1 rounded-md font-bold transition-colors cursor-pointer ${
                pageState === s ? 'bg-[#198182] text-white' : 'bg-white text-gray-600'
              }`}>
              {s === 'dibuka' ? 'Pendaftaran Dibuka'
                : s === 'ditutup' ? 'Pendaftaran Ditutup'
                : 'Sudah Generate'}
            </button>
          ))}
        </div>

        {/* Status Cards */}
        {pageState !== 'generated' ? (
  <div className='grid grid-cols-3 gap-4'>
    <div className='col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col gap-y-6'>
      <div className='flex items-center justify-between border-b border-gray-100 pb-4'>
        <h2 className='text-base font-bold text-gray-900'>Status Pendaftaran</h2>
        <span className={`text-[10px] font-bold px-3 py-1 rounded-md ${
          pageState === 'dibuka' ? 'bg-[#E8F8F0] text-[#2ECC71]' : 'bg-[#FCE8E6] text-[#E63946]'
        }`}>
          Pendaftaran {pageState === 'dibuka' ? 'Dibuka' : 'Ditutup'}
        </span>
      </div>
      <div className='flex items-center gap-x-12'>
        <div>
          <span className='text-xs font-medium text-gray-500'>Deadline Pendaftaran</span>
          <p className='text-lg font-extrabold text-gray-900'>30 Juli 2026, 23:59</p>
        </div>
        <div className='w-px h-10 bg-gray-200' />
        <div>
          <span className='text-xs font-medium text-gray-500'>Sisa Waktu</span>
          <p className='text-lg font-extrabold text-[#198182]'>
            {pageState === 'dibuka' ? '3 Hari 12 Jam 25 Menit' : '0 Hari 0 Jam 0 Menit'}
          </p>
        </div>
      </div>
    </div>

    <div className='col-span-1 bg-[#E8F8F0]/40 rounded-2xl p-6 border border-[#D1F2DF] shadow-sm flex flex-col justify-between'>
      <div>
        <div className='flex items-center gap-x-2 text-[#124747] mb-2'>
          <Icon icon="mdi:alert-circle" className='text-xl' />
          <h2 className='text-sm font-bold'>Tentang Buku Acara</h2>
        </div>
        <p className='text-[10px] font-medium text-gray-600 leading-relaxed text-justify'>
          Buku acara berisi urutan pertandingan (heat & lane) berdasarkan seed time. Setelah pendaftaran ditutup, Anda dapat membuat buku acara.
        </p>
      </div>
      <button
        type="button"
        disabled={pageState === 'dibuka' || isLoading}
        onClick={handleGenerateBukuAcara}
        className={`mt-4 text-[10px] font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-x-2 transition-all w-fit self-end cursor-pointer ${
          pageState === 'dibuka' ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-[#124747] text-white hover:bg-[#198182] shadow-md'
        }`}>
        Generate Buku Acara <Icon icon="mdi:arrow-right" />
      </button>
    </div>
  </div>
) : (
  <div className='grid grid-cols-3 gap-4'>
    <div className='col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col gap-y-4'>
      <div className='flex items-center justify-between border-b border-gray-100 pb-4'>
        <h2 className='text-base font-bold text-gray-900'>Status Buku Acara</h2>
        <span className='bg-[#FFF9E6] text-[#F39C12] text-[10px] font-bold px-3 py-1 rounded-md'>
          Draft — Menunggu Review
        </span>
      </div>
      <div className='flex items-center gap-x-3'>
        <div className='w-10 h-10 rounded-full bg-[#E8F8F0] text-[#2ECC71] flex items-center justify-center text-xl flex-shrink-0'>
          <Icon icon="ep:success-filled" />
        </div>
        <div>
          <p className='text-sm font-bold text-gray-900'>Generate Selesai</p>
          <p className='text-[10px] text-gray-400'>Silakan review setiap nomor lomba sebelum dipublikasi ke manajer</p>
        </div>
      </div>
    </div>

    {/* POSISI BARU BUTTON EKSPOR DI DALAM CARD KUNING */}
    <div className='col-span-1 bg-[#FFF9E6]/60 rounded-2xl p-6 border border-[#FDEBD0] shadow-sm flex flex-col justify-between'>
      <div>
        <div className='flex items-center gap-x-2 text-[#D35400] mb-2'>
          <Icon icon="mdi:alert-circle" className='text-xl' />
          <h2 className='text-sm font-bold'>Perhatian</h2>
        </div>
        <p className='text-[10px] font-medium text-gray-700 leading-relaxed'>
          Buku acara masih dalam tahap draft. Setelah setiap nomor lomba diverifikasi, hasilnya akan tampil otomatis di halaman manajer.
        </p>
      </div>

      {/* Button Ekspor diletakkan di bagian bawah card kuning */}
      <button 
        type="button"
        onClick={downloadAllBukuAcaraPdf}
        disabled={isExporting}
        className={`mt-4 bg-[#F39C12] hover:bg-[#D35400] text-white px-4 py-2.5 rounded-xl text-[10px] font-bold flex items-center justify-center gap-x-2 transition-all shadow-sm w-fit self-end cursor-pointer ${
          isExporting ? 'opacity-50 cursor-not-allowed' : ''
        }`}
      >
        <span>{isExporting ? 'Memproses PDF...' : 'Ekspor Data'}</span>
        <Icon icon="mdi:file-document-edit-outline" className='text-base text-white' />
      </button>
    </div>
  </div>
)}

        {/* Tabel Daftar Kategori */}
        <div className='w-full drop-shadow-gsc bg-white rounded-2xl p-6 border border-gray-100 flex flex-col gap-y-4 relative'>
          {isLoading && (
            <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-2xl">
              <span className="text-gray-500 font-bold text-sm">Memuat data...</span>
            </div>
          )}
          <div className='flex items-center justify-between'>
            <div>
              <h3 className='text-sm font-bold text-gray-900'>Daftar Nomor Perlombaan</h3>
              <p className='text-[10px] text-gray-400 mt-0.5'>
                Halaman {pagination.page} dari {pagination.totalPages} •{' '}
                {pagination.totalItems} nomor lomba total
              </p>
            </div>
            <button type="button" onClick={() => fetchBukuAcaraData(currentPage)}
              className="text-gray-400 hover:text-[#198182] transition-colors cursor-pointer p-2 bg-gray-50 rounded-lg hover:bg-[#E6F3F3]">
              <Icon icon="mdi:refresh" className="text-lg" />
            </button>
          </div>

          <div className="w-full overflow-x-auto">
            <table className='w-full text-left text-xs border-collapse'>
              <thead>
                <tr className='bg-[#E6F3F3]/50 border-b border-gray-100 font-bold text-[#198182]'>
                  <th className='py-3 px-4 rounded-l-xl'>Nomor Lomba</th>
                  <th className='py-3 px-4'>Kategori</th>
                  <th className='py-3 px-4 text-center'>Total Peserta</th>
                  <th className='py-3 px-4 text-center'>Total Heat</th>
                  <th className='py-3 px-4 text-center'>Status</th>
                  <th className='py-3 px-4 rounded-r-xl text-center'>Aksi</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-50 text-gray-700 font-medium'>
                {categories.length === 0 && !isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-400 text-xs">
                    Belum ada kategori lomba terdaftar.
                  </td>
                </tr>
              ) : (
                categories.map((lomba) => (
                  <tr key={lomba.id} className='hover:bg-gray-50/60 transition-colors'>
                    <td className='py-4 px-6 font-bold text-gray-900'>
                      {lomba.distance_meters}m {lomba.stroke}
                    </td>
                    <td className='py-4 px-6 text-gray-500'>
                      Individu — {lomba.gender === 'MALE' ? 'Putra' : lomba.gender === 'FEMALE' ? 'Putri' : 'Campuran'}
                    </td>
                    <td className='py-4 px-6 text-center font-bold text-gray-900'>
                      {lomba._count?.registrations || 0} Atlet
                    </td>
                    <td className='py-4 px-6 text-center'>
                      {lomba._count?.race_heats > 0 ? (
                        <span className='bg-[#E6F3F3] text-[#198182] font-bold px-2.5 py-1 rounded-md text-[11px]'>
                          {lomba._count.race_heats} Heat
                        </span>
                      ) : (
                        <span className='text-gray-400 text-[11px]'>Belum di-generate</span>
                      )}
                    </td>

                    <td className='py-4 px-6 text-center'>
                      {lomba.is_curated ? (
                        <span className='bg-[#E8F8F0] text-[#2ECC71] text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-x-1 w-fit mx-auto'>
                          <Icon icon="mdi:check-circle" className='text-sm' />
                          Terverifikasi
                        </span>
                      ) : (
                        <span className='bg-[#FFF9E6] text-[#F39C12] text-[10px] font-bold px-2.5 py-1 rounded-full w-fit mx-auto block'>
                          Belum Review
                        </span>
                      )}
                    </td>

                    <td className='py-4 px-6 text-center'>
                      {lomba.is_curated ? (
                        <button
                          disabled
                          className='bg-gray-100 text-gray-400 text-[10px] font-bold py-1.5 px-4 rounded-lg flex items-center gap-x-1.5 mx-auto cursor-not-allowed'>
                          <Icon icon="mdi:check" className='text-sm' /> Sudah Diverifikasi
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleApproveClick(lomba)}
                          className='bg-[#198182] hover:bg-[#124747] text-white text-[10px] font-bold py-1.5 px-4 rounded-lg flex items-center gap-x-1.5 mx-auto transition-all cursor-pointer shadow-sm'>
                          <Icon icon="mdi:eye" className='text-sm' /> Review Lintasan
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className='pt-2 flex items-center justify-between'>
              <span className='text-[10px] font-medium text-gray-400'>
                Menampilkan {((currentPage - 1) * pagination.limit) + 1}–
                {Math.min(currentPage * pagination.limit, pagination.totalItems)} dari{' '}
                {pagination.totalItems} nomor lomba
              </span>
              <div className='flex items-center gap-x-1'>
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                  className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-[#E6F3F3] hover:border-[#198182] hover:text-[#198182] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer">
                  <Icon icon="mdi:chevron-left" className='text-base' />
                </button>

                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} type="button" onClick={() => handlePageChange(p)}
                    className={`w-7 h-7 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer
                      ${p === currentPage
                        ? 'bg-[#198182] border-[#198182] text-white'
                        : 'border-gray-200 text-gray-500 hover:bg-[#E6F3F3] hover:border-[#198182] hover:text-[#198182]'}`}>
                    {p}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={currentPage === pagination.totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                  className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-[#E6F3F3] hover:border-[#198182] hover:text-[#198182] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer">
                  <Icon icon="mdi:chevron-right" className='text-base' />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {selectedLomba && (
        <ModalApprovalBukuAcara
          isOpen={isModalOpen}
          onClose={() => { setIsModalOpen(false); setSelectedLomba(null) }}
          onApproved={handleAfterApproved} // ─── Kirim fungsi yang sudah menerima parameter
          lombaData={selectedLomba}
        />
      )}
    </div>
  )
}