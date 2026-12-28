import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'
import { resolveSiblingCategories } from '@/lib/eventSiblings'
import { recordResultAudit } from '@/lib/auditLog'
import { invalidateStandingsCache } from '@/lib/standingsService'
import {
  isRelayCategoryName,
  isValidSwimTimeFormat,
  normalizeSwimTimeInput,
} from '@/lib/ranking'

// GET /api/results
// Strictly operational endpoint: ADMIN/SUPER_ADMIN see all; REFEREE sees only assigned heats.
// MANAGER and unauthenticated callers are blocked (use /api/manager/hasil-acara or /api/public/publications/[slug]).
export async function GET(req: NextRequest) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const isAdmin = user.role === 'ADMIN' || user.role === 'SUPER_ADMIN'
    const isReferee = user.role === 'REFEREE'
    if (!isAdmin && !isReferee) {
      return NextResponse.json(
        { message: 'Forbidden: gunakan endpoint hasil terkurasi atau publikasi resmi.' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(req.url)
    const heat_id = searchParams.get('heat_id')
    const category_id = searchParams.get('category_id')

    const heatFilter: { category_id?: string; assigned_referee_id?: string } = {}
    if (category_id) heatFilter.category_id = category_id
    if (isReferee) heatFilter.assigned_referee_id = user.id

    const where: { heat_id?: string; heat?: typeof heatFilter } = {}
    if (heat_id) where.heat_id = heat_id
    if (Object.keys(heatFilter).length > 0) where.heat = heatFilter

    const results = await prisma.raceResult.findMany({
      where,
      select: {
        id: true,
        heat_id: true,
        lane_number: true,
        finish_time: true,
        finish_position: true,
        is_disqualified: true,
        is_sparing: true,
        is_dns: true,
        ...(isAdmin ? { disqualification_reason: true, original_time: true } : {}),
        heat: {
          select: {
            id: true,
            heat_number: true,
            status: true,
            category: {
              select: { name: true, stroke: true, distance_meters: true, gender: true },
            },
          },
        },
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
      orderBy: [{ heat_id: 'asc' }, { lane_number: 'asc' }],
    })

    return NextResponse.json({ data: results })
  } catch (error) {
    console.error('GET /api/results error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/results — Input hasil lomba (Referee assigned / Admin / Super Admin)
// Enforces JWT auth, role checks, time validation, heat status & finalization lock,
// atomic legacy estafet synchronization, ResultAuditLog, and cache invalidation.
export async function POST(req: NextRequest) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const isAdmin = user.role === 'ADMIN' || user.role === 'SUPER_ADMIN'
    const isReferee = user.role === 'REFEREE'
    if (!isReferee && !isAdmin) {
      return NextResponse.json(
        { message: 'Forbidden: hanya Referee atau Admin yang dapat menyimpan hasil.' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const {
      heat_id,
      registration_id,
      relay_team_id,
      lane_number,
      finish_position,
      finish_time,
      is_disqualified,
      is_sparing,
      is_dns,
      disqualification_reason,
      reason,
    } = body as {
      heat_id?: string
      registration_id?: string | null
      relay_team_id?: string | null
      lane_number?: number | string
      finish_position?: number | string | null
      finish_time?: string | null
      is_disqualified?: boolean
      is_sparing?: boolean
      is_dns?: boolean
      disqualification_reason?: string | null
      reason?: string | null
    }

    const parsedLane = Number(lane_number)
    if (!heat_id || !Number.isInteger(parsedLane) || parsedLane < 1) {
      return NextResponse.json(
        { message: 'heat_id dan lane_number (>= 1) wajib diisi.' },
        { status: 400 }
      )
    }

    const hasReg = typeof registration_id === 'string' && registration_id.trim().length > 0
    const hasRelay = typeof relay_team_id === 'string' && relay_team_id.trim().length > 0
    if (hasReg === hasRelay) {
      return NextResponse.json(
        { message: 'Wajib menyertakan tepat satu dari registration_id atau relay_team_id.' },
        { status: 400 }
      )
    }

    const normalizedTime = normalizeSwimTimeInput(finish_time)
    if (normalizedTime && !isValidSwimTimeFormat(normalizedTime)) {
      return NextResponse.json(
        { message: `Format waktu tidak valid: "${finish_time}". Gunakan mm:ss.cc (menit & detik < 60).` },
        { status: 400 }
      )
    }

    const heat = await prisma.raceHeat.findUnique({
      where: { id: heat_id },
      include: {
        category: { select: { id: true, name: true, stroke: true } },
      },
    })
    if (!heat) {
      return NextResponse.json({ message: 'Heat tidak ditemukan' }, { status: 404 })
    }

    if (isReferee && heat.assigned_referee_id !== user.id) {
      return NextResponse.json({ message: 'Kamu tidak bertugas di heat ini' }, { status: 403 })
    }

    if (isReferee && heat.status === 'FINISHED') {
      return NextResponse.json(
        { message: 'Heat sudah selesai (FINISHED); wasit tidak dapat mengubah hasil.' },
        { status: 409 }
      )
    }

    // Tolak mutasi pada kategori (atau kategori saudara) yang sudah berstatus FINAL
    const resolvedSiblings = await resolveSiblingCategories(heat.category_id)
    const isAnySiblingFinal =
      resolvedSiblings?.siblings.some((s) => s.event_books.some((eb) => eb.is_final)) ?? false

    if (isAnySiblingFinal) {
      return NextResponse.json(
        {
          message:
            'Hasil nomor lomba ini sudah berstatus FINAL dan tidak dapat diubah melalui endpoint legacy.',
        },
        { status: 409 }
      )
    }

    const isLegacyRelay =
      !hasRelay && isRelayCategoryName(heat.category.stroke, heat.category.name)

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.raceResult.findFirst({
        where: hasRelay
          ? { heat_id, relay_team_id: relay_team_id!.trim() }
          : { heat_id, registration_id: registration_id!.trim() },
      })

      const nextDq = is_disqualified === true
      const nextSp = is_sparing === true
      const nextDns = is_dns === true
      const nextReason = nextDq ? disqualification_reason ?? null : null
      const parsedPos =
        finish_position !== undefined && finish_position !== null && finish_position !== ''
          ? Number(finish_position)
          : null

      let saved
      if (existing) {
        saved = await tx.raceResult.update({
          where: { id: existing.id },
          data: {
            lane_number: parsedLane,
            finish_position: Number.isInteger(parsedPos) ? parsedPos : null,
            finish_time: normalizedTime,
            original_time: existing.original_time ?? existing.finish_time,
            is_disqualified: nextDq,
            is_sparing: nextSp,
            is_dns: nextDns,
            disqualification_reason: nextReason,
            recorded_by: user.id,
            recorded_at: new Date(),
          },
        })
      } else {
        saved = await tx.raceResult.create({
          data: {
            heat_id,
            registration_id: hasReg ? registration_id!.trim() : null,
            relay_team_id: hasRelay ? relay_team_id!.trim() : null,
            lane_number: parsedLane,
            finish_position: Number.isInteger(parsedPos) ? parsedPos : null,
            finish_time: normalizedTime,
            is_disqualified: nextDq,
            is_sparing: nextSp,
            is_dns: nextDns,
            disqualification_reason: nextReason,
            recorded_by: user.id,
            recorded_at: new Date(),
          },
        })
      }

      // Sinkronisasi atomik seluruh baris saudara estafet legacy pada (heat_id, lane_number) sama
      if (isLegacyRelay) {
        await tx.raceResult.updateMany({
          where: {
            heat_id,
            lane_number: parsedLane,
            relay_team_id: null,
            id: { not: saved.id },
          },
          data: {
            finish_time: normalizedTime,
            is_disqualified: nextDq,
            is_sparing: nextSp,
            is_dns: nextDns,
            disqualification_reason: nextReason,
            recorded_by: user.id,
            recorded_at: new Date(),
          },
        })
      }

      await recordResultAudit(
        {
          raceResultId: saved.id,
          categoryId: heat.category_id,
          actorId: user.id,
          actorRole: user.role,
          actionType: existing ? 'RESULT_REVISED' : 'TIME_REVISED',
          oldValue: existing
            ? {
                finish_time: existing.finish_time,
                is_disqualified: existing.is_disqualified,
                is_sparing: existing.is_sparing,
                is_dns: existing.is_dns,
              }
            : null,
          newValue: {
            finish_time: saved.finish_time,
            is_disqualified: saved.is_disqualified,
            is_sparing: saved.is_sparing,
            is_dns: saved.is_dns,
            lane_number: saved.lane_number,
          },
          reason:
            typeof reason === 'string' && reason.trim()
              ? reason.trim()
              : 'Input/revisi via POST /api/results',
        },
        tx
      )

      return saved
    })

    invalidateStandingsCache()

    return NextResponse.json(
      { message: 'Hasil berhasil disimpan', data: result },
      { status: 201 }
    )
  } catch (error) {
    console.error('POST /api/results error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
