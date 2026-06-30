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

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id: heatId } = await params

    const heat = await prisma.raceHeat.findUnique({
      where: { id: heatId }
    })

    if (!heat) {
      return NextResponse.json({ message: 'Heat tidak ditemukan' }, { status: 404 })
    }

    if (heat.status !== 'FINISHED') {
      return NextResponse.json({ message: 'Heat belum selesai' }, { status: 400 })
    }

    // Setujui heat
    await prisma.raceHeat.update({
      where: { id: heatId },
      data: { is_curated: true }
    })

    // Cek apakah semua heat di kategori ini sudah dikurasi
    const allHeats = await prisma.raceHeat.findMany({
      where: { category_id: heat.category_id }
    })

    const allCurated = allHeats.length > 0 && allHeats.every(h => h.is_curated)

    if (allCurated) {
      // Kurasi seluruh kategori (masuk ke Hasil Sementara)
      await prisma.eventBook.upsert({
        where: {
          category_id_type: { category_id: heat.category_id, type: 'RESULT_BOOK' },
        },
        update: {
          is_curated: true,
          curated_by: decoded.id,
          curated_at: new Date(),
        },
        create: {
          category_id: heat.category_id,
          type: 'RESULT_BOOK',
          is_curated: true,
          is_final: false,
          curated_by: decoded.id,
          curated_at: new Date(),
          is_visible_to_manager: false,
        },
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Heat berhasil disetujui',
      all_curated: allCurated
    })
  } catch (error: any) {
    console.error('❌ POST admin/hasil-acara/heat/[id]/approve error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
