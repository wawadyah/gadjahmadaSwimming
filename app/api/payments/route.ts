// app/api/payments/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

export async function POST(req: NextRequest) {
  try {
    // 1. Verifikasi Token Sesi Manager
    const authHeader = req.headers.get('authorization')
    let token = ''
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1]
    } else {
      token = req.cookies.get('auth_token')?.value || ''
    }

    if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    let decoded: any
    try {
      decoded = jwt.verify(token, SECRET)
    } catch (e) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 })
    }

    const role = decoded.role
    const managerId = decoded.id

    if (role !== 'MANAGER') {
      return NextResponse.json({ message: 'Forbidden: Hanya Manager yang dapat mengirim bukti pendaftaran' }, { status: 403 })
    }

    // 2. Ambil Payload data dari Modal Frontend
    const { athlete_id, receipt_url } = await req.json()

    if (!athlete_id || !receipt_url) {
      return NextResponse.json({ message: 'athlete_id dan receipt_url wajib dilampirkan' }, { status: 400 })
    }

    // 3. Jalankan Transaksi Database
    const result = await prisma.$transaction(async (tx) => {
      // Ambil daftar registrasi lomba milik atlet yang berstatus PENDING
      const pendingRegistrations = await tx.registration.findMany({
        where: {
          athlete_id: athlete_id,
          manager_id: managerId,
          status: 'PENDING'
        }
      })

      if (pendingRegistrations.length === 0) {
        throw new Error('Tidak ada pendaftaran nomor lomba yang berstatus PENDING untuk atlet ini.')
      }

      const createdPayments = []

      // Lakukan perulangan untuk membuat baris Payment 1-per-1 sesuai relasi unik @unique Anda
      for (const reg of pendingRegistrations) {
        const payment = await tx.payment.create({
          data: {
            registration_id: reg.id,
            manager_id: managerId,
            amount: reg.fee_amount, // Biaya masing-masing nomor lomba
            screenshot_path: receipt_url, // Menyimpan URL publik Supabase ke kolom screenshot_path Anda
            status: 'PENDING' // Default PaymentStatus enum
          }
        })

        // Sekaligus perbarui status di tabel Registration miliknya (jika diperlukan track status di tabel registrasi)
        await tx.registration.update({
          where: { id: reg.id },
          data: { status: 'PENDING' } // Mengindikasikan pembayarannya sedang dicek oleh admin
        })

        createdPayments.push(payment)
      }

      return createdPayments
    })

    return NextResponse.json({
      success: true,
      message: `Berhasil mengirim bukti transfer untuk ${result.length} nomor lomba.`,
      data: result
    }, { status: 201 })

  } catch (error: any) {
    console.error('❌ Payment Processing Error:', error)
    return NextResponse.json({ message: error.message || 'Internal server error' }, { status: 500 })
  }
}