// app/api/admin/buku-acara/route.ts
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

// ==================== GET ====================
// Daftar semua SwimmingCategory + status is_curated dari EventBook PROGRAM_BOOK
// Query params: ?page=1&limit=5
export async function GET(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = Math.max(1, parseInt(searchParams.get('limit') || '5'))
    const skip = (page - 1) * limit

    const [categories, totalItems] = await Promise.all([
      prisma.swimmingCategory.findMany({
        skip,
        take: limit,
        orderBy: { created_at: 'asc' },
        include: {
          _count: {
            select: { registrations: true, race_heats: true },
          },
          // Ambil status is_curated dari EventBook PROGRAM_BOOK
          event_books: {
            where: { type: 'PROGRAM_BOOK' },
            select: { is_curated: true, is_visible_to_manager: true },
          },
        },
      }),
      prisma.swimmingCategory.count(),
    ])

    const data = categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      stroke: cat.stroke,
      distance_meters: cat.distance_meters,
      gender: cat.gender,
      // Kalau belum pernah di-generate, event_books[0] akan undefined → false
      is_curated: cat.event_books[0]?.is_curated ?? false,
      _count: cat._count,
    }))

    return NextResponse.json({
      success: true,
      data,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
      },
    })
  } catch (error: any) {
    console.error('❌ GET buku-acara list error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}