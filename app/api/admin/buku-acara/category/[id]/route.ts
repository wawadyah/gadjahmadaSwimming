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
// Detail heat + results untuk satu kategori (dipakai di ModalApprovalBukuAcara)
// Juga mengembalikan semua registrations (tab "Semua Peserta")
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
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

    // Cari SEMUA category ID yang memiliki distance, stroke, dan gender yang sama
    const relatedCategories = await prisma.swimmingCategory.findMany({
      where: {
        distance_meters: category.distance_meters,
        stroke: category.stroke,
        gender: category.gender,
      },
      select: { id: true }
    })
    const relatedCategoryIds = relatedCategories.map(c => c.id)

    // ── Fetch heats + results ──────────────────────────────────────────────
    // Heats terikat pada primaryCategoryId (karena logika generate terbaru)
    // Untuk amannya, kita fetch heat dari semua relatedCategoryIds jika sewaktu-waktu logic berubah
    const heats = await prisma.raceHeat.findMany({
      where: { category_id: { in: relatedCategoryIds } },
      orderBy: { heat_number: 'asc' },
      include: {
        assigned_referee: { select: { id: true, name: true } },
        results: {
          orderBy: { lane_number: 'asc' },
          include: {
            registration: {
              select: {
                bib_number: true,
                seed_time: true,
                athlete: {
                  select: {
                    id: true,
                    full_name: true,
                    student_id: true,
                    institution: true,
                    institution_type: true, // ← 'SMA' | 'Perguruan Tinggi'
                    age: true,
                    gender: true,
                  },
                },
              },
            },
            recorder: { select: { id: true, name: true } },
          },
        },
      },
    })

    const mappedHeats = heats.map((heat) => ({
      id: heat.id,
      heat_number: heat.heat_number,
      status: heat.status,
      scheduled_at: heat.scheduled_at,
      assigned_referee: heat.assigned_referee,
      results: heat.results.map((r) => ({
        id: r.id,
        lane_number: r.lane_number,
        athlete_name: r.registration.athlete.full_name,
        athlete_id: r.registration.athlete.id,
        institution: r.registration.athlete.institution,
        institution_type: r.registration.athlete.institution_type,
        gender: r.registration.athlete.gender,
        age: r.registration.athlete.age,
        student_id: r.registration.athlete.student_id,
        bib_number: r.registration.bib_number,
        seed_time: r.registration.seed_time,
        finish_time: r.finish_time,
        finish_position: r.finish_position,
        is_disqualified: r.is_disqualified,
        disqualification_reason: r.disqualification_reason,
      })),
    }))

    // ── Fetch semua registrasi (tab "Semua Peserta") ───────────────────────
    const registrations = await prisma.registration.findMany({
      where: {
        category_id: { in: relatedCategoryIds },
        status: { in: ['PENDING', 'APPROVED'] },
      },
      orderBy: { registered_at: 'asc' },
      include: {
        athlete: {
          select: {
            id: true,
            full_name: true,
            student_id: true,
            institution: true,
            institution_type: true,
            age: true,
            gender: true,
          },
        },
      },
    })

    const mappedRegistrations = registrations.map((reg) => ({
      id: reg.id,
      bib_number: reg.bib_number,
      athlete_name: reg.athlete.full_name,
      athlete_id: reg.athlete.id,
      institution: reg.athlete.institution,
      institution_type: reg.athlete.institution_type,
      gender: reg.athlete.gender,
      age: reg.athlete.age,
      student_id: reg.athlete.student_id,
    }))

    return NextResponse.json({
      success: true,
      data: mappedHeats,
      registrations: mappedRegistrations,
      totalRegistrations: mappedRegistrations.length,
    })
  } catch (error: any) {
    console.error('❌ GET buku-acara category detail error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}