// app/api/registrations/route.ts
import { NextRequest, NextResponse } from 'next/server' 
import { prisma } from '@/lib/prisma'
import { Prisma } from '@/prisma/generated'
import jwt from 'jsonwebtoken'
import { getJwtSecret } from '@/lib/jwt'
import { canManageAthlete, getAthleteAccess } from '@/lib/athleteAuth'
import { checkRegistrationOpen } from '@/lib/registrationWindow'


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
      decoded = jwt.verify(token, getJwtSecret())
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
    if (role === 'MANAGER') {
      where.OR = [
        { manager_id: userId },
        { athlete: { relationships: { some: { user_id: userId, is_active: true } } } },
      ]
    }

    const registrations = await prisma.registration.findMany({
      where,
      include: {
        athlete: { select: { id: true, full_name: true, institution: true, gender: true, institution_type: true } },
        category: { select: { id: true, name: true, stroke: true, distance_meters: true, event_number_id: true } },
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
      decoded = jwt.verify(token, getJwtSecret())
    } catch (e) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 })
    }

    const role = decoded.role
    const managerId = decoded.id

    if (role !== 'MANAGER') {
      return NextResponse.json({ message: 'Hanya Manager yang bisa mendaftarkan atlet' }, { status: 403 })
    }

    const regWindow = await checkRegistrationOpen()
    if (!regWindow.open) {
      return NextResponse.json(
        { message: regWindow.message || 'Pendaftaran telah ditutup' },
        { status: 403 }
      )
    }

    const { athlete_id, category_ids, seed_times, participation_types, bib_number } = await req.json()

    if (!athlete_id || !category_ids || !Array.isArray(category_ids) || category_ids.length === 0) {
      return NextResponse.json({ message: 'athlete_id dan daftar nomor lomba (category_ids) wajib diisi' }, { status: 400 })
    }

    const uniqueCategoryIds = Array.from(new Set(category_ids))
    if (uniqueCategoryIds.length !== category_ids.length) {
      return NextResponse.json({ message: 'Terdapat duplikasi nomor lomba dalam daftar pilihan' }, { status: 400 })
    }

    // Validasi participation_types jika dikirim
    const resolvedParticipationTypes: Record<string, 'OFFICIAL' | 'SPARING'> = {}
    for (const cid of uniqueCategoryIds) {
      const rawType = participation_types?.[cid]
      if (rawType === undefined || rawType === null) {
        resolvedParticipationTypes[cid] = 'OFFICIAL'
      } else if (rawType === 'OFFICIAL' || rawType === 'SPARING') {
        resolvedParticipationTypes[cid] = rawType
      } else {
        return NextResponse.json(
          { message: `participation_type tidak valid untuk kategori ${cid}. Harus OFFICIAL atau SPARING.` },
          { status: 400 }
        )
      }
    }

    // Validasi akses pengelolaan atlet (OWNER atau MANAGE via manager_id / AthleteRelationship)
    const { exists, access } = await getAthleteAccess(athlete_id, managerId)
    if (!exists) return NextResponse.json({ message: 'Atlet tidak ditemukan' }, { status: 404 })
    if (!canManageAthlete(access)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const athlete = await prisma.athlete.findUnique({
      where: { id: athlete_id },
      select: { id: true, gender: true, institution: true, institution_type: true },
    })
    if (!athlete) return NextResponse.json({ message: 'Atlet tidak ditemukan' }, { status: 404 })
    if (!athlete.institution || !athlete.institution.trim()) {
      return NextResponse.json(
        { message: 'Atlet wajib memiliki identitas institusi sebelum mendaftar lomba' },
        { status: 400 }
      )
    }

    const normalizedInstType = (athlete.institution_type || '').toUpperCase()
    const athleteEducationLevel =
      normalizedInstType === 'PT' ||
      normalizedInstType === 'PERGURUAN_TINGGI' ||
      normalizedInstType === 'PERGURUAN TINGGI'
        ? 'PERGURUAN_TINGGI'
        : 'SMA'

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
      where: { id: { in: uniqueCategoryIds } }
    })
    if (categoriesToRegister.length !== uniqueCategoryIds.length) {
      return NextResponse.json({ message: 'Salah satu nomor lomba tidak ditemukan di database' }, { status: 404 })
    }

    // Cek duplikasi nomor lomba (event_number_id) di dalam satu payload
    const requestedEventNumberIds = categoriesToRegister
      .map((c) => c.event_number_id)
      .filter((id): id is string => Boolean(id))
    if (new Set(requestedEventNumberIds).size !== requestedEventNumberIds.length) {
      return NextResponse.json(
        { message: 'Satu atlet hanya dapat mengikuti 1 slot per nomor lomba yang sama' },
        { status: 400 }
      )
    }

    const categoryMap = new Map(categoriesToRegister.map((c) => [c.id, c]))
    for (const cid of uniqueCategoryIds) {
      const cat = categoryMap.get(cid)!
      const isEstafetCat = cat.stroke.toLowerCase().includes('estafet') || cat.name.toLowerCase().includes('estafet')
      if (!isEstafetCat) {
        if (cat.gender !== athlete.gender) {
          return NextResponse.json(
            { message: `Kategori ${cat.name} tidak sesuai dengan jenis kelamin atlet` },
            { status: 400 }
          )
        }
        if (cat.education_level !== athleteEducationLevel) {
          return NextResponse.json(
            { message: `Kategori ${cat.name} tidak sesuai dengan jenjang pendidikan atlet (${athleteEducationLevel})` },
            { status: 400 }
          )
        }
      }
    }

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

    class RegistrationConflictError extends Error {
      status: number
      constructor(message: string, status: number) {
        super(message)
        this.status = status
      }
    }

    // Proses penyimpanan data dengan Interactive Transaction
    let newRegistrations
    try {
      newRegistrations = await prisma.$transaction(async (tx) => {
        const savedList = []
        const now = new Date()

        for (const category_id of uniqueCategoryIds) {
          const category = categoryMap.get(category_id)!

          // Cek duplikasi nomor lomba yang sama pada atlet tersebut (baik category_id maupun event_number_id saudara)
          const existing = await tx.registration.findFirst({
            where: {
              athlete_id,
              OR: [
                { category_id },
                ...(category.event_number_id
                  ? [{ category: { event_number_id: category.event_number_id } }]
                  : []),
              ],
            },
          })
          if (existing) {
            throw new RegistrationConflictError(
              `Atlet sudah terdaftar pada nomor lomba ${category.name}. Satu atlet hanya dapat mengikuti 1 slot per nomor lomba.`,
              409
            )
          }

          // Cek konflik dengan RelayTeamMember aktif bila kategori estafet
          const isEstafet =
            category.stroke.toLowerCase().includes('estafet') ||
            category.name.toLowerCase().includes('estafet')
          if (isEstafet && category.event_number_id) {
            const existingRelayClaim = await tx.relayTeamMember.findFirst({
              where: {
                athlete_id,
                event_number_id: category.event_number_id,
                OR: [
                  { membership_status: 'CONFIRMED' },
                  {
                    membership_status: 'PENDING_CONFIRMATION',
                    OR: [{ expires_at: null }, { expires_at: { gte: now } }],
                  },
                ],
              },
              select: { id: true },
            })
            if (existingRelayClaim) {
              throw new RegistrationConflictError(
                `Atlet sudah terdaftar pada tim estafet untuk nomor lomba ${category.name}. Satu atlet hanya dapat mengikuti 1 slot per nomor lomba.`,
                409
              )
            }
          }

          const currentSeedTime = seed_times?.[category_id] || '00:00:00:00'
          const participationType = resolvedParticipationTypes[category_id]

          // 💡 Perbaikan harga estafet: Jika kategori lomba adalah estafet, harga dibagi 4 agar total per tim = Rp250.000
          const finalFee = isEstafet ? Number(category.registration_fee) / 4 : Number(category.registration_fee)

          const registration = await tx.registration.create({
            data: {
              athlete_id,
              category_id,
              manager_id: managerId,
              bib_number: bib_number || null,
              status: 'PENDING',
              participation_type: participationType,
              fee_amount: finalFee,
              seed_time: currentSeedTime,
            },
          })

          savedList.push(registration)
        }

        return savedList
      })
    } catch (txErr) {
      if (txErr instanceof RegistrationConflictError) {
        return NextResponse.json({ message: txErr.message }, { status: txErr.status })
      }
      if (
        txErr instanceof Prisma.PrismaClientKnownRequestError &&
        txErr.code === 'P2002'
      ) {
        return NextResponse.json(
          { message: 'Atlet sudah terdaftar di salah satu nomor lomba yang dipilih' },
          { status: 409 }
        )
      }
      throw txErr
    }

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