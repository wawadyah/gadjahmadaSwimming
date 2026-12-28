import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  canManageAthlete,
  canViewAthlete,
  getAthleteAccess,
  resolveRequestUser,
} from '@/lib/athleteAuth'

// GET /api/athletes/[id]/documents
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = resolveRequestUser(req)
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    const athleteId = (await params).id
    const { exists, access } = await getAthleteAccess(athleteId, auth.id)
    if (!exists) return NextResponse.json({ message: 'Atlet tidak ditemukan' }, { status: 404 })

    const isAdmin = auth.role === 'ADMIN' || auth.role === 'SUPER_ADMIN'
    if (!isAdmin && !canViewAthlete(access)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const documents = await prisma.athleteDocument.findMany({
      where: { athlete_id: athleteId },
      orderBy: { uploaded_at: 'desc' },
    })

    const safeDocs =
      isAdmin || canManageAthlete(access)
        ? documents
        : documents.map((d) => ({ ...d, file_path: null }))

    return NextResponse.json({ data: safeDocs })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/athletes/[id]/documents — Upload dokumen (Manager OWNER/MANAGE)
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = resolveRequestUser(req)
    if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    if (auth.role !== 'MANAGER') {
      return NextResponse.json({ message: 'Hanya Manager yang bisa upload dokumen' }, { status: 403 })
    }

    const athleteId = (await params).id
    const { exists, access } = await getAthleteAccess(athleteId, auth.id)
    if (!exists) return NextResponse.json({ message: 'Atlet tidak ditemukan' }, { status: 404 })
    if (!canManageAthlete(access)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { doc_type, file_path, file_name } = await req.json()

    if (!doc_type || !file_path || !file_name) {
      return NextResponse.json(
        { message: 'doc_type, file_path, dan file_name wajib diisi' },
        { status: 400 }
      )
    }

    const existingDoc = await prisma.athleteDocument.findFirst({
      where: { athlete_id: athleteId, doc_type },
    })

    let doc
    if (existingDoc) {
      doc = await prisma.athleteDocument.update({
        where: { id: existingDoc.id },
        data: {
          file_path,
          file_name,
          status: 'PENDING',
          uploaded_at: new Date(),
        },
      })
    } else {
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

    await prisma.athlete.update({
      where: { id: athleteId },
      data: { status: 'PENDING' },
    })

    return NextResponse.json({ message: 'Dokumen berhasil diupload', data: doc }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
