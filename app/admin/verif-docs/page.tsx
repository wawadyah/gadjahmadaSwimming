'use client'

import React, { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import ModalDetailAtlet from '@/components/admin/ModalDetailAtlet'
import { CardSkeleton, TableSkeleton, ProgressIndicator } from '@/components/ui/loading'
import {
  AdminPageLayout,
  AdminPageHeader,
  AdminStatCard,
  AdminPagination,
} from '@/components/admin/ui'
import { notify } from '@/lib/toast'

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
  institution_type?: string
  institution_address?: string
  city?: string
  province?: string
  postal_code?: string
  student_id: string
  status: 'PENDING' | 'VERIFIED' | 'REJECTED'
  manager: { id: string; name: string; phone?: string | null } | null
  documents: DocumentItem[]
  created_at: string
}

function normalizeJenjangDisplay(type?: string): 'SMA' | 'PERGURUAN TINGGI' | 'LAINNYA' {
  const upper = (type || '').toUpperCase().trim()
  if (upper === 'SMA') return 'SMA'
  if (upper === 'PERGURUAN TINGGI' || upper === 'PERGURUAN_TINGGI' || upper === 'PT') {
    return 'PERGURUAN TINGGI'
  }
  return 'LAINNYA'
}

function hasJenjangMismatch(institution?: string, institutionType?: string): boolean {
  const inst = (institution || '').toUpperCase()
  const jenjang = normalizeJenjangDisplay(institutionType)
  if (!inst || jenjang === 'LAINNYA') return false
  const looksLikeUni = /\b(UNIVERSITAS|INSTITUT|POLITEKNIK|SEKOLAH TINGGI|AKADEMI)\b/.test(inst)
  const looksLikeSchool = /\b(SMA|SMK|MA|MAN|SMAN|SMKN)\b/.test(inst)
  return (jenjang === 'SMA' && looksLikeUni) || (jenjang === 'PERGURUAN TINGGI' && looksLikeSchool)
}

