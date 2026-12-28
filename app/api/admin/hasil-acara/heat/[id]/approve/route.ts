import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'
import { resolveSiblingCategories } from '@/lib/eventSiblings'
import { recordResultAudit } from '@/lib/auditLog'
import { invalidateStandingsCache } from '@/lib/standingsService'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = resolveRequestUser(req)
    if (!user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id: heatId } = await params
    const body = await req.json().catch(() => ({}))
    const reason =
      typeof body?.reason === 'string' && body.reason.trim().length > 0
        ? body.reason.trim()
        : 'Persetujuan kurasi heat oleh Admin'

    const heat = await prisma.raceHeat.findUnique({
      where: { id: heatId },
    })

    if (!heat) {
      return NextResponse.json({ message: 'Heat tidak ditemukan' }, { status: 404 })
    }

    if (heat.status !== 'FINISHED') {
      return NextResponse.json({ message: 'Heat belum selesai' }, { status: 400 })
    }

    // Idempotent retry guard: hindari duplikasi ResultAuditLog bila heat sudah disetujui
    if (heat.is_curated) {
      return NextResponse.json({
        success: true,
        message: 'Heat sudah disetujui sebelumnya',
        already_curated: true,
        all_curated: true,
      })
    }

    const resolved = await resolveSiblingCategories(heat.category_id)
    const siblingIds = resolved?.siblingIds ?? [heat.category_id]

    const { allCurated } = await prisma.$transaction(async (tx) => {
      const updatedCount = await tx.raceHeat.updateMany({
        where: { id: heatId, is_curated: false },
        data: { is_curated: true },
      })

      // Jika request konkuren sudah menyetujui lebih dulu, jangan tulis audit duplikat
      if (updatedCount.count === 0) {
        return { allCurated: true, duplicated: true }
      }

      const allSiblingHeats = await tx.raceHeat.findMany({
        where: { category_id: { in: siblingIds } },
        select: { id: true, is_curated: true },
      })

      const everyHeatCurated =
        allSiblingHeats.length > 0 && allSiblingHeats.every((h) => h.is_curated)

      if (everyHeatCurated) {
        const now = new Date()
        for (const sibCatId of siblingIds) {
          await tx.eventBook.upsert({
            where: {
              category_id_type: { category_id: sibCatId, type: 'RESULT_BOOK' },
            },
            update: {
              is_curated: true,
              curated_by: user.id,
              curated_at: now,
            },
            create: {
              category_id: sibCatId,
              type: 'RESULT_BOOK',
              is_curated: true,
              is_final: false,
              curated_by: user.id,
              curated_at: now,
              is_visible_to_manager: false,
            },
          })
        }
      }

      await recordResultAudit(
        {
          categoryId: heat.category_id,
          actorId: user.id,
          actorRole: user.role,
          actionType: 'CATEGORY_CURATED',
          oldValue: {
            heat_id: heat.id,
            heat_number: heat.heat_number,
            is_curated: false,
          },
          newValue: {
            heat_id: heat.id,
            heat_number: heat.heat_number,
            is_curated: true,
            all_heats_curated: everyHeatCurated,
            synced_category_ids: everyHeatCurated ? siblingIds : [heat.category_id],
          },
          reason,
        },
        tx
      )

      return { allCurated: everyHeatCurated, duplicated: false }
    })

    invalidateStandingsCache()

    return NextResponse.json({
      success: true,
      message: 'Heat berhasil disetujui',
      all_curated: allCurated,
    })
  } catch (error: unknown) {
    console.error('❌ POST admin/hasil-acara/heat/[id]/approve error:', error)
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
