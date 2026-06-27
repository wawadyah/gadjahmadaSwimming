// app/api/admin/hasil-acara/category/[id]/route.ts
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

// Bandingkan finish_time string "mm:ss.cc" — aman dibandingkan leksikografis
// karena format selalu zero-padded dengan panjang tetap.
function compareTime(a: string | null, b: string | null): number {
  if (!a && !b) return 0
  if (!a) return 1 // tidak ada waktu dianggap paling lambat
  if (!b) return -1
  return a.localeCompare(b)
}

// ==================== GET ====================
// Detail seluruh heat dalam 1 kategori, masing-masing dengan ranking
// top-3 (berdasarkan finish_time tercepat, tanpa exclude DSQ —
// sesuai keputusan: aturan sederhana dulu).
export async function GET(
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

    const category = await prisma.swimmingCategory.findUnique({
      where: { id: categoryId },
      include: {
        event_books: { where: { type: 'RESULT_BOOK' } },
      },
    })
    if (!category) {
      return NextResponse.json({ message: 'Kategori tidak ditemukan' }, { status: 404 })
    }

    const heats = await prisma.raceHeat.findMany({
      where: { category_id: categoryId },
      orderBy: { heat_number: 'asc' },
      include: {
        results: {
          include: {
            registration: {
              include: {
                athlete: {
                  select: { full_name: true, institution: true },
                },
              },
            },
          },
        },
      },
    })

    const formattedHeats = heats.map((heat) => {
      // Urutkan berdasarkan finish_time ASC (tercepat dulu), ambil top-3
      const ranked = [...heat.results]
        .sort((a, b) => compareTime(a.finish_time, b.finish_time))
        .slice(0, 3)
        .map((r, idx) => ({
          rank: idx + 1,
          registration_id: r.registration_id,
          athlete_name: r.registration.athlete.full_name,
          institution: r.registration.athlete.institution,
          finish_time: r.finish_time,
          is_disqualified: r.is_disqualified,
        }))

      return {
        id: heat.id,
        heat_number: heat.heat_number,
        status: heat.status,
        total_lanes: heat.results.length,
        top3: ranked,
      }
    })

    // Podium keseluruhan kategori (gabungan semua heat, ambil top-3 tercepat)
    const allResultsFlat = heats.flatMap((h) =>
      h.results.map((r) => ({
        registration_id: r.registration_id,
        athlete_name: r.registration.athlete.full_name,
        institution: r.registration.athlete.institution,
        finish_time: r.finish_time,
        heat_number: h.heat_number,
      }))
    )
    const overallPodium = [...allResultsFlat]
      .sort((a, b) => compareTime(a.finish_time, b.finish_time))
      .slice(0, 3)
      .map((r, idx) => ({ rank: idx + 1, ...r }))

    return NextResponse.json({
      success: true,
      category: {
        id: category.id,
        name: category.name,
        stroke: category.stroke,
        distance_meters: category.distance_meters,
        gender: category.gender,
        is_curated: category.event_books[0]?.is_curated ?? false,
        is_final: category.event_books[0]?.is_final ?? false,
      },
      heats: formattedHeats,
      overall_podium: overallPodium,
      total_heats: heats.length,
      finished_heats: heats.filter((h) => h.status === 'FINISHED').length,
    })
  } catch (error: any) {
    console.error('❌ GET hasil-acara category detail error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
