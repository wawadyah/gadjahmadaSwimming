import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  canManageAthlete,
  getAthleteAccess,
  resolveRequestUser,
} from '@/lib/athleteAuth'
import { checkRegistrationOpen } from '@/lib/registrationWindow'
import {
  isTeamAcceptingMembers,
  recomputeTeamParticipationType,
} from '@/lib/relayTeam'

class ConfirmRelayError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

// POST /api/relay-teams/invitations/[memberId]/confirm
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ memberId: string }> }
) {
  try {
    const auth = resolveRequestUser(req)
    if (!auth) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const regWindow = await checkRegistrationOpen()
    if (!regWindow.open) {
      return NextResponse.json(
        { message: regWindow.message || 'Pendaftaran telah ditutup' },
        { status: 403 }
      )
    }

    const { memberId } = await params
    const now = new Date()

    const result = await prisma.$transaction(async (tx) => {
      const member = await tx.relayTeamMember.findUnique({
        where: { id: memberId },
        include: {
          relay_team: { select: { id: true, team_status: true } },
        },
      })

      if (!member) {
        throw new ConfirmRelayError('Undangan anggota tim tidak ditemukan', 404)
      }

      // Authorization MUST come from athlete's OWNER or MANAGE (coordinator cannot confirm another manager's athlete)
      const { access } = await getAthleteAccess(member.athlete_id, auth.id)
      if (!canManageAthlete(access)) {
        throw new ConfirmRelayError('Forbidden', 403)
      }

      // Lock RelayTeam row to prevent concurrent confirm race conditions
      await tx.$queryRaw`SELECT id FROM "RelayTeam" WHERE id = ${member.relay_team_id}::uuid FOR UPDATE`

      if (!isTeamAcceptingMembers(member.relay_team.team_status)) {
        throw new ConfirmRelayError(
          'Tim sudah tidak menerima konfirmasi anggota pada status saat ini',
          400
        )
      }

      if (member.membership_status !== 'PENDING_CONFIRMATION') {
        throw new ConfirmRelayError(
          `Undangan tidak dapat dikonfirmasi (status saat ini: ${member.membership_status})`,
          409
        )
      }

      if (member.expires_at && member.expires_at < now) {
        await tx.relayTeamMember.update({
          where: { id: member.id },
          data: { membership_status: 'EXPIRED' },
        })
        throw new ConfirmRelayError('Undangan telah kedaluwarsa (melebihi 24 jam)', 410)
      }

      // Anti-duplikasi: pastikan atlet belum terdaftar di nomor estafet yang sama (RelayTeam lain atau Registration legacy)
      const existingOtherClaim = await tx.relayTeamMember.findFirst({
        where: {
          id: { not: member.id },
          athlete_id: member.athlete_id,
          event_number_id: member.event_number_id,
          membership_status: 'CONFIRMED',
        },
        select: { id: true },
      })
      if (existingOtherClaim) {
        throw new ConfirmRelayError(
          'Atlet sudah terkonfirmasi di tim lain pada nomor estafet ini',
          409
        )
      }

      const existingLegacyReg = await tx.registration.findFirst({
        where: {
          athlete_id: member.athlete_id,
          category: { event_number_id: member.event_number_id },
        },
        select: { id: true },
      })
      if (existingLegacyReg) {
        throw new ConfirmRelayError(
          'Atlet sudah terdaftar pada nomor estafet ini. Satu atlet hanya dapat mengikuti 1 slot per nomor lomba.',
          409
        )
      }

      // Re-check confirmed gender & total slots inside transaction
      const confirmedMembers = await tx.relayTeamMember.findMany({
        where: {
          relay_team_id: member.relay_team_id,
          membership_status: 'CONFIRMED',
        },
        select: { id: true, gender_snapshot: true },
      })

      if (confirmedMembers.length >= 4) {
        throw new ConfirmRelayError('Tim estafet sudah penuh (4 anggota terkonfirmasi)', 409)
      }

      const confirmedSameGender = confirmedMembers.filter(
        (m) => m.gender_snapshot === member.gender_snapshot
      ).length
      if (confirmedSameGender >= 2) {
        throw new ConfirmRelayError(
          `Slot ${member.gender_snapshot === 'MALE' ? 'Putra' : 'Putri'} terkonfirmasi sudah penuh`,
          409
        )
      }

      const updatedMember = await tx.relayTeamMember.update({
        where: { id: member.id },
        data: {
          membership_status: 'CONFIRMED',
          confirmed_by_id: auth.id,
          confirmed_at: now,
        },
      })

      const participationType = await recomputeTeamParticipationType(
        tx,
        member.relay_team_id
      )

      return { member: updatedMember, participation_type: participationType }
    })

    return NextResponse.json({
      success: true,
      message: 'Keikutsertaan atlet pada tim estafet berhasil dikonfirmasi',
      data: result,
    })
  } catch (error) {
    if (error instanceof ConfirmRelayError) {
      return NextResponse.json({ message: error.message }, { status: error.status })
    }
    console.error('POST /api/relay-teams/invitations/[memberId]/confirm error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
