// app/api/payments/[id]/re-upload/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createClient } from '@supabase/supabase-js'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
)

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

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { id: paymentId } = await params

    const formData = await req.formData()
    const file = formData.get('payment_proof') as File | null
    if (!file) {
      return NextResponse.json(
        { message: 'Berkas bukti pembayaran tidak ditemukan.' },
        { status: 400 }
      )
    }

    // Validasi tipe file — hanya PNG, JPG, JPEG
    const allowedMimeTypes = ['image/png', 'image/jpeg', 'image/jpg']
    if (!allowedMimeTypes.includes(file.type)) {
      return NextResponse.json(
        { message: 'Format file tidak valid. Hanya PNG, JPG, dan JPEG yang diperbolehkan.' },
        { status: 400 }
      )
    }

    // Validasi ukuran file — maks 5MB
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { message: 'Ukuran file terlalu besar. Maksimal 5MB.' },
        { status: 400 }
      )
    }

    // ── 1. Ambil payment + registration untuk dapat manager_id & invoice_number ──
    const currentPayment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        registration: {
          select: { id: true },
        },
      },
    })

    if (!currentPayment) {
      return NextResponse.json(
        { message: 'Data pembayaran tidak ditemukan.' },
        { status: 404 }
      )
    }

    // Guard: hanya manager pemilik yang boleh re-upload
    if (
      decoded.role === 'MANAGER' &&
      currentPayment.manager_id !== decoded.id
    ) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    // Guard: hanya bisa re-upload kalau status REJECTED atau FAILED
    if (currentPayment.status !== 'REJECTED' && currentPayment.status !== 'FAILED') {
      return NextResponse.json(
        { message: 'Re-upload hanya diizinkan untuk pembayaran yang ditolak.' },
        { status: 400 }
      )
    }

    // ── 2. Upload file ke Supabase Storage ────────────────────────────────
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const ext = file.name.split('.').pop() || 'jpg'
    const fileName = `payment-reupload/${currentPayment.manager_id}/${Date.now()}-${paymentId.slice(0, 8)}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('gsc-assets')
      .upload(fileName, buffer, {
        contentType: file.type || 'image/jpeg',
        upsert: true,
      })

    if (uploadError) {
      console.error('Supabase upload error:', uploadError)
      return NextResponse.json(
        { message: 'Gagal mengunggah file ke storage.' },
        { status: 500 }
      )
    }

    const { data: publicUrlData } = supabase.storage
      .from('gsc-assets')
      .getPublicUrl(fileName)

    const publicUrl = publicUrlData.publicUrl

    // ── 3. Update SEMUA payment milik manager + invoice_number yang sama ──
    // Grouping invoice = manager_id + invoice_number (bukan screenshot_path)
    // Ini yang benar — screenshot_path TIDAK boleh jadi bagian dari grouping key
    await prisma.payment.updateMany({
      where: {
        manager_id: currentPayment.manager_id,
        invoice_number: currentPayment.invoice_number,
        status: { in: ['REJECTED', 'FAILED'] },
      },
      data: {
        status: 'PENDING',
        screenshot_path: publicUrl,   // semua pakai bukti baru yang sama
        rejection_reason: null,        // reset catatan penolakan
        verified_by: null,
        verified_at: null,
        submitted_at: new Date(),      // perbarui timestamp submit
      },
    })

    // ── 4. Cari admin untuk notifikasi ───────────────────────────────────
    const adminUser = await prisma.user.findFirst({
      where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] }, is_active: true },
      select: { id: true },
    })

    if (adminUser) {
      await prisma.notification.create({
        data: {
          recipient_id: adminUser.id,
          sender_id: decoded.id,
          title: 'Bukti Pembayaran Diperbarui',
          message: `Manager telah mengunggah ulang bukti pembayaran untuk invoice ${currentPayment.invoice_number}. Mohon ditinjau ulang.`,
          type: 'WARNING',
          related_entity_id: paymentId,
          is_read: false,
        },
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Bukti pembayaran berhasil diperbarui. Status pembayaran kembali ke PENDING.',
      screenshot_path: publicUrl,
    })
  } catch (error: any) {
    console.error('❌ re-upload error:', error)
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}