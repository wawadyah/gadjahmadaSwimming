import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@/prisma/generated'
import { resolveRequestUser } from '@/lib/athleteAuth'
import { checkRegistrationOpen } from '@/lib/registrationWindow'
import {
  generateRelayInvoiceNumber,
  resolveRelayEventFee,
  validatePaymentProofUrl,
} from '@/lib/relayPayment'

class RelayPaymentError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

// GET /api/relay-teams/[id]/payment
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = resolveRequestUser(req)
    if (!auth) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const team = await prisma.relayTeam.findUnique({
      where: { id },
      select: {
        id: true,
        team_name: true,
        coordinator_user_id: true,
        team_status: true,
        payment_status: true,
        event_number_id: true,
        payment: true,
      },
    })

    if (!team) {
      return NextResponse.json({ message: 'Tim estafet tidak ditemukan' }, { status: 404 })
    }

    const isAdmin = auth.role === 'ADMIN' || auth.role === 'SUPER_ADMIN'
    if (!isAdmin && team.coordinator_user_id !== auth.id) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const officialFee = await prisma.$transaction((tx) =>
      resolveRelayEventFee(tx, team.event_number_id)
    )

    return NextResponse.json({
      success: true,
      data: {
        team_id: team.id,
        team_name: team.team_name,
        team_status: team.team_status,
        payment_status: team.payment_status,
        official_fee: officialFee,
        payment: team.payment,
      },
    })
  } catch (error) {
    console.error('GET /api/relay-teams/[id]/payment error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/relay-teams/[id]/payment
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = resolveRequestUser(req)
    if (!auth) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ message: 'Payload JSON tidak valid' }, { status: 400 })
    }

    const { screenshot_path } = body as { screenshot_path?: unknown }
    const urlCheck = validatePaymentProofUrl(screenshot_path)
    if (!urlCheck.valid || !urlCheck.url) {
      return NextResponse.json(
        { message: urlCheck.message || 'Bukti pembayaran tidak valid' },
        { status: 400 }
      )
    }

    const { id } = await params
    const now = new Date()

    const result = await prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM "RelayTeam" WHERE id = ${id}::uuid FOR UPDATE
      `
      if (locked.length === 0) {
        throw new RelayPaymentError('Tim estafet tidak ditemukan', 404)
      }

      const team = await tx.relayTeam.findUnique({
        where: { id },
        select: {
          id: true,
          coordinator_user_id: true,
          team_status: true,
          payment_status: true,
          event_number_id: true,
        },
      })

      if (!team) {
        throw new RelayPaymentError('Tim estafet tidak ditemukan', 404)
      }

      if (team.coordinator_user_id !== auth.id) {
        throw new RelayPaymentError(
          'Hanya koordinator tim yang dapat mengajukan pembayaran estafet',
          403
        )
      }

      if (team.team_status !== 'APPROVED_LOCKED') {
        throw new RelayPaymentError(
          'Pembayaran hanya dapat dilakukan setelah tim dikirim dan dikunci (APPROVED_LOCKED)',
          409
        )
      }

      if (team.payment_status !== 'UNPAID' && team.payment_status !== 'REJECTED') {
        throw new RelayPaymentError(
          `Pembayaran tidak dapat diajukan pada status ${team.payment_status}`,
          409
        )
      }

      if (team.payment_status === 'UNPAID') {
        const regWindow = await checkRegistrationOpen()
        if (!regWindow.open) {
          throw new RelayPaymentError(
            regWindow.message || 'Pendaftaran telah ditutup oleh panitia.',
            403
          )
        }
      }

      // Server-side authoritative fee from SwimmingCategory
      const serverAmount = await resolveRelayEventFee(tx, team.event_number_id)

      let savedPayment = null
      for (let attempt = 0; attempt < 5; attempt++) {
        const invoiceNumber = generateRelayInvoiceNumber(now)
        try {
          savedPayment = await tx.relayPayment.upsert({
            where: { relay_team_id: id },
            update: {
              payer_user_id: auth.id,
              invoice_number: invoiceNumber,
              amount: serverAmount,
              screenshot_path: urlCheck.url!,
              status: 'PENDING_VERIFICATION',
              rejection_reason: null,
              verified_by: null,
              verified_at: null,
              submitted_at: now,
            },
            create: {
              relay_team_id: id,
              payer_user_id: auth.id,
              invoice_number: invoiceNumber,
              amount: serverAmount,
              screenshot_path: urlCheck.url!,
              status: 'PENDING_VERIFICATION',
              submitted_at: now,
            },
          })
          break
        } catch (err) {
          if (
            err instanceof Prisma.PrismaClientKnownRequestError &&
            err.code === 'P2002' &&
            attempt < 4
          ) {
            continue
          }
          throw err
        }
      }

      if (!savedPayment) {
        throw new RelayPaymentError('Gagal membuat nomor invoice unik', 500)
      }

      const updatedTeam = await tx.relayTeam.update({
        where: { id },
        data: { payment_status: 'PENDING_VERIFICATION' },
        select: { id: true, team_status: true, payment_status: true },
      })

      return { payment: savedPayment, team: updatedTeam }
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Bukti pembayaran tim estafet berhasil dikirim untuk verifikasi admin',
        data: result,
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof RelayPaymentError) {
      return NextResponse.json({ message: error.message }, { status: error.status })
    }
    console.error('POST /api/relay-teams/[id]/payment error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
