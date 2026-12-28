import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { checkRateLimit, getClientIpKey, rateLimitExceededResponse } from '@/lib/rateLimit'
import bcrypt from 'bcryptjs'

export async function POST(req: Request) {
  try {
    const { email, password, otp } = await req.json()

    if (!email || !password || !otp) {
      return NextResponse.json({ error: 'Semua data wajib diisi' }, { status: 400 })
    }

    const rl = checkRateLimit(
      `reset-password:${getClientIpKey(req)}:${String(email).trim().toLowerCase()}`,
      10,
      15 * 60 * 1000
    )
    if (!rl.allowed) {
      return rateLimitExceededResponse(rl.retryAfterSeconds)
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

    // 2. Hash Password Baru
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    // 3. Update Password User
    await prisma.user.update({
      where: { email },
      data: {
        password_hash: hashedPassword
      }
    })

    // 4. Hapus OTP yang sudah terpakai
    await prisma.verificationToken.deleteMany({
      where: { email }
    })

    return NextResponse.json({ message: 'Kata sandi berhasil direset! Silakan login.' }, { status: 200 })

  } catch (error) {
    console.error('Reset Password Error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan pada server' }, { status: 500 })
  }
}
