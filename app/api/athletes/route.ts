import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken' // Pindahkan import ke atas demi performa & kerapian clean code

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization')
    let token = ''
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1]
    } else {
      token = req.cookies.get('auth_token')?.value || ''
    }

    if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    let decoded: any;
    try {
      decoded = jwt.verify(token, SECRET)
    } catch (e) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 })
    }

    const role = decoded.role
    const userId = decoded.id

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

// POST /api/athletes — Tambah atlet baru skala kolektif (Manager only)
export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization')
    let token = ''
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1]
    } else {
      token = req.cookies.get('auth_token')?.value || ''
    }

    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    let decoded: any;
    try {
      decoded = jwt.verify(token, SECRET)
    } catch (e) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 })
    }

    const role = decoded.role
    const managerId = decoded.id

    if (role !== 'MANAGER') {
      return NextResponse.json({ message: 'Hanya Manager yang bisa menambah atlet' }, { status: 403 })
    }

    // Ambil data gabungan dari Multi-step Form
    const body = await req.json()
    const { institution, athletes } = body

    console.log("=== PAYLOAD RECEIVED ===")
    console.log("Data Institusi:", institution)
    console.log("Jumlah Atlet di Array:", athletes?.length)

    if (!institution || !athletes || !Array.isArray(athletes)) {
      return NextResponse.json(
        { message: 'Struktur payload tidak valid, wajib menyertakan data institusi dan daftar atlet' },
        { status: 400 }
      )
    }

    // BENAHI: Ambil nama field sesuai kiriman UI Frontend (name, address, city, province, postalCode, category)
    const { name, address, city, province, postal_code, category } = institution
    if (!name || !address || !city || !province || !postal_code) {
      return NextResponse.json(
        { message: 'Seluruh data alamat institusi pada Step 1 wajib diisi lengkap' },
        { status: 400 }
      )
    }

    // Simpan seluruh daftar atlet secara kolektif menggunakan Prisma Transaction
  const createdAthletes = await prisma.$transaction(
  athletes.map((athlete: any) => {
    const parsedBirthDate = athlete.birth_date 
      ? new Date(athlete.birth_date) 
      : new Date(new Date().setFullYear(new Date().getFullYear() - parseInt(athlete.age || '15')));

    return prisma.athlete.create({
      data: {
        manager_id: managerId,
        full_name: athlete.full_name || athlete.fullName || athlete.name,
        gender: athlete.gender === 'Perempuan' || athlete.gender === 'FEMALE' ? 'FEMALE' : 'MALE',
        birth_date: parsedBirthDate,
        student_id: athlete.student_id || athlete.nisn || 'UNKNOWN',
        status: 'PENDING',
        
        // Sesuaikan mapping ke kolom Prisma Client
        institution: name,
        institution_address: address,
        city: city,
        province: province,
        postal_code: postal_code, // Sesuai penamaan snake_case baru
        institution_type: category || 'SMA', // Sesuai penamaan snake_case baru
      },
    })
  })
)

    return NextResponse.json({ message: 'Seluruh data atlet berhasil ditambahkan', data: createdAthletes }, { status: 201 })
  } catch (error: any) {
    console.error('Submit Atlet Error:', error)
    return NextResponse.json({ message: 'Internal server error', error: error.message }, { status: 500 })
  }
}