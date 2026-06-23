import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const role = req.headers.get('x-user-role')
    const userId = req.headers.get('x-user-id')!

    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')

    const where: any = {}
    if (role === 'MANAGER') where.manager_id = userId
    if (status) where.status = status

    const athletes = await prisma.athlete.findMany({
      where,
      include: {
        documents: {
          select: {
            id: true,
            doc_type: true,
            file_name: true,
            status: true,
            uploaded_at: true,
          },
        },
        registrations: {
          select: {
            id: true,
            bib_number: true,
            status: true,
            category: {
              select: { name: true, stroke: true, distance_meters: true },
            },
          },
        },
      },
      orderBy: { created_at: 'desc' },
    })

    return NextResponse.json({ data: athletes })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/athletes — Tambah atlet baru (Manager only)
export async function POST(req: NextRequest) {
  try {
    const role = req.headers.get('x-user-role')
    const managerId = req.headers.get('x-user-id')!

    if (role !== 'MANAGER') {
      return NextResponse.json({ message: 'Hanya Manager yang bisa menambah atlet' }, { status: 403 })
    }

    const { full_name, 
      gender,
      birth_date, 
      student_id, 
      institution,
      address,
      city,
      province,
      postal_code,
      institution_type
     } = await req.json()

    if (!full_name || !gender || !birth_date || !student_id || !institution || !address || !city || !province || !postal_code) {
      return NextResponse.json(
        { message: 'Semua data institusi dan data diri wajib diisi' },
        { status: 400 }
      )
    }

    const athlete = await prisma.athlete.create({
      data: {
        manager_id: managerId,
        full_name,
        gender,
        birth_date: new Date(birth_date),
        student_id,
        institution,
        institution_address: address,
        city,
        province,
        postal_code,
        institution_type: institution_type || 'SMA',
        status: 'PENDING',
      },
    })

    return NextResponse.json({ message: 'Atlet berhasil ditambahkan', data: athlete }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
