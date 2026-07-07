'use client'
import React, { useState, useEffect, useCallback } from 'react'
import ModalPickEstafet from './ModalPickEstafet'
import ModalPickCompetition from './ModalPickCompetition'
import ModalConfirmDownload from './ModalConfirmDownload'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { Icon } from '@iconify/react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

// ─── Types ────────────────────────────────────────────────────────────────────

interface RegistrationItem {
  id: string
  category: { id: string; name: string; stroke: string } // 💡 Pastikan id kategori masuk ke type
  seed_time: string
  status: string
  payment: { status: string } | null
}

interface AthleteRow {
  id: string
  full_name: string
  gender: 'MALE' | 'FEMALE' // 💡 Sesuaikan type agar cocok dengan ekspektasi modal
  institution: string
  institution_type?: string
  registrations: RegistrationItem[]
}

const ROWS_PER_PAGE = 5

function getInitial(name: string) {
  return (name || 'NA')
    .split(' ')
    .filter(Boolean)
    .map(n => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase()
}

function paymentBadge(status: string | undefined) {
  switch (status) {
    case 'SUCCESS':  return 'bg-[#E8F8F0] text-[#2ECC71]'
    case 'PENDING':  return 'bg-[#FFF3CD] text-[#F39C12]'
    case 'REJECTED': return 'bg-[#FCE8E6] text-[#E63946]'
    default:         return 'bg-gray-100 text-gray-400'
  }
}

function paymentLabel(status: string | undefined) {
  switch (status) {
    case 'SUCCESS':  return 'Terverifikasi'
    case 'PENDING':  return 'Menunggu Verifikasi'
    case 'REJECTED': return 'Ditolak'
    default:         return 'Belum Dibayar'
  }
}

interface TableWasPickProps {
  onOpenSummary?: () => void
}

export default function TableWasPick({ onOpenSummary }: TableWasPickProps = {}) {
  const [atletList, setAtletList]       = useState<AthleteRow[]>([])
  const [loading, setLoading]           = useState(true)
  const [searchQuery, setSearchQuery]   = useState('')
  const [currentPage, setCurrentPage]   = useState(1)

  // State Modal Estafet
  const [isEstafetOpen, setIsEstafetOpen]   = useState(false)
  const [selectedAthleteId, setSelectedAthleteId] = useState<string | null>(null)

  // 💡 State Baru untuk Modal Individu (+ Tambah Nomor)
  const [isIndividuOpen, setIsIndividuOpen] = useState(false)
  const [selectedAthlete, setSelectedAthlete] = useState<AthleteRow | null>(null)

  // State untuk Modal Confirm Download
  const [isDownloadOpen, setIsDownloadOpen] = useState(false)

  const fetchRegisteredAthletes = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetchWithAuth('/api/registrations', { method: 'GET' })
      if (!res.ok) throw new Error('Gagal memuat registrasi')

      const result = await res.json()
      const rawRegs: any[] = result.data || []

      const map: Record<string, AthleteRow> = {}
      rawRegs.forEach((reg) => {
        if (!reg.athlete) return
        const aid = reg.athlete.id
        if (!map[aid]) {
          map[aid] = {
            id:            aid,
            full_name:     reg.athlete.full_name,
            gender:        reg.athlete.gender, // 'MALE' atau 'FEMALE'
            institution:   reg.athlete.institution,
            institution_type: reg.athlete.institution_type,
            registrations: [],
          }
        }
        map[aid].registrations.push({
          id:        reg.id,
          category:  reg.category, // Membawa id, name, stroke
          seed_time: reg.seed_time,
          status:    reg.status,
          payment:   reg.payment,
        })
      })

      setAtletList(Object.values(map))
      setCurrentPage(1)
    } catch (error) {
      console.error('Gagal memuat daftar atlet terdaftar:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchRegisteredAthletes() }, [fetchRegisteredAthletes])

  const filtered = atletList.filter(atlet => {
    const q = searchQuery.toLowerCase()
    const matchName = atlet.full_name?.toLowerCase().includes(q)
    const matchTrack = atlet.registrations.some(r =>
      r.category?.name?.toLowerCase().includes(q)
    )
    return matchName || matchTrack
  })

  const totalPages    = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE))
  const startIdx      = (currentPage - 1) * ROWS_PER_PAGE
  const paginated     = filtered.slice(startIdx, startIdx + ROWS_PER_PAGE)

  useEffect(() => { setCurrentPage(1) }, [searchQuery])

  const handleTambahEstafet = (athleteId: string) => {
    setSelectedAthleteId(athleteId)
    setIsEstafetOpen(true)
  }

  // 💡 Handler pemicu modal individu baru
  const handleTambahIndividu = (atlet: AthleteRow) => {
    setSelectedAthlete(atlet)
    setIsIndividuOpen(true)
  }

  const currentRegisteredIds = React.useMemo(() => {
    if (!selectedAthlete) return []
    return selectedAthlete.registrations
      .map(r => r.category?.id)
      .filter(Boolean) as string[]
  }, [selectedAthlete])

  const handleGeneratePDF = () => {
    const doc = new jsPDF()

    // Title
    doc.setFontSize(14)
    doc.setFont('helvetica', 'bold')
    doc.text('LAPORAN PENDAFTARAN LOMBA ATLET', 14, 20)

    // Subtitle
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(`Tanggal Ekspor: ${new Date().toLocaleDateString('id-ID')}`, 14, 26)
    doc.text('Kategori Status: Semua', 14, 31)

    // Format data for autotable
    const tableData = filtered.map((atlet, index) => {
      let nomorLombaStr = ''
      let seedTimeStr = ''
      atlet.registrations.forEach(r => {
        let displayName = r.category?.name || '—'
        if (displayName.includes('(')) displayName = displayName.split('(')[0].trim()
        nomorLombaStr += displayName + '\n'
        seedTimeStr += (r.seed_time || '—') + '\n'
      })
      
      return [
        (index + 1).toString(),
        atlet.id.substring(0, 8).toUpperCase(),
        atlet.full_name,
        nomorLombaStr.trim(),
        seedTimeStr.trim()
      ]
    })

    autoTable(doc, {
      startY: 38,
      head: [['No', 'ID', 'Nama Atlet', 'Nomor Lomba', 'Seed Time']],
      body: tableData,
      theme: 'plain',
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
      headStyles: {
        fontStyle: 'bold',
        lineWidth: { top: 0.5, bottom: 0.5 },
        lineColor: [0, 0, 0]
      },
      bodyStyles: {
        valign: 'middle'
      },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 25 },
        2: { cellWidth: 45 },
        3: { cellWidth: 'auto' },
        4: { cellWidth: 25, halign: 'center' }
      }
    })

    doc.save('Laporan_Pendaftaran_Lomba.pdf')
  }

  return (
    <div className="w-full drop-shadow-gsc bg-white rounded-2xl p-6 border border-gray-100 flex flex-col gap-y-4">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h3 className="text-[15px] font-bold text-gray-900">
          Daftar Atlet <span className="text-[#2ECC71]">Telah</span> Memilih Nomor Lomba
        </h3>

        <div className="flex flex-col md:flex-row md:items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 w-full md:w-auto">
            {/* Upload/Download Icon */}
            <button 
              onClick={() => setIsDownloadOpen(true)}
              className="text-gray-600 hover:text-gray-900 transition-colors p-2 cursor-pointer flex-shrink-0"
            >
              <Icon icon="material-symbols:upload-rounded" className="text-[22px]" />
            </button>

            {/* Search */}
            <div className="relative flex-1 md:flex-none">
              <Icon icon="mdi:magnify" className="absolute left-3 top-1/2 -translate-y-1/2 text-[#198182] font-bold text-lg" />
              <input
                type="text"
                placeholder="Cari atlet atau nomor lomba..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="border border-gray-200 rounded-lg pl-9 pr-4 py-2.5 text-xs font-medium focus:outline-none focus:border-[#198182] w-full md:w-64 placeholder:text-gray-400"
              />
            </div>
          </div>

          {/* Tombol Estafet */}
          <button
            onClick={() => { setSelectedAthleteId(null); setIsEstafetOpen(true) }}
            className="bg-[#124747] hover:bg-[#0a2e2e] text-white text-xs font-bold px-5 py-2.5 rounded-lg transition-colors cursor-pointer flex justify-center items-center gap-x-2 w-full md:w-auto"
          >
            Daftar Estafet Lomba <span>+</span>
          </button>
        </div>
      </div>

      {/* Tabel */}
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[800px] text-left border-collapse">
          <thead>
            <tr className="bg-[#f0f9f4] text-[#124747] text-xs font-bold border-b border-gray-100">
              <th className="py-4 px-4 w-12 text-center">No.</th>
              <th className="py-4 px-4 w-[28%]">Nama Atlet</th>
              <th className="py-4 px-4 w-[15%]">Kategori</th>
              <th className="py-4 px-4 w-[20%] text-center">Nomor Lomba</th>
              <th className="py-4 px-4 w-[15%] text-center">Seed Time</th>
              <th className="py-4 px-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100/70">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-xs font-medium text-gray-400">
                  Memuat data pendaftaran nomor lomba...
                </td>
              </tr>
            ) : paginated.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-xs font-medium text-gray-400">
                  {searchQuery ? 'Tidak ada atlet yang cocok dengan pencarian.' : 'Belum ada atlet yang memilih nomor lomba.'}
                </td>
              </tr>
            ) : (
              paginated.map((atlet, index) => {
                return (
                  <tr key={atlet.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors align-middle">
                    <td className="py-5 px-4 text-sm font-bold text-gray-900 text-center">{startIdx + index + 1}</td>

                    {/* Nama */}
                    <td className="py-5 px-4">
                      <div className="flex items-center gap-x-4">
                        <div className="w-10 h-10 bg-[#E8F8F0] text-[#198182] font-bold text-sm rounded-full flex items-center justify-center flex-shrink-0">
                          {getInitial(atlet.full_name)}
                        </div>
                        <div className="flex flex-col gap-y-0.5">
                          <span className="text-xs font-semibold text-gray-900">{atlet.full_name}</span>
                          <span className="text-[11px] font-medium text-gray-400">{atlet.institution}</span>
                        </div>
                      </div>
                    </td>

                    {/* Gender */}
                    <td className="py-5 px-4 text-xs font-bold text-gray-700">
                      {atlet.gender === 'MALE' ? 'Putra' : 'Putri'}
                    </td>

                    {/* Nomor Lomba */}
                    <td className="py-5 px-4">
                      <div className="flex flex-col items-center gap-y-2">
                        {atlet.registrations.map(reg => {
                          const isEstafet = reg.category?.stroke?.toLowerCase().includes('estafet')
                          const badgeClass = isEstafet ? 'bg-blue-100 text-blue-700' : 'bg-[#e2f5eb] text-[#124747]'
                          // Simplified name
                          let displayName = reg.category?.name || '—'
                          if (displayName.includes('(')) {
                            displayName = displayName.split('(')[0].trim()
                          }
                          return (
                            <span
                              key={reg.id}
                              className={`text-[10px] font-bold px-3 py-1.5 rounded-full w-fit ${badgeClass}`}
                            >
                              {displayName}
                            </span>
                          )
                        })}
                      </div>
                    </td>

                    {/* Seed Time */}
                    <td className="py-5 px-4 text-xs font-semibold text-gray-800 text-center">
                      <div className="flex flex-col gap-y-2">
                        {atlet.registrations.map(reg => {
                          const seedTimeParts = (reg.seed_time || '—').split(':')
                          // Ambil 3 bagian terakhir (mm:ss:ms) jika formatnya hh:mm:ss:ms
                          const displaySeedTime = seedTimeParts.length === 4 
                            ? seedTimeParts.slice(1).join(':') 
                            : (reg.seed_time || '—')
                            
                          return (
                            <span key={reg.id} className="block tabular-nums leading-[24px]">
                              {displaySeedTime}
                            </span>
                          )
                        })}
                      </div>
                    </td>

                    {/* Aksi Berdampingan */}
                    <td className="py-5 px-4 text-center">
                      <button
                        onClick={() => handleTambahIndividu(atlet)}
                        className="bg-[#124747] hover:bg-[#0a2e2e] text-white transition-all text-[11px] font-bold px-4 py-2.5 rounded-lg inline-flex items-center justify-center gap-x-2 cursor-pointer w-[180px]"
                      >
                        + Tambah Individu <span>→</span>
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {!loading && filtered.length > 0 && (
        <div className="flex items-center justify-between pt-4 pb-1 px-1">
          <button className="text-[11px] font-bold text-[#198182] hover:text-[#124747] transition-colors flex items-center gap-x-1 cursor-pointer">
            Lihat semua {filtered.length} atlet <Icon icon="mdi:chevron-down" className="text-sm" />
          </button>

          <div className="flex items-center gap-x-1.5">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-[#E6F3F3] disabled:opacity-30 cursor-pointer"
            >
              <Icon icon="mdi:chevron-left" className="text-base" />
            </button>

            {Array.from({ length: Math.min(3, totalPages) }, (_, i) => {
              // Simple pagination display just to mimic the old design for now
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-7 h-7 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                    page === currentPage ? 'bg-[#198182] border-[#198182] text-white' : 'border-gray-200 text-gray-500 hover:bg-[#E6F3F3]'
                  }`}
                >
                  {page}
                </button>
              )
            })}
            
            {totalPages > 3 && <span className="text-gray-400 text-xs px-1">...</span>}

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-[#E6F3F3] disabled:opacity-30 cursor-pointer"
            >
              <Icon icon="mdi:chevron-right" className="text-base" />
            </button>
          </div>
        </div>
      )}

      {/* Teks "Lihat semua 18 atlet v" sesuai mockup */}
      {!loading && filtered.length > 0 && (
        <div className="pt-2 pb-2">
          <button className="text-[#198182] text-[11px] font-bold flex items-center gap-x-1 hover:underline cursor-pointer">
            Lihat semua {filtered.length} atlet <Icon icon="mdi:chevron-down" className="text-base" />
          </button>
        </div>
      )}

      {/* Modal Estafet */}
      <ModalPickEstafet
        isOpen={isEstafetOpen}
        athleteId={selectedAthleteId}
        onClose={() => { setIsEstafetOpen(false); setSelectedAthleteId(null); }}
        onSubmit={() => { setIsEstafetOpen(false); setSelectedAthleteId(null); fetchRegisteredAthletes(); }}
      />

      {/* 💡 Reuse Modal Pilihan Individu Dengan Melempar parameter registeredCategoryIds */}
      {selectedAthlete && (
        <ModalPickCompetition
          isOpen={isIndividuOpen}
          athlete={{
            id: selectedAthlete.id,
            full_name: selectedAthlete.full_name,
            gender: selectedAthlete.gender,
            institution: selectedAthlete.institution,
            institution_type: selectedAthlete.institution_type
          }}
          registeredCategoryIds={currentRegisteredIds} // 💡 Oper ID yang sudah diambil ke sini
          onClose={() => { setIsIndividuOpen(false); setSelectedAthlete(null); }}
          onSuccess={() => { fetchRegisteredAthletes(); }} // Refresh data tabel setelah sukses mendaftar nomor baru
        />
      )}

      <ModalConfirmDownload 
        isOpen={isDownloadOpen}
        onClose={() => setIsDownloadOpen(false)}
        onConfirm={handleGeneratePDF}
      />
    </div>
  )
}