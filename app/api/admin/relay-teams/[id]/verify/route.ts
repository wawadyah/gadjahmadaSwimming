import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'
import { computeRelayParticipationType } from '@/lib/relayTeam'

class AdminVerifyRelayError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

// PATCH /api/admin/relay-teams/[id]/verify
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = resolveRequestUser(req)
    if (!auth) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    if (auth.role !== 'ADMIN' && auth.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ message: 'Payload JSON tidak valid' }, { status: 400 })
    }

    const { action, rejection_reason } = body as {
      action?: unknown
      rejection_reason?: unknown
    }

    if (action !== 'APPROVE' && action !== 'REJECT') {
      return NextResponse.json(
        { message: 'action harus bernilai APPROVE atau REJECT' },
        { status: 400 }
      )
    }

    let cleanReason = ''
    if (action === 'REJECT') {
      if (typeof rejection_reason !== 'string' || !rejection_reason.trim()) {
        return NextResponse.json(
          { message: 'Alasan penolakan wajib diisi' },
          { status: 400 }
        )
      }
      cleanReason = rejection_reason.trim()
    }

    const { id } = await params
    const now = new Date()

    const updatedTeam = await prisma.$transaction(async (tx) => {
      // Lock RelayTeam row so concurrent admin approvals serialize cleanly
      const locked = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM "RelayTeam" WHERE id = ${id}::uuid FOR UPDATE
      `
      if (locked.length === 0) {
        throw new AdminVerifyRelayError('Tim estafet tidak ditemukan', 404)
      }

      const team = await tx.relayTeam.findUnique({
        where: { id },
        select: {
          id: true,
          team_name: true,
          team_status: true,
          coordinator_user_id: true,
          event_number: { select: { event_number: true, name: true } },
        },
      })

      if (!team) {
        throw new AdminVerifyRelayError('Tim estafet tidak ditemukan', 404)
      }

      // Re-validate status after acquiring row lock
      if (team.team_status !== 'SUBMITTED') {
        throw new AdminVerifyRelayError(
          `Tim dengan status ${team.team_status} tidak dapat diproses (harus SUBMITTED)`,
          409
        )
      }

      if (action === 'APPROVE') {
        const confirmedMembers = await tx.relayTeamMember.findMany({
          where: {
            relay_team_id: id,
            membership_status: 'CONFIRMED',
          },
          select: {
            id: true,
            athlete: {
              select: { id: true, gender: true, institution: true },
            },
          },
        })

        if (confirmedMembers.length !== 4) {
          throw new AdminVerifyRelayError(
            `Tim harus memiliki tepat 4 anggota terkonfirmasi (saat ini ${confirmedMembers.length})`,
            400
          )
        }

        const maleCount = confirmedMembers.filter(
          (m) => m.athlete.gender === 'MALE'
        ).length
        const femaleCount = confirmedMembers.filter(
          (m) => m.athlete.gender === 'FEMALE'
        ).length

        if (maleCount !== 2 || femaleCount !== 2) {
          throw new AdminVerifyRelayError(
            `Komposisi tim harus 2 Putra dan 2 Putri (saat ini ${maleCount} Putra, ${femaleCount} Putri)`,
            400
          )
        }

        const missingInst = confirmedMembers.some(
          (m) => !m.athlete.institution || !m.athlete.institution.trim()
        )
        if (missingInst) {
          throw new AdminVerifyRelayError(
            'Seluruh anggota wajib memiliki identitas institusi yang valid',
            400
          )
        }

        const participationType = computeRelayParticipationType(
          confirmedMembers.map((m) => m.athlete.institution)
        )

        const approved = await tx.relayTeam.update({
          where: { id },
          data: {
            team_status: 'APPROVED_LOCKED',
            participation_type: participationType,
            approved_by: auth.id,
            approved_at: now,
            locked_at: now,
            rejection_reason: null,
          },
          include: {
            approver: { select: { id: true, name: true } },
            event_number: { select: { event_number: true, name: true } },
          },
        })

        await tx.notification.create({
          data: {
            recipient_id: team.coordinator_user_id,
            sender_id: auth.id,
            title: `Tim Estafet ${team.team_name} Disetujui & Terkunci`,
            message: `Tim estafet ${team.team_name} (No. ${team.event_number.event_number} ${team.event_number.name}) telah disetujui admin sebagai ${participationType} dan komposisi anggota telah dikunci.`,
            type: 'SUCCESS',
            related_entity_id: id,
            is_read: false,
          },
        })

        return approved
      }

      // REJECT
      const rejected = await tx.relayTeam.update({
        where: { id },
        data: {
          team_status: 'REJECTED',
          rejection_reason: cleanReason,
          approved_by: null,
          approved_at: null,
          locked_at: null,
        },
        include: {
          event_number: { select: { event_number: true, name: true } },
        },
      })

      await tx.notification.create({
        data: {
          recipient_id: team.coordinator_user_id,
          sender_id: auth.id,
          title: `Tim Estafet ${team.team_name} Ditolak`,
          message: `Pengajuan tim estafet ${team.team_name} ditolak oleh admin dengan alasan: ${cleanReason}. Silakan perbaiki komposisi tim dan ajukan kembali.`,
          type: 'DANGER',
          related_entity_id: id,
          is_read: false,
        },
      })

      return rejected
    })

    return NextResponse.json({
      success: true,
      message:
        action === 'APPROVE'
          ? 'Tim estafet berhasil disetujui dan dikunci'
          : 'Tim estafet ditolak dan dikembalikan ke koordinator',
      data: updatedTeam,
    })
  } catch (error) {
    if (error instanceof AdminVerifyRelayError) {
      return NextResponse.json({ message: error.message }, { status: error.status })
    }
    console.error('PATCH /api/admin/relay-teams/[id]/verify error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
