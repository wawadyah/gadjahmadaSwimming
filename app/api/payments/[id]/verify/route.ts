import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'

// PATCH /api/payments/[id]/verify — Verifikasi pembayaran (Admin only)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = resolveRequestUser(req)
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    if (auth.role !== 'ADMIN' && auth.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Hanya Admin yang bisa verifikasi pembayaran' }, { status: 403 })
    }
    const adminId = auth.id

    const { status, rejection_reason } = await req.json()

    if (!['VERIFIED', 'REJECTED'].includes(status)) {
      return NextResponse.json({ message: 'Status harus VERIFIED atau REJECTED' }, { status: 400 })
    }

    if (status === 'REJECTED' && !rejection_reason) {
      return NextResponse.json({ message: 'rejection_reason wajib diisi jika ditolak' }, { status: 400 })
    }

    const payment = await prisma.payment.findUnique({
      where: { id: (await params).id },
      include: { registration: true },
    })

    if (!payment) return NextResponse.json({ message: 'Pembayaran tidak ditemukan' }, { status: 404 })

    const updated = await prisma.payment.update({
      where: { id: (await params).id },
      data: {
        status,
        rejection_reason: status === 'REJECTED' ? rejection_reason : null,
        verified_by: adminId,
        verified_at: new Date(),
      },
    })

    // Update status registrasi jika pembayaran diverifikasi
    if (status === 'VERIFIED') {
      await prisma.registration.update({
        where: { id: payment.registration_id },
        data: { status: 'APPROVED' },
      })
    }

    // Kirim notifikasi ke manager
    await prisma.notification.create({
      data: {
        recipient_id: payment.manager_id,
        sender_id: adminId,
        title: `Pembayaran ${status === 'VERIFIED' ? 'Diverifikasi' : 'Ditolak'}`,
        message: status === 'VERIFIED'
          ? 'Pembayaran kamu telah diverifikasi. Registrasi atlet sudah dikonfirmasi.'
          : `Pembayaran ditolak. Alasan: ${rejection_reason}`,
        type: status === 'VERIFIED' ? 'SUCCESS' : 'DANGER',
        related_entity_id: payment.id,
        is_read: false,
      },
    })

    return NextResponse.json({
      message: `Pembayaran berhasil ${status === 'VERIFIED' ? 'diverifikasi' : 'ditolak'}`,
      data: updated,
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
