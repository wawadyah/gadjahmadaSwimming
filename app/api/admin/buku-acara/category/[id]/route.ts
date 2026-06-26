// app/api/admin/buku-acara/category/[id]/route.ts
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
// Detail heat (beserta lane/peserta) + seluruh registrasi untuk 1 kategori.
// Dipakai oleh ModalApprovalBukuAcara (tab "Heat & Lintasan" dan "Semua Peserta")
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id: categoryId } = await params

    const category = await prisma.swimmingCategory.findUnique({
      where: { id: categoryId },
    })
    if (!category) {
      return NextResponse.json({ message: 'Kategori tidak ditemukan' }, { status: 404 })
    }

    // ---------- Heat & hasil/lane ----------
    const heats = await prisma.raceHeat.findMany({
      where: { category_id: categoryId },
      orderBy: { heat_number: 'asc' },
      include: {
        assigned_referee: {
          select: { id: true, name: true },
        },
        results: {
          orderBy: { lane_number: 'asc' },
          include: {
            registration: {
              include: {
                athlete: {
                  select: {
                    id: true,
                    full_name: true,
                    institution: true,
                    gender: true,
                    age: true,
                    student_id: true,
                  },
                },
              },
            },
          },
        },
      },
    })

    const formattedHeats = heats.map((heat) => ({
      id: heat.id,
      heat_number: heat.heat_number,
      status: heat.status,
      scheduled_at: heat.scheduled_at,
      assigned_referee: heat.assigned_referee
        ? { id: heat.assigned_referee.id, name: heat.assigned_referee.name }
        : null,
      results: heat.results.map((r) => ({
        id: r.id,
        lane_number: r.lane_number,
        athlete_name: r.registration.athlete.full_name,
        athlete_id: r.registration.athlete.id,
        institution: r.registration.athlete.institution,
        gender: r.registration.athlete.gender,
        age: r.registration.athlete.age,
        student_id: r.registration.athlete.student_id,
        bib_number: r.registration.bib_number,
        seed_time: r.registration.seed_time,
        finish_time: r.finish_time,
        finish_position: r.finish_position,
        is_disqualified: r.is_disqualified,
      })),
    }))

    // ---------- Semua peserta terdaftar di kategori ini ----------
    const registrations = await prisma.registration.findMany({
      where: {
        category_id: categoryId,
        status: { in: ['PENDING', 'APPROVED'] },
      },
      include: {
        athlete: {
          select: {
            id: true,
            full_name: true,
            institution: true,
            gender: true,
            age: true,
            student_id: true,
          },
        },
      },
      orderBy: { registered_at: 'asc' },
    })

    const formattedRegistrations = registrations.map((reg) => ({
      id: reg.id,
      bib_number: reg.bib_number,
      athlete_name: reg.athlete.full_name,
      athlete_id: reg.athlete.id,
      institution: reg.athlete.institution,
      gender: reg.athlete.gender,
      age: reg.athlete.age,
      student_id: reg.athlete.student_id,
    }))

    return NextResponse.json({
      success: true,
      data: formattedHeats,
      registrations: formattedRegistrations,
      totalRegistrations: formattedRegistrations.length,
    })
  } catch (error: any) {
    console.error('❌ GET buku-acara category detail error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
