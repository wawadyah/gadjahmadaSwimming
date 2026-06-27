// app/api/registrations/summary/[athleteId]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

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

// ==================== GET ====================
// Ringkasan registrasi yang BELUM punya Payment untuk 1 atlet —
// dipakai ModalRiviewRegistration sebelum manager menekan "Bayar Pendaftaran".
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ athleteId: string }> }
) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    const { athleteId } = await params

    const athlete = await prisma.athlete.findUnique({
      where: { id: athleteId },
      select: { id: true, full_name: true, gender: true, manager_id: true },
    })
    if (!athlete) {
      return NextResponse.json({ message: 'Atlet tidak ditemukan' }, { status: 404 })
    }

    // Manager hanya boleh lihat ringkasan atletnya sendiri
    if (decoded.role === 'MANAGER' && athlete.manager_id !== decoded.id) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const registrations = await prisma.registration.findMany({
      where: {
        athlete_id: athleteId,
        payment: null, // hanya yang belum punya Payment sama sekali
      },
      include: {
        category: {
          select: { id: true, name: true, stroke: true, distance_meters: true },
        },
      },
      orderBy: { registered_at: 'asc' },
    })

    const totalAmount = registrations.reduce((sum, r) => sum + Number(r.fee_amount), 0)

    return NextResponse.json({
      success: true,
      athlete: {
        id: athlete.id,
        full_name: athlete.full_name,
        gender: athlete.gender,
      },
      registrations: registrations.map((r) => ({
        id: r.id,
        category_id: r.category_id,
        category_name: r.category.name,
        stroke: r.category.stroke,
        distance_meters: r.category.distance_meters,
        seed_time: r.seed_time,
        fee_amount: r.fee_amount,
      })),
      total_lomba: registrations.length,
      total_amount: totalAmount,
    })
  } catch (error: any) {
    console.error('❌ GET registrations/summary error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
