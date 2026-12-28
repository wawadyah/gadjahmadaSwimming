import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendOTP } from '@/lib/email'
import { checkRateLimit, getClientIpKey, rateLimitExceededResponse } from '@/lib/rateLimit'

export async function POST(req: Request) {
  try {
    const { email } = await req.json()

    if (!email) {
      return NextResponse.json({ error: 'Email wajib diisi' }, { status: 400 })
    }

    const rl = checkRateLimit(
      `send-otp:${getClientIpKey(req)}:${String(email).trim().toLowerCase()}`,
      5,
      15 * 60 * 1000
    )
    if (!rl.allowed) {
      return rateLimitExceededResponse(rl.retryAfterSeconds)
    }

    // 1. Cek apakah email sudah terdaftar
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json({ error: 'Email ini sudah terdaftar. Silakan gunakan email lain atau login.' }, { status: 400 })
    }

    // 2. Generate 6 digit OTP acak
    const otp = Math.floor(100000 + Math.random() * 900000).toString()

    // 3. Set waktu kadaluarsa (misal: 15 menit dari sekarang)
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000)

    // 4. Hapus OTP lama untuk email ini (jika ada) agar hanya OTP terbaru yang berlaku
    await prisma.verificationToken.deleteMany({
      where: { email }
    })

    // 5. Simpan OTP ke database
    await prisma.verificationToken.create({
      data: {
        email,
        token: otp,
        expires_at: expiresAt
      }
    })

    // 6. Kirim OTP via email
    if (process.env.NODE_ENV !== 'production') {
      console.log(`\n\n[DEVELOPMENT BACKUP] OTP untuk ${email} adalah: ${otp}\n\n`)
    }
    const emailSent = await sendOTP(email, otp)

    if (!emailSent) {
      return NextResponse.json({ error: 'Gagal mengirim email verifikasi' }, { status: 500 })
    }

    return NextResponse.json({ message: 'Kode OTP telah dikirim ke email Anda' }, { status: 200 })

  } catch (error) {
    console.error('Send OTP Error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan pada server' }, { status: 500 })
  }
}
