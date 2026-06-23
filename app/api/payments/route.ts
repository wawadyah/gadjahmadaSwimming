import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/payments
export async function GET(req: NextRequest) {
  try {
    const role = req.headers.get('x-user-role')
    const userId = req.headers.get('x-user-id')!

    const where: any = {}
    if (role === 'MANAGER') where.manager_id = userId

    const payments = await prisma.payment.findMany({
      where,
      include: {
        registration: {
          include: {
            athlete: { select: { full_name: true } },
            category: { select: { name: true, stroke: true } },
          },
        },
      },
      orderBy: { submitted_at: 'desc' },
    })

    return NextResponse.json({ data: payments })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/payments — Manager upload bukti bayar
export async function POST(req: NextRequest) {
  try {
    const role = req.headers.get('x-user-role')
    const managerId = req.headers.get('x-user-id')!

    if (role !== 'MANAGER') {
      return NextResponse.json({ message: 'Hanya Manager yang bisa upload pembayaran' }, { status: 403 })
    }

    const { registration_id, amount, screenshot_path } = await req.json()

    if (!registration_id || !amount || !screenshot_path) {
      return NextResponse.json(
        { message: 'registration_id, amount, dan screenshot_path wajib diisi' },
        { status: 400 }
      )
    }

    // Validasi registrasi milik manager ini
    const registration = await prisma.registration.findUnique({ where: { id: registration_id } })
    if (!registration) return NextResponse.json({ message: 'Registrasi tidak ditemukan' }, { status: 404 })
    if (registration.manager_id !== managerId) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    // Cek apakah sudah ada pembayaran
    const existing = await prisma.payment.findUnique({ where: { registration_id } })
    if (existing) {
      return NextResponse.json({ message: 'Pembayaran sudah pernah disubmit' }, { status: 409 })
    }

    const payment = await prisma.payment.create({
      data: {
        registration_id,
        manager_id: managerId,
        amount,
        screenshot_path,
        status: 'PENDING',
      },
    })

    return NextResponse.json({ message: 'Bukti pembayaran berhasil disubmit', data: payment }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
