import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/categories/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const category = await prisma.swimmingCategory.findUnique({
      where: { id: (await params).id },
      include: {
        registrations: {
          include: { athlete: true },
        },
      },
    })

    if (!category) return NextResponse.json({ message: 'Nomor lomba tidak ditemukan' }, { status: 404 })

    return NextResponse.json({ data: category })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// PUT /api/categories/[id] — Admin only
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const role = req.headers.get('x-user-role')

    if (role !== 'ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { name, stroke, distance_meters, gender, registration_fee, max_participants, result_visible } = await req.json()

    const updated = await prisma.swimmingCategory.update({
      where: { id: (await params).id },
      data: {
        ...(name && { name }),
        ...(stroke && { stroke }),
        ...(distance_meters && { distance_meters: parseInt(distance_meters) }),
        ...(gender && { gender }),
        ...(registration_fee !== undefined && { registration_fee }),
        ...(max_participants !== undefined && { max_participants }),
        ...(result_visible !== undefined && { result_visible }),
      },
    })

    return NextResponse.json({ message: 'Nomor lomba berhasil diupdate', data: updated })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/categories/[id] — Admin only
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const role = req.headers.get('x-user-role')

    if (role !== 'ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    await prisma.swimmingCategory.delete({ where: { id: (await params).id } })

    return NextResponse.json({ message: 'Nomor lomba berhasil dihapus' })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
