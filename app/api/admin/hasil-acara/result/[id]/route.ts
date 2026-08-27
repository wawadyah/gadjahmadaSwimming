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

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id: resultId } = await params
    const { finish_time, is_disqualified, is_sparing, is_dns } = await req.json()

    const result = await prisma.raceResult.findUnique({ where: { id: resultId } })
    if (!result) {
      return NextResponse.json({ message: 'Hasil lomba tidak ditemukan' }, { status: 404 })
    }

    // Jika original_time belum ada, simpan finish_time yang lama
    const originalTime = result.original_time ?? result.finish_time

    const dataToUpdate: any = {}
    if (finish_time !== undefined) {
      dataToUpdate.finish_time = finish_time
      dataToUpdate.original_time = originalTime
    }
    if (is_disqualified !== undefined) {
      dataToUpdate.is_disqualified = is_disqualified
    }
    if (is_sparing !== undefined) {
      dataToUpdate.is_sparing = is_sparing
    }
    if (is_dns !== undefined) {
      dataToUpdate.is_dns = is_dns
    }

    const updated = await prisma.raceResult.update({
      where: { id: resultId },
      data: dataToUpdate
    })

    return NextResponse.json({
      success: true,
      message: 'Waktu hasil berhasil direvisi',
      data: updated
    })
  } catch (error: any) {
    console.error('❌ PATCH admin/hasil-acara/result/[id] error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
