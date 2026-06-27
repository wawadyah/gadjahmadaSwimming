'use client'
import React, { useState, useEffect, useCallback } from 'react'
import ModalPickEstafet from './ModalPickEstafet'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { Icon } from '@iconify/react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface RegistrationItem {
  id: string
  category: { name: string; stroke: string }
  seed_time: string
  status: string
  payment: { status: string } | null
}

interface AthleteRow {
  id: string
  full_name: string
  gender: string
  institution: string
  registrations: RegistrationItem[]
}

// ─── Constants ────────────────────────────────────────────────────────────────

const ROWS_PER_PAGE = 5

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getInitial(name: string) {
  return (name || 'NA')
    .split(' ')
    .filter(Boolean)
    .map(n => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase()
}

/** Badge warna per status pembayaran */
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

// ─── Component ────────────────────────────────────────────────────────────────

export default function TableWasPick() {
  const [atletList, setAtletList]       = useState<AthleteRow[]>([])
  const [loading, setLoading]           = useState(true)
  const [searchQuery, setSearchQuery]   = useState('')
  const [currentPage, setCurrentPage]   = useState(1)

  // Modal estafet
  const [isEstafetOpen, setIsEstafetOpen]   = useState(false)
  const [selectedAthleteId, setSelectedAthleteId] = useState<string | null>(null)

  // ── Fetch: atlet yang sudah punya registrasi (ada payment atau belum) ───────
  // Kita pakai /api/registrations lalu group per atlet di sisi client
  const fetchRegisteredAthletes = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetchWithAuth('/api/registrations', { method: 'GET' })
      if (!res.ok) throw new Error('Gagal memuat registrasi')

      const result = await res.json()
      const rawRegs: any[] = result.data || []

      // Group registrasi per atlet
      const map: Record<string, AthleteRow> = {}
      rawRegs.forEach((reg) => {
        if (!reg.athlete) return
        const aid = reg.athlete.id
        if (!map[aid]) {
          map[aid] = {
            id:            aid,
            full_name:     reg.athlete.full_name,
            gender:        reg.athlete.gender,
            institution:   reg.athlete.institution,
            registrations: [],
          }
        }
        map[aid].registrations.push({
          id:        reg.id,
          category:  reg.category,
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

  // ── Filter pencarian ────────────────────────────────────────────────────────
  const filtered = atletList.filter(atlet => {
    const q = searchQuery.toLowerCase()
    const matchName = atlet.full_name?.toLowerCase().includes(q)
    const matchTrack = atlet.registrations.some(r =>
      r.category?.name?.toLowerCase().includes(q)
    )
    return matchName || matchTrack
  })

  // ── Pagination ──────────────────────────────────────────────────────────────
  const totalPages    = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE))
  const startIdx      = (currentPage - 1) * ROWS_PER_PAGE
  const paginated     = filtered.slice(startIdx, startIdx + ROWS_PER_PAGE)

  // Jika filter berubah, reset ke halaman 1
  useEffect(() => { setCurrentPage(1) }, [searchQuery])

  // ── Handler tambah nomor estafet ────────────────────────────────────────────
  // Nomor lomba estafet masuk ke keranjang kolektif (payment belum dibuat),
  // sehingga akan muncul di ModalRingkasanPembayaranKolektif di page induk.
  const handleTambahEstafet = (athleteId: string) => {
    setSelectedAthleteId(athleteId)
    setIsEstafetOpen(true)
  }

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="w-full bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col gap-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-900">
          Daftar Atlet <span className="text-[#2ECC71]">Telah</span> Memilih Nomor Lomba
        </h3>

        <div className="flex items-center gap-x-3">
          {/* Search */}
          <div className="relative">
            <Icon
              icon="mdi:magnify"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-base"
            />
            <input
              type="text"
              placeholder="Cari atlet atau nomor lomba..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="border border-gray-200 rounded-xl pl-8 pr-4 py-2 text-xs font-medium focus:outline-none focus:border-[#198182] w-56"
            />
          </div>

          {/* Daftar Estafet (global — tanpa pilih atlet dulu) */}
          <button
            onClick={() => { setSelectedAthleteId(null); setIsEstafetOpen(true) }}
            className="bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
          >
            Daftar Estafet +
          </button>
        </div>
      </div>

      {/* Tabel */}
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#E6F3F3]/50 text-[#198182] text-xs font-bold border-b border-gray-100">
              <th className="py-3 px-4 rounded-l-xl w-12 text-center">No.</th>
              <th className="py-3 px-4 w-[28%]">Nama Atlet</th>
              <th className="py-3 px-4 w-20">Kategori</th>
              <th className="py-3 px-4">Nomor Lomba</th>
              <th className="py-3 px-4 w-28">Seed Time</th>
              <th className="py-3 px-4 w-36 text-center">Status Bayar</th>
              <th className="py-3 px-4 rounded-r-xl text-center w-40">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100/70">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-xs font-medium text-gray-400">
                  Memuat data pendaftaran nomor lomba...
                </td>
              </tr>
            ) : paginated.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-xs font-medium text-gray-400">
                  {searchQuery
                    ? 'Tidak ada atlet yang cocok dengan pencarian.'
                    : 'Belum ada atlet yang memilih nomor lomba.'}
                </td>
              </tr>
            ) : (
              paginated.map((atlet, index) => {
                // Status pembayaran: ambil dari payment registrasi pertama (individual)
                const payStatus = atlet.registrations[0]?.payment?.status

                // Cek apakah sudah ada yang SUCCESS — boleh tambah estafet
                const hasVerified = atlet.registrations.some(r => r.payment?.status === 'SUCCESS')

                // Cek apakah sudah punya registrasi estafet
                const hasEstafet = atlet.registrations.some(r =>
                  r.category?.stroke?.toLowerCase().includes('estafet')
                )

                return (
                  <tr key={atlet.id} className="hover:bg-gray-50/50 transition-colors align-top">
                    <td className="py-4 px-4 text-sm font-bold text-gray-900 text-center">
                      {startIdx + index + 1}
                    </td>

                    {/* Nama */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-x-3">
                        <div className="w-9 h-9 bg-[#E6F3F3] text-[#198182] font-bold text-xs rounded-full flex items-center justify-center flex-shrink-0">
                          {getInitial(atlet.full_name)}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-gray-900">{atlet.full_name}</span>
                          <span className="text-[10px] font-medium text-gray-400 mt-0.5">{atlet.institution}</span>
                        </div>
                      </div>
                    </td>

                    {/* Kategori gender */}
                    <td className="py-4 px-4 text-xs font-medium text-gray-600">
                      {atlet.gender === 'MALE' ? 'Putra' : 'Putri'}
                    </td>

                    {/* Nomor lomba — satu baris per registrasi */}
                    <td className="py-4 px-4">
                      <div className="flex flex-col gap-y-1.5">
                        {atlet.registrations.map(reg => (
                          <span
                            key={reg.id}
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md w-fit
                              ${reg.category?.stroke?.toLowerCase().includes('estafet')
                                ? 'bg-blue-50 text-blue-600'
                                : 'bg-[#E8F8F0] text-[#198182]'}`}
                          >
                            {reg.category?.name || '—'}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Seed time */}
                    <td className="py-4 px-4 text-xs font-bold text-gray-700">
                      <div className="flex flex-col gap-y-1.5">
                        {atlet.registrations.map(reg => (
                          <span key={reg.id} className="block tabular-nums leading-[22px]">
                            {reg.seed_time || '—'}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Status bayar */}
                    <td className="py-4 px-4 text-center">
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md ${paymentBadge(payStatus)}`}>
                        {paymentLabel(payStatus)}
                      </span>
                    </td>

                    {/* Aksi */}
                    <td className="py-4 px-4 text-center">
                      {hasVerified && !hasEstafet ? (
                        // Tombol tambah estafet — hanya muncul jika individu sudah SUCCESS
                        // dan belum punya registrasi estafet
                        <button
                          onClick={() => handleTambahEstafet(atlet.id)}
                          className="border border-[#198182] text-[#198182] hover:bg-[#198182] hover:text-white transition-all text-[11px] font-bold px-4 py-2 rounded-lg flex items-center justify-center gap-x-1 mx-auto cursor-pointer w-full max-w-[160px]"
                        >
                          + Daftar Estafet
                        </button>
                      ) : hasEstafet ? (
                        <span className="text-[10px] font-bold text-blue-500 bg-blue-50 px-3 py-1.5 rounded-lg">
                          Sudah Estafet ✓
                        </span>
                      ) : (
                        // Individu belum SUCCESS — tunggu verifikasi dulu
                        <span className="text-[10px] text-gray-300 font-medium">
                          Menunggu verifikasi
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── Footer: info + pagination ──────────────────────────────────────── */}
      {!loading && filtered.length > 0 && (
        <div className="flex items-center justify-between pt-1">
          <span className="text-[10px] text-gray-400 font-medium">
            Menampilkan {startIdx + 1}–{Math.min(startIdx + ROWS_PER_PAGE, filtered.length)} dari {filtered.length} atlet
          </span>

          <div className="flex items-center gap-x-1">
            {/* Prev */}
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-[#E6F3F3] hover:border-[#198182] hover:text-[#198182] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Icon icon="mdi:chevron-left" className="text-base" />
            </button>

            {/* Page numbers */}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-7 h-7 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer
                  ${page === currentPage
                    ? 'bg-[#198182] border-[#198182] text-white'
                    : 'border-gray-200 text-gray-500 hover:bg-[#E6F3F3] hover:border-[#198182] hover:text-[#198182]'}`}
              >
                {page}
              </button>
            ))}

            {/* Next */}
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-[#E6F3F3] hover:border-[#198182] hover:text-[#198182] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Icon icon="mdi:chevron-right" className="text-base" />
            </button>
          </div>
        </div>
      )}

      {/* Modal estafet */}
      <ModalPickEstafet
        isOpen={isEstafetOpen}
        athleteId={selectedAthleteId}
        onClose={() => {
          setIsEstafetOpen(false)
          setSelectedAthleteId(null)
        }}
        onSubmit={() => {
          setIsEstafetOpen(false)
          setSelectedAthleteId(null)
          fetchRegisteredAthletes() // refresh tabel setelah estafet masuk keranjang
        }}
      />
    </div>
  )
}
