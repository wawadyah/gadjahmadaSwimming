import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { normalizeInstitution } from '@/lib/formatInstitution'

// GET /api/athletes/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const role = req.headers.get('x-user-role')
    const userId = req.headers.get('x-user-id')!

    const athlete = await prisma.athlete.findUnique({
      where: { id: (await params).id },
      include: {
        documents: true,
        registrations: {
          include: { category: true, payment: true },
        },
      },
    })

    if (!athlete) return NextResponse.json({ message: 'Atlet tidak ditemukan' }, { status: 404 })

    // Manager hanya bisa lihat atlet miliknya
    if (role === 'MANAGER' && athlete.manager_id !== userId) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json({ data: athlete })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// PUT /api/athletes/[id] — Update atlet (Manager only, hanya atlet miliknya)
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const role = req.headers.get('x-user-role')
    const userId = req.headers.get('x-user-id')!

    if (role !== 'MANAGER') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const athlete = await prisma.athlete.findUnique({ where: { id: (await params).id } })
    if (!athlete) return NextResponse.json({ message: 'Atlet tidak ditemukan' }, { status: 404 })
    if (athlete.manager_id !== userId) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { full_name, gender, birth_date, student_id, institution } = await req.json()
    const normalizedInstitution =
      institution !== undefined ? normalizeInstitution(institution) : undefined

    const updated = await prisma.athlete.update({
      where: { id: (await params).id },
      data: {
        ...(full_name && { full_name }),
        ...(gender && { gender }),
        ...(birth_date && { birth_date: new Date(birth_date) }),
        ...(student_id && { student_id }),
        ...(normalizedInstitution && { institution: normalizedInstitution }),
      },
    })

    return NextResponse.json({ message: 'Atlet berhasil diupdate', data: updated })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/athletes/[id] — Hapus atlet
// Admin bisa hapus atlet manapun
// Manager hanya bisa hapus atlet miliknya yang belum punya 2 registrasi
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const role = req.headers.get('x-user-role')
    const userId = req.headers.get('x-user-id')!

    if (role !== 'ADMIN' && role !== 'MANAGER') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const athlete = await prisma.athlete.findUnique({
      where: { id: (await params).id },
      include: { registrations: true },
    })

    if (!athlete) return NextResponse.json({ message: 'Atlet tidak ditemukan' }, { status: 404 })

    if (role === 'MANAGER') {
      if (athlete.manager_id !== userId) {
        return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
      }
      // Validasi: atlet tidak boleh sudah daftar 2 nomor lomba
      if (athlete.registrations.length >= 2) {
        return NextResponse.json(
          { message: 'Atlet tidak bisa dihapus karena sudah mendaftar 2 nomor lomba' },
          { status: 400 }
        )
      }
    }

    await prisma.athlete.delete({ where: { id: (await params).id } })

    return NextResponse.json({ message: 'Atlet berhasil dihapus' })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/athletes/[id] — Verifikasi atlet (Admin only)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const role = req.headers.get('x-user-role')
    const adminId = req.headers.get('x-user-id')!

    if (role !== 'ADMIN') {
      return NextResponse.json({ message: 'Hanya Admin yang bisa verifikasi atlet' }, { status: 403 })
    }

    const { status, rejection_reason } = await req.json()

    if (!['VERIFIED', 'REJECTED'].includes(status)) {
      return NextResponse.json({ message: 'Status harus VERIFIED atau REJECTED' }, { status: 400 })
    }

    if (status === 'REJECTED' && !rejection_reason) {
      return NextResponse.json({ message: 'rejection_reason wajib diisi jika ditolak' }, { status: 400 })
    }

    const updated = await prisma.athlete.update({
      where: { id: (await params).id },
      data: {
        status,
        rejection_reason: status === 'REJECTED' ? rejection_reason : null,
        verified_by: adminId,
        verified_at: new Date(),
      },
    })

    return NextResponse.json({ message: `Atlet berhasil ${status === 'VERIFIED' ? 'diverifikasi' : 'ditolak'}`, data: updated })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
