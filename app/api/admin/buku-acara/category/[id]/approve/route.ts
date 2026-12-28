// app/api/admin/buku-acara/category/[id]/approve/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveSiblingCategories } from '@/lib/eventSiblings'
import jwt from 'jsonwebtoken'
import { getJwtSecret } from '@/lib/jwt'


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

    // Resolusi seluruh kategori saudara (SMA + PERGURUAN_TINGGI) untuk nomor lomba ini
    const resolved = await resolveSiblingCategories(categoryId)
    if (!resolved) {
      return NextResponse.json({ message: 'Kategori tidak ditemukan' }, { status: 404 })
    }

    // Harus sudah ada heat (sudah di-generate) pada kategori ini atau saudaranya sebelum bisa di-approve
    if (resolved.allHeats.length === 0) {
      return NextResponse.json(
        { message: 'Buku acara belum di-generate untuk kategori ini.' },
        { status: 400 }
      )
    }

    const now = new Date()

    // Sinkronkan EventBook PROGRAM_BOOK untuk seluruh kategori saudara agar status kurasi konsisten
    const eventBooks = await prisma.$transaction(
      resolved.siblingIds.map((sibId) =>
        prisma.eventBook.upsert({
          where: {
            category_id_type: { category_id: sibId, type: 'PROGRAM_BOOK' },
          },
          update: {
            is_curated: true,
            is_visible_to_manager: true,
            curated_by: decoded.id,
            curated_at: now,
          },
          create: {
            category_id: sibId,
            type: 'PROGRAM_BOOK',
            is_curated: true,
            is_visible_to_manager: true,
            curated_by: decoded.id,
            curated_at: now,
          },
        })
      )
    )

    const primaryEventBook =
      eventBooks.find((eb) => eb.category_id === resolved.primaryCategoryId) ?? eventBooks[0]

    return NextResponse.json({
      success: true,
      message: 'Lintasan berhasil diverifikasi dan dipublikasikan ke manajer.',
      data: primaryEventBook,
    })
  } catch (error: any) {
    console.error('❌ POST buku-acara approve error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}