function getAthleteDocBucket(a: AthleteData): 'PENDING' | 'REJECTED' | 'VERIFIED' {
  if (a.documents.length === 0) return 'PENDING'
  if (a.documents.some(d => d.status === 'PENDING')) return 'PENDING'
  if (a.documents.some(d => d.status === 'REJECTED')) return 'REJECTED'
  return 'VERIFIED'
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
  const [jenjangFilter, setJenjangFilter] = useState<'ALL' | 'SMA' | 'PERGURUAN TINGGI'>('ALL')
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [itemsPerPage, setItemsPerPage] = useState<number>(10)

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
      notify.error('Gagal memuat data dokumen atlet.')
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
    const q = searchQuery.toLowerCase().trim()
    const matchSearch = !q ||
      a.full_name?.toLowerCase().includes(q) ||
      a.institution?.toLowerCase().includes(q) ||
      a.student_id?.toLowerCase().includes(q) ||
      a.manager?.name?.toLowerCase().includes(q)

    const bucket = getAthleteDocBucket(a)
    const matchTab = activeTab === 'ALL' ? true : bucket === activeTab
    const matchJenjang = jenjangFilter === 'ALL' ? true : normalizeJenjangDisplay(a.institution_type) === jenjangFilter

    return matchSearch && matchTab && matchJenjang
  })

  const totalPages = Math.max(1, Math.ceil(filteredAthletes.length / itemsPerPage))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedAthletes = filteredAthletes.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage)

  const countByStatus = (status: 'PENDING' | 'VERIFIED' | 'REJECTED') =>
    athletes.filter(a => getAthleteDocBucket(a) === status).length

  const getDocStatusIcon = (status: string) => {
    if (status === 'VERIFIED') return <Icon icon="mdi:check" className="text-[#2ECC71] text-xs" />
    if (status === 'REJECTED') return <Icon icon="mdi:close" className="text-red-500 text-xs" />
    return <Icon icon="mdi:clock-outline" className="text-amber-500 text-xs" />
  }

  const downloadVerifDocsPdf = () => {
    if (isExporting) return
    try {
      setIsExporting(true)
      if (filteredAthletes.length === 0) {
        notify.warning('Tidak ada data untuk diekspor pada filter ini.')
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
                         activeTab === 'PENDING' ? 'Menunggu' : 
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
          a.student_id || '-',
          a.full_name,
          normalizeJenjangDisplay(a.institution_type),
          a.institution || '-',
          statusText
        ]
      })

      // Desain tabel meniru standar format Buku Acara (garis hitam tebal)
      autoTable(doc, {
        startY: currentY,
        head: [['No', 'NIS / NIM', 'Nama Atlet', 'Jenjang', 'Sekolah / Institusi', 'Status Dokumen']],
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
          0: { halign: 'center', cellWidth: 10 },
          1: { cellWidth: 22 },
          2: { cellWidth: 48 },
          3: { cellWidth: 28 },
          4: { cellWidth: 48 },
          5: { cellWidth: 32 }
        },
        didDrawPage: (data) => {
          // Garis bawah tebal di akhir tabel pada setiap halaman
          const tableY = data.cursor?.y || 0
          doc.setLineWidth(0.6)
          doc.line(data.settings.margin.left, tableY, doc.internal.pageSize.width - data.settings.margin.right, tableY)
        }
      })

      doc.save(`Laporan_Verif_Dokumen_${new Date().toISOString().split('T')[0]}.pdf`)
      notify.success('Laporan PDF verifikasi dokumen berhasil diunduh!')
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
        <AdminPageHeader
          title="Verifikasi Dokumen"
          showLogo={false}
          actions={
            <button
              type="button"
              onClick={downloadVerifDocsPdf}
              disabled={isExporting}
              className={`h-10 bg-[#198182] hover:bg-[#14696a] text-white text-xs font-semibold px-4 rounded-xl inline-flex items-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#198182] ${
                isExporting ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              <Icon icon="mdi:download" className="text-base" />
              <span>{isExporting ? 'Memproses...' : 'Unduh Data'}</span>
            </button>
          }
        />

        {/* Top Cards */}
        <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
          {loading && athletes.length === 0 ? (
            <>
              <CardSkeleton minHeightClass="min-h-[112px]" showAvatar lines={1} label="Memuat statistik menunggu..." />
              <CardSkeleton minHeightClass="min-h-[112px]" showAvatar lines={1} label="Memuat statistik perlu revisi..." />
              <CardSkeleton minHeightClass="min-h-[112px]" showAvatar lines={1} label="Memuat statistik terverifikasi..." />
            </>
          ) : (
            <>
              <AdminStatCard
                label="Menunggu"
                value={loading ? '...' : countByStatus('PENDING')}
                icon="mdi:alert"
                tone="warning"
                actionRequired={countByStatus('PENDING') > 0}
              />
              <AdminStatCard
                label="Perlu Revisi"
                value={loading ? '...' : countByStatus('REJECTED')}
                icon="mdi:close-circle-outline"
                tone="danger"
              />
              <AdminStatCard
                label="Terverifikasi"
                value={loading ? '...' : countByStatus('VERIFIED')}
                icon="ep:success-filled"
                tone="success"
              />
            </>
          )}
        </div>

        {/* Table Container */}
        <div className='gsc-table-card flex flex-col'>
          <div className='p-5 pb-4 flex flex-col gap-y-4'>

          {/* Tabs, Filter Jenjang & Search */}
          <div className='flex flex-col md:flex-row md:items-center justify-between border-b border-gray-100 gap-y-4'>
            <div className='flex items-center gap-x-4 md:gap-x-6 overflow-x-auto custom-scrollbar w-full md:w-auto pb-1 md:pb-0'>
              {(['PENDING', 'REJECTED', 'VERIFIED', 'ALL'] as const).map(tab => (
                <button key={tab} onClick={() => { setActiveTab(tab); setCurrentPage(1) }}
                  className={`text-xs font-bold pb-2 md:pb-3 px-1 transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === tab
                      ? tab === 'REJECTED' ? 'text-[#F39C12] border-b-2 border-[#F39C12]'
                      : tab === 'VERIFIED' ? 'text-[#2ECC71] border-b-2 border-[#2ECC71]'
                      : 'text-[#198182] border-b-2 border-[#198182]'
                      : 'text-gray-400'
                  }`}>
                  {tab === 'PENDING' ? 'Menunggu'
                    : tab === 'REJECTED' ? 'Perlu Revisi'
                    : tab === 'VERIFIED' ? 'Terverifikasi'
                    : 'Semua'}
                </button>
              ))}
            </div>

            <div className='flex flex-wrap items-center gap-2 pb-3 w-full md:w-auto'>
              <select
                value={jenjangFilter}
                onChange={(e) => { setJenjangFilter(e.target.value as 'ALL' | 'SMA' | 'PERGURUAN TINGGI'); setCurrentPage(1) }}
                className='h-10 px-3 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 bg-white focus:outline-none focus:border-[#198182] cursor-pointer'
              >
                <option value="ALL">Semua Jenjang</option>
                <option value="SMA">SMA</option>
                <option value="PERGURUAN TINGGI">Perguruan Tinggi</option>
              </select>

              <div className='relative flex-1 md:flex-initial'>
                <Icon icon="mdi:magnify" className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg' />
                <input type="text" value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1) }}
                  placeholder="Cari nama, NIS/NIM, institusi..."
                  className='h-10 pl-9 pr-4 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder:text-gray-400 bg-white focus:outline-none focus:border-[#198182] w-full md:w-60' />
              </div>
            </div>
          </div>

          {loading && athletes.length > 0 && (
            <ProgressIndicator label="Memperbarui daftar dokumen..." />
          )}

          {/* Table */}
          {loading && athletes.length === 0 ? (
            <TableSkeleton rows={6} columns={8} label="Memuat daftar dokumen atlet..." />
          ) : (
          <div className='w-full overflow-auto max-h-[60vh] custom-scrollbar'>
            <table className='w-full text-left border-collapse'>
              <thead className='sticky top-0 z-10 bg-gray-50'>
                <tr className='text-gray-500 text-[10px] font-bold border-b border-gray-100'>
                  <th className='py-3 px-4 rounded-tl-xl'>Nama Atlet</th>
                  <th className='py-3 px-4'>Gender</th>
                  <th className='py-3 px-4'>Jenjang</th>
                  <th className='py-3 px-4'>Sekolah / Institusi</th>
                  <th className='py-3 px-4'>Manager</th>
                  <th className='py-3 px-4'>Dokumen Terlampir</th>
                  <th className='py-3 px-4'>Status</th>
                  <th className='py-3 px-4 rounded-tr-xl text-center'>Aksi</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-100'>
                {paginatedAthletes.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-8 text-xs text-gray-400">Tidak ada data atlet.</td></tr>
                ) : (
                  paginatedAthletes.map((row) => {
                    const verifiedCount = row.documents.filter(d => d.status === 'VERIFIED').length
                    const totalDocs = row.documents.length
                    const initials = row.full_name?.substring(0, 2).toUpperCase() || '??'
                    const jenjangLabel = normalizeJenjangDisplay(row.institution_type)
                    const mismatch = hasJenjangMismatch(row.institution, row.institution_type)

                    return (
                      <tr key={row.id} className='hover:bg-gray-50/50 transition-colors'>
                        <td className='py-4 px-4'>
                          <div className='flex items-center gap-x-3'>
                            <div className='w-9 h-9 rounded-full bg-[#E6F3F3] text-[#198182] font-bold text-xs flex items-center justify-center flex-shrink-0'>
                              {initials}
                            </div>
                            <div>
                              <p className='text-xs font-bold text-gray-900'>{row.full_name}</p>
                              <p className='text-[10px] text-gray-400'>{row.student_id || 'NIS/NIM belum diisi'}</p>
                            </div>
                          </div>
                        </td>
                        <td className='py-4 px-4 text-xs font-bold text-gray-700'>
                          {row.gender === 'MALE' ? 'Putra' : 'Putri'}
                        </td>
                        <td className='py-4 px-4'>
                          <div className='flex items-center gap-x-1.5'>
                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${
                              jenjangLabel === 'SMA'
                                ? 'bg-blue-50 text-blue-700'
                                : jenjangLabel === 'PERGURUAN TINGGI'
                                  ? 'bg-purple-50 text-purple-700'
                                  : 'bg-gray-100 text-gray-600'
                            }`}>
                              {jenjangLabel === 'PERGURUAN TINGGI' ? 'Perguruan Tinggi' : jenjangLabel}
                            </span>
                            {mismatch && (
                              <span title="Jenjang tampak tidak sesuai dengan nama institusi" className="text-amber-500">
                                <Icon icon="mdi:alert-outline" className="text-sm" />
                              </span>
                            )}
                          </div>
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
                              {verifiedCount}/{totalDocs} Terverifikasi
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
                          <button type="button" onClick={() => handleOpenDetail(row)}
                            className='min-h-11 bg-[#198182] hover:bg-[#124747] text-white text-[11px] font-bold px-4 py-2 rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer inline-flex items-center gap-x-1 mx-auto'>
                            Tinjau Dokumen <Icon icon="mdi:arrow-right" />
                          </button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
          )}

          <AdminPagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredAthletes.length}
            pageSize={itemsPerPage}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => { setItemsPerPage(size); setCurrentPage(1) }}
            pageSizeOptions={[5, 10, 15, 25]}
          />
          </div>
        </div>
      </AdminPageLayout>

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

