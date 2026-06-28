// app/api/notifications/route.ts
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

// GET /api/notifications — notifikasi milik user yang login
export async function GET(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    const notifications = await prisma.notification.findMany({
      where: { recipient_id: decoded.id },
      orderBy: { sent_at: 'desc' },
      take: 50,
      include: {
        sender: {
          select: { name: true, username: true, role: true },
        },
      },
    })

    const unread_count = notifications.filter(n => !n.is_read).length

    return NextResponse.json({
      success: true,
      data: notifications.map(n => ({
        id:               n.id,
        title:            n.title,
        message:          n.message,
        type:             n.type,
        is_read:          n.is_read,
        related_entity_id: n.related_entity_id,
        sent_at:          n.sent_at,
        sender_name:      n.sender?.name ?? null,
      })),
      unread_count,
    })
  } catch (error: any) {
    console.error('❌ GET notifications error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/notifications — tandai semua sebagai sudah dibaca
export async function PATCH(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    await prisma.notification.updateMany({
      where: { recipient_id: decoded.id, is_read: false },
      data:  { is_read: true },
    })

    return NextResponse.json({ success: true, message: 'Semua notifikasi telah ditandai dibaca' })
  } catch (error: any) {
    console.error('❌ PATCH notifications error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/notifications — kirim notifikasi (internal, dipanggil dari route lain)
// Dipakai oleh: route verifikasi atlet, route tolak dokumen, dll.
export async function POST(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    // Hanya ADMIN & SUPER_ADMIN yang bisa kirim notifikasi manual
    if (!['ADMIN', 'SUPER_ADMIN'].includes(decoded.role)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { recipient_id, title, message, type, related_entity_id } = await req.json()

    if (!recipient_id || !title || !message || !type) {
      return NextResponse.json(
        { message: 'recipient_id, title, message, dan type wajib diisi' },
        { status: 400 }
      )
    }

    const notif = await prisma.notification.create({
      data: {
        recipient_id,
        sender_id:         decoded.id,
        title,
        message,
        type,
        related_entity_id: related_entity_id ?? null,
        is_read:           false,
      },
    })

    return NextResponse.json({ success: true, data: notif }, { status: 201 })
  } catch (error: any) {
    console.error('❌ POST notifications error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}