export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'
import { getCompetitionRules } from '@/lib/competitionRules'
import { recordResultAudit } from '@/lib/auditLog'
import { invalidateStandingsCache } from '@/lib/standingsService'

function requireSuperAdmin(req: NextRequest) {
  const user = resolveRequestUser(req)
  if (!user) return { error: NextResponse.json({ message: 'Unauthorized' }, { status: 401 }) }
  if (user.role !== 'SUPER_ADMIN') {
    return { error: NextResponse.json({ message: 'Forbidden: SUPER_ADMIN only' }, { status: 403 }) }
  }
  return { user }
}

export async function GET(req: NextRequest) {
  const { error } = requireSuperAdmin(req)
  if (error) return error

  try {
    const rules = await getCompetitionRules()
    return NextResponse.json({ success: true, data: rules })
  } catch (err) {
    console.error('GET /api/superadmin/competition-rules error:', err)
    return NextResponse.json({ message: 'Gagal memuat aturan kompetisi.' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  const { user, error } = requireSuperAdmin(req)
  if (error || !user) return error!

  try {
    const body = await req.json()
    const {
      quorum_enabled,
      quorum_min_participants,
      include_dq_in_quorum,
      reason,
    } = body as {
      quorum_enabled?: unknown
      quorum_min_participants?: unknown
      include_dq_in_quorum?: unknown
      reason?: unknown
    }

    if (typeof quorum_enabled !== 'boolean') {
      return NextResponse.json(
        { message: 'quorum_enabled wajib berupa boolean.' },
        { status: 400 }
      )
    }
    if (typeof include_dq_in_quorum !== 'boolean') {
      return NextResponse.json(
        { message: 'include_dq_in_quorum wajib berupa boolean.' },
        { status: 400 }
      )
    }
    const minParticipants = Number(quorum_min_participants)
    if (!Number.isInteger(minParticipants) || minParticipants < 1 || minParticipants > 32) {
      return NextResponse.json(
        { message: 'quorum_min_participants wajib berupa bilangan bulat antara 1 dan 32.' },
        { status: 400 }
      )
    }

    const reasonStr = typeof reason === 'string' && reason.trim().length > 0
      ? reason.trim()
      : 'Pembaruan aturan kompetisi oleh SUPER_ADMIN'

    const previousRules = await getCompetitionRules()

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.eventConfig.findFirst()
      const now = new Date()
      const ruleFields = {
        quorum_enabled,
        quorum_min_participants: minParticipants,
        include_dq_in_quorum,
        rules_updated_by: user.id,
        rules_updated_at: now,
      }

      const config = existing
        ? await tx.eventConfig.update({
            where: { id: existing.id },
            data: ruleFields,
          })
        : await tx.eventConfig.create({
            data: {
              event_name: 'Gadjah Mada Swimming Championship 2026',
              registration_open: now,
              registration_close: now,
              event_date: now,
              location: 'Yogyakarta',
              is_registration_open: false,
              ...ruleFields,
            },
          })

      await recordResultAudit(
        {
          actorId: user.id,
          actorRole: user.role,
          actionType: 'COMPETITION_RULES_UPDATED',
          oldValue: {
            quorum_enabled: previousRules.quorum_enabled,
            quorum_min_participants: previousRules.quorum_min_participants,
            include_dq_in_quorum: previousRules.include_dq_in_quorum,
          },
          newValue: {
            quorum_enabled: config.quorum_enabled,
            quorum_min_participants: config.quorum_min_participants,
            include_dq_in_quorum: config.include_dq_in_quorum,
          },
          reason: reasonStr,
        },
        tx
      )

      return config
    })

    invalidateStandingsCache()

    return NextResponse.json({
      success: true,
      message: 'Aturan kompetisi berhasil disimpan.',
      data: {
        quorum_enabled: updated.quorum_enabled,
        quorum_min_participants: updated.quorum_min_participants,
        include_dq_in_quorum: updated.include_dq_in_quorum,
        rules_updated_by: updated.rules_updated_by,
        rules_updated_at: updated.rules_updated_at?.toISOString() ?? null,
      },
    })
  } catch (err) {
    console.error('PUT /api/superadmin/competition-rules error:', err)
    return NextResponse.json({ message: 'Gagal menyimpan aturan kompetisi.' }, { status: 500 })
  }
}
