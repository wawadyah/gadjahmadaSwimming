import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'
import { resolveSiblingCategories } from '@/lib/eventSiblings'
import { invalidateStandingsCache } from '@/lib/standingsService'
import { recordResultAudit } from '@/lib/auditLog'
import {
  isRelayCategoryName,
  isValidSwimTimeFormat,
  normalizeSwimTimeInput,
} from '@/lib/ranking'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const decoded = resolveRequestUser(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id: resultId } = await params
    const { finish_time, is_disqualified, is_sparing, is_dns, reason } = await req.json()

    const trimmedReason = typeof reason === 'string' ? reason.trim() : ''
    if (trimmedReason.length < 3) {
      return NextResponse.json(
        { message: 'Alasan revisi (reason) wajib diisi minimal 3 karakter.' },
        { status: 400 }
      )
    }

    const result = await prisma.raceResult.findUnique({
      where: { id: resultId },
      include: {
        heat: {
          select: {
            id: true,
            category_id: true,
            category: { select: { name: true, stroke: true } },
          },
        },
      },
    })
    if (!result) {
      return NextResponse.json({ message: 'Hasil lomba tidak ditemukan' }, { status: 404 })
    }

    // P2-2: Jika kategori (atau kategori saudara) sudah FINAL, wajibkan REVERT terlebih dahulu
    if (result.heat?.category_id) {
      const resolvedSiblings = await resolveSiblingCategories(result.heat.category_id)
      const isAnySiblingFinal =
        resolvedSiblings?.siblings.some((s) => s.event_books.some((eb) => eb.is_final)) ?? false
      if (isAnySiblingFinal) {
        return NextResponse.json(
          {
            message:
              'Hasil kategori ini sudah berstatus FINAL. Batalkan status final (REVERT) terlebih dahulu sebelum melakukan revisi.',
          },
          { status: 409 }
        )
      }
    }

    let normalizedFinishTime: string | null | undefined = undefined
    if (finish_time !== undefined) {
      normalizedFinishTime = normalizeSwimTimeInput(finish_time)
      if (normalizedFinishTime && !isValidSwimTimeFormat(normalizedFinishTime)) {
        return NextResponse.json(
          { message: `Format waktu salah: "${finish_time}". Gunakan mm:ss.cc dengan menit & detik < 60.` },
          { status: 400 }
        )
      }
    }

    // Jika original_time belum ada, simpan finish_time yang lama
    const originalTime = result.original_time ?? result.finish_time

    const dataToUpdate: {
      finish_time?: string | null
      original_time?: string | null
      is_disqualified?: boolean
      is_sparing?: boolean
      is_dns?: boolean
    } = {}
    if (normalizedFinishTime !== undefined) {
      dataToUpdate.finish_time = normalizedFinishTime
      dataToUpdate.original_time = originalTime
    }
    if (is_disqualified !== undefined) {
      dataToUpdate.is_disqualified = is_disqualified
    }
    if (is_sparing !== undefined) {
      dataToUpdate.is_sparing = is_sparing
    }
    if (is_dns !== undefined) {
      dataToUpdate.is_dns = is_dns
    }

    const isLegacyRelayLane =
      result.relay_team_id === null &&
      isRelayCategoryName(result.heat?.category?.stroke, result.heat?.category?.name)

    const updated = await prisma.$transaction(async (tx) => {
      const nextRow = await tx.raceResult.update({
        where: { id: resultId },
        data: dataToUpdate,
      })

      // For legacy 4-row-per-lane estafet teams, propagate the exact same team time/status
      // to sibling swimmer rows in the SAME (heat_id, lane_number) — never across heats or other lanes.
      if (isLegacyRelayLane) {
        await tx.raceResult.updateMany({
          where: {
            heat_id: result.heat_id,
            lane_number: result.lane_number,
            relay_team_id: null,
            id: { not: resultId },
          },
          data: dataToUpdate,
        })
      }

      const timeChanged =
        normalizedFinishTime !== undefined && normalizedFinishTime !== result.finish_time
      const statusChanged =
        (is_disqualified !== undefined && is_disqualified !== result.is_disqualified) ||
        (is_sparing !== undefined && is_sparing !== result.is_sparing) ||
        (is_dns !== undefined && is_dns !== result.is_dns)

      await recordResultAudit(
        {
          raceResultId: resultId,
          categoryId: result.heat?.category_id ?? null,
          actorId: decoded.id,
          actorRole: decoded.role,
          actionType:
            timeChanged && statusChanged
              ? 'RESULT_REVISED'
              : statusChanged
              ? 'STATUS_CHANGED'
              : 'TIME_REVISED',
          oldValue: {
            finish_time: result.finish_time,
            is_disqualified: result.is_disqualified,
            is_sparing: result.is_sparing,
            is_dns: result.is_dns,
          },
          newValue: {
            finish_time: nextRow.finish_time,
            is_disqualified: nextRow.is_disqualified,
            is_sparing: nextRow.is_sparing,
            is_dns: nextRow.is_dns,
          },
          reason: trimmedReason,
        },
        tx
      )

      return nextRow
    })

    invalidateStandingsCache()

    return NextResponse.json({
      success: true,
      message: 'Waktu hasil berhasil direvisi',
      data: updated
    })
  } catch (error: unknown) {
    console.error('❌ PATCH admin/hasil-acara/result/[id] error:', error)
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
