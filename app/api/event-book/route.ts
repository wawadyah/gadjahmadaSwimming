import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/event-book
// Manager hanya lihat yang is_visible_to_manager = true
// Admin lihat semua
export async function GET(req: NextRequest) {
  try {
    const role = req.headers.get('x-user-role')

    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type') // 'ACARA' | 'HASIL'

    const where: any = {}
    if (type) where.type = type
    if (role === 'MANAGER') where.is_visible_to_manager = true

    const books = await prisma.eventBook.findMany({
      where,
      include: {
        category: {
          select: { name: true, stroke: true, distance_meters: true, gender: true },
        },
      },
      orderBy: { updated_at: 'desc' },
    })

    return NextResponse.json({ data: books })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/event-book — Buat entri buku (Admin only)
export async function POST(req: NextRequest) {
  try {
    const role = req.headers.get('x-user-role')

    if (role !== 'ADMIN') {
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
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/event-book/[id] — Toggle visibility (Admin only)
export async function PATCH(req: NextRequest) {
  try {
    const role = req.headers.get('x-user-role')
    const adminId = req.headers.get('x-user-id')!

    if (role !== 'ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id, is_visible_to_manager, is_curated, exported_pdf_path } = await req.json()

    const updated = await prisma.eventBook.update({
      where: { id },
      data: {
        ...(is_visible_to_manager !== undefined && { is_visible_to_manager }),
        ...(is_curated !== undefined && {
          is_curated,
          curated_by: adminId,
          curated_at: new Date(),
        }),
        ...(exported_pdf_path && { exported_pdf_path }),
      },
    })

    return NextResponse.json({ message: 'Event book berhasil diupdate', data: updated })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
