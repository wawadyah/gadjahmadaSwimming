import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key'

export async function POST(req: Request) {
  try {
    const { email, password, name, institution, otp } = await req.json()

    if (!email || !password || !name || !institution || !otp) {
      return NextResponse.json({ error: 'Semua data wajib diisi' }, { status: 400 })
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
        institution,
        is_active: true
      }
    })

    // 5. Hapus OTP yang sudah terpakai
    await prisma.verificationToken.deleteMany({
      where: { email }
    })

    // 6. Buat JWT Token agar bisa langsung login
    const token = jwt.sign(
      {
        id: newUser.id,
        email: newUser.email,
        username: newUser.username,
        role: newUser.role,
        name: newUser.name
      },
      JWT_SECRET,
      { expiresIn: '1d' } // Token berlaku 1 hari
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
        institution: newUser.institution
      }
    }, { status: 201 })

    // Simpan token di HTTP-Only cookie
    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 // 1 hari
    })

    // Simpan role di cookie non-HttpOnly agar bisa dibaca middleware client
    response.cookies.set('role', newUser.role, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24
    })

    return response

  } catch (error: any) {
    console.error('Register Error:', error)
    // Cek jika username email duplicate di database (meskipun sudah dicek di awal, bisa terjadi race condition)
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Email atau username sudah terdaftar.' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Terjadi kesalahan pada server' }, { status: 500 })
  }
}
