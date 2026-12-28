// app/api/manager/buku-acara/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  RACE_RESULT_PARTICIPANT_INCLUDE,
  mapRaceResultParticipant,
} from '@/lib/raceResultMapper'
import jwt from 'jsonwebtoken'
import { getJwtSecret } from '@/lib/jwt'


function extractToken(req: NextRequest): string {
  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) return authHeader.split(' ')[1]
  return req.cookies.get('auth_token')?.value || ''
}

function getDecoded(req: NextRequest): { id: string; role: string } | null {
  const token = extractToken(req)
  if (!token) return null
  try {
    return jwt.verify(token, getJwtSecret()) as { id: string; role: string }
  } catch {
    return null
  }
}

// GET /api/manager/buku-acara/[id]
// Detail heat + results per kategori — hanya bisa diakses jika sudah di-approve admin
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    if (!['MANAGER', 'ADMIN', 'SUPER_ADMIN'].includes(decoded.role)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id: categoryId } = await params

    // Guard: pastikan kategori ini sudah di-approve admin
    const book = await prisma.eventBook.findFirst({
      where: {
        category_id: categoryId,
        type: 'PROGRAM_BOOK',
        is_curated: true,
        is_visible_to_manager: true,
      },
    })
    if (!book) {
      return NextResponse.json(
        { message: 'Buku acara untuk kategori ini belum tersedia.' },
        { status: 403 }
      )
    }

    const targetCat = await prisma.swimmingCategory.findUnique({
      where: { id: categoryId },
      select: { id: true, event_number_id: true, distance_meters: true, stroke: true, gender: true },
    })
    const siblingCats = targetCat
      ? await prisma.swimmingCategory.findMany({
          where: targetCat.event_number_id
            ? { event_number_id: targetCat.event_number_id }
            : { distance_meters: targetCat.distance_meters, stroke: targetCat.stroke, gender: targetCat.gender },
          select: { id: true },
        })
      : []
    const relatedIds = siblingCats.length > 0 ? siblingCats.map((c) => c.id) : [categoryId]

    const heats = await prisma.raceHeat.findMany({
      where: { category_id: { in: relatedIds } },
      orderBy: { heat_number: 'asc' },
      include: {
        results: {
          orderBy: { lane_number: 'asc' },
          include: RACE_RESULT_PARTICIPANT_INCLUDE,
        },
      },
    })

    const mappedHeats = heats.map((heat) => ({
      id: heat.id,
      heat_number: heat.heat_number,
      status: heat.status,
      results: heat.results.map((r) => {
        const p = mapRaceResultParticipant(r)
        return {
          lane_number: r.lane_number,
          athlete_name: p.athlete_name,
          team_name: p.team_name,
          relay_team_id: p.relay_team_id,
          relay_members: p.relay_members,
          institution: p.institution,
          institution_type: p.institution_type,
          student_id: p.student_id,
          age: p.age,
          gender: p.gender,
          bib_number: p.bib_number,
          seed_time: p.seed_time,
        }
      }),
    }))

    return NextResponse.json({ success: true, data: mappedHeats })
  } catch (error: unknown) {
    console.error('❌ GET manager/buku-acara detail error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    )
  }
}