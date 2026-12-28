import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { signJwt } from '@/lib/jwt'
import { checkRateLimit, getClientIpKey, rateLimitExceededResponse } from '@/lib/rateLimit'
import bcrypt from 'bcryptjs'

export async function POST(req: Request) {
  try {
    const { identifier, password } = await req.json()

    if (!identifier || !password) {
      return NextResponse.json({ error: 'Username/Email dan Password wajib diisi' }, { status: 400 })
    }

    const rl = checkRateLimit(
      `login:${getClientIpKey(req)}:${String(identifier).trim().toLowerCase()}`,
      15,
      15 * 60 * 1000
    )
    if (!rl.allowed) {
      return rateLimitExceededResponse(rl.retryAfterSeconds)
    }

    // Cari user berdasarkan username atau email
    let user = null;
    try {
      user = await prisma.user.findFirst({
        where: { email: identifier }
      });
      if (!user) {
        try {
          user = await prisma.user.findFirst({
            where: { username: identifier }
          });
        } catch (usernameError) {
          // Abaikan error jika kolom username belum di-push ke database
          user = null;
        }
      }
    } catch (dbError: any) {
      console.error("DB Find Error:", dbError);
      return NextResponse.json({ error: 'Terjadi kesalahan pada database' }, { status: 500 })
    }

    if (!user) {
      return NextResponse.json({ error: 'Akun tidak ditemukan' }, { status: 404 })
    }

    if (!user.is_active) {
      return NextResponse.json({ error: 'Akun tidak aktif' }, { status: 403 })
    }

    // Validasi password
    let isPasswordValid = false;
    try {
      isPasswordValid = await bcrypt.compare(password, user.password_hash)
    } catch (err) {
      // Fallback jika password di database berupa plaintext (misal dari hasil seeder dev)
      if (password === user.password_hash) {
        isPasswordValid = true;
      }
    }

    if (!isPasswordValid) {
      return NextResponse.json({ error: 'Password salah' }, { status: 401 })
    }

    // Buat JWT Token
    const token = signJwt(
      {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        name: user.name
      },
      { expiresIn: '2h' } // Token berlaku 2 jam
    )

    // Buat response
    const response = NextResponse.json({
      message: 'Login berhasil',
      token,
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role
      }
    }, { status: 200 })

    // Simpan token di HTTP-Only cookie untuk keamanan API calls selanjutnya
    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 2 // 2 jam
    })

    // Simpan role di cookie biasa (non-HttpOnly) jika Frontend Middleware butuh membaca secara langsung tanpa decode JWT
    response.cookies.set('role', user.role, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 2 // 2 jam
    })

    return response

  } catch (error: any) {
    console.error('Login Error:', error)
    return NextResponse.json({ error: error.message || 'Terjadi kesalahan pada server' }, { status: 500 })
  }
}
