import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'

export async function GET(req: NextRequest) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }
    // 📊 KELOMPOK 1: Menghitung "Total Pendaftaran Nomor Lomba"
    // Menghitung pendaftaran individu APPROVED + tim estafet terverifikasi PAID
    const [approvedRegistrations, paidRelayTeams] = await Promise.all([
      prisma.registration.count({
        where: { status: 'APPROVED' },
      }),
      prisma.relayTeam.count({
        where: { team_status: 'APPROVED_LOCKED', payment_status: 'PAID' },
      }),
    ])
    const totalPendaftaran = approvedRegistrations + paidRelayTeams

    // 💰 KELOMPOK 2: Menghitung Total Nominal Pembayaran Terverifikasi (Individu + Estafet)
    const [aggregatePayment, aggregateRelayPayment] = await Promise.all([
      prisma.payment.aggregate({
        where: { status: 'SUCCESS' },
        _sum: { amount: true },
      }),
      prisma.relayPayment.aggregate({
        where: { status: 'PAID' },
        _sum: { amount: true },
      }),
    ])
    const totalUangTerverifikasi =
      Number(aggregatePayment._sum.amount || 0) +
      Number(aggregateRelayPayment._sum.amount || 0)

    // 📋 KELOMPOK 3: Perlu Tindakan
    const [
      dokumenPerluDitinjau,
      dokumenHarusDirevisi,
      pembayaranIndividuMenunggu,
      pembayaranEstafetMenunggu,
      estafetMenunggu,
      hasilMenungguKurasi,
    ] = await Promise.all([
      prisma.athlete.count({ where: { status: 'PENDING' } }),
      prisma.athlete.count({ where: { status: 'REJECTED' } }),
      prisma.payment.count({ where: { status: 'PENDING' } }),
      prisma.relayPayment.count({ where: { status: 'PENDING_VERIFICATION' } }),
      prisma.relayTeam.count({ where: { team_status: 'SUBMITTED' } }),
      prisma.eventBook.count({
        where: {
          type: 'RESULT_BOOK',
          is_curated: false,
          is_final: false,
        },
      }),
    ])
    const pembayaranMenunggu = pembayaranIndividuMenunggu + pembayaranEstafetMenunggu

    // 📈 KELOMPOK 4: Statistik Kartu Atas
    const totalAtlet = await prisma.athlete.count()
    const totalManajer = await prisma.user.count({ where: { role: 'MANAGER' } })
    const totalWasit = await prisma.user.count({ where: { role: 'REFEREE' } })
    const manajerAktif = await prisma.user.count({ where: { role: 'MANAGER', is_active: true } })
    const manajerNonAktif = totalManajer - manajerAktif
    
    // Menghitung klub berpartisipasi (institusi unik dari atlet)
    const atletInstitusi = await prisma.athlete.findMany({ select: { institution: true }, distinct: ['institution'] })
    const totalKlub = atletInstitusi.length

    // ⏱️ KELOMPOK 3: Mengambil "Aktivitas Wasit" Terbaru (hingga 100 entri untuk paginasi)
    const aktivitasWasit = await prisma.refereeLog.findMany({
      take: 100,
      orderBy: {
        created_at: 'desc'
      },
      include: {
        referee: {
          select: {
            name: true
          }
        }
      }
    })

    // Format data agar sesuai untuk dikonsumsi frontend
    return NextResponse.json({
      success: true,
      data: {
        laporanSingkat: {
          totalPendaftaran, // Hasil angka pendaftaran (Contoh: 276)
          totalUangTerverifikasi // Hasil akumulasi dana (Contoh: 50750000)
        },
        statistik: {
          totalAtlet,
          totalManajer,
          manajerAktif,
          manajerNonAktif,
          totalWasit,
          totalKlub
        },
        perluTindakan: {
          dokumenPerluDitinjau,
          dokumenHarusDirevisi,
          pembayaranMenunggu,
          estafetMenunggu,
          hasilMenungguKurasi,
        },
        aktivitasWasit: aktivitasWasit.map(log => {
          const isLegacyUuidLog = /^Wasit\s+.+?\s+telah menginputkan hasil(?:\s+untuk\s+heat\s+[0-9a-f-]+)?$/i.test(
            log.action_text
          )
          const pesan = isLegacyUuidLog
            ? `${log.referee?.name?.trim() || 'Wasit'} menginput hasil lomba`
            : log.action_text
          return {
            id: log.id,
            pesan,
            jam: log.created_at.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
            tanggal: log.created_at.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
          }
        })
      }
    })

  } catch (error: unknown) {
    console.error('Dashboard Admin Error:', error)
    return NextResponse.json({ message: 'Gagal memuat data dashboard' }, { status: 500 })
  }
}