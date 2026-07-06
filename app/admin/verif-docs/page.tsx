'use client'

import React, { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import ModalDetailAtlet from '@/components/admin/ModalDetailAtlet'

interface DocumentItem {
  id: string
  file_name: string
  file_path: string
  doc_type: string
  status: 'PENDING' | 'VERIFIED' | 'REJECTED'
  rejection_reason?: string
  uploaded_at: string
}

interface AthleteData {
  id: string
  full_name: string
  gender: 'MALE' | 'FEMALE'
  age: number
  institution: string
  student_id: string
  status: 'PENDING' | 'VERIFIED' | 'REJECTED'
  manager: { id: string; name: string; phone?: string | null } | null
  documents: DocumentItem[]
  created_at: string
}

export default function VerifDocsPage() {
  // ✅ Simpan full object atlet, bukan hanya id
  const [selectedAthlete, setSelectedAthlete] = useState<AthleteData | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  const [athletes, setAthletes] = useState<AthleteData[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [isExporting, setIsExporting] = useState(false)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [activeTab, setActiveTab] = useState<'PENDING' | 'REJECTED' | 'VERIFIED' | 'ALL'>('PENDING')

  const fetchAthletes = async () => {
    try {
      setLoading(true)
      const url = `/api/athletes?limit=1000`
      const res = await fetchWithAuth(url, { method: 'GET' })
      if (!res.ok) throw new Error('Gagal memuat data')
      const result = await res.json()
      setAthletes(result.data || [])
    } catch (error) {
      console.error('Gagal memuat dokumen atlet:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAthletes() }, [])

  // ✅ Kirim full object atlet ke modal
  const handleOpenDetail = (athlete: AthleteData) => {
    setSelectedAthlete(athlete)
    setIsDetailOpen(true)
  }

  const handleSuccessUpdate = () => {
    setIsDetailOpen(false)
    setSelectedAthlete(null)
    fetchAthletes()
  }

  const filteredAthletes = athletes.filter(a => {
    const q = searchQuery.toLowerCase()
    const matchSearch = a.full_name?.toLowerCase().includes(q) ||
                        a.institution?.toLowerCase().includes(q)
    
    let matchTab = true
    if (activeTab === 'PENDING') matchTab = a.documents.some(d => d.status === 'PENDING')
    else if (activeTab === 'REJECTED') matchTab = a.documents.some(d => d.status === 'REJECTED')
    else if (activeTab === 'VERIFIED') matchTab = a.documents.some(d => d.status === 'VERIFIED')

    return matchSearch && matchTab
  })

  const countByStatus = (status: 'PENDING' | 'VERIFIED' | 'REJECTED') =>
    athletes.filter(a => a.documents.some(d => d.status === status)).length

  const getDocStatusIcon = (status: string) => {
    if (status === 'VERIFIED') return <Icon icon="mdi:check" className="text-[#2ECC71] text-xs" />
    if (status === 'REJECTED') return <Icon icon="mdi:close" className="text-red-500 text-xs" />
    return <Icon icon="mdi:clock-outline" className="text-amber-500 text-xs" />
  }

  const downloadVerifDocsPdf = () => {
    try {
      setIsExporting(true)
      if (filteredAthletes.length === 0) {
        alert("Tidak ada data untuk diekspor pada filter ini.")
        return
      }

      const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' })
      let currentY = 15

      // Header dengan font bold
      doc.setFont("helvetica", "bold").setFontSize(12)
      doc.text("LAPORAN STATUS DOKUMEN ATLET", 14, currentY)
      doc.setFontSize(9).setFont("helvetica", "normal")
      doc.text(`Tanggal Ekspor: ${new Date().toLocaleDateString('id-ID')}`, 14, currentY + 5)
      
      const filterText = activeTab === 'ALL' ? 'Semua' : 
                         activeTab === 'PENDING' ? 'Menunggu Verifikasi' : 
                         activeTab === 'REJECTED' ? 'Perlu Revisi' : 'Terverifikasi'
      doc.text(`Kategori Status: ${filterText}`, 14, currentY + 10)
      
      currentY += 15

      const bodyData = filteredAthletes.map((a, index) => {
        const totalDocs = a.documents.length
        const verifiedCount = a.documents.filter(d => d.status === 'VERIFIED').length
        
        let statusText = 'Belum Ada Dokumen'
        if (totalDocs > 0) {
          if (a.documents.some(d => d.status === 'PENDING')) statusText = `Sedang Ditinjau (${verifiedCount}/${totalDocs})`
          else if (a.documents.some(d => d.status === 'REJECTED')) statusText = `Perlu Revisi (${verifiedCount}/${totalDocs})`
          else if (verifiedCount === totalDocs) statusText = `Terverifikasi (${verifiedCount}/${totalDocs})`
          else statusText = `Terverifikasi Sebagian (${verifiedCount}/${totalDocs})`
        }

        return [
          (index + 1).toString(),
          a.id.substring(0, 8).toUpperCase(),
          a.full_name,
          a.institution || '-',
          statusText
        ]
      })

      // Desain tabel meniru standar format Buku Acara (garis hitam tebal)
      autoTable(doc, {
        startY: currentY,
        head: [['No', 'ID', 'Nama Atlet', 'Sekolah / Institusi', 'Status Dokumen']],
        body: bodyData,
        theme: 'plain',
        headStyles: { 
          fontStyle: 'bold',
          textColor: [0, 0, 0],
          lineWidth: { top: 0.6, bottom: 0.6 },
          lineColor: [0, 0, 0]
        },
        bodyStyles: {
          textColor: [0, 0, 0]
        },
        styles: { fontSize: 8, cellPadding: 2 },
        columnStyles: { 
          0: { halign: 'center', cellWidth: 12 },
          1: { cellWidth: 25 },
          2: { cellWidth: 65 },
          3: { cellWidth: 50 },
          4: { cellWidth: 35 }
        },
        didDrawPage: (data) => {
          // Garis bawah tebal di akhir tabel pada setiap halaman
          const tableY = data.cursor?.y || 0
          doc.setLineWidth(0.6)
          doc.line(data.settings.margin.left, tableY, doc.internal.pageSize.width - data.settings.margin.right, tableY)
        }
      })

      doc.save(`Laporan_Verif_Dokumen_${new Date().toISOString().split('T')[0]}.pdf`)
    } catch (err) {
      console.error(err)
      alert("Terjadi kesalahan sistem saat mengekspor PDF.")
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <>
      <main className='px-4 md:pl-[290px] md:pr-8 py-6 md:py-8 w-full min-h-screen flex flex-col gap-y-6'>

        {/* Header */}
        <div className='flex items-start justify-between'>
          <div className='flex flex-col gap-y-1.5'>
            <h1 className='text-[28px] font-extrabold text-[#198182] tracking-tight'>Verifikasi Dokumen</h1>
            <p className='text-xs text-gray-500 font-medium'>Tinjau dan verifikasi dokumen atlet yang telah diunggah</p>
          </div>
          <Image src="/logo_gsc.png" alt="Logo" width={59} height={59} className="object-contain" />
        </div>

        {/* Top Cards */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
          {/* Card 1: PENDING */}
          <div className="w-full drop-shadow-gsc bg-white rounded-2xl p-5 border border-gray-100 flex flex-col justify-between min-h-[160px]">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-[45px] h-[45px] bg-[#FFF9E6] text-[#F39C12] rounded-full flex items-center justify-center text-2xl">
                <Icon icon="mdi:alert" />
              </div>
              <div>
                <h2 className="text-[28px] font-bold text-[#198182] leading-none">{loading ? '...' : countByStatus('PENDING')}</h2>
                <p className="text-xs font-semibold text-[#198182] mt-1">Menunggu Verifikasi</p>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[10px] font-bold text-gray-700'>Memerlukan peninjauan segera</span>
            </div>
          </div>

          {/* Card 2: REJECTED */}
          <div className="w-full drop-shadow-gsc bg-white rounded-2xl p-5 border border-gray-100 flex flex-col justify-between min-h-[160px]">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-[45px] h-[45px] bg-[#FCE8E6] text-[#E63946] rounded-full flex items-center justify-center text-2xl">
                <Icon icon="mdi:close-circle-outline" />
              </div>
              <div>
                <h2 className="text-[28px] font-bold text-[#198182] leading-none">{loading ? '...' : countByStatus('REJECTED')}</h2>
                <p className="text-xs font-semibold text-[#198182] mt-1">Perlu Revisi</p>
              </div>
            </div>
            <div className='bg-[#FFF9E6]/50 rounded-lg px-3 py-2'>
              <span className='text-[10px] font-bold text-[#124747]'>Dikembalikan ke manajer</span>
            </div>
          </div>

          {/* Card 3: VERIFIED */}
          <div className="w-full drop-shadow-gsc bg-white rounded-2xl p-5 border border-gray-100 flex flex-col justify-between min-h-[160px]">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-[45px] h-[45px] bg-[#E8F8F0] text-[#2ECC71] rounded-full flex items-center justify-center text-2xl">
                <Icon icon="ep:success-filled" />
              </div>
              <div>
                <h2 className="text-[28px] font-bold text-[#198182] leading-none">{loading ? '...' : countByStatus('VERIFIED')}</h2>
                <p className="text-xs font-semibold text-[#198182] mt-1">Terverifikasi</p>
              </div>
            </div>
            <div className='bg-gray-50 rounded-lg px-3 py-2'>
              <span className='text-[10px] font-medium text-gray-500'>Sesuai ketentuan regulasi</span>
            </div>
          </div>

          {/* Card 4: EXPORT */}
          <div className="w-full drop-shadow-gsc bg-white rounded-2xl p-5 border border-gray-100 flex flex-col justify-between min-h-[160px]">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-[45px] h-[45px] bg-[#E6F3F3] text-[#198182] rounded-full flex items-center justify-center text-xl">
                <Icon icon="fa7-solid:file-import" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#198182] leading-none mt-1">Export Data</h2>
                <p className="text-[10px] font-semibold text-gray-500 mt-1">Ekspor Excel</p>
              </div>
            </div>
            <button 
              onClick={downloadVerifDocsPdf}
              disabled={isExporting}
              className={`w-full mt-4 bg-[#198182] hover:bg-[#14696a] text-white text-xs font-semibold py-2.5 px-3 rounded-lg flex items-center justify-between transition-all ${isExporting ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
              <span>{isExporting ? 'Memproses...' : 'Unduh Data'}</span>
              <Icon icon="mdi:arrow-right" className="text-sm" />
            </button>
          </div>
        </div>

        {/* Table Container */}
        <div className='bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col gap-y-4'>

          {/* Tabs & Search */}
          <div className='flex flex-col md:flex-row md:items-center justify-between border-b border-gray-100 gap-y-4'>
            <div className='flex items-center gap-x-4 md:gap-x-6 overflow-x-auto custom-scrollbar w-full md:w-auto pb-1 md:pb-0'>
              {(['PENDING', 'REJECTED', 'VERIFIED', 'ALL'] as const).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`text-xs font-bold pb-2 md:pb-3 px-1 transition-all whitespace-nowrap ${
                    activeTab === tab
                      ? tab === 'REJECTED' ? 'text-[#F39C12] border-b-2 border-[#F39C12]'
                      : tab === 'VERIFIED' ? 'text-[#2ECC71] border-b-2 border-[#2ECC71]'
                      : 'text-[#198182] border-b-2 border-[#198182]'
                      : 'text-gray-400'
                  }`}>
                  {tab === 'PENDING' ? 'Menunggu Verifikasi'
                    : tab === 'REJECTED' ? 'Perlu Revisi'
                    : tab === 'VERIFIED' ? 'Terverifikasi'
                    : 'Semua'}
                </button>
              ))}
            </div>

            <div className='relative pb-3 w-full md:w-auto'>
              <Icon icon="mdi:magnify" className='absolute left-3 top-[35%] md:top-1/2 -translate-y-1/2 text-gray-400 text-lg' />
              <input type="text" value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau asal sekolah..."
                className='pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#198182] w-full md:w-56' />
            </div>
          </div>

          {/* Table */}
          <div className='w-full overflow-x-auto'>
            <table className='w-full text-left border-collapse'>
              <thead>
                <tr className='bg-gray-50/50 text-gray-500 text-[10px] font-bold border-b border-gray-100'>
                  <th className='py-3 px-4 rounded-tl-xl'>Nama Atlet</th>
                  <th className='py-3 px-4'>Kategori</th>
                  <th className='py-3 px-4'>Sekolah / Institusi</th>
                  <th className='py-3 px-4'>Manager</th>
                  <th className='py-3 px-4'>Dokumen Terlampir</th>
                  <th className='py-3 px-4'>Status</th>
                  <th className='py-3 px-4 rounded-tr-xl text-center'>Aksi</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-100'>
                {loading ? (
                  <tr><td colSpan={7} className="text-center py-8 text-xs text-gray-400">Memuat data...</td></tr>
                ) : filteredAthletes.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-8 text-xs text-gray-400">Tidak ada data atlet.</td></tr>
                ) : (
                  filteredAthletes.map((row) => {
                    const verifiedCount = row.documents.filter(d => d.status === 'VERIFIED').length
                    const totalDocs = row.documents.length
                    const initials = row.full_name?.substring(0, 2).toUpperCase() || '??'

                    return (
                      <tr key={row.id} className='hover:bg-gray-50/50 transition-colors'>
                        <td className='py-4 px-4'>
                          <div className='flex items-center gap-x-3'>
                            <div className='w-9 h-9 rounded-full bg-[#E6F3F3] text-[#198182] font-bold text-xs flex items-center justify-center flex-shrink-0'>
                              {initials}
                            </div>
                            <div>
                              <p className='text-xs font-bold text-gray-900'>{row.full_name}</p>
                              <p className='text-[10px] text-gray-400'>ID: {row.id.substring(0, 8).toUpperCase()}</p>
                            </div>
                          </div>
                        </td>
                        <td className='py-4 px-4 text-xs font-bold text-gray-700'>
                          {row.gender === 'MALE' ? 'Putra' : 'Putri'}
                        </td>
                        <td className='py-4 px-4'>
                          <span className='text-[11px] font-medium text-gray-600 block w-40 truncate'>
                            {row.institution || '-'}
                          </span>
                        </td>
                        <td className='py-4 px-4'>
                          <div>
                            <p className='text-xs font-bold text-gray-900'>{row.manager?.name || '-'}</p>
                            <p className='text-[10px] text-gray-400'>
                              {row.manager?.phone ? `${row.manager.phone}` : '-'}
                            </p>
                          </div>
                        </td>
                        <td className='py-4 px-4'>
                          <div className='flex flex-col gap-y-1'>
                            {row.documents.length === 0 ? (
                              <span className='text-[10px] text-gray-400 italic'>Belum ada dokumen</span>
                            ) : (
                              row.documents.map((doc) => (
                                <div key={doc.id} className='flex items-center gap-x-1.5'>
                                  <Icon icon={doc.file_name?.endsWith('.pdf') ? 'mdi:file-pdf-box' : 'mdi:image'}
                                    className='text-gray-400 text-sm flex-shrink-0' />
                                  <span className='text-[10px] font-medium text-gray-600 truncate max-w-[120px]'>
                                    {doc.file_name}
                                  </span>
                                  {getDocStatusIcon(doc.status)}
                                </div>
                              ))
                            )}
                            <span className={`text-[10px] font-bold mt-0.5 ${verifiedCount === totalDocs && totalDocs > 0 ? 'text-[#2ECC71]' : 'text-red-500'}`}>
                              {verifiedCount}/{totalDocs} Verified
                            </span>
                          </div>
                        </td>
                        <td className='py-4 px-4'>
                          <div className='flex flex-col gap-y-1'>
                            {row.documents.length === 0 ? (
                              <span className='text-[10px] font-bold text-gray-500 flex items-center gap-x-1'>
                                <Icon icon="mdi:file-hidden" /> Belum Ada
                              </span>
                            ) : row.documents.some(d => d.status === 'PENDING') ? (
                              <span className='text-[10px] font-bold text-[#F39C12] flex items-center gap-x-1'>
                                <Icon icon="mdi:alert" /> Ditinjau
                              </span>
                            ) : row.documents.some(d => d.status === 'REJECTED') ? (
                              <span className='text-[10px] font-bold text-red-500 flex items-center gap-x-1'>
                                <Icon icon="mdi:close-circle" /> Perlu Revisi
                              </span>
                            ) : (
                              <span className='text-[10px] font-bold text-[#2ECC71] flex items-center gap-x-1'>
                                <Icon icon="mdi:check-circle" /> Terverifikasi
                              </span>
                            )}
                            <span className='text-[9px] text-gray-400'>
                              {new Date(row.created_at).toLocaleDateString('id-ID', {
                                day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                              })}
                            </span>
                          </div>
                        </td>
                        <td className='py-4 px-4 text-center'>
                          {/* ✅ Kirim full object row ke handler */}
                          <button onClick={() => handleOpenDetail(row)}
                            className='bg-[#198182] hover:bg-[#124747] text-white text-[11px] font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer flex items-center gap-x-1 mx-auto'>
                            Lihat Detail & Review <Icon icon="mdi:arrow-right" />
                          </button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className='border-t border-gray-100 pt-4'>
            <span className='text-[11px] font-bold text-[#198182]'>
              Total terfilter: {filteredAthletes.length} data atlet
            </span>
          </div>
        </div>
      </main>

      {/* ✅ Kirim selectedAthlete (object) bukan selectedAthleteId (string) */}
      {isDetailOpen && selectedAthlete && (
        <ModalDetailAtlet
          isOpen={isDetailOpen}
          athlete={selectedAthlete}
          onClose={() => { setIsDetailOpen(false); setSelectedAthlete(null) }}
          onSuccess={handleSuccessUpdate}
        />
      )}
    
  
    </>
  )
}

