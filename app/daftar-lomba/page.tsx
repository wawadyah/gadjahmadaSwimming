'use client'
import TableNotPick from '@/components/daftar-lomba/TableNotPick'
import TableWasPick from '@/components/daftar-lomba/TableWasPick'
import CardAtlet from '@/components/dashboard/CardAtlet'
import Sidebar from '@/components/Sidebar'
import React, { useState, useEffect } from 'react'
import ModalRingkasanPembayaranKolektif from '@/components/daftar-lomba/ModalRingkasanPembayaranKolektif'
import ModalPaymentPage from '@/components/daftar-lomba/ModalPaymentPage'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

const Page = () => {
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false)
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)

  // FIX: tambah registrationIds di state paymentData
  const [paymentData, setPaymentData] = useState({
    grandTotal:      0,
    totalAthletes:   0,
    registrationIds: [] as string[],
  })

  const [stats, setStats] = useState({
    atletTelahMemilih:       0,
    pembayaranTerverifikasi: 0,
    atletBelumMemilih:       0,
    pembayaranMenunggu:      0,
    totalNomorLombaDipilih:  0,
    detailTerverifikasi:     '0 Nomor Lomba Terverifikasi',
    detailMenunggu:          '0 Nomor Lomba Menunggu',
  })

  const fetchDashboardStats = async () => {
    try {
      const [resReg, resAthletes] = await Promise.all([
        fetchWithAuth('/api/registrations'),
        fetchWithAuth('/api/athletes'),
      ])

      if (!resReg.ok) return

      const resultReg   = await resReg.json()
      const rawData     = resultReg.data || []

      const uniqueAthletesPicked    = new Set<string>()
      let terverifikasiAmount        = 0
      let menungguAmount             = 0
      let pendingCartCount           = 0
      let countTerverifikasiNomor    = 0
      let countMenungguNomor         = 0

      rawData.forEach((reg: any) => {
        const fee = parseFloat(reg.fee_amount || 0)

        if (reg.payment) {
          if (reg.payment.status === 'SUCCESS') {
            terverifikasiAmount += fee
            countTerverifikasiNomor++
          } else if (reg.payment.status === 'PENDING') {
            menungguAmount += fee
            countMenungguNomor++
          }
        } else {
          pendingCartCount++ // belum punya payment = masih di keranjang
        }

        if (reg.athlete_id) uniqueAthletesPicked.add(reg.athlete_id)
      })

      let totalAtletsCount = 0
      if (resAthletes?.ok) {
        const resultAthletes  = await resAthletes.json()
        totalAtletsCount      = (resultAthletes.data || []).length
      }

      setStats({
        atletTelahMemilih:       uniqueAthletesPicked.size,
        pembayaranTerverifikasi: terverifikasiAmount,
        atletBelumMemilih:       Math.max(0, totalAtletsCount - uniqueAthletesPicked.size),
        pembayaranMenunggu:      menungguAmount,
        totalNomorLombaDipilih:  pendingCartCount,
        detailTerverifikasi:     `${countTerverifikasiNomor} Nomor Lomba Terverifikasi`,
        detailMenunggu:          `${countMenungguNomor} Nomor Lomba Menunggu`,
      })
    } catch (error) {
      console.error('Gagal mengambil data statistik:', error)
    }
  }

  useEffect(() => { fetchDashboardStats() }, [])

  // FIX: callback sekarang menerima registrationIds dari modal ringkasan
  const handleOpenPaymentModal = (
    grandTotal: number,
    totalAthletes: number,
    registrationIds: string[]
  ) => {
    setPaymentData({ grandTotal, totalAthletes, registrationIds })
    setIsPaymentModalOpen(true)
  }

  const cardData = [
    {
      count:          stats.atletTelahMemilih,
      title:          'Atlet telah memilih',
      status:         'Nomor Lomba',
      desc:           'Atlet harus memilih minimal 2 nomor lomba!',
      countTextColor: 'text-[#198182]',
      iconBgColor:    'bg-[#E6F3F3]',
      icon:           '/images/data-peserta/user_atlet.png',
    },
    {
      count:          stats.pembayaranTerverifikasi,
      title:          'Pembayaran',
      status:         'Telah Terverifikasi',
      desc:           stats.detailTerverifikasi,
      countTextColor: 'text-[#2ECC71]',
      iconBgColor:    'bg-[#E8F8F0]',
      icon:           '/images/data-peserta/user_atlet.png',
    },
    {
      count:          stats.atletBelumMemilih,
      title:          'Atlet belum memilih',
      status:         'Nomor Lomba',
      desc:           'Perhatikan tenggat pendaftaran nomor lomba atlet!',
      countTextColor: 'text-[#E63946]',
      iconBgColor:    'bg-[#FCE8E6]',
      icon:           '/images/daftar-lomba/atlet_not.png',
    },
    {
      count:          stats.pembayaranMenunggu,
      title:          'Pembayaran',
      status:         'Menunggu Verifikasi',
      desc:           stats.detailMenunggu,
      countTextColor: 'text-[#F39C12]',
      iconBgColor:    'bg-[#FFF3CD]',
      icon:           '/images/data-peserta/danger.png',
    },
  ]

  const formatValue = (value: number, title: string) =>
    title === 'Pembayaran' ? 'Rp ' + value.toLocaleString('id-ID') : value.toString()

  return (
    <div className="flex min-h-screen bg-[#F4F9F9]">
      <Sidebar />
      <main className="pl-[265px] pr-8 py-8 w-full min-h-screen flex flex-col gap-y-6">

        {/* Header */}
        <div className="flex items-start justify-between w-full">
          <div>
            <h1 className="text-3xl font-bold text-[#124747]">Daftar Lomba</h1>
            <p className="text-xs text-gray-400 mt-1">
              Informasi lengkap mengenai data peserta terdaftar, nomor lomba, dan aktivitas pembayaran.
            </p>
          </div>

          <button
            onClick={() => setIsSummaryModalOpen(true)}
            className="bg-[#1A40C4] hover:bg-[#122FA3] text-white rounded-xl px-5 py-3 flex items-center gap-x-4 shadow-md transition-all cursor-pointer relative group active:scale-98"
          >
            {stats.totalNomorLombaDipilih > 0 && (
              <span className="absolute -top-1 -left-1 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white animate-pulse" />
            )}
            <div className="flex flex-col text-left">
              <span className="text-xs font-bold tracking-wide">Tinjau Pendaftaran</span>
              <span className="text-[10px] text-blue-200 font-medium">
                {stats.totalNomorLombaDipilih} Nomor Lomba Dipilih
              </span>
            </div>
            <span className="text-sm font-bold text-blue-200 group-hover:translate-x-0.5 transition-transform">
              ➔
            </span>
          </button>
        </div>

        {/* Kartu statistik */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 items-start">
          {cardData.map((data, index) => (
            // @ts-ignore
            <CardAtlet
              key={index}
              count={formatValue(data.count, data.title) as any}
              title={data.title}
              status={data.status}
              desc={data.desc}
              iconBgColor={data.iconBgColor || 'bg-white'}
              countTextColor={data.countTextColor}
              icon={data.icon}
            />
          ))}
        </div>

        <div className="w-full bg-[#E6F3F3]/60 border border-[#b2dddd]/50 rounded-xl p-3.5 flex items-center gap-x-3">
          <span className="text-[#198182] text-sm font-bold">ℹ</span>
          <p className="text-xs font-semibold text-[#124747]">
            Pastikan semua data sudah lengkap dan pembayaran telah diverifikasi sebelum batas waktu pendaftaran.
          </p>
        </div>

        <TableNotPick />
        <TableWasPick />

        {/* Modal ringkasan — kirim registrationIds via onOpenPaymentModal */}
        <ModalRingkasanPembayaranKolektif
          isOpen={isSummaryModalOpen}
          onClose={() => {
            setIsSummaryModalOpen(false)
            fetchDashboardStats()
          }}
          onRefresh={fetchDashboardStats}
          onOpenPaymentModal={handleOpenPaymentModal}
        />

        {/* Modal payment — terima registrationIds */}
        <ModalPaymentPage
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          grandTotal={paymentData.grandTotal}
          totalAthletes={paymentData.totalAthletes}
          registrationIds={paymentData.registrationIds}
          onVerifySuccess={() => {
            setIsPaymentModalOpen(false)
            fetchDashboardStats()
          }}
        />
      </main>
    </div>
  )
}

export default Page
