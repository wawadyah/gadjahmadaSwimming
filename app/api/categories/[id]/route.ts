import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'

// GET /api/categories/[id] — Memerlukan JWT; detail registrasi/atlet hanya untuk ADMIN/SUPER_ADMIN
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const isAdmin = user.role === 'ADMIN' || user.role === 'SUPER_ADMIN'
    const category = await prisma.swimmingCategory.findUnique({
      where: { id: (await params).id },
      ...(isAdmin
        ? {
            include: {
              registrations: {
                include: { athlete: true },
              },
            },
          }
        : {}),
    })

    if (!category) return NextResponse.json({ message: 'Nomor lomba tidak ditemukan' }, { status: 404 })

    return NextResponse.json({ data: category })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// PUT /api/categories/[id] — Admin & Super Admin
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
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

// DELETE /api/categories/[id] — Admin & Super Admin
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    await prisma.swimmingCategory.delete({ where: { id: (await params).id } })

    return NextResponse.json({ message: 'Nomor lomba berhasil dihapus' })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
