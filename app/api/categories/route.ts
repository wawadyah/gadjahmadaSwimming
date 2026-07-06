import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/categories — Semua role bisa lihat
export async function GET(req: NextRequest) {
  try {
    const categories = await prisma.swimmingCategory.findMany({
      orderBy: { created_at: 'desc' },
    })

    return NextResponse.json({ data: categories })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/categories — Admin only
export async function POST(req: NextRequest) {
  try {
    const role = req.headers.get('x-user-role')

    if (role !== 'ADMIN') {
      return NextResponse.json({ message: 'Hanya Admin yang bisa menambah nomor lomba' }, { status: 403 })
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
