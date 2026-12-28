import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Prisma, RelayPaymentStatus } from '@/prisma/generated'
import { resolveRequestUser } from '@/lib/athleteAuth'

const ALLOWED_PAYMENT_STATUSES: ReadonlySet<string> = new Set([
  'UNPAID',
  'PENDING_VERIFICATION',
  'PAID',
  'REJECTED',
])

// GET /api/admin/relay-payments
export async function GET(req: NextRequest) {
  try {
    const auth = resolveRequestUser(req)
    if (!auth) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    if (auth.role !== 'ADMIN' && auth.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const statusParam = req.nextUrl.searchParams.get('status')?.trim().toUpperCase()
    const searchParam = req.nextUrl.searchParams.get('search')?.trim()

    const where: Prisma.RelayPaymentWhereInput = {}
    if (
      statusParam &&
      statusParam !== 'ALL' &&
      ALLOWED_PAYMENT_STATUSES.has(statusParam)
    ) {
      where.status = statusParam as RelayPaymentStatus
    }
    if (searchParam) {
      where.OR = [
        { invoice_number: { contains: searchParam, mode: 'insensitive' } },
        {
          relay_team: {
            team_name: { contains: searchParam, mode: 'insensitive' },
          },
        },
        {
          relay_team: {
            invite_code: { contains: searchParam, mode: 'insensitive' },
          },
        },
      ]
    }

    const [payments, pendingCount, paidCount, rejectedCount, totalCount] =
      await Promise.all([
        prisma.relayPayment.findMany({
          where,
          include: {
            payer: { select: { id: true, name: true, email: true } },
            verifier: { select: { id: true, name: true } },
            relay_team: {
              select: {
                id: true,
                team_name: true,
                invite_code: true,
                team_status: true,
                payment_status: true,
                participation_type: true,
                event_number: {
                  select: { event_number: true, name: true },
                },
              },
            },
          },
          orderBy: { submitted_at: 'desc' },
        }),
        prisma.relayPayment.count({ where: { status: 'PENDING_VERIFICATION' } }),
        prisma.relayPayment.count({ where: { status: 'PAID' } }),
        prisma.relayPayment.count({ where: { status: 'REJECTED' } }),
        prisma.relayPayment.count(),
      ])

    return NextResponse.json({
      success: true,
      data: payments,
      counts: {
        pending_verification: pendingCount,
        paid: paidCount,
        rejected: rejectedCount,
        total: totalCount,
      },
    })
  } catch (error) {
    console.error('GET /api/admin/relay-payments error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
