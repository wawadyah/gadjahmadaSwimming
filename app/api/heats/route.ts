import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/heats
export async function GET(req: NextRequest) {
  try {
    const role = req.headers.get('x-user-role')
    const userId = req.headers.get('x-user-id')!

    const { searchParams } = new URL(req.url)
    const category_id = searchParams.get('category_id')

    const where: any = {}
    if (category_id) where.category_id = category_id
    // Wasit hanya lihat heat yang ditugaskan kepadanya
    if (role === 'REFEREE') where.assigned_referee_id = userId

    const heats = await prisma.raceHeat.findMany({
      where,
      include: {
        category: { select: { name: true, stroke: true, distance_meters: true, gender: true } },
        assigned_referee: { select: { id: true, name: true } },
        results: {
          include: {
            registration: {
              include: { athlete: { select: { full_name: true } } },
            },
          },
        },
      },
      orderBy: [{ category_id: 'asc' }, { heat_number: 'asc' }],
    })

    return NextResponse.json({ data: heats })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/heats — Buat heat baru (Admin only)
export async function POST(req: NextRequest) {
  try {
    const role = req.headers.get('x-user-role')

    if (role !== 'ADMIN') {
      return NextResponse.json({ message: 'Hanya Admin yang bisa membuat heat' }, { status: 403 })
    }

    const { category_id, heat_number, assigned_referee_id, scheduled_at } = await req.json()

    if (!category_id || !heat_number) {
      return NextResponse.json({ message: 'category_id dan heat_number wajib diisi' }, { status: 400 })
    }

    const heat = await prisma.raceHeat.create({
      data: {
        category_id,
        heat_number: parseInt(heat_number),
        assigned_referee_id,
        scheduled_at: scheduled_at ? new Date(scheduled_at) : null,
        status: 'SCHEDULED',
      },
      include: {
        category: { select: { name: true, stroke: true } },
        assigned_referee: { select: { name: true } },
      },
    })

    return NextResponse.json({ message: 'Heat berhasil dibuat', data: heat }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
