import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'
import { resolveSiblingCategories } from '@/lib/eventSiblings'
import { recordResultAudit } from '@/lib/auditLog'
import { invalidateStandingsCache } from '@/lib/standingsService'

const ALLOWED_HEAT_STATUSES = new Set(['SCHEDULED', 'ON_GOING', 'FINISHED'] as const)

// GET /api/heats/[id]
// Strictly requires JWT authentication and role check (ADMIN/SUPER_ADMIN or assigned REFEREE).
// Never exposes referee email PII or internal DQ notes to unauthorized roles.
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const isAdmin = user.role === 'ADMIN' || user.role === 'SUPER_ADMIN'
    const isReferee = user.role === 'REFEREE'
    if (!isAdmin && !isReferee) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const heat = await prisma.raceHeat.findUnique({
      where: { id },
      select: {
        id: true,
        category_id: true,
        heat_number: true,
        status: true,
        is_curated: true,
        scheduled_at: true,
        started_at: true,
        finished_at: true,
        assigned_referee_id: true,
        category: {
          select: {
            id: true,
            name: true,
            stroke: true,
            distance_meters: true,
            gender: true,
          },
        },
        assigned_referee: {
          select: { name: true },
        },
        results: {
          select: {
            id: true,
            lane_number: true,
            finish_time: true,
            finish_position: true,
            is_disqualified: true,
            is_sparing: true,
            is_dns: true,
            registration: {
              select: {
                athlete: { select: { full_name: true, institution: true } },
              },
            },
            relay_team: {
              select: {
                team_name: true,
              },
            },
          },
          orderBy: { lane_number: 'asc' },
        },
      },
    })

    if (!heat) return NextResponse.json({ message: 'Heat tidak ditemukan' }, { status: 404 })

    if (isReferee && heat.assigned_referee_id !== user.id) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { assigned_referee_id: _refId, ...safeHeat } = heat
    void _refId

    return NextResponse.json({ data: safeHeat })
  } catch (error) {
    console.error('GET /api/heats/[id] error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/heats/[id] — Update status heat (Admin, Super Admin, & Assigned Referee)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const isAdmin = user.role === 'ADMIN' || user.role === 'SUPER_ADMIN'
    const isReferee = user.role === 'REFEREE'
    if (!isAdmin && !isReferee) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const { status, assigned_referee_id } = await req.json()

    if (status !== undefined && !ALLOWED_HEAT_STATUSES.has(status)) {
      return NextResponse.json(
        { message: 'status wajib salah satu dari: SCHEDULED, ON_GOING, FINISHED' },
        { status: 400 }
      )
    }

    const heat = await prisma.raceHeat.findUnique({ where: { id } })
    if (!heat) return NextResponse.json({ message: 'Heat tidak ditemukan' }, { status: 404 })

    // Wasit hanya bisa update heat yang ditugaskan kepadanya
    if (isReferee && heat.assigned_referee_id !== user.id) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    // Tolak mutasi heat jika nomor lomba sudah berstatus FINAL
    const resolvedSiblings = await resolveSiblingCategories(heat.category_id)
    const isAnySiblingFinal =
      resolvedSiblings?.siblings.some((s) => s.event_books.some((eb) => eb.is_final)) ?? false
    if (isAnySiblingFinal) {
      return NextResponse.json(
        { message: 'Status heat tidak dapat diubah karena nomor lomba sudah berstatus FINAL.' },
        { status: 409 }
      )
    }

    const updateData: {
      status?: 'SCHEDULED' | 'ON_GOING' | 'FINISHED'
      started_at?: Date
      finished_at?: Date
      assigned_referee_id?: string
    } = {}
    if (status) {
      updateData.status = status
      if (status === 'ON_GOING') updateData.started_at = new Date()
      if (status === 'FINISHED') updateData.finished_at = new Date()
    }
    if (assigned_referee_id && isAdmin) {
      updateData.assigned_referee_id = assigned_referee_id
    }

    const updated = await prisma.$transaction(async (tx) => {
      const nextHeat = await tx.raceHeat.update({
        where: { id },
        data: updateData,
      })

      if (status && status !== heat.status) {
        await recordResultAudit(
          {
            categoryId: heat.category_id,
            actorId: user.id,
            actorRole: user.role,
            actionType: 'STATUS_CHANGED',
            oldValue: { heat_id: heat.id, status: heat.status },
            newValue: { heat_id: heat.id, status: nextHeat.status },
            reason: 'Pembaruan status heat via PATCH /api/heats/[id]',
          },
          tx
        )
      }

      return nextHeat
    })

    invalidateStandingsCache()

    return NextResponse.json({ message: 'Heat berhasil diupdate', data: updated })
  } catch (error) {
    console.error('PATCH /api/heats/[id] error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
