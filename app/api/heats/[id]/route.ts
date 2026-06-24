import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/heats/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const heat = await prisma.raceHeat.findUnique({
      where: { id: (await params).id },
      include: {
        category: true,
        assigned_referee: { select: { id: true, name: true, email: true } },
        results: {
          include: {
            registration: {
              include: { athlete: { select: { full_name: true, institution: true } } },
            },
          },
          orderBy: { lane_number: 'asc' },
        },
      },
    })

    if (!heat) return NextResponse.json({ message: 'Heat tidak ditemukan' }, { status: 404 })

    return NextResponse.json({ data: heat })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/heats/[id] — Update status heat (Admin & Referee)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const role = req.headers.get('x-user-role')
    const userId = req.headers.get('x-user-id')!

    if (role !== 'ADMIN' && role !== 'REFEREE') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { status, assigned_referee_id } = await req.json()

    const heat = await prisma.raceHeat.findUnique({ where: { id: (await params).id } })
    if (!heat) return NextResponse.json({ message: 'Heat tidak ditemukan' }, { status: 404 })

    // Wasit hanya bisa update heat yang ditugaskan kepadanya
    if (role === 'REFEREE' && heat.assigned_referee_id !== userId) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const updateData: any = {}
    if (status) {
      updateData.status = status
      if (status === 'ONGOING') updateData.started_at = new Date()
      if (status === 'FINISHED') updateData.finished_at = new Date()
    }
    if (assigned_referee_id && role === 'ADMIN') {
      updateData.assigned_referee_id = assigned_referee_id
    }

    const updated = await prisma.raceHeat.update({
      where: { id: (await params).id },
      data: updateData,
    })

    return NextResponse.json({ message: 'Heat berhasil diupdate', data: updated })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
