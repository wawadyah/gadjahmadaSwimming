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
export async function GET(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    // 1. Ambil kategori yang sudah dikurasi (untuk Hasil Sementara dan Final)
    // 1. Ambil SEMUA kategori (untuk Hasil Sementara dan Final)
    const curatedCategories = await prisma.swimmingCategory.findMany({
      include: {
        event_number: {
          select: { event_number: true, name: true },
        },
        race_heats: { 
          select: { 
            id: true, 
            status: true,
            assigned_referee: { select: { name: true } }
          } 
        },
        event_books: {
          where: { type: 'RESULT_BOOK' },
          select: { is_curated: true, is_final: true, curated_at: true },
        },
      },
      orderBy: [{ gender: 'asc' }, { distance_meters: 'asc' }],
    })

    const groupedMap = new Map<string, any>()
    for (const cat of curatedCategories) {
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
          is_curated: eb?.is_curated ?? false,
          curated_at: (eb?.is_curated && eb?.curated_at) ? eb.curated_at.toISOString() : null,
          has_result: cat.event_books.length > 0,
          wasit: cat.race_heats[0]?.assigned_referee?.name || 'Wasit',
        })
      } else {
        const existing = groupedMap.get(key)
        // Prefer the sibling category that actually owns RaceHeats as the primary ID
        if (!existing._primaryHasHeats && cat.race_heats.length > 0) {
          existing.id = cat.id
          existing._primaryHasHeats = true
        }
        existing._heats.push(...cat.race_heats)
        if (eb?.is_final) existing.is_final = true
        if (eb?.is_curated) existing.is_curated = true
        if (!existing.curated_at && eb?.is_curated && eb?.curated_at) {
          existing.curated_at = eb.curated_at.toISOString()
        }
        if (cat.event_books.length > 0) existing.has_result = true
        if (existing.wasit === 'Wasit' && cat.race_heats[0]?.assigned_referee?.name) {
          existing.wasit = cat.race_heats[0].assigned_referee.name
        }
      }
    }

    let dataTerkurasi = Array.from(groupedMap.values()).map(({ _heats, _primaryHasHeats: _unused, ...rest }) => {
      void _unused
      return {
        ...rest,
        event_status: deriveCategoryEventStatus(_heats),
        total_heats: _heats.length,
        finished_heats: _heats.filter((h: any) => h.status === 'FINISHED').length,
      }
    })

    // Urutkan: Sedang berlangsung -> Selesai -> Belum berlangsung, lalu nomor lomba ASC
    dataTerkurasi = dataTerkurasi.sort(compareHasilAcara)

    // Hitung Stats
    const stats = {
      menunggu_kurasi_count: 0,
      telah_terkurasi_count: dataTerkurasi.filter(c => !c.is_final).length,
      telah_selesai_count: dataTerkurasi.filter(c => c.is_final).length
    }

    return NextResponse.json({
      success: true,
      stats,
      menungguKurasi: [],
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