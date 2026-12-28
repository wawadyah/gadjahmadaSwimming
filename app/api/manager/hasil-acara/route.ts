// app/api/manager/hasil-acara/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { compareHasilAcara, deriveCategoryEventStatus, resolveEventNumber } from '@/lib/eventStatus'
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
        event_number: {
          select: { event_number: true, name: true },
        },
        race_heats: { select: { id: true, status: true } },
        event_books: {
          where: { type: 'RESULT_BOOK' },
          select: { is_curated: true, is_final: true, curated_at: true },
        },
      },
      orderBy: [{ gender: 'asc' }, { distance_meters: 'asc' }],
    })

    const groupedMap = new Map<string, any>()
    for (const cat of categories) {
      const evNum = resolveEventNumber({
        event_number: cat.event_number?.event_number,
        distance_meters: cat.distance_meters,
        stroke: cat.stroke,
        gender: cat.gender,
      })
      const key = `${evNum}-${cat.distance_meters}-${cat.stroke}-${cat.gender}`
      const eb = cat.event_books[0]
      if (!groupedMap.has(key)) {
        groupedMap.set(key, {
          id: cat.id,
          _primaryHasHeats: cat.race_heats.length > 0,
          event_number: evNum,
          master_name: cat.event_number?.name ?? null,
          name: cat.event_number?.name ?? cat.name.replace(/\s*\((SMA|PERGURUAN TINGGI)\)\s*/gi, '').trim(),
          stroke: cat.stroke,
          distance_meters: cat.distance_meters,
          gender: cat.gender,
          _heats: [...cat.race_heats],
          is_final: eb?.is_final ?? false,
          curated_at: eb?.curated_at ?? null,
        })
      } else {
        const existing = groupedMap.get(key)
        if (!existing._primaryHasHeats && cat.race_heats.length > 0) {
          existing.id = cat.id
          existing._primaryHasHeats = true
        }
        existing._heats.push(...cat.race_heats)
        if (eb?.is_final) existing.is_final = true
        if (!existing.curated_at && eb?.curated_at) existing.curated_at = eb.curated_at
      }
    }

    let data = Array.from(groupedMap.values()).map(({ _heats, _primaryHasHeats: _unused, ...rest }) => {
      void _unused
      return {
        ...rest,
        event_status: deriveCategoryEventStatus(_heats),
        total_heats: _heats.length,
        finished_heats: _heats.filter((h: any) => h.status === 'FINISHED').length,
      }
    })

    // Urutkan: Sedang berlangsung -> Selesai -> Belum berlangsung, lalu nomor lomba ASC
    data = data.sort(compareHasilAcara)

    // Hitung total nomor lomba unik & jumlah nomor lomba yang sudah berjalan/memiliki hasil
    const allCompetitionCategories = await prisma.swimmingCategory.findMany({
      include: {
        event_number: { select: { event_number: true } },
        race_heats: { select: { status: true } },
        event_books: {
          where: { type: 'RESULT_BOOK' },
          select: { is_curated: true, is_final: true },
        },
      },
    })

    const allEventsMap = new Map<string, { running: boolean }>()
    for (const cat of allCompetitionCategories) {
      const evNum = resolveEventNumber({
        event_number: cat.event_number?.event_number,
        distance_meters: cat.distance_meters,
        stroke: cat.stroke,
        gender: cat.gender,
      })
      const key = `${evNum}-${cat.distance_meters}-${cat.stroke}-${cat.gender}`
      const hasActiveHeat = cat.race_heats.some(
        (h) => h.status === 'ON_GOING' || h.status === 'FINISHED'
      )
      const hasResultBook = cat.event_books.some((eb) => eb.is_curated || eb.is_final)
      const isRunning = hasActiveHeat || hasResultBook
      const existing = allEventsMap.get(key)
      if (!existing) {
        allEventsMap.set(key, { running: isRunning })
      } else if (isRunning) {
        existing.running = true
      }
    }

    const totalEventsCount = allEventsMap.size
    const runningEventsCount = Array.from(allEventsMap.values()).filter((v) => v.running).length

    return NextResponse.json({
      success: true,
      data,
      meta: {
        total_events: totalEventsCount,
        running_events: Math.max(runningEventsCount, data.length),
        curated_events: data.length,
        final_events: data.filter((c) => c.is_final).length,
      },
    })
  } catch (error: any) {
    console.error('❌ GET manager/hasil-acara error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}