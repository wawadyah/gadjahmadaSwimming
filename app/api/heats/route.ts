import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'

// GET /api/heats — Hanya ADMIN, SUPER_ADMIN, atau REFEREE (heat yang ditugaskan)
export async function GET(req: NextRequest) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const isAdmin = user.role === 'ADMIN' || user.role === 'SUPER_ADMIN'
    const isReferee = user.role === 'REFEREE'
    if (!isAdmin && !isReferee) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const category_id = searchParams.get('category_id')

    const where: { category_id?: string; assigned_referee_id?: string } = {}
    if (category_id) where.category_id = category_id
    // Wasit hanya lihat heat yang ditugaskan kepadanya
    if (isReferee) where.assigned_referee_id = user.id

    const heats = await prisma.raceHeat.findMany({
      where,
      include: {
        category: { select: { name: true, stroke: true, distance_meters: true, gender: true } },
        assigned_referee: { select: { name: true } },
        results: {
          select: {
            id: true,
            lane_number: true,
            finish_time: true,
            is_disqualified: true,
            is_sparing: true,
            is_dns: true,
            registration: {
              select: { athlete: { select: { full_name: true } } },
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

// POST /api/heats — Buat heat baru (Admin & Super Admin)
export async function POST(req: NextRequest) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Hanya Admin atau Super Admin yang bisa membuat heat' }, { status: 403 })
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
