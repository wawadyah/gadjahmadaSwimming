import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

function extractToken(req: NextRequest): string {
  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) return authHeader.split(' ')[1]
  return req.cookies.get('auth_token')?.value || ''
}

function getDecoded(req: NextRequest): { id: string; role: string } | null {
  const token = extractToken(req)
  if (!token) return null
  try {
    return jwt.verify(token, SECRET) as { id: string; role: string }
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
          include: {
            registration: {
              include: {
                athlete: true
              }
            }
          }
        }
      }
    })

    if (!heat) {
      return NextResponse.json({ message: 'Heat tidak ditemukan' }, { status: 404 })
    }

    const formattedResults = heat.results.map((r) => ({
      id: r.id,
      lane_number: r.lane_number,
      finish_time: r.finish_time,
      is_disqualified: r.is_disqualified,
      athlete_name: r.registration.athlete.full_name,
      institution: r.registration.athlete.institution,
      institution_type: r.registration.athlete.institution_type,
    }))

    return NextResponse.json({
      success: true,
      data: formattedResults
    })
  } catch (error: any) {
    console.error('❌ GET admin/hasil-acara/heat/[id] error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
