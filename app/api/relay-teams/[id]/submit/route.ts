import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'
import { checkRegistrationOpen } from '@/lib/registrationWindow'
import {
  computeRelayParticipationType,
  expireStaleRelayReservations,
} from '@/lib/relayTeam'

class SubmitRelayError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

// POST /api/relay-teams/[id]/submit
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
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

    const { id } = await params
    const now = new Date()

    // Persist any already-expired reservations before transaction so 400 rollback doesn't undo expiry
    await expireStaleRelayReservations(prisma, { relayTeamId: id }, now)

    const updatedTeam = await prisma.$transaction(async (tx) => {
      // Lock RelayTeam row first so member mutations and submit are strictly serialized
      const locked = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM "RelayTeam" WHERE id = ${id}::uuid FOR UPDATE
      `
      if (locked.length === 0) {
        throw new SubmitRelayError('Tim estafet tidak ditemukan', 404)
      }

      const team = await tx.relayTeam.findUnique({
        where: { id },
        select: {
          id: true,
          coordinator_user_id: true,
          team_status: true,
        },
      })

      if (!team) {
        throw new SubmitRelayError('Tim estafet tidak ditemukan', 404)
      }

      // Strictly coordinator-only (even ADMIN/SUPER_ADMIN cannot submit on coordinator's behalf)
      if (team.coordinator_user_id !== auth.id) {
        throw new SubmitRelayError(
          'Hanya koordinator tim yang boleh mengirim pendaftaran tim',
          403
        )
      }

      if (team.team_status !== 'DRAFT' && team.team_status !== 'REJECTED') {
        throw new SubmitRelayError(
          `Tim dengan status ${team.team_status} tidak dapat disubmit`,
          409
        )
      }

      // Sweep any expired PENDING_CONFIRMATION reservations before composition validation
      await expireStaleRelayReservations(tx, { relayTeamId: id }, now)

      const confirmedMembers = await tx.relayTeamMember.findMany({
        where: {
          relay_team_id: id,
          membership_status: 'CONFIRMED',
        },
        select: {
          id: true,
          athlete: {
            select: {
              id: true,
              gender: true,
              institution: true,
            },
          },
        },
      })

      if (confirmedMembers.length !== 4) {
        throw new SubmitRelayError(
          `Tim estafet wajib memiliki tepat 4 anggota terkonfirmasi (saat ini ${confirmedMembers.length})`,
          400
        )
      }

      // Validate gender directly from Athlete records in DB
      const maleCount = confirmedMembers.filter(
        (m) => m.athlete.gender === 'MALE'
      ).length
      const femaleCount = confirmedMembers.filter(
        (m) => m.athlete.gender === 'FEMALE'
      ).length

      if (maleCount !== 2 || femaleCount !== 2) {
        throw new SubmitRelayError(
          `Komposisi tim wajib tepat 2 Putra dan 2 Putri (saat ini ${maleCount} Putra, ${femaleCount} Putri)`,
          400
        )
      }

      const missingInst = confirmedMembers.some(
        (m) => !m.athlete.institution || !m.athlete.institution.trim()
      )
      if (missingInst) {
        throw new SubmitRelayError(
          'Seluruh anggota tim wajib memiliki identitas institusi yang valid',
          400
        )
      }

      const participationType = computeRelayParticipationType(
        confirmedMembers.map((m) => m.athlete.institution)
      )

      return tx.relayTeam.update({
        where: { id },
        data: {
          team_status: 'APPROVED_LOCKED',
          submitted_at: now,
          approved_at: now,
          locked_at: now,
          participation_type: participationType,
          rejection_reason: null,
        },
        include: {
          event_number: {
            select: { id: true, event_number: true, name: true },
          },
        },
      })
    })

    return NextResponse.json({
      success: true,
      message:
        'Tim estafet berhasil dikirim dan dikunci. Koordinator dapat langsung melanjutkan ke pembayaran.',
      data: updatedTeam,
    })
  } catch (error) {
    if (error instanceof SubmitRelayError) {
      return NextResponse.json({ message: error.message }, { status: error.status })
    }
    console.error('POST /api/relay-teams/[id]/submit error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
