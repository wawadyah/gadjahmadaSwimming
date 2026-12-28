import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'
import { getJwtSecret } from '@/lib/jwt'
import {
  RACE_RESULT_PARTICIPANT_INCLUDE,
  mapRaceResultParticipant,
} from '@/lib/raceResultMapper'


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

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id: heatId } = await params

    const heat = await prisma.raceHeat.findUnique({
      where: { id: heatId },
      include: {
        results: {
          include: RACE_RESULT_PARTICIPANT_INCLUDE,
        },
      },
    })

    if (!heat) {
      return NextResponse.json({ message: 'Heat tidak ditemukan' }, { status: 404 })
    }

    const formattedResults = heat.results.map((r) => {
      const p = mapRaceResultParticipant(r)
      return {
        id: r.id,
        lane_number: r.lane_number,
        finish_time: r.finish_time,
        is_disqualified: r.is_disqualified,
        athlete_name: p.athlete_name,
        team_name: p.team_name,
        relay_team_id: p.relay_team_id,
        relay_members: p.relay_members,
        institution: p.institution,
        institution_type: p.institution_type,
      }
    })

    return NextResponse.json({
      success: true,
      data: formattedResults
    })
  } catch (error: unknown) {
    console.error('❌ GET admin/hasil-acara/heat/[id] error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    )
  }
}
