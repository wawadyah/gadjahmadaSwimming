// app/api/manager/buku-acara/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { compareBukuAcara, deriveCategoryEventStatus, resolveEventNumber } from '@/lib/eventStatus'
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

// GET /api/manager/buku-acara?page=1&limit=8
// Daftar nomor lomba yang sudah diverifikasi admin (is_curated=true, is_visible_to_manager=true)
export async function GET(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    if (!['MANAGER', 'ADMIN', 'SUPER_ADMIN'].includes(decoded.role)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = Math.max(1, parseInt(searchParams.get('limit') || '8'))
    const skip = (page - 1) * limit

    const whereClause = {
      event_books: {
        some: {
          type: 'PROGRAM_BOOK' as const,
          is_curated: true,
          is_visible_to_manager: true,
        },
      },
    }

    // Ambil semua kategori yang sudah dikurasi & dipublikasikan lalu urutkan berdasarkan nomor lomba ASC
    const allCategories = await prisma.swimmingCategory.findMany({
      where: whereClause,
      include: {
        event_number: {
          select: { event_number: true, name: true },
        },
        race_heats: {
          select: { status: true },
        },
        _count: { select: { race_heats: true } },
        event_books: {
          where: { type: 'PROGRAM_BOOK' },
          select: { is_curated: true, is_visible_to_manager: true },
        },
      },
    })

    const groupedMap = new Map<string, any>()
    for (const cat of allCategories) {
      const evNum = resolveEventNumber({
        event_number: cat.event_number?.event_number,
        distance_meters: cat.distance_meters,
        stroke: cat.stroke,
        gender: cat.gender,
      })
      const key = `${evNum}-${cat.distance_meters}-${cat.stroke}-${cat.gender}`
      if (!groupedMap.has(key)) {
        groupedMap.set(key, {
          id: cat.id,
          event_number: evNum,
          master_name: cat.event_number?.name ?? null,
          name: cat.event_number?.name ?? cat.name.replace(/\s*\((SMA|PERGURUAN TINGGI)\)\s*/gi, '').trim(),
          stroke: cat.stroke,
          distance_meters: cat.distance_meters,
          gender: cat.gender,
          heat_count: cat._count.race_heats,
          _heats: [...cat.race_heats],
          is_curated: cat.event_books[0]?.is_curated ?? false,
          is_published: cat.event_books[0]?.is_visible_to_manager ?? false,
        })
      } else {
        const existing = groupedMap.get(key)
        existing.heat_count += cat._count.race_heats
        existing._heats.push(...cat.race_heats)
        if (cat.event_books[0]?.is_curated) existing.is_curated = true
        if (cat.event_books[0]?.is_visible_to_manager) existing.is_published = true
      }
    }

    const sortedCategories = Array.from(groupedMap.values())
      .map(({ _heats, ...rest }) => ({
        ...rest,
        event_status: deriveCategoryEventStatus(_heats),
      }))
      .sort(compareBukuAcara)

    const totalItems = sortedCategories.length
    const data = sortedCategories.slice(skip, skip + limit)

    // Cek apakah sudah ada yang dipublikasikan ke manager
    const publishedCount = await prisma.eventBook.count({
      where: { type: 'PROGRAM_BOOK', is_visible_to_manager: true },
    })
    const isPublished = publishedCount > 0

    return NextResponse.json({
      success: true,
      data,
      is_published: isPublished,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
      },
    })
  } catch (error: any) {
    console.error('❌ GET manager/buku-acara list error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}