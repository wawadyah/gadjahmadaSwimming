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
export async function GET(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    // 1. Ambil data Heat yang berstatus FINISHED tetapi is_curated masih false
    const uncuratedHeats = await prisma.raceHeat.findMany({
      where: {
        status: 'FINISHED',
        is_curated: false,
      },
      include: {
        category: true,
        assigned_referee: true,
      },
      orderBy: { finished_at: 'desc' }
    })
    
    // Perlu ambil total heats per kategori untuk menampilkan "Heat X dari Y"
    const catIds = [...new Set(uncuratedHeats.map(h => h.category_id))]
    const catHeatCounts = await prisma.raceHeat.groupBy({
      by: ['category_id'],
      where: { category_id: { in: catIds } },
      _count: { _all: true }
    })
    const countMap = new Map(catHeatCounts.map(c => [c.category_id, c._count._all]))

    // 2. Ambil kategori yang sudah dikurasi (untuk Hasil Sementara dan Final)
    const curatedCategories = await prisma.swimmingCategory.findMany({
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

    const dataMenungguKurasi = uncuratedHeats.map((heat) => ({
      id: heat.id,
      category_id: heat.category_id,
      category_name: heat.category.name,
      stroke: heat.category.stroke,
      distance_meters: heat.category.distance_meters,
      gender: heat.category.gender,
      heat_number: heat.heat_number,
      total_heats: countMap.get(heat.category_id) || 1,
      finished_at: heat.finished_at,
      wasit: heat.assigned_referee?.name || 'Wasit'
    }))

    const dataTerkurasi = curatedCategories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      stroke: cat.stroke,
      distance_meters: cat.distance_meters,
      gender: cat.gender,
      total_heats: cat.race_heats.length,
      finished_heats: cat.race_heats.filter((h) => h.status === 'FINISHED').length,
      is_final: cat.event_books[0]?.is_final ?? false,
      curated_at: cat.event_books[0]?.curated_at?.toISOString() ?? null,
    }))

    // Hitung Stats
    const stats = {
      menunggu_kurasi_count: uncuratedHeats.length,
      telah_terkurasi_count: dataTerkurasi.filter(c => !c.is_final).length,
      telah_selesai_count: dataTerkurasi.filter(c => c.is_final).length
    }

    return NextResponse.json({
      success: true,
      stats,
      menungguKurasi: dataMenungguKurasi,
      terkurasi: dataTerkurasi
    })
  } catch (error: any) {
    console.error('❌ GET admin/hasil-acara error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}