// app/api/admin/buku-acara/category/[id]/approve/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

function extractToken(req: NextRequest): string {
  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) return authHeader.split(' ')[1]
  return req.cookies.get('auth_token')?.value || ''
}

function getDecoded(req: NextRequest): { id: string; role: string } | null {
  const token = extractToken(req)
  if (!token) return null
  try {
    return jwt.verify(token, SECRET) as { id: string; role: string }
  } catch {
    return null
  }
}

// ==================== POST ====================
// Approve (verifikasi) lintasan satu nomor lomba.
// Mengupdate/create EventBook PROGRAM_BOOK:
//   is_curated = true
//   is_visible_to_manager = true
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id: categoryId } = await params

    // Validasi kategori ada
    const category = await prisma.swimmingCategory.findUnique({
      where: { id: categoryId },
      include: {
        race_heats: { select: { id: true } },
      },
    })
    if (!category) {
      return NextResponse.json({ message: 'Kategori tidak ditemukan' }, { status: 404 })
    }

    // Harus sudah ada heat (sudah di-generate) sebelum bisa di-approve
    if (category.race_heats.length === 0) {
      return NextResponse.json(
        { message: 'Buku acara belum di-generate untuk kategori ini.' },
        { status: 400 }
      )
    }

    // Upsert EventBook PROGRAM_BOOK — ikut pola yang sama dengan hasil-acara
    const eventBook = await prisma.eventBook.upsert({
      where: {
        category_id_type: { category_id: categoryId, type: 'PROGRAM_BOOK' },
      },
      update: {
        is_curated: true,
        is_visible_to_manager: true,
        curated_by: decoded.id,
        curated_at: new Date(),
      },
      create: {
        category_id: categoryId,
        type: 'PROGRAM_BOOK',
        is_curated: true,
        is_visible_to_manager: true,
        curated_by: decoded.id,
        curated_at: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Lintasan berhasil diverifikasi dan dipublikasikan ke manajer.',
      data: eventBook,
    })
  } catch (error: any) {
    console.error('❌ POST buku-acara approve error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}