import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

function extractToken(req: NextRequest): string {
  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) return authHeader.split(' ')[1]
  return req.cookies.get('auth_token')?.value || ''
}

// GET /api/admin/buku-acara — daftar kategori dengan pagination 5 per halaman
export async function GET(req: NextRequest) {
  try {
    const token = extractToken(req)
    if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    try { jwt.verify(token, SECRET) }
    catch { return NextResponse.json({ message: 'Invalid token' }, { status: 401 }) }

    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = 5  // ← fixed 5 per halaman
    const skip = (page - 1) * limit

    const [categories, totalItems] = await Promise.all([
      prisma.swimmingCategory.findMany({
        include: {
          _count: {
            select: {
              registrations: true,
              race_heats: true,
            },
          },
        },
        orderBy: [{ gender: 'asc' }, { distance_meters: 'asc' }],
        skip,
        take: limit,
      }),
      prisma.swimmingCategory.count(),
    ])

    return NextResponse.json({
      success: true,
      data: categories,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
      },
    })
  } catch (error: any) {
    console.error('❌ GET buku acara error:', error)
    return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  }
}
