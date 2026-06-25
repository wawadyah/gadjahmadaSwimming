// app/api/registrations/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken' // 💡 Pastikan ini di-import

// 💡 Ambil SECRET dengan fallback yang sama persis seperti di API athletes Anda
const SECRET = process.env.JWT_SECRET || 'super-secret-key'

// ==================== GET METHOD ====================
export async function GET(req: NextRequest) {
  try {
    // 💡 Ekstraksi & Verifikasi Token Manual (Disamakan dengan API athletes)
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

    // Logika filter data pendaftaran sesuai role
    const where: any = {}
    if (role === 'MANAGER') where.manager_id = userId

    const registrations = await prisma.registration.findMany({
      where,
      include: {
        athlete: { select: { id: true, full_name: true, institution: true } },
        category: { select: { id: true, name: true, stroke: true, distance_meters: true } },
        payment: { select: { id: true, status: true, amount: true } },
      },
      orderBy: { registered_at: 'desc' },
    })

    return NextResponse.json({ data: registrations })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// ==================== POST METHOD ====================
export async function POST(req: NextRequest) {
  try {
    // 💡 Ekstraksi & Verifikasi Token Manual (Disamakan dengan API athletes)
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
    const managerId = decoded.id

    // Validasi Role Manager
    if (role !== 'MANAGER') {
      return NextResponse.json({ message: 'Hanya Manager yang bisa mendaftarkan atlet' }, { status: 403 })
    }

    const { athlete_id, categories, bib_number } = await req.json()

    if (!athlete_id || !categories || !Array.isArray(categories) || categories.length === 0) {
      return NextResponse.json({ message: 'athlete_id dan daftar nomor lomba wajib diisi' }, { status: 400 })
    }

    // Validasi atlet milik manager ini
    const athlete = await prisma.athlete.findUnique({ where: { id: athlete_id } })
    if (!athlete) return NextResponse.json({ message: 'Atlet tidak ditemukan' }, { status: 404 })
    if (athlete.manager_id !== managerId) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    // Validasi status verifikasi atlet
    if (athlete.status !== 'VERIFIED') {
      return NextResponse.json(
        { message: 'Atlet harus diverifikasi admin terlebih dahulu' },
        { status: 400 }
      )
    }

    // Validasi batas pendaftaran maksimal 10 nomor lomba
    const existingCount = await prisma.registration.count({ where: { athlete_id } })
    const totalAkanDaftar = existingCount + categories.length

    if (totalAkanDaftar > 10) {
      return NextResponse.json(
        { message: `Atlet maksimal mendaftar 10 nomor lomba. Saat ini sudah terdaftar ${existingCount} nomor.` },
        { status: 400 }
      )
    }

    // Proses penyimpanan data dengan Interactive Transaction (Aman dari error Overload Promise)
    const newRegistrations = await prisma.$transaction(async (tx) => {
      const savedList = []

      for (const category_id of categories) {
        // Cek duplikasi nomor lomba yang sama pada atlet tersebut
        const existing = await tx.registration.findFirst({
          where: { athlete_id, category_id },
        })
        if (existing) {
          throw new Error(`Atlet sudah terdaftar di salah satu nomor lomba yang dipilih`)
        }

        // Ambil biaya dari kategori
        const category = await tx.swimmingCategory.findUnique({ where: { id: category_id } })
        if (!category) throw new Error('Salah satu nomor lomba tidak ditemukan')

        const registration = await tx.registration.create({
          data: {
            athlete_id,
            category_id,
            manager_id: managerId,
            bib_number,
            status: 'PENDING',
            fee_amount: category.registration_fee,
          },
        })

        savedList.push(registration)
      }

      return savedList
    })

    return NextResponse.json({ 
      message: 'Semua nomor lomba berhasil didaftarkan', 
      data: newRegistrations 
    }, { status: 201 })

  } catch (error: any) {
    console.error(error)
    return NextResponse.json({ 
      message: error.message || 'Internal server error' 
    }, { status: 500 })
  }
}