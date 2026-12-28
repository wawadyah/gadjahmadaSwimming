import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { signJwt } from '@/lib/jwt'
import { checkRateLimit, getClientIpKey, rateLimitExceededResponse } from '@/lib/rateLimit'
import bcrypt from 'bcryptjs'

export async function POST(req: Request) {
  try {
    const { email, password, name, phone, otp } = await req.json()

    if (!email || !password || !name || !phone || !otp) {
      return NextResponse.json({ error: 'Semua data wajib diisi' }, { status: 400 })
    }

    const rateKey = `register:${getClientIpKey(req)}:${String(email).trim().toLowerCase()}`
    const rate = checkRateLimit(rateKey, 10, 15 * 60 * 1000)
    if (!rate.allowed) {
      return rateLimitExceededResponse(rate.retryAfterSeconds)
    }

    // 1. Verifikasi OTP
    const verificationToken = await prisma.verificationToken.findFirst({
      where: {
        email,
        token: otp
      }
    })

    if (!verificationToken) {
      return NextResponse.json({ error: 'Kode OTP tidak valid' }, { status: 400 })
    }

    if (verificationToken.expires_at < new Date()) {
      return NextResponse.json({ error: 'Kode OTP sudah kadaluarsa. Silakan minta ulang.' }, { status: 400 })
    }

    // 2. Hash Password
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    // 3. Buat username otomatis (dari email)
    const username = email.split('@')[0]

    // 4. Buat User baru (dengan role MANAGER)
    const newUser = await prisma.user.create({
      data: {
        name,
        username,
        email,
        password_hash: hashedPassword,
        role: 'MANAGER',
        phone,
        is_active: true
      }
    })

    // 5. Hapus OTP yang sudah terpakai
    await prisma.verificationToken.deleteMany({
      where: { email }
    })

    // 6. Buat JWT Token agar bisa langsung login
    const token = signJwt(
      {
        id: newUser.id,
        email: newUser.email,
        username: newUser.username,
        role: newUser.role,
        name: newUser.name
      },
      { expiresIn: '2h' } // Token berlaku 2 jam
    )

    // 7. Buat response
    const response = NextResponse.json({
      message: 'Registrasi berhasil',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
        phone: newUser.phone
      }
    }, { status: 201 })

    // Simpan token di HTTP-Only cookie
    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7200 // 2 jam
    })

    // Simpan role di cookie non-HttpOnly agar bisa dibaca middleware client
    response.cookies.set('role', newUser.role, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7200 // 2 jam
    })

    return response

  } catch (error: unknown) {
    console.error('Register Error:', error)
    // Cek jika username email duplicate di database (meskipun sudah dicek di awal, bisa terjadi race condition)
    const prismaError = error as { code?: string }
    if (prismaError?.code === 'P2002') {
      return NextResponse.json({ error: 'Email atau username sudah terdaftar.' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Terjadi kesalahan pada server' }, { status: 500 })
  }
}
