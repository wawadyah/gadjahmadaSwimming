import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Prisma, RelayTeamStatus } from '@/prisma/generated'
import { resolveRequestUser } from '@/lib/athleteAuth'

const ALLOWED_STATUSES: ReadonlySet<string> = new Set([
  'DRAFT',
  'SUBMITTED',
  'APPROVED_LOCKED',
  'REJECTED',
  'REPLACEMENT_REQUESTED',
])

// GET /api/admin/relay-teams
export async function GET(req: NextRequest) {
  try {
    const auth = resolveRequestUser(req)
    if (!auth) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    if (auth.role !== 'ADMIN' && auth.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const statusParam = req.nextUrl.searchParams.get('status')?.trim().toUpperCase()
    const searchParam = req.nextUrl.searchParams.get('search')?.trim()

    const where: Prisma.RelayTeamWhereInput = {}
    if (statusParam && statusParam !== 'ALL' && ALLOWED_STATUSES.has(statusParam)) {
      where.team_status = statusParam as RelayTeamStatus
    }
    if (searchParam) {
      where.OR = [
        { team_name: { contains: searchParam, mode: 'insensitive' } },
        { invite_code: { contains: searchParam, mode: 'insensitive' } },
      ]
    }

    const [teams, submittedCount, approvedCount, rejectedCount, totalCount] =
      await Promise.all([
        prisma.relayTeam.findMany({
          where,
          include: {
            event_number: {
              select: {
                id: true,
                event_number: true,
                name: true,
                stroke: true,
                distance_meters: true,
                gender: true,
              },
            },
            coordinator: {
              select: { id: true, name: true, email: true },
            },
            approver: {
              select: { id: true, name: true },
            },
            members: {
              where: {
                membership_status: { in: ['CONFIRMED', 'PENDING_CONFIRMATION'] },
              },
              include: {
                athlete: {
                  select: {
                    id: true,
                    full_name: true,
                    gender: true,
                    institution: true,
                    institution_type: true,
                    status: true,
                  },
                },
              },
              orderBy: { created_at: 'asc' },
            },
          },
          orderBy: [{ submitted_at: 'desc' }, { created_at: 'desc' }],
        }),
        prisma.relayTeam.count({ where: { team_status: 'SUBMITTED' } }),
        prisma.relayTeam.count({ where: { team_status: 'APPROVED_LOCKED' } }),
        prisma.relayTeam.count({ where: { team_status: 'REJECTED' } }),
        prisma.relayTeam.count(),
      ])

    return NextResponse.json({
      success: true,
      data: teams,
      counts: {
        submitted: submittedCount,
        approved_locked: approvedCount,
        rejected: rejectedCount,
        total: totalCount,
      },
    })
  } catch (error) {
    console.error('GET /api/admin/relay-teams error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
