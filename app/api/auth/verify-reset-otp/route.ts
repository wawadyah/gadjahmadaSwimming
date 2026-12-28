import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { checkRateLimit, getClientIpKey, rateLimitExceededResponse } from '@/lib/rateLimit'

export async function POST(req: Request) {
  try {
    const { email, otp } = await req.json()

    if (!email || !otp) {
      return NextResponse.json({ error: 'Data tidak lengkap' }, { status: 400 })
    }

    const rateKey = `verify-reset-otp:${getClientIpKey(req)}:${String(email).trim().toLowerCase()}`
    const rate = checkRateLimit(rateKey, 10, 15 * 60 * 1000)
    if (!rate.allowed) {
      return rateLimitExceededResponse(rate.retryAfterSeconds)
    }

    const token = await prisma.verificationToken.findFirst({
      where: { email, token: otp }
    })

    if (!token) {
      return NextResponse.json({ error: 'Kode OTP tidak sesuai atau salah!' }, { status: 400 })
    }

    if (token.expires_at < new Date()) {
      return NextResponse.json({ error: 'Kode sudah kadaluwarsa, mohon kirim ulang kode!' }, { status: 400 })
    }

    return NextResponse.json({ message: 'Kode OTP valid' }, { status: 200 })

  } catch (error) {
    console.error('Verify OTP Error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan pada server' }, { status: 500 })
  }
}
