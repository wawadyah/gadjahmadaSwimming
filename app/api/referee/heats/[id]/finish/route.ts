// app/api/referee/heats/[id]/finish/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'
import { getJwtSecret } from '@/lib/jwt'


function getDecoded(req: NextRequest): { id: string; role: string } | null {
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : req.cookies.get('auth_token')?.value || ''
  if (!token) return null
  try {
    return jwt.verify(token, getJwtSecret()) as { id: string; role: string }
  } catch {
    return null
  }
}

// ==================== PATCH ====================
// Tandai 1 RaceHeat sebagai FINISHED — aksi terpisah dan sengaja (eksplisit),
// dilakukan oleh wasit setelah ia yakin seluruh hasil di heat tersebut
// sudah benar. TIDAK otomatis terjadi saat submit hasil (POST /results).
//
// Validasi: semua RaceResult di heat ini harus sudah punya finish_time
// terisi (tidak ada lane yang masih kosong) sebelum heat bisa ditandai
// selesai — mencegah heat "selesai" padahal datanya belum lengkap.
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'REFEREE') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id: heatId } = await params

    const heat = await prisma.raceHeat.findUnique({
      where: { id: heatId },
      include: { results: { select: { finish_time: true, is_disqualified: true, is_sparing: true, is_dns: true } } },
    })

    if (!heat) {
      return NextResponse.json({ message: 'Heat tidak ditemukan' }, { status: 404 })
    }
    if (heat.status === 'FINISHED') {
      return NextResponse.json({ message: 'Heat ini sudah ditandai selesai sebelumnya' }, { status: 400 })
    }
    if (heat.results.length === 0) {
      return NextResponse.json({ message: 'Heat ini belum memiliki data atlet/lane' }, { status: 400 })
    }

    // Lane dengan status DQ, SP, atau DNS boleh tidak punya finish_time;
    // lane normal wajib punya finish_time sebelum heat ditandai selesai.
    const incompleteLanes = heat.results.filter(
      (r) => !r.is_disqualified && !r.is_sparing && !r.is_dns && !r.finish_time
    )
    if (incompleteLanes.length > 0) {
      return NextResponse.json(
        { message: `Masih ada ${incompleteLanes.length} lane yang belum diisi waktunya. Lengkapi atau tandai diskualifikasi terlebih dahulu.` },
        { status: 400 }
      )
    }

    await prisma.raceHeat.update({
      where: { id: heatId },
      data: { 
        status: 'FINISHED', 
        finished_at: new Date(),
        is_curated: false
      },
    })

    // Upsert RESULT_BOOK to make it appear in Hasil Sementara immediately
    await prisma.eventBook.upsert({
      where: {
        category_id_type: { category_id: heat.category_id, type: 'RESULT_BOOK' },
      },
      update: {
        is_curated: false,
        curated_by: null, 
        curated_at: null,
      },
      create: {
        category_id: heat.category_id,
        type: 'RESULT_BOOK',
        is_curated: false,
        is_final: false,
        curated_by: null,
        curated_at: null,
        is_visible_to_manager: false,
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Heat berhasil ditandai selesai',
    })
  } catch (error: unknown) {
    console.error('❌ PATCH finish heat error:', error)
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
