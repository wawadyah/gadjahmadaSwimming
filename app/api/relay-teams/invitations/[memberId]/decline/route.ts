import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  canManageAthlete,
  getAthleteAccess,
  resolveRequestUser,
} from '@/lib/athleteAuth'

class DeclineRelayError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

// POST /api/relay-teams/invitations/[memberId]/decline
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ memberId: string }> }
) {
  try {
    const auth = resolveRequestUser(req)
    if (!auth) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { memberId } = await params
    const now = new Date()

    const updatedMember = await prisma.$transaction(async (tx) => {
      const member = await tx.relayTeamMember.findUnique({
        where: { id: memberId },
        select: {
          id: true,
          relay_team_id: true,
          athlete_id: true,
          membership_status: true,
        },
      })

      if (!member) {
        throw new DeclineRelayError('Undangan anggota tim tidak ditemukan', 404)
      }

      const { access } = await getAthleteAccess(member.athlete_id, auth.id)
      if (!canManageAthlete(access)) {
        throw new DeclineRelayError('Forbidden', 403)
      }

      await tx.$queryRaw`SELECT id FROM "RelayTeam" WHERE id = ${member.relay_team_id}::uuid FOR UPDATE`

      if (member.membership_status !== 'PENDING_CONFIRMATION') {
        throw new DeclineRelayError(
          `Undangan tidak dapat ditolak (status saat ini: ${member.membership_status})`,
          409
        )
      }

      return tx.relayTeamMember.update({
        where: { id: member.id },
        data: {
          membership_status: 'DECLINED',
          confirmed_by_id: auth.id,
          confirmed_at: now,
        },
      })
    })

    return NextResponse.json({
      success: true,
      message: 'Undangan tim estafet berhasil ditolak',
      data: updatedMember,
    })
  } catch (error) {
    if (error instanceof DeclineRelayError) {
      return NextResponse.json({ message: error.message }, { status: error.status })
    }
    console.error('POST /api/relay-teams/invitations/[memberId]/decline error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
