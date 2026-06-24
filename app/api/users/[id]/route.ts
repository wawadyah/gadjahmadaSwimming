import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

// GET /api/users/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const role = req.headers.get('x-user-role')
    const userId = req.headers.get('x-user-id')

    if (role !== 'SUPER_ADMIN' && role !== 'ADMIN' && userId !== (await params).id) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const user = await prisma.user.findUnique({
      where: { id: (await params).id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        institution: true,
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
    const role = req.headers.get('x-user-role')
    const userId = req.headers.get('x-user-id')

    if (role !== 'SUPER_ADMIN' && role !== 'ADMIN' && userId !== (await params).id) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { name, institution, password, is_active } = await req.json()

    const updateData: any = {}
    if (name) updateData.name = name
    if (institution !== undefined) updateData.institution = institution
    if (password) updateData.password_hash = await bcrypt.hash(password, 10)
    if (is_active !== undefined && (role === 'SUPER_ADMIN' || role === 'ADMIN')) {
      updateData.is_active = is_active
    }

    const user = await prisma.user.update({
      where: { id: (await params).id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        institution: true,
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
    const role = req.headers.get('x-user-role')

    if (role !== 'SUPER_ADMIN' && role !== 'ADMIN') {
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
