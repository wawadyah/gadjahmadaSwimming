import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

// GET /api/users — List semua user (Super Admin & Admin only)
export async function GET(req: NextRequest) {
  try {
    const role = req.headers.get('x-user-role')

    if (role !== 'SUPER_ADMIN' && role !== 'ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const filterRole = searchParams.get('role')

    const users = await prisma.user.findMany({
      where: filterRole ? { role: filterRole as any } : undefined,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        institution: true,
        is_active: true,
        created_at: true,
      },
      orderBy: { created_at: 'desc' },
    })

    return NextResponse.json({ data: users })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/users — Buat user baru
// Super Admin bisa buat Admin
// Admin bisa buat Referee & Manager
export async function POST(req: NextRequest) {
  try {
    const role = req.headers.get('x-user-role')
    const userId = req.headers.get('x-user-id')!

    if (role !== 'SUPER_ADMIN' && role !== 'ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { name, email, password, newRole, institution } = await req.json()

    if (!name || !email || !password || !newRole) {
      return NextResponse.json(
        { message: 'name, email, password, dan role wajib diisi' },
        { status: 400 }
      )
    }

    // Super Admin hanya bisa buat Admin
    if (role === 'SUPER_ADMIN' && newRole !== 'ADMIN') {
      return NextResponse.json(
        { message: 'Super Admin hanya bisa membuat akun Admin' },
        { status: 403 }
      )
    }

    // Admin hanya bisa buat Referee dan Manager
    if (role === 'ADMIN' && !['REFEREE', 'MANAGER'].includes(newRole)) {
      return NextResponse.json(
        { message: 'Admin hanya bisa membuat akun Referee atau Manager' },
        { status: 403 }
      )
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ message: 'Email sudah terdaftar' }, { status: 409 })
    }

    const hash = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password_hash: hash,
        role: newRole,
        institution,
        created_by: userId,
      },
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

    return NextResponse.json({ message: 'User berhasil dibuat', data: user }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
