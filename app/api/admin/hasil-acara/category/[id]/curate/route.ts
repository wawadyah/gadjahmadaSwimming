// app/api/admin/hasil-acara/category/[id]/curate/route.ts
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

// ==================== PATCH ====================
// Body: { action: 'CURATE' | 'FINALIZE' | 'REVERT' }
// CURATE   : Menunggu Kurasi -> Hasil Sementara (is_curated=true, is_final=false)
// FINALIZE : Hasil Sementara -> Hasil Final     (is_curated=true, is_final=true)
// REVERT   : kembali ke Menunggu Kurasi          (is_curated=false, is_final=false)
export async function PATCH(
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
    const { action } = await req.json()

    if (!['CURATE', 'FINALIZE', 'REVERT'].includes(action)) {
      return NextResponse.json(
        { message: 'action wajib salah satu dari: CURATE, FINALIZE, REVERT' },
        { status: 400 }
      )
    }

    const category = await prisma.swimmingCategory.findUnique({
      where: { id: categoryId },
      include: {
        race_heats: { select: { status: true } },
      },
    })
    if (!category) {
      return NextResponse.json({ message: 'Kategori tidak ditemukan' }, { status: 404 })
    }

    const allFinished =
      category.race_heats.length > 0 && category.race_heats.every((h) => h.status === 'FINISHED')

    if ((action === 'CURATE' || action === 'FINALIZE') && !allFinished) {
      return NextResponse.json(
        { message: 'Tidak semua heat pada kategori ini sudah selesai (FINISHED)' },
        { status: 400 }
      )
    }

    const dataByAction: Record<string, { is_curated: boolean; is_final: boolean }> = {
      CURATE: { is_curated: true, is_final: false },
      FINALIZE: { is_curated: true, is_final: true },
      REVERT: { is_curated: false, is_final: false },
    }
    const targetData = dataByAction[action]

    // upsert: kalau EventBook RESULT_BOOK untuk kategori ini belum ada, buat baru
    const eventBook = await prisma.eventBook.upsert({
      where: {
        // bergantung pada @@unique([category_id, type]) yang ditambahkan ke schema
        category_id_type: { category_id: categoryId, type: 'RESULT_BOOK' },
      },
      update: {
        ...targetData,
        curated_by: decoded.id,
        curated_at: new Date(),
        ...(action === 'FINALIZE' ? { is_visible_to_manager: true } : {}),
      },
      create: {
        category_id: categoryId,
        type: 'RESULT_BOOK',
        ...targetData,
        curated_by: decoded.id,
        curated_at: new Date(),
        is_visible_to_manager: action === 'FINALIZE',
      },
    })

    const message =
      action === 'CURATE'
        ? 'Hasil berhasil dikurasi dan dipublikasikan sebagai Hasil Sementara'
        : action === 'FINALIZE'
        ? 'Hasil berhasil dipublikasikan sebagai Hasil Final'
        : 'Status kurasi dikembalikan ke Menunggu Kurasi'

    return NextResponse.json({ success: true, message, data: eventBook })
  } catch (error: any) {
    console.error('❌ PATCH hasil-acara curate error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
