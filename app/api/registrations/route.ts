// app/api/registrations/route.ts
import { NextRequest, NextResponse } from 'next/server' 
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

// ==================== GET METHOD ====================
export async function GET(req: NextRequest) {
  try {
    // 💡 Ekstraksi & Verifikasi Token Manual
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

    // 💡 FITUR BARU: Jika frontend mengirim query ?gender=..., return daftar SwimmingCategory
    const { searchParams } = new URL(req.url)
    const genderParam = searchParams.get('gender') // MALE atau FEMALE

    if (genderParam) {
      const categories = await prisma.swimmingCategory.findMany({
        where: {
          gender: genderParam as any // Menyesuaikan enum Gender di DB
        },
        orderBy: {
          distance_meters: 'asc'
        }
      })
      return NextResponse.json({ success: true, data: categories })
    }

    // --- Logika Default: Mengambil data riwayat registrasi lomba ---
    const role = decoded.role
    const userId = decoded.id

    const where: any = {}
    if (role === 'MANAGER') where.manager_id = userId

    const registrations = await prisma.registration.findMany({
      where,
      include: {
        athlete: { select: { id: true, full_name: true, institution: true, gender: true, institution_type: true } },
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

    if (role !== 'MANAGER') {
      return NextResponse.json({ message: 'Hanya Manager yang bisa mendaftarkan atlet' }, { status: 403 })
    }

    // 💡 PENYESUAIAN PAYLOAD: Membaca format array 'category_ids' & objek 'seed_times' dari Modal Frontend
    const { athlete_id, category_ids, seed_times, bib_number } = await req.json()

    if (!athlete_id || !category_ids || !Array.isArray(category_ids) || category_ids.length === 0) {
      return NextResponse.json({ message: 'athlete_id dan daftar nomor lomba (category_ids) wajib diisi' }, { status: 400 })
    }

    // Validasi atlet milik manager ini
    const athlete = await prisma.athlete.findUnique({ where: { id: athlete_id } })
    if (!athlete) return NextResponse.json({ message: 'Atlet tidak ditemukan' }, { status: 404 })
    if (athlete.manager_id !== managerId) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    // ⚠️ Catatan: Validasi status 'VERIFIED' di bawah sengaja dimatikan sementara jika Anda 
    // membolehkan atlet yang berstatus 'PENDING' langsung memilih nomor lomba dari tabel dashboard.
    // Jika memang aturan kompetisinya mewajibkan verifikasi berkas dulu, silakan aktifkan kembali block ini.
    /*
    if (athlete.status !== 'VERIFIED') {
      return NextResponse.json(
        { message: 'Atlet harus diverifikasi admin terlebih dahulu' },
        { status: 400 }
      )
    }
    */

    // Validasi batas pendaftaran maksimal 10 nomor lomba individu (estafet tidak dihitung)
    const existingRegs = await prisma.registration.findMany({
      where: { athlete_id },
      include: { category: true }
    })
    const existingIndividualCount = existingRegs.filter((r: any) => 
      !(r.category.stroke.toLowerCase().includes('estafet') || r.category.name.toLowerCase().includes('estafet'))
    ).length
    
    const categoriesToRegister = await prisma.swimmingCategory.findMany({
      where: { id: { in: category_ids } }
    })
    const individualCategoriesToRegister = categoriesToRegister.filter((c: any) => 
      !(c.stroke.toLowerCase().includes('estafet') || c.name.toLowerCase().includes('estafet'))
    ).length

    const totalAkanDaftar = existingIndividualCount + individualCategoriesToRegister

    if (totalAkanDaftar > 10) {
      return NextResponse.json(
        { message: `Atlet maksimal mendaftar 10 nomor lomba individu. Saat ini sudah terdaftar ${existingIndividualCount} nomor.` },
        { status: 400 }
      )
    }

    // Proses penyimpanan data dengan Interactive Transaction
    const newRegistrations = await prisma.$transaction(async (tx) => {
      const savedList = []

      for (const category_id of category_ids) {
        // Cek duplikasi nomor lomba yang sama pada atlet tersebut
        const existing = await tx.registration.findFirst({
          where: { athlete_id, category_id },
        })
        if (existing) {
          throw new Error(`Atlet sudah terdaftar di salah satu nomor lomba yang dipilih`)
        }

        // Ambil data kategori renang untuk mendapatkan harga pendaftaran
        const category = await tx.swimmingCategory.findUnique({ where: { id: category_id } })
        if (!category) throw new Error('Salah satu nomor lomba tidak ditemukan di database')

        // Ambil seed_time dari mapping frontend berdasarkan id kategori saat ini, jika kosong default "00:00:00:00"
        const currentSeedTime = seed_times?.[category_id] || '00:00:00:00'

        // 💡 Perbaikan harga estafet: Jika kategori lomba adalah estafet, harga dibagi 4 agar total per tim = Rp250.000
        const isEstafet = category.stroke.toLowerCase().includes('estafet') || category.name.toLowerCase().includes('estafet')
        const finalFee = isEstafet ? Number(category.registration_fee) / 4 : Number(category.registration_fee)

        const registration = await tx.registration.create({
          data: {
            athlete_id,
            category_id,
            manager_id: managerId,
            bib_number: bib_number || null,
            status: 'PENDING',
            fee_amount: finalFee,
            seed_time: currentSeedTime, // 💡 Menyimpan data seed time terpisah per nomor lomba
          },
        })

        savedList.push(registration)
      }

      return savedList
    })

    return NextResponse.json({ 
      success: true,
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