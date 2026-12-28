export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'
import { getJwtSecret } from '@/lib/jwt'


function getDecoded(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : req.cookies.get('auth_token')?.value || ''
  if (!token) return null
  try { return jwt.verify(token, getJwtSecret()) as { id: string; role: string } }
  catch { return null }
}

// GET /api/event-config — semua role bisa akses (untuk countdown)
export async function GET() {
  try {
    let config = await prisma.eventConfig.findFirst()

    // Jika belum ada config, buat default
    if (!config) {
      config = await prisma.eventConfig.create({
        data: {
          event_name: 'Kompetisi Renang UKM',
          registration_open: new Date(),
          registration_close: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          event_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          location: 'Kolam Renang Universitas',
          is_registration_open: false,
        },
      })
    }

    return NextResponse.json({ success: true, data: config })
  } catch (error: unknown) {
    console.error('GET event-config error:', error)
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT /api/event-config — hanya admin & super admin
export async function PUT(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (!['ADMIN', 'SUPER_ADMIN'].includes(decoded.role)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const {
      event_name,
      registration_open,
      registration_close,
      event_date,
      location,
      is_registration_open,
    } = body

    if (!registration_close) {
      return NextResponse.json(
        { message: 'registration_close wajib diisi' },
        { status: 400 }
      )
    }

    // Upsert — update jika ada, create jika belum ada
    const existing = await prisma.eventConfig.findFirst()

    const data = {
      event_name: event_name || 'Kompetisi Renang UKM',
      registration_open: registration_open ? new Date(registration_open) : new Date(),
      registration_close: new Date(registration_close),
      event_date: event_date ? new Date(event_date) : new Date(),
      location: location || '',
      is_registration_open: is_registration_open ?? true,
    }

    const config = existing
      ? await prisma.eventConfig.update({ where: { id: existing.id }, data })
      : await prisma.eventConfig.create({ data })

    return NextResponse.json({
      success: true,
      message: 'Konfigurasi event berhasil disimpan',
      data: config,
    })
  } catch (error: unknown) {
    console.error('PUT event-config error:', error)
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
