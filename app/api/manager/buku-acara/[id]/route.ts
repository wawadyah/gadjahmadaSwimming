// app/api/manager/buku-acara/[id]/route.ts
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

// GET /api/manager/buku-acara/[id]
// Detail heat + results per kategori — hanya bisa diakses jika sudah di-approve admin
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    if (!['MANAGER', 'ADMIN', 'SUPER_ADMIN'].includes(decoded.role)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id: categoryId } = await params

    // Guard: pastikan kategori ini sudah di-approve admin
    const book = await prisma.eventBook.findFirst({
      where: {
        category_id: categoryId,
        type: 'PROGRAM_BOOK',
        is_curated: true,
        is_visible_to_manager: true,
      },
    })
    if (!book) {
      return NextResponse.json(
        { message: 'Buku acara untuk kategori ini belum tersedia.' },
        { status: 403 }
      )
    }

    const targetCat = await prisma.swimmingCategory.findUnique({
      where: { id: categoryId },
      select: { id: true, event_number_id: true, distance_meters: true, stroke: true, gender: true },
    })
    const siblingCats = targetCat
      ? await prisma.swimmingCategory.findMany({
          where: targetCat.event_number_id
            ? { event_number_id: targetCat.event_number_id }
            : { distance_meters: targetCat.distance_meters, stroke: targetCat.stroke, gender: targetCat.gender },
          select: { id: true },
        })
      : []
    const relatedIds = siblingCats.length > 0 ? siblingCats.map((c) => c.id) : [categoryId]

    const heats = await prisma.raceHeat.findMany({
      where: { category_id: { in: relatedIds } },
      orderBy: { heat_number: 'asc' },
      include: {
        results: {
          orderBy: { lane_number: 'asc' },
          include: {
            registration: {
              select: {
                bib_number: true,
                seed_time: true,
                athlete: {
                  select: {
                    full_name: true,
                    student_id: true,
                    institution: true,
                    institution_type: true,
                    age: true,
                    gender: true,
                  },
                },
              },
            },
          },
        },
      },
    })

    const mappedHeats = heats.map((heat) => ({
      id: heat.id,
      heat_number: heat.heat_number,
      status: heat.status,
      results: heat.results.map((r) => ({
        lane_number: r.lane_number,
        athlete_name: r.registration.athlete.full_name,
        institution: r.registration.athlete.institution,
        institution_type: r.registration.athlete.institution_type,
        student_id: r.registration.athlete.student_id,
        age: r.registration.athlete.age,
        gender: r.registration.athlete.gender,
        bib_number: r.registration.bib_number,
        seed_time: r.registration.seed_time,
      })),
    }))

    return NextResponse.json({ success: true, data: mappedHeats })
  } catch (error: any) {
    console.error('❌ GET manager/buku-acara detail error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}