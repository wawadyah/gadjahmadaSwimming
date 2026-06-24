import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// PATCH /api/documents/[id]/verify — Verifikasi dokumen (Admin only)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const role = req.headers.get('x-user-role')
    const adminId = req.headers.get('x-user-id')!

    if (role !== 'ADMIN') {
      return NextResponse.json({ message: 'Hanya Admin yang bisa verifikasi dokumen' }, { status: 403 })
    }

    const { status, rejection_reason } = await req.json()

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return NextResponse.json({ message: 'Status harus APPROVED atau REJECTED' }, { status: 400 })
    }

    if (status === 'REJECTED' && !rejection_reason) {
      return NextResponse.json({ message: 'rejection_reason wajib diisi jika ditolak' }, { status: 400 })
    }

    const doc = await prisma.athleteDocument.findUnique({ where: { id: (await params).id } })
    if (!doc) return NextResponse.json({ message: 'Dokumen tidak ditemukan' }, { status: 404 })

    const updated = await prisma.athleteDocument.update({
      where: { id: (await params).id },
      data: {
        status,
        rejection_reason: status === 'REJECTED' ? rejection_reason : null,
        verified_by: adminId,
        verified_at: new Date(),
      },
    })

    // Kirim notifikasi ke manager
    const athlete = await prisma.athlete.findUnique({ where: { id: doc.athlete_id } })
    if (athlete?.manager_id) {
      await prisma.notification.create({
        data: {
          recipient_id: athlete.manager_id,
          sender_id: adminId,
          title: `Dokumen ${status === 'APPROVED' ? 'Disetujui' : 'Ditolak'}`,
          message: status === 'APPROVED'
            ? `Dokumen ${doc.doc_type} untuk atlet berhasil diverifikasi.`
            : `Dokumen ${doc.doc_type} ditolak. Alasan: ${rejection_reason}`,
          type: status === 'VERIFIED' ? 'SUCCESS' : 'DANGER',
          related_entity_id: doc.id,
          is_read: false,
        },
      })
    }

    return NextResponse.json({ message: `Dokumen berhasil ${status === 'APPROVED' ? 'disetujui' : 'ditolak'}`, data: updated })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
