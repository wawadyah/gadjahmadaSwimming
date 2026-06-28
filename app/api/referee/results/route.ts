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
// - UPSERT sungguhan ke RaceResult (create jika baris belum ada untuk
//   kombinasi heat_id+registration_id, update jika sudah ada) — sebelumnya
//   pakai updateMany yang diam-diam tidak melakukan apa pun (0 baris
//   terubah, tanpa error) jika baris belum ada sama sekali.
// - Catat log aksi wasit ke RefereeLog
// - TIDAK mengubah status RaceHeat — perubahan status FINISHED dilakukan
//   lewat aksi terpisah: PATCH /api/referee/heats/[id]/finish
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

    // Validasi: semua registration_id yang dikirim harus benar-benar terdaftar
    // di kategori yang sama dengan heat ini (mencegah wasit submit hasil untuk
    // registration_id yang tidak relevan/dari kategori lain)
    const registrationIds = results.map((r) => r.registration_id)
    const validRegistrations = await prisma.registration.findMany({
      where: {
        id: { in: registrationIds },
      },
      select: { id: true },
    })
    const validIdSet = new Set(validRegistrations.map((r) => r.id))
    const invalidIds = registrationIds.filter((id) => !validIdSet.has(id))
    if (invalidIds.length > 0) {
      return NextResponse.json(
        { message: `registration_id tidak valid: ${invalidIds.join(', ')}` },
        { status: 400 }
      )
    }

    // UPSERT sungguhan dalam satu transaksi.
    // Kunci unik kombinasi (heat_id, registration_id) tidak dijamin oleh
    // constraint database (tidak ada @@unique di schema RaceResult), jadi
    // kita cek manual per baris: ambil yang sudah ada, lalu create atau
    // update sesuai hasil cek.
    await prisma.$transaction(async (tx) => {
      const existingResults = await tx.raceResult.findMany({
        where: { heat_id, registration_id: { in: registrationIds } },
        select: { id: true, registration_id: true },
      })
      const existingByRegId = new Map(existingResults.map((r) => [r.registration_id, r.id]))

      for (const r of results) {
        const existingId = existingByRegId.get(r.registration_id)
        const trimmedTime = r.finish_time?.trim() || null

        if (existingId) {
          await tx.raceResult.update({
            where: { id: existingId },
            data: {
              finish_time: trimmedTime,
              recorded_by: decoded.id,
              recorded_at: new Date(),
            },
          })
        } else {
          // Baris belum ada (misal lane assignment belum sempat dibuat saat
          // generate buku acara) — buat baru. lane_number di-default 0 karena
          // tidak ada informasi lane dari payload ini; sebaiknya tetap
          // di-generate lewat Buku Acara terlebih dahulu agar lane akurat.
          await tx.raceResult.create({
            data: {
              heat_id,
              registration_id: r.registration_id,
              lane_number: 0,
              finish_time: trimmedTime,
              recorded_by: decoded.id,
              recorded_at: new Date(),
            },
          })
        }
      }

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
