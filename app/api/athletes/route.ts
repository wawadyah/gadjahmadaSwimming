import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { DocType } from '@prisma/client'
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
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '10', 5)
    const skip = (page - 1) * limit

    const totalItems = await prisma.athlete.count()
      const totalPages = Math.ceil(totalItems / limit)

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
    // 1. Validasi Autentikasi & Token JWT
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

    let decoded: any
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

    // 2. Destrukturisasi Payload JSON dari Frontend
    const body = await req.json()
    const { institution, athletes } = body

    if (!institution || !athletes || !Array.isArray(athletes)) {
      return NextResponse.json(
        { message: 'Struktur payload tidak valid, wajib menyertakan data institusi dan daftar atlet' },
        { status: 400 }
      )
    }

    const { name, address, city, province, postal_code, category } = institution
    if (!name || !address || !city || !province || !postal_code) {
      return NextResponse.json(
        { message: 'Seluruh data alamat institusi pada Step 1 wajib diisi lengkap' },
        { status: 400 }
      )
    }

    // 3. Eksekusi Prisma Transaction untuk menyimpan data Atlet dan Dokumen Relasionalnya
    const createdAthletes = await prisma.$transaction(
      athletes.map((athlete: any) => {
        // Parsing tanggal lahir (Fallback ke kalkulasi umur jika kosong)
        const parsedBirthDate = athlete.birth_date 
          ? new Date(athlete.birth_date) 
          : new Date(new Date().setFullYear(new Date().getFullYear() - parseInt(athlete.age || '15')))

        // 💡 PERBAIKAN TYPE DATA: Definisikan array dengan tipe model bawaan Prisma
        const documentData: { doc_type: DocType; file_path: string; file_name: string }[] = []

        // Jika terdapat URL berkas identitas dari Supabase, masukkan ke array dokumen
        if (athlete.identity_card_url) {
          documentData.push({
            doc_type: DocType.IDENTITY_CARD, // Menggunakan Enum asli database (bukan string manual)
            file_path: athlete.identity_card_url,
            file_name: athlete.identity_card_name || 'Surat_Keterangan_Siswa.png',
          })
        }

        // Jalankan Prisma Create dengan nested relation 'documents'
        return prisma.athlete.create({
          data: {
            manager_id: managerId,
            full_name: athlete.full_name || athlete.fullName || athlete.name,
            gender: athlete.gender === 'Perempuan' || athlete.gender === 'FEMALE' ? 'FEMALE' : 'MALE',
            birth_date: parsedBirthDate,
            student_id: athlete.student_id || athlete.nisn || 'UNKNOWN',
            status: 'PENDING',
            
            institution: name,
            institution_address: address,
            city: city,
            province: province,
            postal_code: postal_code, 
            institution_type: category || 'SMA', 

            // 💡 PERBAIKAN STRUKTUR: Memakai createMany karena relasinya adalah Array (One-to-Many)
            documents: {
              createMany: {
                data: documentData
              }
            }
          },
          // Ikut sertakan data dokumen yang tersimpan ke dalam response data
          include: {
            documents: true
          }
        })
      })
    )

    return NextResponse.json({ 
      success: true,
      message: 'Seluruh data atlet dan dokumen berhasil ditambahkan ke database', 
      data: createdAthletes 
    }, { status: 201 })

  } catch (error: any) {
    console.error('❌ Submit Atlet Error:', error)
    return NextResponse.json({ message: 'Internal server error', error: error.message }, { status: 500 })
  }
}