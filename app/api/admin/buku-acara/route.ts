// app/api/admin/buku-acara/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { compareBukuAcara, deriveCategoryEventStatus, resolveEventNumber } from '@/lib/eventStatus'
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
    
    const filterGaya = searchParams.get('gaya') || ''
    const filterNomor = searchParams.get('nomor') || '' // Distance or Estafet
    const filterGender = searchParams.get('gender') || ''

    // Fetch SEMUA kategori lalu group secara manual di memori karena kita mau merge SMA & PT
    const allCategories = await prisma.swimmingCategory.findMany({
      orderBy: { created_at: 'asc' },
      include: {
        event_number: {
          select: { event_number: true, name: true },
        },
        race_heats: {
          select: { status: true },
        },
        _count: {
          select: { 
            registrations: { where: { status: 'APPROVED' } }, 
            race_heats: true 
          },
        },
        event_books: {
          where: { type: 'PROGRAM_BOOK' },
          select: { is_curated: true, is_visible_to_manager: true },
        },
      },
    })

    // Grouping by "distance-stroke-gender"
    const groupedMap = new Map<string, any>()
    for (const cat of allCategories) {
      const key = `${cat.distance_meters}-${cat.stroke}-${cat.gender}`
      if (!groupedMap.has(key)) {
        groupedMap.set(key, {
          id: cat.id,
          _primaryHasHeats: cat._count.race_heats > 0,
          event_number: resolveEventNumber({
            event_number: cat.event_number?.event_number,
            distance_meters: cat.distance_meters,
            stroke: cat.stroke,
            gender: cat.gender,
          }),
          master_name: cat.event_number?.name ?? null,
          name: cat.name,
          stroke: cat.stroke,
          distance_meters: cat.distance_meters,
          gender: cat.gender,
          is_curated: cat.event_books[0]?.is_curated ?? false,
          _heats: [...cat.race_heats],
          _count: {
            registrations: cat._count.registrations,
            race_heats: cat._count.race_heats,
          },
        })
      } else {
        const existing = groupedMap.get(key)
        // Utamakan kategori saudara yang benar-benar memiliki RaceHeat sebagai ID utama
        if (!existing._primaryHasHeats && cat._count.race_heats > 0) {
          existing.id = cat.id
          existing._primaryHasHeats = true
        }
        existing._count.registrations += cat._count.registrations
        existing._count.race_heats += cat._count.race_heats
        existing._heats.push(...cat.race_heats)
        if (cat.event_books[0]?.is_curated) existing.is_curated = true
      }
    }

    for (const item of groupedMap.values()) {
      item.event_status = deriveCategoryEventStatus(item._heats)
      delete item._heats
      delete item._primaryHasHeats
    }

    // Filter only categories that have participants OR already have generated heats
    let groupedCategories = Array.from(groupedMap.values()).filter(c => c._count.registrations > 0 || c._count.race_heats > 0)
    
    // Apply filters
    if (filterGaya) {
      groupedCategories = groupedCategories.filter(c => c.stroke.toLowerCase().includes(filterGaya.toLowerCase()))
    }
    if (filterNomor) {
      if (filterNomor === 'Estafet') {
        groupedCategories = groupedCategories.filter(c => c.stroke.toLowerCase().includes('estafet') || c.name.toLowerCase().includes('estafet'))
      } else if (filterNomor === 'Individu') {
        groupedCategories = groupedCategories.filter(c => !c.stroke.toLowerCase().includes('estafet') && !c.name.toLowerCase().includes('estafet'))
      } else {
        groupedCategories = groupedCategories.filter(c => c.distance_meters.toString() === filterNomor.toString())
      }
    }
    if (filterGender) {
      groupedCategories = groupedCategories.filter(c => c.gender.toUpperCase() === filterGender.toUpperCase())
    }

    // Default sort Buku Acara: berdasarkan nomor lomba ascending
    groupedCategories.sort(compareBukuAcara)

    const totalItems = groupedCategories.length

    const total_atlet = await prisma.athlete.count()
    const total_heats = groupedCategories.reduce((sum, c) => sum + c._count.race_heats, 0)
    const total_kategori = groupedCategories.length

    // Cek apakah SEMUA kategori yang memiliki peserta sudah di-approve
    const all_approved = groupedCategories.length > 0 && groupedCategories.every(c => c.is_curated === true)

    // Paginate in memory
    const skip = (page - 1) * limit
    const paginatedData = groupedCategories.slice(skip, skip + limit)

    return NextResponse.json({
      success: true,
      data: paginatedData,
      all_approved,
      stats: {
        total_atlet,
        total_heats,
        total_kategori,
      },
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