import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    // 📊 KELOMPOK 1: Menghitung "Total Pendaftaran Nomor Lomba"
    // Menghitung seluruh pendaftaran nomor kompetisi yang sudah berstatus sukses/terverifikasi
    const totalPendaftaran = await prisma.registration.count({
      where: {
        status: 'APPROVED' 
      }
    })

    // 💰 KELOMPOK 2: Menghitung Total Nominal "Rp50.750.000 #Terverifikasi"
    // Menghitung jumlah dana masuk dari tabel Payment yang statusnya SUCCESS
    const aggregatePayment = await prisma.payment.aggregate({
      where: {
        status: 'SUCCESS' // Hanya ambil nominal uang yang sudah disetujui admin
      },
      _sum: {
        amount: true
      }
    })
    const totalUangTerverifikasi = Number(aggregatePayment._sum.amount || 0)

    // 📋 KELOMPOK 3: Perlu Tindakan
    const dokumenPerluDitinjau = await prisma.athlete.count({
      where: { status: 'PENDING' }
    })
    
    const dokumenHarusDirevisi = await prisma.athlete.count({
      where: { status: 'REJECTED' }
    })

    // 📈 KELOMPOK 4: Statistik Kartu Atas
    const totalAtlet = await prisma.athlete.count()
    const totalManajer = await prisma.user.count({ where: { role: 'MANAGER' } })
    const totalWasit = await prisma.user.count({ where: { role: 'REFEREE' } })
    const manajerAktif = await prisma.user.count({ where: { role: 'MANAGER', is_active: true } })
    const manajerNonAktif = totalManajer - manajerAktif
    
    // Menghitung klub berpartisipasi (institusi unik dari atlet)
    const atletInstitusi = await prisma.athlete.findMany({ select: { institution: true }, distinct: ['institution'] })
    const totalKlub = atletInstitusi.length

    // ⏱️ KELOMPOK 3: Mengambil 5 "Aktivitas Wasit" Terbaru
    const aktivitasWasit = await prisma.refereeLog.findMany({
      take: 5,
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
          dokumenHarusDirevisi
        },
        aktivitasWasit: aktivitasWasit.map(log => ({
          id: log.id,
          pesan: log.action_text, // Mengambil teks log
          jam: log.created_at.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) // Format "08.53"
        }))
      }
    })

  } catch (error: any) {
    console.error('Dashboard Admin Error:', error)
    return NextResponse.json({ message: 'Gagal memuat data dashboard' }, { status: 500 })
  }
}