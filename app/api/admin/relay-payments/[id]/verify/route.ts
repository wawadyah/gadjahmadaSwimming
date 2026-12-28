import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'

class AdminVerifyRelayPaymentError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

// PATCH /api/admin/relay-payments/[id]/verify
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = resolveRequestUser(req)
    if (!auth) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    if (auth.role !== 'ADMIN' && auth.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ message: 'Payload JSON tidak valid' }, { status: 400 })
    }

    const { action, rejection_reason } = body as {
      action?: unknown
      rejection_reason?: unknown
    }

    if (action !== 'APPROVE' && action !== 'REJECT') {
      return NextResponse.json(
        { message: 'action harus bernilai APPROVE atau REJECT' },
        { status: 400 }
      )
    }

    let cleanReason = ''
    if (action === 'REJECT') {
      if (typeof rejection_reason !== 'string' || !rejection_reason.trim()) {
        return NextResponse.json(
          { message: 'Alasan penolakan pembayaran wajib diisi' },
          { status: 400 }
        )
      }
      cleanReason = rejection_reason.trim()
    }

    const { id } = await params
    const now = new Date()

    const result = await prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM "RelayPayment" WHERE id = ${id}::uuid FOR UPDATE
      `
      if (locked.length === 0) {
        throw new AdminVerifyRelayPaymentError('Pembayaran estafet tidak ditemukan', 404)
      }

      const payment = await tx.relayPayment.findUnique({
        where: { id },
        include: {
          relay_team: {
            select: {
              id: true,
              team_name: true,
              team_status: true,
              coordinator_user_id: true,
            },
          },
        },
      })

      if (!payment) {
        throw new AdminVerifyRelayPaymentError('Pembayaran estafet tidak ditemukan', 404)
      }

      // Re-validate inside transaction after acquiring lock
      if (payment.status !== 'PENDING_VERIFICATION') {
        throw new AdminVerifyRelayPaymentError(
          `Pembayaran dengan status ${payment.status} tidak dapat diproses ulang`,
          409
        )
      }

      const isApprove = action === 'APPROVE'
      const nextStatus = isApprove ? 'PAID' : 'REJECTED'

      const updatedPayment = await tx.relayPayment.update({
        where: { id },
        data: {
          status: nextStatus,
          rejection_reason: isApprove ? null : cleanReason,
          verified_by: isApprove ? auth.id : null,
          verified_at: isApprove ? now : null,
        },
      })

      // Update ONLY RelayTeam.payment_status; team_status remains APPROVED_LOCKED
      const updatedTeam = await tx.relayTeam.update({
        where: { id: payment.relay_team_id },
        data: { payment_status: nextStatus },
        select: { id: true, team_status: true, payment_status: true },
      })

      await tx.notification.create({
        data: {
          recipient_id: payment.payer_user_id,
          sender_id: auth.id,
          title: isApprove
            ? `Pembayaran Tim ${payment.relay_team.team_name} Diverifikasi`
            : `Pembayaran Tim ${payment.relay_team.team_name} Ditolak`,
          message: isApprove
            ? `Pembayaran estafet (${payment.invoice_number}) untuk tim ${payment.relay_team.team_name} telah diverifikasi lunas.`
            : `Pembayaran estafet (${payment.invoice_number}) untuk tim ${payment.relay_team.team_name} ditolak: ${cleanReason}. Silakan unggah ulang bukti pembayaran.`,
          type: isApprove ? 'SUCCESS' : 'DANGER',
          related_entity_id: payment.id,
          is_read: false,
        },
      })

      return { payment: updatedPayment, team: updatedTeam }
    })

    return NextResponse.json({
      success: true,
      message:
        action === 'APPROVE'
          ? 'Pembayaran tim estafet berhasil diverifikasi lunas'
          : 'Pembayaran tim estafet ditolak',
      data: result,
    })
  } catch (error) {
    if (error instanceof AdminVerifyRelayPaymentError) {
      return NextResponse.json({ message: error.message }, { status: error.status })
    }
    console.error('PATCH /api/admin/relay-payments/[id]/verify error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
