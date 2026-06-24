import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/athletes/[id]/documents
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const role = req.headers.get('x-user-role')
    const userId = req.headers.get('x-user-id')!

    const athlete = await prisma.athlete.findUnique({ where: { id: (await params).id } })
    if (!athlete) return NextResponse.json({ message: 'Atlet tidak ditemukan' }, { status: 404 })

    if (role === 'MANAGER' && athlete.manager_id !== userId) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const documents = await prisma.athleteDocument.findMany({
      where: { athlete_id: (await params).id },
      orderBy: { uploaded_at: 'desc' },
    })

    return NextResponse.json({ data: documents })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/athletes/[id]/documents — Upload dokumen (Manager only)
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const role = req.headers.get('x-user-role')
    const userId = req.headers.get('x-user-id')!

    if (role !== 'MANAGER') {
      return NextResponse.json({ message: 'Hanya Manager yang bisa upload dokumen' }, { status: 403 })
    }

    const athlete = await prisma.athlete.findUnique({ where: { id: (await params).id } })
    if (!athlete) return NextResponse.json({ message: 'Atlet tidak ditemukan' }, { status: 404 })
    if (athlete.manager_id !== userId) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { doc_type, file_path, file_name } = await req.json()

    if (!doc_type || !file_path || !file_name) {
      return NextResponse.json(
        { message: 'doc_type, file_path, dan file_name wajib diisi' },
        { status: 400 }
      )
    }

    const doc = await prisma.athleteDocument.create({
      data: {
        athlete_id: (await params).id,
        doc_type,
        file_path,
        file_name,
        status: 'PENDING',
      },
    })

    return NextResponse.json({ message: 'Dokumen berhasil diupload', data: doc }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
