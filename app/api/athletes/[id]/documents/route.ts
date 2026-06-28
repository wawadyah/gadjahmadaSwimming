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
// POST /api/athletes/[id]/documents — Upload dokumen (Manager only)
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const role = req.headers.get('x-user-role')
    const userId = req.headers.get('x-user-id')!
    const athleteId = (await params).id

    if (role !== 'MANAGER') {
      return NextResponse.json({ message: 'Hanya Manager yang bisa upload dokumen' }, { status: 403 })
    }

    const athlete = await prisma.athlete.findUnique({ where: { id: athleteId } })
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

    // 💡 CEK APAKAH DOKUMEN DENGAN TIPE INI SUDAH PERNAH ADA
    const existingDoc = await prisma.athleteDocument.findFirst({
      where: { athlete_id: athleteId, doc_type }
    })

    let doc;

    if (existingDoc) {
      // Jika dokumen sudah ada, perbarui file & reset statusnya ke PENDING
      doc = await prisma.athleteDocument.update({
        where: { id: existingDoc.id },
        data: {
          file_path,
          file_name,
          status: 'PENDING',
          uploaded_at: new Date() // Perbarui waktu unggah jika field ini ada
        }
      })
    } else {
      // Jika benar-benar berkas baru, lakukan create
      doc = await prisma.athleteDocument.create({
        data: {
          athlete_id: athleteId,
          doc_type,
          file_path,
          file_name,
          status: 'PENDING',
        },
      })
    }

    // 💡 SEKALIGUS RESET STATUS ATLET MENJADI PENDING AGAR DILIRIK KEMBALI OLEH ADMIN
    await prisma.athlete.update({
      where: { id: athleteId },
      data: { status: 'PENDING' }
    })

    return NextResponse.json({ message: 'Dokumen berhasil diupload', data: doc }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
