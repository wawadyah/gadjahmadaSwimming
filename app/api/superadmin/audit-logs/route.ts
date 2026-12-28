export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'

export async function GET(req: NextRequest) {
  const user = resolveRequestUser(req)
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }
  if (user.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ message: 'Forbidden: SUPER_ADMIN only' }, { status: 403 })
  }

  try {
    const limitParam = Number(req.nextUrl.searchParams.get('limit') || '50')
    const limit = Math.min(Math.max(1, Number.isFinite(limitParam) ? limitParam : 50), 200)
    const actionType = req.nextUrl.searchParams.get('action_type')?.trim() || undefined

    const logs = await prisma.resultAuditLog.findMany({
      where: actionType ? { action_type: actionType } : undefined,
      orderBy: { created_at: 'desc' },
      take: limit,
    })

    return NextResponse.json({ success: true, data: logs })
  } catch (err) {
    console.error('GET /api/superadmin/audit-logs error:', err)
    return NextResponse.json({ message: 'Gagal memuat audit log.' }, { status: 500 })
  }
}
