import { NextResponse, NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { formatMasterEventName, resolveEventNumber } from '@/lib/eventStatus'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

// Helper ekstraksi & verifikasi token
function getDecodedToken(req: NextRequest): { id: string; role: string } | null {
  const authHeader = req.headers.get('authorization')
  let token = ''

  if (authHeader?.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1]
  } else {
    token = req.cookies.get('auth_token')?.value || ''
  }

  if (!token) return null

  try {
    return jwt.verify(token, SECRET) as { id: string; role: string }
  } catch {
    return null
  }
}

// ==================== GET (With Pagination) ====================
export async function GET(req: NextRequest) {
  try {
    const decoded = getDecodedToken(req)
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    // 1. Ambil Parameter Pagination dari URL Query (?page=1&limit=10)
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    // 🐛 FIX: radix sebelumnya salah ditulis "5", seharusnya "10"
    const limit = parseInt(searchParams.get('limit') || '10', 10)
    const skip = (page - 1) * limit

    // 2. Hitung total item keseluruhan sebelum dipotong pagination
    const totalItems = await prisma.swimmingCategory.count()
    const totalPages = Math.ceil(totalItems / limit)

    // 3. Query dengan menyisipkan relasi EventNumber dan urutkan berdasarkan nomor lomba
    const allCategories = await prisma.swimmingCategory.findMany({
      include: {
        event_number: {
          select: { id: true, event_number: true, name: true },
        },
        _count: {
          select: { registrations: true },
        },
      },
    })

    allCategories.sort((a, b) => {
      const numA = resolveEventNumber({
        event_number: a.event_number?.event_number,
        distance_meters: a.distance_meters,
        stroke: a.stroke,
        gender: a.gender,
      })
      const numB = resolveEventNumber({
        event_number: b.event_number?.event_number,
        distance_meters: b.distance_meters,
        stroke: b.stroke,
        gender: b.gender,
      })
      if (numA !== numB) return numA - numB
      return a.name.localeCompare(b.name)
    })

    const categories = allCategories.slice(skip, skip + limit)

    // 4. Format struktur data untuk Frontend Table
    const formattedData = categories.map((cat) => ({
      id: cat.id,
      eventNumberId: cat.event_number?.id ?? null,
      eventNumber: resolveEventNumber({
        event_number: cat.event_number?.event_number,
        distance_meters: cat.distance_meters,
        stroke: cat.stroke,
        gender: cat.gender,
      }),
      masterName: cat.event_number?.name ?? null,
      educationLevel: cat.education_level,
      nama: cat.name,
      stroke: cat.stroke,
      jarak: cat.distance_meters,
      gender: cat.gender,
      kategori: cat.name.toLowerCase().includes('estafet') ? 'Estafet' : 'Individu',
      peserta: `${cat._count.registrations} Peserta`,
      maxPeserta: cat.max_participants ?? '-',
      biaya: cat.registration_fee,
      resultVisible: cat.result_visible,
      status: 'Aktif',
    }))

    // 5. Kembalikan data beserta metadata pagination
    return NextResponse.json({
      success: true,
      data: formattedData,
      pagination: {
        totalItems,
        totalPages,
        currentPage: page,
        limit,
      },
    })

  } catch (error: any) {
    console.error('❌ GET nomor lomba error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal memuat data' },
      { status: 500 }
    )
  }
}

// ==================== POST ====================
export async function POST(req: NextRequest) {
  try {
    const decoded = getDecodedToken(req)
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { namaLomba, gender, stroke, jarak, biaya, maxPeserta, education_level, educationLevel, eventNumber } = body

    if (!namaLomba || !gender || !stroke || !jarak) {
      return NextResponse.json(
        { message: 'namaLomba, gender, stroke, dan jarak wajib diisi' },
        { status: 400 }
      )
    }

    const parsedJarak = parseInt(jarak, 10)
    if (isNaN(parsedJarak) || parsedJarak <= 0) {
      return NextResponse.json({ message: 'jarak harus berupa angka lebih dari 0' }, { status: 400 })
    }

    const genderMap: Record<string, 'MALE' | 'FEMALE' | 'MIXED'> = {
      'Putra': 'MALE',
      'Putri': 'FEMALE',
      'Campuran': 'MIXED',
    }
    const resolvedGender = genderMap[gender] ?? 'MALE'

    let eventNumberId: string | null = null
    if (eventNumber !== undefined && eventNumber !== '') {
      const parsedNum = parseInt(String(eventNumber), 10)
      if (isNaN(parsedNum) || parsedNum <= 0) {
        return NextResponse.json({ message: 'Nomor lomba harus bilangan bulat positif' }, { status: 400 })
      }
      const existingMaster = await prisma.eventNumber.findUnique({ where: { event_number: parsedNum } })
      if (existingMaster) {
        const sameEvent =
          existingMaster.distance_meters === parsedJarak &&
          existingMaster.stroke === stroke &&
          existingMaster.gender === resolvedGender
        if (!sameEvent) {
          return NextResponse.json(
            { message: `Nomor lomba ${parsedNum} sudah digunakan oleh acara lain (${existingMaster.name})` },
            { status: 409 }
          )
        }
        eventNumberId = existingMaster.id
      } else {
        const createdMaster = await prisma.eventNumber.create({
          data: {
            event_number: parsedNum,
            name: formatMasterEventName(parsedJarak, stroke, resolvedGender),
            stroke,
            distance_meters: parsedJarak,
            gender: resolvedGender,
          },
        })
        eventNumberId = createdMaster.id
      }
    }

    const category = await prisma.swimmingCategory.create({
      data: {
        name: namaLomba,
        stroke,
        distance_meters: parsedJarak,
        gender: resolvedGender,
        event_number_id: eventNumberId,
        registration_fee: parseFloat(biaya) || 0,
        max_participants: maxPeserta ? parseInt(maxPeserta, 10) : null,
        education_level: educationLevel || education_level || 'SMA',
        result_visible: false,
      },
    })

    return NextResponse.json(
      { success: true, message: 'Nomor lomba berhasil ditambahkan', data: category },
      { status: 201 }
    )

  } catch (error: any) {
    console.error('❌ POST nomor lomba error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menambah data' },
      { status: 500 }
    )
  }
}

