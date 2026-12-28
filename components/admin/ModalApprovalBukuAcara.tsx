'use client'

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { Icon } from '@iconify/react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { normalizeInstitutionName } from '@/lib/formatInstitution'
import { toTitleCase } from '@/lib/formatName'
import { formatSeedTime } from '@/lib/formatTime'
import { AppDialog, ConfirmDialog } from '@/components/ui/overlays'
import { TableSkeleton } from '@/components/ui/loading'
import { notify } from '@/lib/toast'

interface ModalApprovalBukuAcaraProps {
  isOpen: boolean
  onClose: () => void
  lombaData: {
    id: string
    nomor: string
    kategoriGender: string
  } | null
  onApproved: (id: string) => void
  readOnly?: boolean
}

interface RelayMemberItem {
  id: string
  full_name: string
  gender: string
  institution: string
  institution_type: string
  age?: number
  student_id?: string
}

interface AthleteResult {
  id: string
  lane_number: number
  athlete_name: string
  athlete_id: string
  team_name?: string | null
  relay_members?: RelayMemberItem[]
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

interface RelayTeamSummaryItem {
  id: string
  team_name: string
  heat_number: number | null
  lane_number: number | null
  seed_time: string | null
  bib_number: string | null
  members: Array<{
    id: string
    athlete_name: string
    bib_number: string | null
    institution: string
    institution_type: string
    gender: string
    age: number
  }>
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
  readOnly = false,
}: ModalApprovalBukuAcaraProps) {
  const [heats, setHeats] = useState<HeatDetail[]>([])
  const [registrations, setRegistrations] = useState<RegistrationItem[]>([])
  const [relayTeams, setRelayTeams] = useState<RelayTeamSummaryItem[]>([])
  const [isEstafetCategory, setIsEstafetCategory] = useState(false)
  const [currentHeatIndex, setCurrentHeatIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [totalRegistrations, setTotalRegistrations] = useState(0)
  // Tab: 'heat' = tampilkan heat, 'peserta' = tampilkan semua peserta terdaftar
  const [activeTab, setActiveTab] = useState<'heat' | 'peserta'>('heat')
  const [isVerifying, setIsVerifying] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isConfirmGenerateOpen, setIsConfirmGenerateOpen] = useState(false)
  const [isConfirmVerifyOpen, setIsConfirmVerifyOpen] = useState(false)
  const actionLockRef = useRef(false)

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
    if (!lombaData?.id || actionLockRef.current || isGenerating || isVerifying) return
    actionLockRef.current = true
    setIsGenerating(true)
    try {
      const res = await fetchWithAuth(`/api/admin/buku-acara/generate`, {
        method: 'POST',
        body: JSON.stringify({ categoryId: lombaData.id })
      })
      if (res.ok) {
        notify.success('Berhasil meng-generate ulang heat untuk nomor lomba ini!')
        const updatedRes = await fetchWithAuth(`/api/admin/buku-acara/category/${lombaData.id}`)
        if (updatedRes.ok) {
           const result = await updatedRes.json()
           setHeats(result.data || [])
           setRegistrations(result.registrations || [])
           setRelayTeams(result.relayTeams || [])
           setIsEstafetCategory(Boolean(result.isEstafet))
           setTotalRegistrations(result.totalRegistrations || 0)
           setCurrentHeatIndex(0)
        }
        return true
      } else {
        const errorData = await res.json().catch(() => ({}))
        const msg = errorData.message || 'Gagal meng-generate ulang heat'
        notify.error(msg)
        return false
      }
    } catch {
      notify.error('Terjadi kesalahan jaringan saat meng-generate ulang')
      return false
    } finally {
      actionLockRef.current = false
      setIsGenerating(false)
    }
  }

  const handleVerify = async (): Promise<boolean> => {
    if (!lombaData?.id || actionLockRef.current || isVerifying || isGenerating) return false
    actionLockRef.current = true
    setIsVerifying(true)
    try {
      const res = await fetchWithAuth(`/api/admin/buku-acara/category/${lombaData.id}/approve`, {
        method: 'POST'
      })
      if (res.ok) {
        notify.success(`Buku Acara untuk ${lombaData.nomor} disetujui untuk dipublikasi!`)
        onApproved(lombaData.id)
        onClose()
        return true
      } else {
        const errorData = await res.json().catch(() => ({}))
        const msg = errorData.message || 'Gagal memverifikasi lintasan'
        notify.error(msg)
        return false
      }
    } catch {
      notify.error('Terjadi kesalahan jaringan saat memverifikasi lintasan')
      return false
    } finally {
      actionLockRef.current = false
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
      setRelayTeams(result.relayTeams || [])
      setIsEstafetCategory(Boolean(result.isEstafet))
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

  const isBusy = isGenerating || isVerifying

  return (
    <>
    <AppDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isBusy) onClose()
      }}
      size="xl"
      disableBackdropDismiss={isBusy}
      hideCloseButton={isBusy}
      title={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>{lombaData?.nomor || '—'}</span>
          {lombaData?.kategoriGender && (
            <span className="text-xs font-semibold text-blue-gsc bg-abu px-2.5 py-0.5 rounded-full">
              {lombaData.kategoriGender}
            </span>
          )}
          <span className="text-xs font-medium text-input-gray">
            {totalRegistrations} {lombaData?.nomor?.toLowerCase().includes('estafet') ? 'tim' : 'peserta'} terdaftar
          </span>
        </div>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          {activeTab === 'heat' ? (
            <button
              type="button"
              aria-label="Heat sebelumnya"
              disabled={currentHeatIndex === 0 || heats.length === 0}
              onClick={() => setCurrentHeatIndex(prev => prev - 1)}
              className={`min-h-11 min-w-11 rounded-full flex items-center justify-center text-xl transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc ${
                currentHeatIndex === 0 || heats.length === 0
                  ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                  : 'bg-[#198182] hover:bg-[#124747] text-white cursor-pointer'
              }`}>
              <Icon icon="mdi:chevron-left" />
            </button>
          ) : <div className="w-11" />}

          <div className="flex flex-wrap items-center justify-end gap-2.5 flex-1">
            {readOnly && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2ECC71] bg-[#E8F8F0] px-3 py-1.5 rounded-lg mr-auto">
                <Icon icon="mdi:check-circle" className="text-sm" />
                Disetujui (Mode Lihat)
              </span>
            )}
            <button
              type="button"
              disabled={isBusy}
              onClick={onClose}
              className="min-h-11 border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 text-xs font-bold px-5 py-2.5 rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer">
              Tutup
            </button>
            {!readOnly && (
              <>
                <button
                  type="button"
                  onClick={() => setIsConfirmGenerateOpen(true)}
                  disabled={isBusy}
                  className={`min-h-11 bg-[#124747] text-white hover:bg-[#198182] text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-x-2 transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer ${isBusy ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  {isGenerating ? 'Memproses...' : (heats.length === 0 ? 'Generate Buku Acara' : 'Generate Ulang')} <Icon icon="mdi:refresh" className={`text-base ${isGenerating ? 'animate-spin motion-reduce:animate-none' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsConfirmVerifyOpen(true)}
                  disabled={isBusy || heats.length === 0}
                  className={`min-h-11 border border-[#2ECC71] text-[#2ECC71] hover:bg-[#E8F8F0] text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-x-2 transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer ${isBusy || heats.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  {isVerifying ? 'Memverifikasi...' : 'Verifikasi Lintasan'} <Icon icon="mdi:check" className="text-base" />
                </button>
              </>
            )}
          </div>

          {activeTab === 'heat' ? (
            <button
              type="button"
              aria-label="Heat berikutnya"
              disabled={currentHeatIndex >= heats.length - 1 || heats.length === 0}
              onClick={() => setCurrentHeatIndex(prev => prev + 1)}
              className={`min-h-11 min-w-11 rounded-full flex items-center justify-center text-xl transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc ${
                currentHeatIndex >= heats.length - 1 || heats.length === 0
                  ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                  : 'bg-[#198182] hover:bg-[#124747] text-white cursor-pointer'
              }`}>
              <Icon icon="mdi:chevron-right" />
            </button>
          ) : <div className="w-11" />}
        </div>
      }
    >
      <div className="flex flex-col gap-y-4">
        {/* Sub Header + Tabs */}
        <div className="bg-[#E8F8F0] px-4 py-2.5 rounded-xl border border-[#D1F2DF] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-x-2">
            <button type="button" onClick={() => setActiveTab('heat')}
              className={`min-h-10 text-xs font-bold py-1.5 px-3 rounded-lg transition-all focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer ${
                activeTab === 'heat'
                  ? 'bg-[#198182] text-white'
                  : 'text-[#198182] hover:bg-[#198182]/10'
              }`}>
              Heat & Lintasan
              {heats.length > 0 && (
                <span className="ml-1.5 text-[10px]">({heats.length} heat)</span>
              )}
            </button>
            <button type="button" onClick={() => setActiveTab('peserta')}
              className={`min-h-10 text-xs font-bold py-1.5 px-3 rounded-lg transition-all focus-visible:outline-2 focus-visible:outline-blue-gsc cursor-pointer ${
                activeTab === 'peserta'
                  ? 'bg-[#198182] text-white'
                  : 'text-[#198182] hover:bg-[#198182]/10'
              }`}>
              Semua {lombaData?.nomor?.toLowerCase().includes('estafet') ? 'Tim' : 'Peserta'}
              {totalRegistrations > 0 && (
                <span className="ml-1.5 text-[10px]">({totalRegistrations})</span>
              )}
            </button>
          </div>

          {activeTab === 'heat' && currentHeat && (
            <div className="flex items-center gap-x-2">
              <span className="text-[#198182] font-bold text-xs tabular-nums">
                Heat {currentHeat.heat_number} dari {heats.length}
              </span>
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${getHeatStatusBadge(currentHeat.status)}`}>
                {currentHeat.status}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="overflow-x-auto">

          {isLoading ? (
            <TableSkeleton rows={5} columns={7} label="Memuat data lintasan..." />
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
                    const isRelay =
                      sortedResults.some(
                        (r) => Boolean(r.team_name) || (Array.isArray(r.relay_members) && r.relay_members.length > 0)
                      ) ||
                      sortedResults.some((r, i, arr) => arr.indexOf(arr.find(x => x.lane_number === r.lane_number)!) !== i)
                    
                    if (isRelay) {
                      const grouped = new Map<number, typeof sortedResults>()
                      sortedResults.forEach(r => {
                        if (!grouped.has(r.lane_number)) grouped.set(r.lane_number, [])
                        grouped.get(r.lane_number)!.push(r)
                      })
                      return Array.from(grouped.entries()).map(([lane, members]) => {
                        const namedTeam = members.find((m) => Boolean(m.team_name))
                        const defaultTeamName = `${normalizeInstitutionName(members[0]?.institution)} - Tim ${lane}`;
                        const displayTeamName = namedTeam?.team_name || teamNamesMap.get(`${currentHeat.id}-${lane}`) || defaultTeamName;
                        const memberRows =
                          namedTeam && Array.isArray(namedTeam.relay_members) && namedTeam.relay_members.length > 0
                            ? namedTeam.relay_members.map((rm) => ({
                                lane_number: namedTeam.lane_number,
                                athlete_name: rm.full_name,
                                bib_number: namedTeam.bib_number,
                                institution: rm.institution,
                                institution_type: rm.institution_type,
                                age: rm.age,
                              }))
                            : members

                        return (
                          <React.Fragment key={lane}>
                            <tr className='bg-[#E8F8F0] border-y border-[#D1F2DF]'>
                                <td colSpan={6} className='py-2 px-6 text-[11px] font-bold text-[#198182] text-left uppercase'>
                                  {displayTeamName}
                                </td>
                              <td className='py-2 px-4 text-[11px] font-extrabold text-[#198182] text-center tabular-nums font-mono'>
                                {formatSeedTime(members[0]?.seed_time)}
                              </td>
                          </tr>
                          {memberRows.map((row, idx) => (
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

          ) : isEstafetCategory ? (

            // ─── TAB SEMUA TIM (ESTAFET — DIKELOMPOKKAN PER TIM) ───
            relayTeams.length === 0 ? (
              <div className="py-16 text-center flex flex-col items-center gap-y-3">
                <Icon icon="mdi:account-group-outline" className="text-gray-200 text-5xl" />
                <p className="text-xs text-gray-400 font-medium">Belum ada tim estafet yang terdaftar di nomor lomba ini.</p>
              </div>
            ) : (
              <table className="w-full text-center border-collapse">
                <thead className="sticky top-0 bg-white shadow-sm z-10">
                  <tr className="text-[11px] font-bold text-gray-700 border-b border-gray-100">
                    <th className="py-3 px-4 w-12 text-center">No.</th>
                    <th className="py-3 px-4 text-left">Nama Atlet</th>
                    <th className="py-3 px-4">BIB</th>
                    <th className="py-3 px-4">Institusi</th>
                    <th className="py-3 px-4">Jenjang</th>
                    <th className="py-3 px-4">Umur</th>
                    <th className="py-3 px-4">Kategori</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {relayTeams.map((team, teamIdx) => (
                    <React.Fragment key={team.id}>
                      <tr className="bg-[#E8F8F0] border-y border-[#D1F2DF]">
                        <td className="py-2.5 px-4 text-xs font-extrabold text-[#124747] text-center tabular-nums">
                          {teamIdx + 1}
                        </td>
                        <td colSpan={4} className="py-2.5 px-4 text-left">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-extrabold text-[#124747] uppercase">
                              {team.team_name}
                            </span>
                            {team.heat_number != null && team.lane_number != null && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-[#198182] border border-[#b2dddd] tabular-nums">
                                Heat {team.heat_number} · Lane {team.lane_number}
                              </span>
                            )}
                            <span className="text-[10px] font-semibold text-[#198182]">
                              ({team.members.length} atlet)
                            </span>
                          </div>
                        </td>
                        <td colSpan={2} className="py-2.5 px-4 text-right text-[11px] font-extrabold text-[#198182] font-mono tabular-nums">
                          Seed: {formatSeedTime(team.seed_time)}
                        </td>
                      </tr>
                      {team.members.map((member, mIdx) => (
                        <tr key={`${team.id}-${member.id}-${mIdx}`} className="hover:bg-gray-50/70 transition-colors">
                          <td className="py-3 px-4 text-[11px] font-semibold text-gray-400 tabular-nums">
                            {mIdx + 1}
                          </td>
                          <td className="py-3 px-4 text-left">
                            <p className="text-xs font-bold text-gray-800">{toTitleCase(member.athlete_name)}</p>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-[10px] font-bold text-[#198182] bg-[#E6F3F3] px-2 py-0.5 rounded-md">
                              {member.bib_number || '—'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-[11px] text-gray-500 max-w-[140px]">
                            <span className="block truncate">{normalizeInstitutionName(member.institution)}</span>
                          </td>
                          <td className="py-3 px-4">
                            {renderJenjangCell(member.institution, member.institution_type)}
                          </td>
                          <td className="py-3 px-4 text-[11px] text-gray-600">
                            {member.age ? `${member.age} th` : '—'}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              member.gender === 'MALE'
                                ? 'bg-blue-50 text-blue-600'
                                : 'bg-pink-50 text-pink-600'
                            }`}>
                              {member.gender === 'MALE' ? 'Putra' : 'Putri'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            )

          ) : (

            // ─── TAB SEMUA PESERTA (INDIVIDU) ───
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
      </div>
    </AppDialog>

    <ConfirmDialog
      open={isConfirmGenerateOpen}
      onOpenChange={setIsConfirmGenerateOpen}
      variant="destructive"
      title={heats.length === 0 ? 'Generate Buku Acara?' : 'Generate Ulang Heat Nomor Ini?'}
      description={`Susunan heat dan lintasan untuk "${lombaData?.nomor || 'nomor lomba ini'}" akan disusun ulang berdasarkan seed time terbaru.`}
      confirmLabel={heats.length === 0 ? 'Ya, Generate' : 'Ya, Generate Ulang'}
      cancelLabel="Batal"
      loading={isGenerating}
      onConfirm={handleGenerateUlang}
    />

    <ConfirmDialog
      open={isConfirmVerifyOpen}
      onOpenChange={setIsConfirmVerifyOpen}
      variant="default"
      title="Verifikasi & Setujui Lintasan?"
      description={`Nomor lomba "${lombaData?.nomor || 'ini'}" akan ditandai Approved dan siap dipublikasikan ke seluruh manajer.`}
      confirmLabel="Ya, Verifikasi"
      cancelLabel="Batal"
      loading={isVerifying}
      onConfirm={handleVerify}
    />
    </>
  )
}
