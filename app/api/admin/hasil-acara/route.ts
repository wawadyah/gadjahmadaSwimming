// app/api/admin/hasil-acara/route.ts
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

type TabKey = 'MENUNGGU_KURASI' | 'SEMENTARA' | 'FINAL'

// ==================== GET ====================
// ?tab=MENUNGGU_KURASI | SEMENTARA | FINAL
// ?search= (nama kategori)
// ?page= & limit= (default limit 4, sesuai mockup "Menampilkan 1-4 dari 22 data")
export async function GET(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const tab = (searchParams.get('tab') || 'MENUNGGU_KURASI') as TabKey
    const search = searchParams.get('search') || ''
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '4', 10)
    const skip = (page - 1) * limit

    // Semua kategori yang seluruh heat-nya sudah FINISHED
    // (prasyarat minimum agar kategori bisa dikurasi sama sekali)
    const allCategories = await prisma.swimmingCategory.findMany({
      where: search ? { name: { contains: search, mode: 'insensitive' } } : undefined,
      include: {
        race_heats: { select: { id: true, status: true } },
        event_books: { where: { type: 'RESULT_BOOK' } },
      },
      orderBy: [{ gender: 'asc' }, { distance_meters: 'asc' }],
    })

    const filtered = allCategories.filter((cat) => {
      const hasHeats = cat.race_heats.length > 0
      const allFinished = hasHeats && cat.race_heats.every((h) => h.status === 'FINISHED')
      const resultBook = cat.event_books[0] // unique per (category_id, type)

      if (!allFinished) {
        // Belum semua heat selesai → tidak masuk tab manapun (belum siap dikurasi)
        return false
      }

      if (tab === 'MENUNGGU_KURASI') {
        return !resultBook || !resultBook.is_curated
      }
      if (tab === 'SEMENTARA') {
        return !!resultBook && resultBook.is_curated && !resultBook.is_final
      }
      if (tab === 'FINAL') {
        return !!resultBook && resultBook.is_curated && resultBook.is_final
      }
      return false
    })

    const totalItems = filtered.length
    const paginated = filtered.slice(skip, skip + limit)

    // Hitung jumlah heat per status untuk badge ringkasan kategori
    const data = paginated.map((cat) => {
      const totalHeats = cat.race_heats.length
      const finishedHeats = cat.race_heats.filter((h) => h.status === 'FINISHED').length
      return {
        id: cat.id,
        name: cat.name,
        stroke: cat.stroke,
        distance_meters: cat.distance_meters,
        gender: cat.gender,
        total_heats: totalHeats,
        finished_heats: finishedHeats,
        is_curated: cat.event_books[0]?.is_curated ?? false,
        is_final: cat.event_books[0]?.is_final ?? false,
      }
    })

    // Ringkasan untuk 3 card atas (dihitung dari SELURUH kategori, bukan hanya tab aktif)
    const summary = {
      menunggu_kurasi: allCategories.filter((cat) => {
        const allFinished = cat.race_heats.length > 0 && cat.race_heats.every((h) => h.status === 'FINISHED')
        const rb = cat.event_books[0]
        return allFinished && (!rb || !rb.is_curated)
      }).length,
      heat_telah_dikurasi: allCategories.reduce(
        (sum, cat) => sum + cat.race_heats.filter((h) => h.status === 'FINISHED').length,
        0
      ),
      nomor_telah_selesai: allCategories.filter((cat) => cat.event_books[0]?.is_final).length,
    }

    return NextResponse.json({
      success: true,
      data,
      summary,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages: Math.ceil(totalItems / limit) || 1,
      },
    })
  } catch (error: any) {
    console.error('❌ GET hasil-acara error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
