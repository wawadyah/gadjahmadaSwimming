// app/api/auth/me/route.ts
import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key'

interface JwtPayload {
  id: string
  email: string
  username: string | null
  role: string
  name: string
}

function extractToken(req: NextRequest): string {
  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) return authHeader.split(' ')[1]
  return req.cookies.get('auth_token')?.value || ''
}

// GET /api/auth/me
// Tidak query DB — cukup decode JWT yang sudah berisi name, username, role, email
export async function GET(req: NextRequest) {
  const token = extractToken(req)

  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload

    return NextResponse.json({
      success: true,
      data: {
        id:       decoded.id,
        name:     decoded.name,
        username: decoded.username,
        email:    decoded.email,
        role:     decoded.role,
      },
    })
  } catch {
    return NextResponse.json({ message: 'Token tidak valid atau sudah kedaluwarsa' }, { status: 401 })
  }
}
