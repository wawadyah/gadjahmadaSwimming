// app/api/users/reset-password/route.ts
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

// ==================== PATCH ====================
// Reset password wasit. Memverifikasi password LAMA milik akun target
// (bukan password admin yang melakukan reset) sebelum mengganti ke password baru.
export async function PATCH(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    if (decoded.role !== 'SUPER_ADMIN' && decoded.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id, passwordLama, passwordBaru } = await req.json()

    if (!id || !passwordLama || !passwordBaru) {
      return NextResponse.json(
        { message: 'id, passwordLama, dan passwordBaru wajib diisi' },
        { status: 400 }
      )
    }
    if (passwordBaru.length < 6) {
      return NextResponse.json({ message: 'Password baru minimal 6 karakter' }, { status: 400 })
    }

    const targetUser = await prisma.user.findUnique({ where: { id } })
    if (!targetUser) {
      return NextResponse.json({ message: 'User tidak ditemukan' }, { status: 404 })
    }

    const isMatch = await bcrypt.compare(passwordLama, targetUser.password_hash)
    if (!isMatch) {
      return NextResponse.json({ message: 'Password lama tidak sesuai' }, { status: 400 })
    }

    const newHash = await bcrypt.hash(passwordBaru, 10)

    await prisma.user.update({
      where: { id },
      data: { password_hash: newHash },
    })

    return NextResponse.json({ success: true, message: 'Password berhasil direset' })
  } catch (error: any) {
    console.error('❌ PATCH reset-password error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
