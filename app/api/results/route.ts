import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/results
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const heat_id = searchParams.get('heat_id')
    const category_id = searchParams.get('category_id')

    const where: any = {}
    if (heat_id) where.heat_id = heat_id
    if (category_id) where.heat = { category_id }

    const results = await prisma.raceResult.findMany({
      where,
      include: {
        heat: {
          include: {
            category: { select: { name: true, stroke: true, distance_meters: true, gender: true } },
          },
        },
        registration: {
          include: {
            athlete: { select: { full_name: true, institution: true } },
          },
        },
      },
      orderBy: [{ heat_id: 'asc' }, { lane_number: 'asc' }],
    })

    return NextResponse.json({ data: results })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/results — Input hasil lomba (Referee only)
export async function POST(req: NextRequest) {
  try {
    const role = req.headers.get('x-user-role')
    const refereeId = req.headers.get('x-user-id')!

    if (role !== 'REFEREE' && role !== 'ADMIN') {
      return NextResponse.json({ message: 'Hanya Referee yang bisa input hasil' }, { status: 403 })
    }

    const { heat_id, registration_id, lane_number, finish_position, finish_time, is_disqualified, is_sparing, disqualification_reason } = await req.json()

    if (!heat_id || !registration_id || !lane_number) {
      return NextResponse.json(
        { message: 'heat_id, registration_id, dan lane_number wajib diisi' },
        { status: 400 }
      )
    }

    // Validasi heat ada dan wasit yang bertugas
    const heat = await prisma.raceHeat.findUnique({ where: { id: heat_id } })
    if (!heat) return NextResponse.json({ message: 'Heat tidak ditemukan' }, { status: 404 })

    if (role === 'REFEREE' && heat.assigned_referee_id !== refereeId) {
      return NextResponse.json({ message: 'Kamu tidak bertugas di heat ini' }, { status: 403 })
    }

    // Cek apakah hasil sudah ada untuk registrasi di heat ini
    const existing = await prisma.raceResult.findFirst({
      where: { heat_id, registration_id },
    })

    let result
    if (existing) {
      // Update jika sudah ada
      result = await prisma.raceResult.update({
        where: { id: existing.id },
        data: {
          lane_number: parseInt(lane_number),
          finish_position: finish_position ? parseInt(finish_position) : null,
          finish_time,
          is_disqualified: is_disqualified ?? false,
          is_sparing: is_sparing ?? false,
          disqualification_reason: is_disqualified ? disqualification_reason : null,
          recorded_by: refereeId,
          recorded_at: new Date(),
        },
      })
    } else {
      // Buat baru
      result = await prisma.raceResult.create({
        data: {
          heat_id,
          registration_id,
          lane_number: parseInt(lane_number),
          finish_position: finish_position ? parseInt(finish_position) : null,
          finish_time,
          is_disqualified: is_disqualified ?? false,
          is_sparing: is_sparing ?? false,
          disqualification_reason: is_disqualified ? disqualification_reason : null,
          recorded_by: refereeId,
        },
      })
    }

    return NextResponse.json({ message: 'Hasil berhasil disimpan', data: result }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
