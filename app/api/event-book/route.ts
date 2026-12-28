import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'
import { recordResultAudit } from '@/lib/auditLog'
import { invalidateStandingsCache } from '@/lib/standingsService'

// GET /api/event-book
// Requires JWT authentication; Manager/Referee only see visible books without internal UUIDs/paths.
export async function GET(req: NextRequest) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const isAdmin = user.role === 'ADMIN' || user.role === 'SUPER_ADMIN'
    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type')

    const where: { type?: 'PROGRAM_BOOK' | 'RESULT_BOOK'; is_visible_to_manager?: boolean } = {}
    if (type === 'PROGRAM_BOOK' || type === 'RESULT_BOOK') where.type = type
    if (!isAdmin) where.is_visible_to_manager = true

    const books = await prisma.eventBook.findMany({
      where,
      select: {
        id: true,
        type: true,
        category_id: true,
        is_visible_to_manager: true,
        is_curated: true,
        is_final: true,
        curated_at: true,
        updated_at: true,
        ...(isAdmin ? { curated_by: true, exported_pdf_path: true } : {}),
        category: {
          select: { name: true, stroke: true, distance_meters: true, gender: true },
        },
      },
      orderBy: { updated_at: 'desc' },
    })

    return NextResponse.json({ data: books })
  } catch (error) {
    console.error('GET /api/event-book error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/event-book — Buat entri buku (Admin / Super Admin)
export async function POST(req: NextRequest) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { type, category_id } = await req.json()

    if (!type || !category_id) {
      return NextResponse.json({ message: 'type dan category_id wajib diisi' }, { status: 400 })
    }

    const book = await prisma.eventBook.create({
      data: {
        type,
        category_id,
        is_visible_to_manager: false,
        is_curated: false,
      },
    })

    return NextResponse.json({ message: 'Event book berhasil dibuat', data: book }, { status: 201 })
  } catch (error) {
    console.error('POST /api/event-book error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/event-book — Toggle visibility / curation (Admin / Super Admin) with audit log
export async function PATCH(req: NextRequest) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id, is_visible_to_manager, is_curated, exported_pdf_path, reason } = await req.json()
    if (!id) {
      return NextResponse.json({ message: 'id wajib diisi' }, { status: 400 })
    }

    const existing = await prisma.eventBook.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ message: 'Event book tidak ditemukan' }, { status: 404 })
    }

    if (existing.type === 'RESULT_BOOK' && existing.is_final) {
      return NextResponse.json(
        { message: 'EventBook RESULT_BOOK yang sudah FINAL tidak dapat diubah lewat endpoint legacy.' },
        { status: 409 }
      )
    }

    const updated = await prisma.$transaction(async (tx) => {
      const nextBook = await tx.eventBook.update({
        where: { id },
        data: {
          ...(is_visible_to_manager !== undefined && { is_visible_to_manager }),
          ...(is_curated !== undefined && {
            is_curated,
            curated_by: user.id,
            curated_at: new Date(),
          }),
          ...(exported_pdf_path && { exported_pdf_path }),
        },
      })

      await recordResultAudit(
        {
          categoryId: existing.category_id,
          actorId: user.id,
          actorRole: user.role,
          actionType: 'CATEGORY_CURATED',
          oldValue: {
            type: existing.type,
            is_curated: existing.is_curated,
            is_visible_to_manager: existing.is_visible_to_manager,
          },
          newValue: {
            type: nextBook.type,
            is_curated: nextBook.is_curated,
            is_visible_to_manager: nextBook.is_visible_to_manager,
          },
          reason: typeof reason === 'string' && reason.trim() ? reason.trim() : 'Update via PATCH /api/event-book',
        },
        tx
      )

      return nextBook
    })

    invalidateStandingsCache()

    return NextResponse.json({ message: 'Event book berhasil diupdate', data: updated })
  } catch (error) {
    console.error('PATCH /api/event-book error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
