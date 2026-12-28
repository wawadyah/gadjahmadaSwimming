import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'
import bcrypt from 'bcryptjs'

// GET /api/users/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authUser = resolveRequestUser(req)
    if (!authUser) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    if (authUser.role !== 'SUPER_ADMIN' && authUser.role !== 'ADMIN' && authUser.id !== id) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        is_active: true,
        created_at: true,
      },
    })

    if (!user) return NextResponse.json({ message: 'User tidak ditemukan' }, { status: 404 })

    return NextResponse.json({ data: user })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// PUT /api/users/[id]
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authUser = resolveRequestUser(req)
    if (!authUser) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    if (authUser.role !== 'SUPER_ADMIN' && authUser.role !== 'ADMIN' && authUser.id !== id) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { name, phone, password, is_active } = await req.json()

    const updateData: any = {}
    if (name) updateData.name = name
    if (phone !== undefined) updateData.phone = phone
    if (password) updateData.password_hash = await bcrypt.hash(password, 10)
    if (is_active !== undefined && (authUser.role === 'SUPER_ADMIN' || authUser.role === 'ADMIN')) {
      updateData.is_active = is_active
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        is_active: true,
        updated_at: true,
      },
    })

    return NextResponse.json({ message: 'User berhasil diupdate', data: user })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/users/[id]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authUser = resolveRequestUser(req)
    if (!authUser) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    if (authUser.role !== 'SUPER_ADMIN' && authUser.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    await prisma.user.update({
      where: { id: (await params).id },
      data: { is_active: false },
    })

    return NextResponse.json({ message: 'User berhasil dinonaktifkan' })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
