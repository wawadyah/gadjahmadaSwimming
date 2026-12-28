import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'
import { getJwtSecret } from '@/lib/jwt'
import { normalizeInstitution } from '@/lib/formatInstitution'
import { resolveAthleteAccess, sanitizeAthleteForAccess } from '@/lib/athleteAuth'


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
    try { decoded = jwt.verify(token, getJwtSecret()) }
    catch { return NextResponse.json({ message: 'Invalid token' }, { status: 401 }) }

    const role = decoded.role
    const userId = decoded.id

    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    const where: any = {}
    if (role === 'MANAGER') {
      where.OR = [
        { manager_id: userId },
        { relationships: { some: { user_id: userId, is_active: true } } },
      ]
    }

    // Status filter — map dari query ke enum Prisma
    // AthleteStatus: PENDING | VERIFIED | REJECTED
    const validStatuses = ['PENDING', 'VERIFIED', 'REJECTED']
    if (status && validStatuses.includes(status)) {
      where.status = status
    }

    console.log('GET /api/athletes — role:', role, '| where:', JSON.stringify(where))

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
              rejection_reason: true,
              uploaded_at: true,
            },
          },
          manager: {
            select: { id: true, name: true, phone: true },
          },
          ...(role === 'MANAGER'
            ? {
                relationships: {
                  where: { user_id: userId, is_active: true },
                  select: { user_id: true, permission: true, is_active: true },
                },
              }
            : {}),
          registrations: {
            select: {
              id: true,
              bib_number: true,
              status: true,
              category: {
                select: { id: true, name: true, stroke: true, distance_meters: true, event_number_id: true },
              },
              payment: {
                select: { status: true }
              }
            },
          },
        },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
      }),
      prisma.athlete.count({ where }),
    ])

    const sanitizedAthletes = athletes.map((athlete) => {
      const { relationships = [], ...rest } = athlete as typeof athlete & {
        relationships?: Array<{
          user_id: string
          permission: 'OWNER' | 'MANAGE' | 'VIEW'
          is_active: boolean
        }>
      }
      if (role !== 'MANAGER') return rest
      const access = resolveAthleteAccess({
        managerId: athlete.manager_id,
        userId,
        relationships,
      })
      return sanitizeAthleteForAccess(rest, access, role)
    })

    return NextResponse.json({
      success: true,
      data: sanitizedAthletes,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
      },
    })
  } catch (error: any) {
    console.error('❌ GET athletes error:', error)
    return NextResponse.json(
      { message: 'Internal server error', error: error.message },
      { status: 500 }
    )
  }
}