// ==================== PUT ====================
export async function PUT(req: NextRequest) {
  try {
    const decoded = getDecodedToken(req)
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { id, namaLomba, gender, stroke, jarak, biaya, maxPeserta, resultVisible, educationLevel, education_level, eventNumber } = body

    if (!id) {
      return NextResponse.json({ message: 'id wajib diisi' }, { status: 400 })
    }

    const genderMap: Record<string, 'MALE' | 'FEMALE' | 'MIXED'> = {
      'Putra': 'MALE',
      'Putri': 'FEMALE',
      'Campuran': 'MIXED',
    }

    const existingCat = await prisma.swimmingCategory.findUnique({ where: { id } })
    if (!existingCat) {
      return NextResponse.json({ success: false, message: 'Nomor lomba tidak ditemukan' }, { status: 404 })
    }

    const nextStroke = stroke || existingCat.stroke
    const nextDist = jarak !== undefined && jarak !== '' ? parseInt(jarak, 10) : existingCat.distance_meters
    const nextGender = gender ? (genderMap[gender] ?? 'MALE') : existingCat.gender

    let nextEventNumberId: string | undefined = undefined
    if (eventNumber !== undefined && eventNumber !== '') {
      const parsedNum = parseInt(String(eventNumber), 10)
      if (isNaN(parsedNum) || parsedNum <= 0) {
        return NextResponse.json({ message: 'Nomor lomba harus bilangan bulat positif' }, { status: 400 })
      }
      const existingMaster = await prisma.eventNumber.findUnique({ where: { event_number: parsedNum } })
      if (existingMaster) {
        const sameEvent =
          existingMaster.distance_meters === nextDist &&
          existingMaster.stroke === nextStroke &&
          existingMaster.gender === nextGender
        if (!sameEvent) {
          return NextResponse.json(
            { message: `Nomor lomba ${parsedNum} sudah digunakan oleh acara lain (${existingMaster.name})` },
            { status: 409 }
          )
        }
        nextEventNumberId = existingMaster.id
      } else {
        const createdMaster = await prisma.eventNumber.create({
          data: {
            event_number: parsedNum,
            name: formatMasterEventName(nextDist, nextStroke, nextGender),
            stroke: nextStroke,
            distance_meters: nextDist,
            gender: nextGender,
          },
        })
        nextEventNumberId = createdMaster.id
      }
    }

    const updated = await prisma.swimmingCategory.update({
      where: { id },
      data: {
        ...(namaLomba && { name: namaLomba }),
        ...(stroke && { stroke }),
        ...(jarak !== undefined && jarak !== '' && { distance_meters: nextDist }),
        ...(gender && { gender: nextGender }),
        ...(educationLevel || education_level ? { education_level: educationLevel || education_level } : {}),
        ...(nextEventNumberId !== undefined && { event_number_id: nextEventNumberId }),
        ...(biaya !== undefined && biaya !== '' && { registration_fee: parseFloat(biaya) }),
        ...(maxPeserta !== undefined && maxPeserta !== '' && { max_participants: parseInt(maxPeserta, 10) }),
        ...(resultVisible !== undefined && { result_visible: resultVisible }),
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Nomor lomba berhasil diupdate',
      data: updated,
    })

  } catch (error: any) {
    console.error('❌ PUT nomor lomba error:', error)
    // Prisma P2025 = record tidak ditemukan
    if (error.code === 'P2025') {
      return NextResponse.json({ success: false, message: 'Nomor lomba tidak ditemukan' }, { status: 404 })
    }
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal mengupdate data' },
      { status: 500 }
    )
  }
}

// ==================== DELETE ====================
export async function DELETE(req: NextRequest) {
  try {
    const decoded = getDecodedToken(req)
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ message: 'id wajib diisi' }, { status: 400 })
    }

    const count = await prisma.registration.count({ where: { category_id: id } })
    if (count > 0) {
      return NextResponse.json(
        { message: `Tidak bisa dihapus, masih ada ${count} peserta terdaftar` },
        { status: 400 }
      )
    }

    await prisma.swimmingCategory.delete({ where: { id } })

    return NextResponse.json({ success: true, message: 'Nomor lomba berhasil dihapus' })

  } catch (error: any) {
    console.error('❌ DELETE nomor lomba error:', error)
    if (error.code === 'P2025') {
      return NextResponse.json({ success: false, message: 'Nomor lomba tidak ditemukan' }, { status: 404 })
    }
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menghapus data' },
      { status: 500 }
    )
  }
}
