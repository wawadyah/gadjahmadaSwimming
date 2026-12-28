import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'

// GET /api/categories — Semua role terautentikasi bisa lihat
export async function GET(req: NextRequest) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const categories = await prisma.swimmingCategory.findMany({
      orderBy: { created_at: 'desc' },
    })

    return NextResponse.json({ data: categories })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/categories — Admin & Super Admin
export async function POST(req: NextRequest) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Hanya Admin atau Super Admin yang bisa menambah nomor lomba' }, { status: 403 })
    }

    const { name, stroke, distance_meters, gender, registration_fee, max_participants, education_level } = await req.json()

    if (!name || !stroke || !distance_meters || !gender || !registration_fee) {
      return NextResponse.json(
        { message: 'name, stroke, distance_meters, gender, registration_fee wajib diisi' },
        { status: 400 }
      )
    }

    const category = await prisma.swimmingCategory.create({
      data: {
        name,
        stroke,
        distance_meters: parseInt(distance_meters),
        gender,
        registration_fee,
        max_participants: max_participants ? parseInt(max_participants) : null,
        education_level: education_level || 'SMA',
        result_visible: false,
      },
    })

    return NextResponse.json({ message: 'Nomor lomba berhasil ditambahkan', data: category }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