// ==================== POST ====================
export async function POST(req: NextRequest) {
  try {
    const token = extractToken(req)
    if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    let decoded: any
    try { decoded = jwt.verify(token, getJwtSecret()) }
    catch { return NextResponse.json({ message: 'Invalid token' }, { status: 401 }) }

    if (decoded.role !== 'MANAGER') {
      return NextResponse.json({ message: 'Hanya Manager yang bisa menambah atlet' }, { status: 403 })
    }

    const managerId = decoded.id
    const body = await req.json()
    const { institution, athletes } = body

    if (!institution || !athletes || !Array.isArray(athletes)) {
      return NextResponse.json(
        { message: 'Payload tidak valid: wajib menyertakan institution dan athletes[]' },
        { status: 400 }
      )
    }

    const { name, address, city, province, postal_code, institution_type, category } = institution
    const normalizedInstitutionName = normalizeInstitution(name)
    if (!normalizedInstitutionName || !address || !city || !province || !postal_code) {
      return NextResponse.json(
        { message: 'Seluruh data institusi wajib diisi lengkap' },
        { status: 400 }
      )
    }

    for (const [i, athlete] of athletes.entries()) {
      if (!athlete.full_name?.trim()) {
        return NextResponse.json({ message: `Nama atlet ke-${i + 1} wajib diisi` }, { status: 400 })
      }
      if (!athlete.student_id?.trim()) {
        return NextResponse.json({ message: `NIS/NIM atlet ke-${i + 1} wajib diisi` }, { status: 400 })
      }
    }

    const createdAthletes = await prisma.$transaction(
      athletes.map((athlete: any) => {
        // Hitung umur dari birth_date
        const parsedBirthDate = athlete.birth_date ? new Date(athlete.birth_date) : new Date()
        const today = new Date()
        const age = today.getFullYear() - parsedBirthDate.getFullYear()

        // Bangun array dokumen
        const documentData: any[] = []
        if (Array.isArray(athlete.documents)) {
          for (const doc of athlete.documents) {
            if (doc.file_path) {
              documentData.push({
                doc_type: doc.doc_type || 'OTHER',
                file_path: doc.file_path,
                file_name: doc.file_name || 'dokumen',
                status: 'PENDING',
              })
            }
          }
        }

        return prisma.athlete.create({
          data: {
            manager_id: managerId,
            full_name: athlete.full_name,
            gender: ['Perempuan', 'FEMALE'].includes(athlete.gender) ? 'FEMALE' : 'MALE',
            age,
            student_id: athlete.student_id,
            status: 'PENDING',
            institution: normalizedInstitutionName,
            institution_address: address,
            city,
            province,
            postal_code,
            institution_type: institution_type || category || 'SMA',
            documents: {
              createMany: { data: documentData },
            },
            relationships: {
              create: {
                user_id: managerId,
                relationship_type: 'MANAGER',
                permission: 'OWNER',
                is_active: true,
              },
            },
          },
          include: { documents: true },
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

// ==================== PATCH (Admin - Verifikasi dokumen) ====================
export async function PATCH(req: NextRequest) {
  try {
    const token = extractToken(req)
    if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    let decoded: any
    try { decoded = jwt.verify(token, getJwtSecret()) }
    catch { return NextResponse.json({ message: 'Invalid token' }, { status: 401 }) }

    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden: Hanya Admin yang dapat memverifikasi berkas' }, { status: 403 })
    }

    const adminId = decoded.id
    const body = await req.json()
    const { verifications } = body

    // Format verifications: { "doc_id": { "status": "VERIFIED"|"REJECTED", "notes": "..." } }
    if (!verifications || typeof verifications !== 'object') {
      return NextResponse.json({ message: 'Data verifikasi tidak valid' }, { status: 400 })
    }

    const entries = Object.entries(verifications) as [string, any][]
    if (entries.length === 0) {
      return NextResponse.json({ message: 'Tidak ada dokumen yang diverifikasi' }, { status: 400 })
    }

    // Update setiap dokumen dalam transaction
    await prisma.$transaction(
      entries.map(([docId, value]) =>
        prisma.athleteDocument.update({
          where: { id: docId },
          data: {
            status: value.status,
            rejection_reason: value.status === 'REJECTED' ? (value.notes || null) : null,
            verified_by: adminId,
            verified_at: new Date(),
          },
        })
      )
    )

    // Setelah update dokumen, cek apakah semua dokumen atlet sudah verified
    // Jika ya, update status atlet menjadi VERIFIED
    const firstDocId = entries[0][0]
    const doc = await prisma.athleteDocument.findUnique({
      where: { id: firstDocId },
      select: { athlete_id: true },
    })

    if (doc?.athlete_id) {
      const allDocs = await prisma.athleteDocument.findMany({
        where: { athlete_id: doc.athlete_id },
        select: { status: true },
      })

      const allVerified = allDocs.every(d => d.status === 'VERIFIED')
      const anyRejected = allDocs.some(d => d.status === 'REJECTED')

      await prisma.athlete.update({
        where: { id: doc.athlete_id },
        data: {
          status: allVerified ? 'VERIFIED' : anyRejected ? 'REJECTED' : 'PENDING',
          verified_by: allVerified ? adminId : undefined,
          verified_at: allVerified ? new Date() : undefined,
        },
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Verifikasi dokumen berhasil disimpan',
    })

  } catch (error: any) {
    console.error('❌ PATCH athletes error:', error)
    return NextResponse.json(
      { message: 'Internal server error', error: error.message },
      { status: 500 }
    )
  }
}