'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { normalizeInstitutionName } from '@/lib/formatInstitution'
import { toTitleCase } from '@/lib/formatName'
import { formatSeedTime } from '@/lib/formatTime'

interface ModalApprovalBukuAcaraProps {
  isOpen: boolean
  onClose: () => void
  lombaData: {
    id: string
    nomor: string
    kategoriGender: string
  } | null
  onApproved: (id: string) => void
}

interface AthleteResult {
  id: string
  lane_number: number
  athlete_name: string
  athlete_id: string
  institution: string
  institution_type?: string
  gender: string
  age: number
  student_id: string
  bib_number?: string
  seed_time?: string | null
  finish_time?: string | null
  finish_position?: number | null
  is_disqualified: boolean
}

interface HeatDetail {
  id: string
  heat_number: number
  status: string
  scheduled_at?: string | null
  assigned_referee?: { id: string; name: string } | null
  results: AthleteResult[]
}

interface RegistrationItem {
  id: string
  bib_number?: string | null
  athlete_name: string
  athlete_id: string
  institution: string
  institution_type?: string
  gender: string
  age: number
  student_id: string
}

function renderJenjangCell(institution?: string, institutionType?: string) {
  const upper = (institutionType || '').toUpperCase().trim()
  const isPT = upper === 'PERGURUAN TINGGI' || upper === 'PERGURUAN_TINGGI' || upper === 'PT'
  const isSMA = upper === 'SMA'
  const inst = (institution || '').toUpperCase()
  const looksLikeUni = /\b(UNIVERSITAS|INSTITUT|POLITEKNIK|SEKOLAH TINGGI|AKADEMI)\b/.test(inst)
  const looksLikeSchool = /\b(SMA|SMK|MA|MAN|SMAN|SMKN)\b/.test(inst)
  const mismatch = (isSMA && looksLikeUni) || (isPT && looksLikeSchool)

  return (
    <div className="inline-flex items-center justify-center gap-x-1">
      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
        isPT ? 'bg-purple-50 text-purple-700' : isSMA ? 'bg-blue-50 text-blue-700' : 'bg-gray-100 text-gray-600'
      }`}>
        {isPT ? 'Perguruan Tinggi' : isSMA ? 'SMA' : (institutionType || '—')}
      </span>
      {mismatch && (
        <span title="Jenjang tampak tidak sesuai dengan instansi" className="text-amber-500">
          <Icon icon="mdi:alert-outline" className="text-xs" />
        </span>
      )}
    </div>
  )
}

export default function ModalApprovalBukuAcara({
  isOpen,
  onClose,
  lombaData,
  onApproved,
}: ModalApprovalBukuAcaraProps) {
  const [heats, setHeats] = useState<HeatDetail[]>([])
  const [registrations, setRegistrations] = useState<RegistrationItem[]>([])
  const [currentHeatIndex, setCurrentHeatIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [totalRegistrations, setTotalRegistrations] = useState(0)
  // Tab: 'heat' = tampilkan heat, 'peserta' = tampilkan semua peserta terdaftar
  const [activeTab, setActiveTab] = useState<'heat' | 'peserta'>('heat')
  const [isVerifying, setIsVerifying] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)

  const teamNamesMap = useMemo(() => {
    const map = new Map<string, string>();
    const allTeams: { institution: string, lane: number, heatNum: number, heatId: string }[] = [];
    
    heats.forEach(heat => {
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
            heatNum: heat.heat_number,
            heatId: heat.id
          });
        }
      });
    });
    
    // Urutkan berdasarkan urutan heat dan lane agar konsisten
    allTeams.sort((a, b) => {
      if (a.heatNum !== b.heatNum) return a.heatNum - b.heatNum;
      return a.lane - b.lane;
    });
    
    // Hitung jumlah tim tiap institusi
    const counts = new Map<string, number>();
    allTeams.forEach(team => {
      counts.set(team.institution, (counts.get(team.institution) || 0) + 1);
    });
    
    // Beri nama sesuai jumlah
    const currentCounts = new Map<string, number>();
    allTeams.forEach(team => {
      const total = counts.get(team.institution) || 0;
      if (total > 1) {
        const idx = (currentCounts.get(team.institution) || 0) + 1;
        currentCounts.set(team.institution, idx);
        map.set(`${team.heatId}-${team.lane}`, `${team.institution} tim-${idx}`);
      } else {
        map.set(`${team.heatId}-${team.lane}`, team.institution);
      }
    });
    
    return map;
  }, [heats]);

  const handleGenerateUlang = async () => {
    if (!lombaData?.id) return
    setIsGenerating(true)
    try {
      const res = await fetchWithAuth(`/api/admin/buku-acara/generate`, {
        method: 'POST',
        body: JSON.stringify({ categoryId: lombaData.id })
      })
      if (res.ok) {
        alert('Berhasil meng-generate ulang heat untuk nomor lomba ini!')
        const updatedRes = await fetchWithAuth(`/api/admin/buku-acara/category/${lombaData.id}`)
        if (updatedRes.ok) {
           const result = await updatedRes.json()
           setHeats(result.data || [])
           setRegistrations(result.registrations || [])
           setTotalRegistrations(result.totalRegistrations || 0)
        }
      } else {
        const errorData = await res.json()
        alert(`Gagal: ${errorData.message || 'Terjadi kesalahan'}`)
      }
    } catch (e) {
      console.error(e)
      alert('Terjadi kesalahan jaringan')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleVerify = async () => {
    if (!lombaData?.id) return
    setIsVerifying(true)
    try {
      const res = await fetchWithAuth(`/api/admin/buku-acara/category/${lombaData.id}/approve`, {
        method: 'POST'
      })
      if (res.ok) {
        alert(`Buku Acara untuk ${lombaData.nomor} disetujui untuk dipublikasi!`)
        onApproved(lombaData.id)
        onClose()
      } else {
        const errorData = await res.json()
        alert(`Gagal: ${errorData.message || 'Terjadi kesalahan'}`)
      }
    } catch (error) {
      console.error(error)
      alert('Terjadi kesalahan jaringan')
    } finally {
      setIsVerifying(false)
    }
  }

  const fetchDetails = useCallback(async () => {
    if (!lombaData?.id) return
    try {
      setIsLoading(true)
      const res = await fetchWithAuth(
        `/api/admin/buku-acara/category/${lombaData.id}`,
        { method: 'GET' }
      )
      if (!res.ok) throw new Error('Gagal mengambil data')
      const result = await res.json()
      setHeats(result.data || [])
      setRegistrations(result.registrations || [])
      setTotalRegistrations(result.totalRegistrations || 0)
      setCurrentHeatIndex(0)
    } catch (error) {
      console.error('Error fetch heat details:', error)
    } finally {
      setIsLoading(false)
    }
  }, [lombaData?.id])

  useEffect(() => {
    if (isOpen) {
      fetchDetails()
      setActiveTab('heat')
    }
  }, [isOpen, fetchDetails])

  if (!isOpen) return null

  const currentHeat = heats[currentHeatIndex]
  const sortedResults = currentHeat?.results
    ? [...currentHeat.results].sort((a, b) => a.lane_number - b.lane_number)
    : []

  const getHeatStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      SCHEDULED: 'bg-gray-100 text-gray-600',
      ONGOING: 'bg-[#FFF9E6] text-[#F39C12]',
      FINISHED: 'bg-[#E8F8F0] text-[#2ECC71]',
    }
    return map[status] || 'bg-gray-100 text-gray-600'
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-[820px] rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="bg-[#124747] px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-x-4">
            <h2 className="text-white font-extrabold text-base">
              {lombaData?.nomor || '—'}
            </h2>
            <span className="text-white/70 font-medium text-sm border-l border-white/30 pl-4">
              {lombaData?.kategoriGender}
            </span>
          </div>
          <div className="flex items-center gap-x-3 flex-shrink-0">
            <span className="text-white/60 text-xs whitespace-nowrap">
              {totalRegistrations} {lombaData?.nomor?.toLowerCase().includes('estafet') ? 'tim' : 'peserta'} terdaftar
            </span>
            <button onClick={onClose}
              className="text-white/60 hover:text-white transition-colors cursor-pointer">
              <Icon icon="mdi:close" className="text-xl" />
            </button>
          </div>
        </div>

        {/* Sub Header + Tabs */}
        <div className="bg-[#E8F8F0] px-6 py-2 border-b border-[#D1F2DF] flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-x-4">
            <button onClick={() => setActiveTab('heat')}
              className={`text-xs font-bold py-1 px-3 rounded-lg transition-all cursor-pointer ${
                activeTab === 'heat'
                  ? 'bg-[#198182] text-white'
                  : 'text-[#198182] hover:bg-[#198182]/10'
              }`}>
              Heat & Lintasan
              {heats.length > 0 && (
                <span className="ml-1.5 text-[9px]">({heats.length} heat)</span>
              )}
            </button>
            <button onClick={() => setActiveTab('peserta')}
              className={`text-xs font-bold py-1 px-3 rounded-lg transition-all cursor-pointer ${
                activeTab === 'peserta'
                  ? 'bg-[#198182] text-white'
                  : 'text-[#198182] hover:bg-[#198182]/10'
              }`}>
              Semua {lombaData?.nomor?.toLowerCase().includes('estafet') ? 'Tim' : 'Peserta'}
              {totalRegistrations > 0 && (
                <span className="ml-1.5 text-[9px]">({totalRegistrations})</span>
              )}
            </button>
          </div>

          {activeTab === 'heat' && currentHeat && (
            <div className="flex items-center gap-x-2">
              <span className="text-[#198182] font-bold text-xs">
                Heat {currentHeat.heat_number} dari {heats.length}
              </span>
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${getHeatStatusBadge(currentHeat.status)}`}>
                {currentHeat.status}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">

          {isLoading ? (
            <div className="py-16 text-center text-xs text-gray-400">
              Memuat data lintasan...
            </div>
          ) : activeTab === 'heat' ? (

            // ─── TAB HEAT ───
            heats.length === 0 ? (
              <div className="py-16 text-center flex flex-col items-center gap-y-3">
                <Icon icon="mdi:calendar-blank-outline" className="text-gray-200 text-5xl" />
                <p className="text-xs text-gray-400 font-medium">Buku acara belum di-generate.</p>
                <p className="text-[10px] text-gray-300">Klik "Generate Buku Acara" terlebih dahulu.</p>
              </div>
            ) : (
              <table className="w-full text-center border-collapse">
                <thead className="sticky top-0 bg-white shadow-sm z-10">
                  <tr className="text-[11px] font-bold text-gray-700 border-b border-gray-100">
                    <th className="py-3 px-4 w-16">Lintasan</th>
                    <th className="py-3 px-4 text-left">Nama Atlet</th>
                    <th className="py-3 px-4">BIB</th>
                    <th className="py-3 px-4">Institusi</th>
                    <th className="py-3 px-4">Jenjang</th>
                    <th className="py-3 px-4">Umur</th>
                    <th className="py-3 px-4">Seed Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {sortedResults.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-xs text-gray-400">
                        Belum ada atlet yang di-assign ke heat ini.
                      </td>
                    </tr>
                  ) : (() => {
                    const isRelay = sortedResults.some((r, i, arr) => arr.indexOf(arr.find(x => x.lane_number === r.lane_number)!) !== i)
                    
                    if (isRelay) {
                      const grouped = new Map<number, typeof sortedResults>()
                      sortedResults.forEach(r => {
                        if (!grouped.has(r.lane_number)) grouped.set(r.lane_number, [])
                        grouped.get(r.lane_number)!.push(r)
                      })
                      return Array.from(grouped.entries()).map(([lane, members]) => {
                        const defaultTeamName = `${normalizeInstitutionName(members[0]?.institution)} - Tim ${lane}`;
                        const displayTeamName = teamNamesMap.get(`${currentHeat.id}-${lane}`) || defaultTeamName;

                        return (
                          <React.Fragment key={lane}>
                            <tr className='bg-[#E8F8F0] border-y border-[#D1F2DF]'>
                                <td colSpan={5} className='py-2 px-6 text-[11px] font-bold text-[#198182] text-left uppercase'>
                                  {displayTeamName}
                                </td>
                              <td className='py-2 px-6 text-[11px] font-bold text-[#198182] text-left tabular-nums font-mono'>
                                {formatSeedTime(members[0]?.seed_time)}
                              </td>
                          </tr>
                          {members.map((row, idx) => (
                            <tr key={`${lane}-${idx}`} className="hover:bg-gray-50/70 transition-colors">
                              <td className="py-3 px-4">
                                <div className="w-7 h-7 rounded-full flex items-center justify-center mx-auto text-[11px] font-extrabold bg-[#E6F3F3] text-[#198182]">
                                  {row.lane_number}
                                </div>
                              </td>
                              <td className="py-3 px-4 text-left">
                                <p className="text-xs font-bold text-gray-800">{toTitleCase(row.athlete_name)}</p>
                              </td>
                              <td className="py-3 px-4">
                                <span className="text-[10px] font-bold text-[#198182] bg-[#E6F3F3] px-2 py-0.5 rounded-md">
                                  {row.bib_number || '—'}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-[11px] font-medium text-gray-500 max-w-[140px]">
                                <span className="block truncate">{normalizeInstitutionName(row.institution)}</span>
                              </td>
                              <td className="py-3 px-4">
                                {renderJenjangCell(row.institution, row.institution_type)}
                              </td>
                              <td className="py-3 px-4 text-[11px] font-medium text-gray-600">
                                {row.age ? `${row.age} th` : '—'}
                              </td>
                              <td className="py-3 px-4 text-[11px] font-extrabold text-gray-800 font-mono">
                                
                              </td>
                            </tr>
                          ))}
                        </React.Fragment>
                      )})
                    }

                    return sortedResults.map((row, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/70 transition-colors">
                        <td className="py-4 px-4">
                          <div className="w-7 h-7 rounded-full flex items-center justify-center mx-auto text-[11px] font-extrabold bg-[#E6F3F3] text-[#198182]">
                            {row.lane_number}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-left">
                          <p className="text-xs font-bold text-gray-800">{toTitleCase(row.athlete_name)}</p>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-[10px] font-bold text-[#198182] bg-[#E6F3F3] px-2 py-0.5 rounded-md">
                            {row.bib_number || '—'}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-[11px] font-medium text-gray-500 max-w-[140px]">
                          <span className="block truncate">{normalizeInstitutionName(row.institution)}</span>
                        </td>
                        <td className="py-4 px-4">
                          {renderJenjangCell(row.institution, row.institution_type)}
                        </td>
                        <td className="py-4 px-4 text-[11px] font-medium text-gray-600">
                          {row.age ? `${row.age} th` : '—'}
                        </td>
                        <td className="py-4 px-4 text-[11px] font-extrabold text-gray-800 font-mono">
                          {formatSeedTime(row.seed_time)}
                        </td>
                      </tr>
                    ))
                  })()}
                </tbody>
              </table>
            )

          ) : (

            // ─── TAB SEMUA PESERTA ───
            registrations.length === 0 ? (
              <div className="py-16 text-center flex flex-col items-center gap-y-3">
                <Icon icon="mdi:account-off-outline" className="text-gray-200 text-5xl" />
                <p className="text-xs text-gray-400 font-medium">Belum ada peserta yang terdaftar di nomor lomba ini.</p>
              </div>
            ) : (
              <table className="w-full text-center border-collapse">
                <thead className="sticky top-0 bg-white shadow-sm z-10">
                  <tr className="text-[11px] font-bold text-gray-700 border-b border-gray-100">
                    <th className="py-3 px-4 w-10 text-center">No.</th>
                    <th className="py-3 px-4 text-left">Nama Atlet</th>
                    <th className="py-3 px-4">BIB</th>
                    <th className="py-3 px-4">Institusi</th>
                    <th className="py-3 px-4">Jenjang</th>
                    <th className="py-3 px-4">Umur</th>
                    <th className="py-3 px-4">Kategori</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {registrations.map((reg, idx) => (
                    <tr key={reg.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="py-4 px-4 text-xs font-bold text-gray-400">{idx + 1}</td>
                      <td className="py-4 px-4 text-left">
                        <div className="flex items-center gap-x-2.5">
                          <div className="w-7 h-7 rounded-full bg-[#E6F3F3] text-[#198182] flex items-center justify-center text-[10px] font-black flex-shrink-0">
                            {reg.athlete_name.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-gray-800">{toTitleCase(reg.athlete_name)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-[10px] font-bold text-[#198182] bg-[#E6F3F3] px-2 py-0.5 rounded-md">
                          {reg.bib_number || '—'}
                        </span>
                      </td>
                        <td className="py-4 px-4 text-[11px] text-gray-500 max-w-[140px]">
                          <span className="block truncate">{normalizeInstitutionName(reg.institution)}</span>
                        </td>
                        <td className="py-4 px-4">
                          {renderJenjangCell(reg.institution, reg.institution_type)}
                        </td>
                      <td className="py-4 px-4 text-[11px] text-gray-600">
                        {reg.age ? `${reg.age} th` : '—'}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          reg.gender === 'MALE'
                            ? 'bg-blue-50 text-blue-600'
                            : 'bg-pink-50 text-pink-600'
                        }`}>
                          {reg.gender === 'MALE' ? 'Putra' : 'Putri'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}
        </div>

        {/* Footer */}
        <div className="bg-white border-t border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">

          {/* Nav heat prev */}
          {activeTab === 'heat' ? (
            <button
              disabled={currentHeatIndex === 0 || heats.length === 0}
              onClick={() => setCurrentHeatIndex(prev => prev - 1)}
              className={`w-10 h-10 rounded-full flex items-center justify-center text-xl transition-colors ${
                currentHeatIndex === 0 || heats.length === 0
                  ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                  : 'bg-[#198182] hover:bg-[#124747] text-white cursor-pointer'
              }`}>
              <Icon icon="mdi:chevron-left" />
            </button>
          ) : <div className="w-10" />}

          <div className="flex items-center gap-x-3">
            <button onClick={onClose}
              className="border border-gray-300 text-gray-600 hover:bg-gray-50 text-xs font-bold px-5 py-2.5 rounded-xl transition-colors cursor-pointer">
              Tutup
            </button>
            <button
              onClick={handleGenerateUlang}
              disabled={isGenerating}
              className={`bg-[#124747] text-white hover:bg-[#198182] text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-x-2 transition-colors cursor-pointer ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}>
              {isGenerating ? 'Memproses...' : (heats.length === 0 ? 'Generate Buku Acara' : 'Generate Ulang')} <Icon icon="mdi:refresh" className="text-base" />
            </button>
            <button
              onClick={handleVerify}
              disabled={isVerifying}
              className={`border border-[#2ECC71] text-[#2ECC71] hover:bg-[#E8F8F0] text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-x-2 transition-colors cursor-pointer ${isVerifying ? 'opacity-50 cursor-not-allowed' : ''}`}>
              {isVerifying ? 'Memverifikasi...' : 'Verifikasi Lintasan'} <Icon icon="mdi:check" className="text-base" />
            </button>
          </div>

          {/* Nav heat next */}
          {activeTab === 'heat' ? (
            <button
              disabled={currentHeatIndex >= heats.length - 1 || heats.length === 0}
              onClick={() => setCurrentHeatIndex(prev => prev + 1)}
              className={`w-10 h-10 rounded-full flex items-center justify-center text-xl transition-colors ${
                currentHeatIndex >= heats.length - 1 || heats.length === 0
                  ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                  : 'bg-[#198182] hover:bg-[#124747] text-white cursor-pointer'
              }`}>
              <Icon icon="mdi:chevron-right" />
            </button>
          ) : <div className="w-10" />}
        </div>
      </div>
    </div>
  )
}
