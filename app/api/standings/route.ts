export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { resolveRequestUser } from '@/lib/athleteAuth'
import { getOperationalStandings } from '@/lib/standingsService'

export async function GET(req: NextRequest) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const allowedRoles = new Set(['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'REFEREE'])
    if (!allowedRoles.has(user.role)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const refresh = req.nextUrl.searchParams.get('refresh') === '1'
    const canBypassCache = refresh && (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN')

    const data = await getOperationalStandings({ bypassCache: canBypassCache })

    return NextResponse.json({
      success: true,
      data,
    })
  } catch (error: unknown) {
    console.error('GET /api/standings error:', error)
    return NextResponse.json(
      { success: false, message: 'Gagal memuat klasemen medali.' },
      { status: 500 }
    )
  }
}
