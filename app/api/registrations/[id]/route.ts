import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  canManageAthlete,
  getAthleteAccess,
  resolveRequestUser,
} from '@/lib/athleteAuth'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = resolveRequestUser(request)
    if (!auth) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { id: registrationId } = await params
    if (!registrationId) {
      return NextResponse.json(
        { message: 'ID Pendaftaran tidak ditemukan' },
        { status: 400 }
      )
    }

    const existingRegistration = await prisma.registration.findUnique({
      where: { id: registrationId },
      select: { id: true, athlete_id: true },
    })

    if (!existingRegistration) {
      return NextResponse.json(
        { message: 'Data pendaftaran tidak ditemukan di server' },
        { status: 404 }
      )
    }

    const isAdmin = auth.role === 'ADMIN' || auth.role === 'SUPER_ADMIN'
    if (!isAdmin) {
      if (auth.role !== 'MANAGER') {
        return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
      }
      const { access } = await getAthleteAccess(
        existingRegistration.athlete_id,
        auth.id
      )
      if (!canManageAthlete(access)) {
        return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
      }
    }

    await prisma.registration.delete({
      where: { id: registrationId },
    })

    return NextResponse.json(
      { message: 'Nomor lomba berhasil dihapus dari keranjang' },
      { status: 200 }
    )
  } catch (error: unknown) {
    console.error('Error saat menghapus registrasi:', error)
    const message =
      error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { message: 'Terjadi kesalahan internal server', error: message },
      { status: 500 }
    )
  }
}
