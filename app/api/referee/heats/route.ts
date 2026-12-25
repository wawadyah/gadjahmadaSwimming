// app/api/referee/heats/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { compareWasitItems, resolveEventNumber, type CanonicalEventStatus } from '@/lib/eventStatus'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

function getDecoded(req: NextRequest): { id: string; role: string } | null {
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : req.cookies.get('auth_token')?.value || ''
  if (!token) return null
  try {
    return jwt.verify(token, SECRET) as { id: string; role: string }
  } catch {
    return null
  }
}

// GET /api/referee/heats
// Ambil semua RaceHeat yang assigned ke wasit yang sedang login,
// beserta hasil (RaceResult) dan data atlet/kategori untuk tiap heat.
export async function GET(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'REFEREE') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    // Cari kategori yang sudah diapprove (is_curated = true)
    const approvedBooks = await prisma.eventBook.findMany({
      where: { type: 'PROGRAM_BOOK', is_curated: true },
    })
    const approvedCategoryIds = approvedBooks.map(b => b.category_id)

    const heats = await prisma.raceHeat.findMany({
      where: { category_id: { in: approvedCategoryIds } },
      orderBy: [
        { scheduled_at: 'asc' },
        { heat_number: 'asc' },
      ],
      include: {
        category: {
          select: {
            id: true,
            name: true,
            stroke: true,
            distance_meters: true,
            gender: true,
            event_number: {
              select: { event_number: true, name: true },
            },
          },
        },
        results: {
          include: {
            registration: {
              include: {
                athlete: {
                  select: {
                    full_name: true,
                    institution: true,
                    institution_type: true,
                  },
                },
              },
            },
          },
          orderBy: { lane_number: 'asc' },
        },
      },
    })

    // Hitung total heat per kategori (untuk label "Heat X dari Y")
    const categoryIds = [...new Set(heats.map(h => h.category_id))]
    const heatCountMap: Record<string, number> = {}
    if (categoryIds.length > 0) {
      const counts = await prisma.raceHeat.groupBy({
        by: ['category_id'],
        where: { category_id: { in: categoryIds } },
        _count: { id: true },
      })
      counts.forEach(c => {
        heatCountMap[c.category_id] = c._count.id
      })
    }

    const formatted = heats
      .map(heat => ({
        id: heat.id,
        heat_number: heat.heat_number,
        status: heat.status,
        event_status: heat.status as CanonicalEventStatus,
        event_number: resolveEventNumber({
          event_number: heat.category.event_number?.event_number,
          distance_meters: heat.category.distance_meters,
          stroke: heat.category.stroke,
          gender: heat.category.gender,
        }),
        distance_meters: heat.category.distance_meters,
        stroke: heat.category.stroke,
        gender: heat.category.gender,
        scheduled_at: heat.scheduled_at,
        started_at: heat.started_at,
        finished_at: heat.finished_at,
        category: heat.category,
        total_heats_in_category: heatCountMap[heat.category_id] ?? 1,
        results: heat.results.map(r => ({
          id: r.id,
          registration_id: r.registration_id,
          lane_number: r.lane_number,
          finish_time: r.finish_time,
          finish_position: r.finish_position,
          is_disqualified: r.is_disqualified,
          is_sparing: r.is_sparing,
          is_dns: r.is_dns,
          disqualification_reason: r.disqualification_reason,
          athlete_name: r.registration.athlete.full_name,
          institution: r.registration.athlete.institution,
          institution_type: r.registration.athlete.institution_type,
        })),
      }))
      .sort(compareWasitItems)

    return NextResponse.json({ success: true, data: formatted })
  } catch (error: any) {
    console.error('❌ GET referee/heats error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
