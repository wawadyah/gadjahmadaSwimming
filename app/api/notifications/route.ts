import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/notifications — Notifikasi milik user yang login
export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('x-user-id')!

    const notifications = await prisma.notification.findMany({
      where: { recipient_id: userId },
      orderBy: { sent_at: 'desc' },
    })

    const unreadCount = notifications.filter(n => !n.is_read).length

    return NextResponse.json({ data: notifications, unread_count: unreadCount })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/notifications — Tandai semua notifikasi sebagai sudah dibaca
export async function PATCH(req: NextRequest) {
  try {
    const userId = req.headers.get('x-user-id')!

    await prisma.notification.updateMany({
      where: { recipient_id: userId, is_read: false },
      data: { is_read: true },
    })

    return NextResponse.json({ message: 'Semua notifikasi telah ditandai dibaca' })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
