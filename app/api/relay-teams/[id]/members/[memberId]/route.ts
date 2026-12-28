import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  canManageAthlete,
  getAthleteAccess,
  resolveRequestUser,
} from '@/lib/athleteAuth'
import {
  isTeamAcceptingMembers,
  recomputeTeamParticipationType,
} from '@/lib/relayTeam'

class RemoveMemberError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

// DELETE /api/relay-teams/[id]/members/[memberId]
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; memberId: string }> }
) {
  try {
    const auth = resolveRequestUser(req)
    if (!auth) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { id: relayTeamId, memberId } = await params

    const updatedMember = await prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM "RelayTeam" WHERE id = ${relayTeamId}::uuid FOR UPDATE
      `
      if (locked.length === 0) {
        throw new RemoveMemberError('Tim estafet tidak ditemukan', 404)
      }

      const team = await tx.relayTeam.findUnique({
        where: { id: relayTeamId },
        select: { id: true, coordinator_user_id: true, team_status: true },
      })
      if (!team) {
        throw new RemoveMemberError('Tim estafet tidak ditemukan', 404)
      }

      if (!isTeamAcceptingMembers(team.team_status)) {
        throw new RemoveMemberError(
          `Anggota tidak dapat dihapus saat status tim ${team.team_status}`,
          409
        )
      }

      const member = await tx.relayTeamMember.findUnique({
        where: { id: memberId },
        select: {
          id: true,
          relay_team_id: true,
          athlete_id: true,
          membership_status: true,
        },
      })
      if (!member || member.relay_team_id !== relayTeamId) {
        throw new RemoveMemberError('Anggota tim tidak ditemukan', 404)
      }

      const isCoordinator = team.coordinator_user_id === auth.id
      if (!isCoordinator) {
        const { access } = await getAthleteAccess(member.athlete_id, auth.id)
        if (!canManageAthlete(access)) {
          throw new RemoveMemberError('Forbidden', 403)
        }
      }

      if (
        member.membership_status !== 'PENDING_CONFIRMATION' &&
        member.membership_status !== 'CONFIRMED'
      ) {
        throw new RemoveMemberError('Anggota sudah tidak aktif pada tim ini', 409)
      }

      const removed = await tx.relayTeamMember.update({
        where: { id: member.id },
        data: { membership_status: 'REMOVED' },
      })

      await recomputeTeamParticipationType(tx, relayTeamId)
      return removed
    })

    return NextResponse.json({
      success: true,
      message: 'Anggota berhasil dikeluarkan dari tim estafet',
      data: updatedMember,
    })
  } catch (error) {
    if (error instanceof RemoveMemberError) {
      return NextResponse.json({ message: error.message }, { status: error.status })
    }
    console.error('DELETE /api/relay-teams/[id]/members/[memberId] error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
