import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/registrations
export async function GET(req: NextRequest) {
  try {
    const role = req.headers.get('x-user-role')
    const userId = req.headers.get('x-user-id')!

    const where: any = {}
    if (role === 'MANAGER') where.manager_id = userId

    const registrations = await prisma.registration.findMany({
      where,
      include: {
        athlete: { select: { id: true, full_name: true, institution: true } },
        category: { select: { id: true, name: true, stroke: true, distance_meters: true } },
        payment: { select: { id: true, status: true, amount: true } },
      },
      orderBy: { registered_at: 'desc' },
    })

    return NextResponse.json({ data: registrations })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/registrations — Manager mendaftarkan atlet ke nomor lomba
export async function POST(req: NextRequest) {
  try {
    const role = req.headers.get('x-user-role')
    const managerId = req.headers.get('x-user-id')!

    if (role !== 'MANAGER') {
      return NextResponse.json({ message: 'Hanya Manager yang bisa mendaftarkan atlet' }, { status: 403 })
    }

    const { athlete_id, category_id, bib_number } = await req.json()

    if (!athlete_id || !category_id) {
      return NextResponse.json({ message: 'athlete_id dan category_id wajib diisi' }, { status: 400 })
    }

    // Validasi atlet milik manager ini
    const athlete = await prisma.athlete.findUnique({ where: { id: athlete_id } })
    if (!athlete) return NextResponse.json({ message: 'Atlet tidak ditemukan' }, { status: 404 })
    if (athlete.manager_id !== managerId) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    // Validasi atlet sudah diverifikasi
    if (athlete.status !== 'VERIFIED') {
      return NextResponse.json(
        { message: 'Atlet harus diverifikasi admin terlebih dahulu' },
        { status: 400 }
      )
    }

    // Validasi max 2 nomor lomba per atlet
    const existingCount = await prisma.registration.count({ where: { athlete_id } })
    if (existingCount >= 2) {
      return NextResponse.json(
        { message: 'Atlet maksimal mendaftar 2 nomor lomba' },
        { status: 400 }
      )
    }

    // Cek apakah sudah daftar di kategori yang sama
    const existing = await prisma.registration.findFirst({
      where: { athlete_id, category_id },
    })
    if (existing) {
      return NextResponse.json({ message: 'Atlet sudah terdaftar di nomor lomba ini' }, { status: 409 })
    }

    // Ambil biaya dari kategori
    const category = await prisma.swimmingCategory.findUnique({ where: { id: category_id } })
    if (!category) return NextResponse.json({ message: 'Nomor lomba tidak ditemukan' }, { status: 404 })

    const registration = await prisma.registration.create({
      data: {
        athlete_id,
        category_id,
        manager_id: managerId,
        bib_number,
        status: 'PENDING',
        fee_amount: category.registration_fee,
      },
      include: {
        athlete: { select: { full_name: true } },
        category: { select: { name: true, stroke: true } },
      },
    })

    return NextResponse.json({ message: 'Registrasi berhasil', data: registration }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
