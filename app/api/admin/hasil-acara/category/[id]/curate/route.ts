// app/api/admin/hasil-acara/category/[id]/curate/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'
import { getJwtSecret } from '@/lib/jwt'
import { invalidateStandingsCache } from '@/lib/standingsService'
import { recordResultAudit } from '@/lib/auditLog'
import { resolveSiblingCategories } from '@/lib/eventSiblings'


function extractToken(req: NextRequest): string {
  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) return authHeader.split(' ')[1]
  return req.cookies.get('auth_token')?.value || ''
}

function getDecoded(req: NextRequest): { id: string; role: string } | null {
  const token = extractToken(req)
  if (!token) return null
  try {
    return jwt.verify(token, getJwtSecret()) as { id: string; role: string }
  } catch {
    return null
  }
}

// ==================== PATCH ====================
// Body: { action: 'CURATE' | 'FINALIZE' | 'REVERT', reason?: string }
// CURATE   : Menunggu Kurasi -> Hasil Sementara (is_curated=true, is_final=false)
// FINALIZE : Hasil Sementara -> Hasil Final     (is_curated=true, is_final=true)
// REVERT   : kembali ke Menunggu Kurasi          (is_curated=false, is_final=false)
//
// Operates atomically across ALL sibling SwimmingCategory records (SMA + PERGURUAN TINGGI)
// belonging to the same event number so heat checks and EventBook states never diverge.
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id: categoryId } = await params
    const { action, reason } = await req.json()

    if (!['CURATE', 'FINALIZE', 'REVERT'].includes(action)) {
      return NextResponse.json(
        { message: 'action wajib salah satu dari: CURATE, FINALIZE, REVERT' },
        { status: 400 }
      )
    }

    const resolved = await resolveSiblingCategories(categoryId)
    if (!resolved) {
      return NextResponse.json({ message: 'Kategori tidak ditemukan' }, { status: 404 })
    }

    const { siblingIds, allHeats, primaryCategoryId } = resolved
    const finishedCount = allHeats.filter((h) => h.status === 'FINISHED').length
    const allFinished = allHeats.length > 0 && finishedCount === allHeats.length

    if ((action === 'CURATE' || action === 'FINALIZE') && !allFinished) {
      const detail =
        allHeats.length === 0
          ? 'Belum ada heat yang dibuat untuk nomor lomba ini.'
          : `Tidak semua heat pada nomor lomba ini sudah selesai (${finishedCount}/${allHeats.length} heat berstatus FINISHED).`
      return NextResponse.json(
        {
          message: detail,
          finished_heats: finishedCount,
          total_heats: allHeats.length,
        },
        { status: 400 }
      )
    }

    const dataByAction: Record<string, { is_curated: boolean; is_final: boolean }> = {
      CURATE: { is_curated: true, is_final: false },
      FINALIZE: { is_curated: true, is_final: true },
      REVERT: { is_curated: false, is_final: false },
    }
    const targetData = dataByAction[action]

    // Sinkronisasi EventBook untuk seluruh kategori saudara + append-only ResultAuditLog atomik
    const eventBooks = await prisma.$transaction(async (tx) => {
      const now = new Date()
      const previousBooks = await tx.eventBook.findMany({
        where: { category_id: { in: siblingIds }, type: 'RESULT_BOOK' },
      })
      const prevByCatId = new Map(previousBooks.map((b) => [b.category_id, b]))
      const wasAnyFinal = previousBooks.some((b) => b.is_final)
      const trimmedReason = typeof reason === 'string' ? reason.trim() : ''

      if (action === 'REVERT' && wasAnyFinal && trimmedReason.length < 3) {
        throw new Error('REASON_REQUIRED: Alasan pembatalan status final (reason minimal 3 karakter) wajib diisi.')
      }

      const upsertedList = []
      for (const sibCatId of siblingIds) {
        const upserted = await tx.eventBook.upsert({
          where: {
            category_id_type: { category_id: sibCatId, type: 'RESULT_BOOK' },
          },
          update: {
            ...targetData,
            curated_by: decoded.id,
            curated_at: now,
            ...(action === 'FINALIZE' ? { is_visible_to_manager: true } : {}),
            ...(action === 'REVERT' ? { is_visible_to_manager: false } : {}),
          },
          create: {
            category_id: sibCatId,
            type: 'RESULT_BOOK',
            ...targetData,
            curated_by: decoded.id,
            curated_at: now,
            is_visible_to_manager: action === 'FINALIZE',
          },
        })
        upsertedList.push(upserted)
      }

      const auditActionType =
        action === 'FINALIZE'
          ? 'CATEGORY_FINALIZED'
          : action === 'REVERT' && wasAnyFinal
          ? 'FINAL_ANNULLED'
          : 'CATEGORY_CURATED'

      const primaryPrev = prevByCatId.get(primaryCategoryId) ?? previousBooks[0] ?? null
      await recordResultAudit(
        {
          categoryId: primaryCategoryId,
          actorId: decoded.id,
          actorRole: decoded.role,
          actionType: auditActionType,
          oldValue: primaryPrev
            ? {
                is_curated: primaryPrev.is_curated,
                is_final: primaryPrev.is_final,
                synced_category_ids: siblingIds,
              }
            : { synced_category_ids: siblingIds },
          newValue: {
            is_curated: targetData.is_curated,
            is_final: targetData.is_final,
            synced_category_ids: siblingIds,
          },
          reason: typeof reason === 'string' && reason.trim() ? reason.trim() : null,
        },
        tx
      )

      return upsertedList
    })

    // Invalidasi cache klasemen setiap kali status final berubah (FINALIZE / REVERT / CURATE)
    invalidateStandingsCache()

    const primaryEventBook =
      eventBooks.find((b) => b.category_id === primaryCategoryId) ?? eventBooks[0]

    const message =
      action === 'CURATE'
        ? 'Hasil berhasil dikurasi dan dipublikasikan sebagai Hasil Sementara'
        : action === 'FINALIZE'
        ? 'Hasil berhasil dipublikasikan sebagai Hasil Final'
        : 'Status kurasi dikembalikan ke Menunggu Kurasi'

    return NextResponse.json({
      success: true,
      message,
      data: primaryEventBook,
      synced_categories_count: eventBooks.length,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Internal server error'
    if (msg.startsWith('REASON_REQUIRED:')) {
      return NextResponse.json(
        { success: false, message: msg.replace('REASON_REQUIRED:', '').trim() },
        { status: 400 }
      )
    }
    console.error('❌ PATCH hasil-acara curate error:', error)
    return NextResponse.json(
      { success: false, message: msg },
      { status: 500 }
    )
  }
}
