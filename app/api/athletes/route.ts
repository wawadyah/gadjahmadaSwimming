import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { DocType } from '@/prisma/generated'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

// Helper ekstraksi token
function extractToken(req: NextRequest): string {
  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) return authHeader.split(' ')[1]
  return req.cookies.get('auth_token')?.value || ''
}

// ==================== GET ====================
export async function GET(req: NextRequest) {
  try {
    const token = extractToken(req)
    if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    let decoded: any
    try { decoded = jwt.verify(token, SECRET) }
    catch { return NextResponse.json({ message: 'Invalid token' }, { status: 401 }) }

    const role = decoded.role
    const userId = decoded.id

    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '6')
    const skip = (page - 1) * limit

    const where: any = {}
    if (role === 'MANAGER') where.manager_id = userId
    if (status) where.status = status

    const [athletes, totalItems] = await Promise.all([
      prisma.athlete.findMany({
        where,
        include: {
          documents: {
            select: {
              id: true,
              doc_type: true,
              file_name: true,
              file_path: true,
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
        skip,
        take: limit,
      }),
      prisma.athlete.count({ where }),
    ])

    return NextResponse.json({
      data: athletes,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
      },
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// ==================== POST ====================
export async function POST(req: NextRequest) {
  try {
    const token = extractToken(req)
    if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    let decoded: any
    try { decoded = jwt.verify(token, SECRET) }
    catch { return NextResponse.json({ message: 'Invalid token' }, { status: 401 }) }

    const role = decoded.role
    const managerId = decoded.id

    if (role !== 'MANAGER') {
      return NextResponse.json({ message: 'Hanya Manager yang bisa menambah atlet' }, { status: 403 })
    }

    const body = await req.json()
    const { institution, athletes } = body

    if (!institution || !athletes || !Array.isArray(athletes)) {
      return NextResponse.json(
        { message: 'Payload tidak valid: wajib menyertakan institution dan athletes[]' },
        { status: 400 }
      )
    }

    const { name, address, city, province, postal_code, category } = institution
    if (!name || !address || !city || !province || !postal_code) {
      return NextResponse.json(
        { message: 'Seluruh data institusi wajib diisi lengkap' },
        { status: 400 }
      )
    }

    // Validasi setiap atlet
    for (const [i, athlete] of athletes.entries()) {
      if (!athlete.full_name) {
        return NextResponse.json(
          { message: `Nama atlet ke-${i + 1} wajib diisi` },
          { status: 400 }
        )
      }
      if (!athlete.student_id) {
        return NextResponse.json(
          { message: `NIS/NIM atlet ke-${i + 1} wajib diisi` },
          { status: 400 }
        )
      }
    }

    // Simpan semua atlet + dokumen dalam satu transaction
    const createdAthletes = await prisma.$transaction(
      athletes.map((athlete: any) => {
        // Hitung umur dari birth_date
        const parsedBirthDate = athlete.birth_date
          ? new Date(athlete.birth_date)
          : new Date(new Date().setFullYear(new Date().getFullYear() - 16))

        const today = new Date()
        const age = today.getFullYear() - parsedBirthDate.getFullYear()

        // Bangun array dokumen dari field 'documents' yang dikirim frontend
        // Format: [{ doc_type, file_path, file_name }]
        const documentData: { doc_type: DocType; file_path: string; file_name: string }[] = []

        if (Array.isArray(athlete.documents)) {
          for (const doc of athlete.documents) {
            if (doc.file_path && doc.doc_type) {
              documentData.push({
                doc_type: doc.doc_type as DocType,
                file_path: doc.file_path,
                file_name: doc.file_name || doc.doc_type,
              })
            }
          }
        }

        return prisma.athlete.create({
          data: {
            manager_id: managerId,
            full_name: athlete.full_name,
            gender: athlete.gender === 'Perempuan' || athlete.gender === 'FEMALE' ? 'FEMALE' : 'MALE',
            age,
            student_id: athlete.student_id,
            status: 'PENDING',
            institution: name,
            institution_address: address,
            city,
            province,
            postal_code,
            institution_type: category || 'SMA',
            // Simpan semua dokumen sekaligus
            documents: {
              createMany: {
                data: documentData,
              },
            },
          },
          include: {
            documents: true,
          },
        })
      })
    )

    return NextResponse.json({
      success: true,
      message: `${createdAthletes.length} atlet berhasil ditambahkan`,
      data: createdAthletes,
    }, { status: 201 })

  } catch (error: any) {
    console.error('❌ POST athletes error:', error)
    return NextResponse.json(
      { message: 'Internal server error', error: error.message },
      { status: 500 }
    )
  }
}
