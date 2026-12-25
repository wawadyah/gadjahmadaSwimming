import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

function getDecoded(req: NextRequest): { id: string; role: string } | null {
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : req.cookies.get('auth_token')?.value || ''
  if (!token) return null
  try {
    return jwt.verify(token, SECRET) as { id: string; role: string }
  } catch {
    return null
  }
}

export async function GET(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    const items = await prisma.eventNumber.findMany({
      orderBy: { event_number: 'asc' },
      include: {
        _count: { select: { categories: true } },
      },
    })

    return NextResponse.json({ success: true, data: items })
  } catch (error: unknown) {
    console.error('❌ GET master-nomor-lomba error:', error)
    const message = error instanceof Error ? error.message : 'Gagal memuat master nomor lomba'
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { event_number, name, stroke, distance_meters, gender } = await req.json()
    const num = Number(event_number)
    const dist = Number(distance_meters)
    if (!Number.isInteger(num) || num <= 0 || !name?.trim() || !stroke?.trim() || !Number.isInteger(dist) || dist <= 0) {
      return NextResponse.json({ message: 'event_number, name, stroke, dan distance_meters wajib valid' }, { status: 400 })
    }

    const existing = await prisma.eventNumber.findUnique({ where: { event_number: num } })
    if (existing) {
      return NextResponse.json({ message: `Nomor lomba ${num} sudah terdaftar` }, { status: 409 })
    }

    const created = await prisma.eventNumber.create({
      data: {
        event_number: num,
        name: name.trim(),
        stroke: stroke.trim(),
        distance_meters: dist,
        gender: gender || 'MALE',
      },
    })

    return NextResponse.json({ success: true, data: created }, { status: 201 })
  } catch (error: unknown) {
    console.error('❌ POST master-nomor-lomba error:', error)
    const message = error instanceof Error ? error.message : 'Gagal menambah master nomor lomba'
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id, event_number, name, stroke, distance_meters, gender } = await req.json()
    if (!id) return NextResponse.json({ message: 'id wajib diisi' }, { status: 400 })

    const num = event_number !== undefined ? Number(event_number) : undefined
    if (num !== undefined && (!Number.isInteger(num) || num <= 0)) {
      return NextResponse.json({ message: 'event_number harus bilangan bulat positif' }, { status: 400 })
    }

    if (num !== undefined) {
      const conflict = await prisma.eventNumber.findFirst({
        where: { event_number: num, NOT: { id } },
      })
      if (conflict) {
        return NextResponse.json({ message: `Nomor lomba ${num} sudah digunakan` }, { status: 409 })
      }
    }

    const updated = await prisma.eventNumber.update({
      where: { id },
      data: {
        ...(num !== undefined && { event_number: num }),
        ...(name?.trim() && { name: name.trim() }),
        ...(stroke?.trim() && { stroke: stroke.trim() }),
        ...(distance_meters !== undefined && { distance_meters: Number(distance_meters) }),
        ...(gender && { gender }),
      },
    })

    return NextResponse.json({ success: true, data: updated })
  } catch (error: unknown) {
    console.error('❌ PUT master-nomor-lomba error:', error)
    const message = error instanceof Error ? error.message : 'Gagal memperbarui master nomor lomba'
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ message: 'id wajib diisi' }, { status: 400 })

    const refCount = await prisma.swimmingCategory.count({ where: { event_number_id: id } })
    if (refCount > 0) {
      return NextResponse.json(
        { message: `Tidak dapat dihapus: masih digunakan oleh ${refCount} kategori lomba` },
        { status: 400 }
      )
    }

    await prisma.eventNumber.delete({ where: { id } })
    return NextResponse.json({ success: true, message: 'Master nomor lomba berhasil dihapus' })
  } catch (error: unknown) {
    console.error('❌ DELETE master-nomor-lomba error:', error)
    const message = error instanceof Error ? error.message : 'Gagal menghapus master nomor lomba'
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}
