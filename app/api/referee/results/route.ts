// app/api/referee/results/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

function getDecoded(req: NextRequest): { id: string; role: string } | null {
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : req.cookies.get('auth_token')?.value || ''
  if (!token) return null
  try {
    return jwt.verify(token, SECRET) as { id: string; role: string }
  } catch {
    return null
  }
}

interface ResultPayload {
  registration_id: string
  finish_time: string | null
}

// POST /api/referee/results
// Body: { heat_id: string, results: ResultPayload[] }
// - Hanya wasit yang di-assign ke heat tersebut yang boleh submit
// - Upsert ke RaceResult (update jika sudah ada, insert jika belum)
// - Catat log aksi wasit ke RefereeLog
export async function POST(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'REFEREE') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { heat_id, results }: { heat_id: string; results: ResultPayload[] } = body

    if (!heat_id || !Array.isArray(results) || results.length === 0) {
      return NextResponse.json(
        { message: 'heat_id dan results wajib diisi' },
        { status: 400 }
      )
    }

    // Pastikan wasit ini memang di-assign ke heat tersebut
    const heat = await prisma.raceHeat.findUnique({
      where: { id: heat_id },
      select: { assigned_referee_id: true, status: true },
    })

    if (!heat) {
      return NextResponse.json({ message: 'Heat tidak ditemukan' }, { status: 404 })
    }
    if (heat.assigned_referee_id !== decoded.id) {
      return NextResponse.json({ message: 'Anda tidak ditugaskan pada heat ini' }, { status: 403 })
    }
    if (heat.status === 'FINISHED') {
      return NextResponse.json({ message: 'Heat sudah selesai, data tidak dapat diubah' }, { status: 400 })
    }

    // Validasi format waktu: mm:ss.cc
    const timeRegex = /^\d{2}:\d{2}\.\d{2}$/
    for (const r of results) {
      if (r.finish_time && !timeRegex.test(r.finish_time.trim())) {
        return NextResponse.json(
          { message: `Format waktu salah: "${r.finish_time}". Gunakan mm:ss.cc (contoh: 00:27.15)` },
          { status: 400 }
        )
      }
    }

    // Upsert semua hasil dalam satu transaksi
    await prisma.$transaction(async (tx) => {
      for (const r of results) {
        await tx.raceResult.updateMany({
          where: {
            heat_id,
            registration_id: r.registration_id,
          },
          data: {
            finish_time: r.finish_time?.trim() ?? null,
            recorded_by: decoded.id,
            recorded_at: new Date(),
          },
        })
      }

      // Catat log
      const wasit = await tx.user.findUnique({
        where: { id: decoded.id },
        select: { username: true, name: true },
      })
      const label = wasit?.username ?? wasit?.name ?? decoded.id

      await tx.refereeLog.create({
        data: {
          referee_id: decoded.id,
          action_text: `Wasit ${label} telah menginputkan hasil untuk heat ${heat_id}`,
        },
      })
    })

    return NextResponse.json({
      success: true,
      message: 'Data hasil berhasil dikirim ke Admin',
    })
  } catch (error: any) {
    console.error('❌ POST referee/results error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
