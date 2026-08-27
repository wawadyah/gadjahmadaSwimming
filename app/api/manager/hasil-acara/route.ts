// app/api/manager/hasil-acara/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sortCategories } from '@/lib/sortRundown'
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
// Daftar kategori yang SUDAH DIKURASI admin minimal sebagai Hasil Sementara
// (EventBook RESULT_BOOK, is_curated=true). Kategori yang masih "Menunggu
// Kurasi" sama sekali TIDAK muncul di sisi Manager.
export async function GET(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    const categories = await prisma.swimmingCategory.findMany({
      where: {
        event_books: {
          some: { type: 'RESULT_BOOK', is_curated: true },
        },
      },
      include: {
        race_heats: { select: { id: true, status: true } },
        event_books: {
          where: { type: 'RESULT_BOOK' },
          select: { is_curated: true, is_final: true, curated_at: true },
        },
      },
      orderBy: [{ gender: 'asc' }, { distance_meters: 'asc' }],
    })

    let data = categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      stroke: cat.stroke,
      distance_meters: cat.distance_meters,
      gender: cat.gender,
      total_heats: cat.race_heats.length,
      finished_heats: cat.race_heats.filter((h) => h.status === 'FINISHED').length,
      is_final: cat.event_books[0]?.is_final ?? false,
      curated_at: cat.event_books[0]?.curated_at ?? null,
    }))

    // Sort based on rundown
    data = sortCategories(data)

    return NextResponse.json({
      success: true,
      data
    })
  } catch (error: any) {
    console.error('❌ GET manager/hasil-acara error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}