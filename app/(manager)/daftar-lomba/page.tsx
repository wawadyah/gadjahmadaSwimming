'use client'

import { Icon } from '@iconify/react'
import TableNotPick from '@/components/daftar-lomba/TableNotPick'
import TableWasPick from '@/components/daftar-lomba/TableWasPick'
import ModalRingkasanPembayaranKolektif from '@/components/daftar-lomba/ModalRingkasanPembayaranKolektif'
import ModalPaymentPage from '@/components/daftar-lomba/ModalPaymentPage'
import { RelayTeamDTO } from '@/components/daftar-lomba/relayTypes'
import { Skeleton } from '@/components/ui/loading'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import React, { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'

interface CardStatusLombaProps {
  count: string | number
  title: string
  status: string
  desc: string
  icon: string
  countTextColor: string
  loading?: boolean
  href?: string
}

function CardStatusLomba({
  count,
  title,
  status,
  desc,
  icon,
  countTextColor,
  loading,
  href,
}: CardStatusLombaProps) {
  const cardContent = (
    <div
      className={`w-full gsc-card p-5 flex flex-col justify-between min-h-[148px] h-full ${
        href ? 'hover:border-[#198182] transition-all duration-200' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3 w-full">
        <div className="min-w-0">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider leading-none">
            {title}
          </p>
          <div className="flex items-center gap-x-1.5 mt-1.5">
            <p className="text-xs font-semibold text-[#198182]">{status}</p>
            {href && (
              <Icon
                icon="lucide:arrow-right"
                className="w-3 h-3 text-[#198182] opacity-75 shrink-0"
              />
            )}
          </div>
          {loading ? (
            <Skeleton className="h-7 w-28 rounded-lg mt-2.5" />
          ) : (
            <h2 className={`text-xl sm:text-2xl font-black mt-2 tabular-nums ${countTextColor}`}>
              {count}
            </h2>
          )}
        </div>
        <div className="flex-shrink-0">
          <Image src={icon} alt={title} width={48} height={48} className="object-contain" />
        </div>
      </div>
      <div className="border-t border-gray-100 pt-2.5 mt-3">
        <p className="text-[11px] font-medium text-gray-500 leading-snug">{desc}</p>
      </div>
    </div>
  )

  if (href) {
    return (
      <Link href={href} className="block w-full h-full cursor-pointer">
        {cardContent}
      </Link>
    )
  }

  return cardContent
}

export default function DaftarLombaPage() {
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false)
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [loadingStats, setLoadingStats] = useState(true)

  const [isRegistrationOpen, setIsRegistrationOpen] = useState(true)
  const [registrationCloseText, setRegistrationCloseText] = useState<string | null>(null)
  const [pendingInviteCount, setPendingInviteCount] = useState(0)

  const [paymentData, setPaymentData] = useState({
    grandTotal: 0,
    totalAthletes: 0,
    registrationIds: [] as string[],
    relayTeamIds: [] as string[],
    individualAmount: 0,
  })

  const [stats, setStats] = useState({
    atletTelahMemilih: 0,
    pembayaranTerverifikasi: 0,
    atletBelumMemilih: 0,
    pembayaranMenunggu: 0,
    totalNomorLombaDipilih: 0,
    detailTerverifikasi: '0 Nomor Lomba Terverifikasi',
    detailMenunggu: '0 Nomor Lomba Menunggu',
  })

  const triggerFullRefresh = useCallback(() => {
    setRefreshTrigger((n) => n + 1)
  }, [])

  const fetchDashboardStats = useCallback(async () => {
    try {
      const [resReg, resAthletes, resRelay, resMe, resConfig] = await Promise.all([
        fetchWithAuth('/api/registrations'),
        fetchWithAuth('/api/athletes?limit=1000'),
        fetchWithAuth('/api/relay-teams'),
        fetchWithAuth('/api/auth/me'),
        fetch('/api/event-config'),
      ])

      let currentUserId: string | null = null
      if (resMe.ok) {
        const meJson = await resMe.json().catch(() => ({}))
        currentUserId = meJson?.data?.id || null
      }

      if (resConfig.ok) {
        const cfgJson = await resConfig.json().catch(() => ({}))
        const cfg = cfgJson?.data
        if (cfg) {
          const closeDate = cfg.registration_close ? new Date(cfg.registration_close) : null
          const isPastDeadline = Boolean(closeDate && new Date() > closeDate)
          const openFlag = cfg.is_registration_open !== false && !isPastDeadline
          setIsRegistrationOpen(openFlag)
          if (closeDate && !Number.isNaN(closeDate.getTime())) {
            setRegistrationCloseText(
              closeDate.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })
            )
          }
        }
      }

      const uniqueAthletesPicked = new Set<string>()
      let terverifikasiAmount = 0
      let menungguAmount = 0
      let pendingCartCount = 0
      let countTerverifikasiItem = 0
      let countMenungguItem = 0

      if (resReg.ok) {
        const resultReg = await resReg.json()
        const rawData = resultReg.data || []

        rawData.forEach(
          (reg: {
            athlete_id?: string
            fee_amount?: string | number
            category?: { price?: string | number }
            payment?: { status?: string } | null
          }) => {
            const fee =
              parseFloat(String(reg.fee_amount ?? '')) ||
              parseFloat(String(reg.category?.price ?? '')) ||
              0

            if (reg.payment) {
              if (reg.payment.status === 'VERIFIED' || reg.payment.status === 'SUCCESS') {
                terverifikasiAmount += fee
                countTerverifikasiItem++
              } else if (reg.payment.status === 'PENDING') {
                menungguAmount += fee
                countMenungguItem++
              }
            } else {
              pendingCartCount++
            }

            if (reg.athlete_id) {
              uniqueAthletesPicked.add(reg.athlete_id)
            }
          }
        )
      }

      let inviteCount = 0
      if (resRelay.ok) {
        const relayJson = await resRelay.json().catch(() => ({}))
        const teams = (relayJson.data || []) as RelayTeamDTO[]

        for (const team of teams) {
          // Count incoming invitations waiting for this manager
          if (team.team_status === 'DRAFT' || team.team_status === 'REJECTED') {
            for (const m of team.members) {
              if (m.membership_status === 'PENDING_CONFIRMATION' && m.can_manage) {
                inviteCount++
              }
            }
          }

          // Mark athletes confirmed in locked relay teams as having chosen an event
          if (team.team_status === 'APPROVED_LOCKED') {
            for (const m of team.members) {
              if (m.membership_status === 'CONFIRMED' && m.athlete?.id) {
                uniqueAthletesPicked.add(m.athlete.id)
              }
            }
          }

          // Only coordinator bears payment for the relay team
          if (currentUserId && team.coordinator_user_id === currentUserId) {
            const teamFee = Number(team.payment?.amount ?? team.official_fee ?? 250000)

            if (team.payment_status === 'PAID') {
              terverifikasiAmount += teamFee
              countTerverifikasiItem++
            } else if (team.payment_status === 'PENDING_VERIFICATION') {
              menungguAmount += teamFee
              countMenungguItem++
            } else if (
              team.team_status === 'APPROVED_LOCKED' &&
              (team.payment_status === 'UNPAID' || team.payment_status === 'REJECTED')
            ) {
              pendingCartCount++
            }
          }
        }
      }
      setPendingInviteCount(inviteCount)

      let managedAthleteIds = new Set<string>()
      let totalAthletesCount = 0
      if (resAthletes && resAthletes.ok) {
        const resultAthletes = await resAthletes.json()
        const totalAthletesData = (resultAthletes.data || []) as Array<{ id: string }>
        totalAthletesCount = totalAthletesData.length
        managedAthleteIds = new Set(totalAthletesData.map((a) => a.id))
      }

      const pickedManagedCount =
        managedAthleteIds.size > 0
          ? Array.from(uniqueAthletesPicked).filter((id) => managedAthleteIds.has(id)).length
          : uniqueAthletesPicked.size
      const belumMemilihCount = Math.max(0, totalAthletesCount - pickedManagedCount)

      setStats({
        atletTelahMemilih: pickedManagedCount,
        pembayaranTerverifikasi: terverifikasiAmount,
        atletBelumMemilih: belumMemilihCount,
        pembayaranMenunggu: menungguAmount,
        totalNomorLombaDipilih: pendingCartCount,
        detailTerverifikasi: `${countTerverifikasiItem} Item Lunas · Lihat detail`,
        detailMenunggu: `${countMenungguItem} Item Ditinjau · Lihat detail`,
      })
    } catch (error) {
      console.error('Gagal mengambil data statistik dari server:', error)
    } finally {
      setLoadingStats(false)
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(() => fetchDashboardStats())
  }, [fetchDashboardStats, refreshTrigger])

  const handleOpenPaymentModal = (
    grandTotal: number,
    totalAthletes: number,
    registrationIds: string[],
    relayTeamIds: string[] = [],
    individualSubtotal = 0
  ) => {
    setPaymentData({
      grandTotal,
      totalAthletes,
      registrationIds,
      relayTeamIds,
      individualAmount: individualSubtotal,
    })
    setIsPaymentModalOpen(true)
  }

  const cardData = [
    {
      count: stats.atletTelahMemilih,
      title: 'Atlet Terdaftar Lomba',
      status: 'Sudah Memilih Nomor',
      desc: 'Atlet yang sudah masuk nomor individu atau tim estafet terkunci.',
      countTextColor: 'text-[#198182]',
      icon: '/images/data-peserta/user_atlet.png',
    },
    {
      count: stats.pembayaranTerverifikasi,
      title: 'Pembayaran',
      status: 'Telah Terverifikasi',
      desc: stats.detailTerverifikasi,
      countTextColor: 'text-[#2ECC71]',
      icon: '/images/data-peserta/verification.png',
      href: '/ringkasan-pembayaran',
    },
    {
      count: stats.atletBelumMemilih,
      title: 'Atlet Belum Memilih',
      status: 'Perlu Didaftarkan',
      desc: 'Segera daftarkan nomor lomba sebelum pendaftaran ditutup.',
      countTextColor: 'text-[#E63946]',
      icon: '/images/daftar-lomba/atlet_not.png',
    },
    {
      count: stats.pembayaranMenunggu,
      title: 'Pembayaran',
      status: 'Menunggu Verifikasi',
      desc: stats.detailMenunggu,
      countTextColor: 'text-[#F39C12]',
      icon: '/images/data-peserta/danger.png',
      href: '/ringkasan-pembayaran',
    },
  ]

  const formatValue = (value: number, title: string) => {
    if (title === 'Pembayaran') {
      return 'Rp ' + value.toLocaleString('id-ID')
    }
    return value.toString()
  }

  return (
    <div className="flex min-h-screen bg-[#F4F9F9]">
      <main className="px-4 md:pl-[290px] md:pr-8 pt-20 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:py-8 w-full min-h-screen flex flex-col gap-y-6 overflow-x-hidden">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#124747]">
              Daftar Lomba
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Kelola pilihan nomor individu, tim estafet, dan pembayaran pendaftaran kontingen Anda.
            </p>
          </div>

          {/* Tombol Tinjau Pendaftaran (Individu + Tim Estafet Koordinator) */}
          <button
            type="button"
            onClick={() => setIsSummaryModalOpen(true)}
            className="w-full sm:w-auto min-h-11 bg-[#1A40C4] hover:bg-[#122FA3] text-white rounded-xl px-5 py-3 flex items-center justify-between sm:justify-start gap-x-4 shadow-md transition-all cursor-pointer relative group active:scale-98 shrink-0"
          >
            {stats.totalNomorLombaDipilih > 0 && (
              <span className="absolute -top-1 -left-1 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white animate-pulse" />
            )}

            <div className="flex flex-col text-left">
              <span className="text-xs font-bold tracking-wide">
                Tinjau Pendaftaran
              </span>
              <span className="text-[10px] text-blue-200 font-medium tabular-nums">
                {stats.totalNomorLombaDipilih} Nomor Lomba Dipilih
              </span>
            </div>
            <Icon
              icon="lucide:arrow-right"
              className="w-4 h-4 text-blue-200 group-hover:translate-x-0.5 transition-transform"
            />
          </button>
        </div>

        {/* Grid Kartu Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
          {cardData.map((data, index) => (
            <CardStatusLomba
              key={index}
              count={formatValue(data.count, data.title)}
              title={data.title}
              status={data.status}
              desc={data.desc}
              countTextColor={data.countTextColor}
              icon={data.icon}
              loading={loadingStats}
              href={data.href}
            />
          ))}
        </div>

        {/* Registration Status Banner */}
        {!isRegistrationOpen ? (
          <div className="w-full bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center gap-x-3">
            <Icon icon="mdi:lock-outline" className="text-red-600 text-lg shrink-0" />
            <p className="text-xs font-semibold text-red-700 leading-snug">
              Pendaftaran lomba telah ditutup oleh panitia. Pendaftaran nomor baru dan penguncian tim estafet tidak lagi tersedia.
            </p>
          </div>
        ) : (
          <div className="w-full bg-[#E6F3F3]/70 border border-[#b2dddd]/60 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-x-2.5">
              <Icon
                icon="mdi:information-outline"
                className="text-[#198182] text-lg shrink-0"
              />
              <p className="text-xs font-semibold text-[#124747] leading-snug">
                Pastikan seluruh nomor individu dan tim estafet sudah dikunci serta dibayar sebelum pendaftaran ditutup.
              </p>
            </div>
            {registrationCloseText && (
              <span className="text-[11px] font-bold text-[#198182] bg-white border border-[#b2dddd] px-3 py-1 rounded-lg w-fit shrink-0">
                Tutup: {registrationCloseText} WIB
              </span>
            )}
          </div>
        )}

        <TableNotPick
          refreshTrigger={refreshTrigger}
          isRegistrationOpen={isRegistrationOpen}
          onOpenSummary={() => setIsSummaryModalOpen(true)}
          onChanged={triggerFullRefresh}
        />

        <TableWasPick
          refreshTrigger={refreshTrigger}
          isRegistrationOpen={isRegistrationOpen}
          pendingInviteCount={pendingInviteCount}
          onOpenSummary={() => setIsSummaryModalOpen(true)}
          onChanged={triggerFullRefresh}
        />

        {/* MODAL RINGKASAN KOLEKTIF */}
        <ModalRingkasanPembayaranKolektif
          isOpen={isSummaryModalOpen}
          isRegistrationOpen={isRegistrationOpen}
          onClose={() => {
            setIsSummaryModalOpen(false)
            triggerFullRefresh()
          }}
          onRefresh={triggerFullRefresh}
          onOpenPaymentModal={handleOpenPaymentModal}
        />

        {/* MODAL PAYMENT PAGE */}
        <ModalPaymentPage
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          grandTotal={paymentData.grandTotal}
          totalAthletes={paymentData.totalAthletes}
          registrationIds={paymentData.registrationIds}
          relayTeamIds={paymentData.relayTeamIds}
          individualAmount={paymentData.individualAmount}
          onVerifySuccess={() => {
            setIsPaymentModalOpen(false)
            triggerFullRefresh()
          }}
        />
      </main>
    </div>
  )
}
