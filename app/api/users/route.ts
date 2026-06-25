// app/api/users/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

function extractToken(req: NextRequest): string {
  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) return authHeader.split(' ')[1]
  return req.cookies.get('auth_token')?.value || ''
}

function getDecoded(req: NextRequest): { id: string; role: string } | null {
  const token = extractToken(req)
  if (!token) return null
  try {
    return jwt.verify(token, SECRET) as { id: string; role: string }
  } catch {
    return null
  }
}

// Field yang aman dikembalikan ke client (tidak pernah include password_hash)
const SAFE_USER_SELECT = {
  id: true,
  name: true,
  username: true,
  email: true,
  role: true,
  institution: true,
  is_active: true,
  created_at: true,
} as const

// ==================== GET ====================
// List user, dengan dukungan filter role (?role=REFEREE) — dipakai halaman Kelola Wasit
export async function GET(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    if (decoded.role !== 'SUPER_ADMIN' && decoded.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const filterRole = searchParams.get('role')
    const search = searchParams.get('search')

    const where: any = {}
    if (filterRole) where.role = filterRole
    if (search) {
      where.username = { contains: search, mode: 'insensitive' }
    }

    console.log('GET /api/users — role:', decoded.role, '| where:', JSON.stringify(where))

    const users = await prisma.user.findMany({
      where,
      select: {
        ...SAFE_USER_SELECT,
        // Untuk wasit: hitung berapa nomor lomba (RaceHeat) yang ditangani
        _count: {
          select: { assigned_heats: true },
        },
      },
      orderBy: { created_at: 'desc' },
    })

    const formatted = users.map((u) => ({
      ...u,
      nomor_lomba_ditangani: u._count.assigned_heats,
    }))

    return NextResponse.json({ success: true, data: formatted })
  } catch (error: any) {
    console.error('❌ GET users error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

// ==================== POST ====================
// Buat user baru. Super Admin -> Admin saja. Admin -> Referee/Manager saja.
export async function POST(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    if (decoded.role !== 'SUPER_ADMIN' && decoded.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { name, username, email, password, newRole, institution } = await req.json()

    if (!name || !username || !email || !password || !newRole) {
      return NextResponse.json(
        { message: 'name, username, email, password, dan newRole wajib diisi' },
        { status: 400 }
      )
    }

    if (decoded.role === 'SUPER_ADMIN' && newRole !== 'ADMIN') {
      return NextResponse.json(
        { message: 'Super Admin hanya bisa membuat akun Admin' },
        { status: 403 }
      )
    }
    if (decoded.role === 'ADMIN' && !['REFEREE', 'MANAGER'].includes(newRole)) {
      return NextResponse.json(
        { message: 'Admin hanya bisa membuat akun Referee atau Manager' },
        { status: 403 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json({ message: 'Password minimal 6 karakter' }, { status: 400 })
    }

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    })
    if (existing) {
      return NextResponse.json(
        { message: existing.email === email ? 'Email sudah terdaftar' : 'Username sudah dipakai' },
        { status: 409 }
      )
    }

    const hash = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        name,
        username,
        email,
        password_hash: hash,
        role: newRole,
        institution,
        created_by: decoded.id,
      },
      select: SAFE_USER_SELECT,
    })

    return NextResponse.json(
      { success: true, message: 'User berhasil dibuat', data: user },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('❌ POST users error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

// ==================== PUT ====================
// Edit user. Sesuai keputusan: email TIDAK BISA diubah lewat endpoint ini.
// Yang bisa diubah: name, institution, is_active.
export async function PUT(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    if (decoded.role !== 'SUPER_ADMIN' && decoded.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id, name, username, institution, is_active } = await req.json()

    if (!id) {
      return NextResponse.json({ message: 'id wajib diisi' }, { status: 400 })
    }

    // Cegah username bentrok kalau diubah
    if (username) {
      const existing = await prisma.user.findFirst({
        where: { username, NOT: { id } },
      })
      if (existing) {
        return NextResponse.json({ message: 'Username sudah dipakai' }, { status: 409 })
      }
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(username !== undefined && { username }),
        ...(institution !== undefined && { institution }),
        ...(is_active !== undefined && { is_active }),
      },
      select: SAFE_USER_SELECT,
    })

    return NextResponse.json({
      success: true,
      message: 'Data user berhasil diupdate',
      data: updated,
    })
  } catch (error: any) {
    console.error('❌ PUT users error:', error)
    if (error.code === 'P2025') {
      return NextResponse.json({ success: false, message: 'User tidak ditemukan' }, { status: 404 })
    }
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

// ==================== DELETE ====================
export async function DELETE(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    if (decoded.role !== 'SUPER_ADMIN' && decoded.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ message: 'id wajib diisi' }, { status: 400 })
    }
    if (id === decoded.id) {
      return NextResponse.json({ message: 'Tidak bisa menghapus akun sendiri' }, { status: 400 })
    }

    await prisma.user.delete({ where: { id } })

    return NextResponse.json({ success: true, message: 'User berhasil dihapus' })
  } catch (error: any) {
    console.error('❌ DELETE users error:', error)
    if (error.code === 'P2025') {
      return NextResponse.json({ success: false, message: 'User tidak ditemukan' }, { status: 404 })
    }
    // P2003: foreign key constraint — user masih punya relasi data lain (mis. assigned_heats, results)
    if (error.code === 'P2003') {
      return NextResponse.json(
        { success: false, message: 'User tidak bisa dihapus karena masih memiliki data terkait (misal hasil pertandingan)' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
