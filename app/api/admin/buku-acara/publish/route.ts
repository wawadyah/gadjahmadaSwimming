// app/api/admin/buku-acara/publish/route.ts
// Mempublikasikan buku acara ke manajer — hanya bisa dilakukan jika semua
// kategori sudah di-approve (is_curated = true).
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

function getDecoded(req: NextRequest): { id: string; role: string } | null {
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : req.cookies.get('auth_token')?.value || ''
  if (!token) return null
  try {
    return jwt.verify(token, SECRET) as { id: string; role: string }
  } catch {
    return null
  }
}

export async function POST(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    // Ambil semua kategori beserta event_book SCHEDULE_BOOK
    const allCategories = await prisma.swimmingCategory.findMany({
      include: {
        event_books: {
          where: { type: 'SCHEDULE_BOOK' },
          select: { id: true, is_curated: true },
        },
        race_heats: { select: { id: true } },
      },
    })

    // Validasi: semua kategori yang sudah punya heat harus is_curated = true
    const categoriesWithHeats = allCategories.filter(cat => cat.race_heats.length > 0)
    const hasUnapproved = categoriesWithHeats.some(
      cat => !cat.event_books[0]?.is_curated
    )

    if (hasUnapproved) {
      return NextResponse.json(
        { message: 'Masih ada nomor lomba yang belum disetujui. Setujui semua terlebih dahulu.' },
        { status: 400 }
      )
    }

    // Tandai semua SCHEDULE_BOOK sebagai visible_to_manager
    await prisma.eventBook.updateMany({
      where: { type: 'SCHEDULE_BOOK', is_curated: true },
      data: { is_visible_to_manager: true },
    })

    return NextResponse.json({
      success: true,
      message: 'Buku acara berhasil dipublikasikan ke manajer.',
    })
  } catch (error: any) {
    console.error('❌ POST buku-acara/publish error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
