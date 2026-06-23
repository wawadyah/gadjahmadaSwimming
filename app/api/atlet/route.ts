import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/jwt'

export async function POST(req: NextRequest) {
  try {
    // 1. Verifikasi JWT secara manual karena Middleware berjalan di Edge
    const token = req.cookies.get('auth_token')?.value
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    let payload: any;
    try {
      payload = verifyToken(token)
    } catch (e) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 })
    }

    if (payload.role !== 'MANAGER') {
      return NextResponse.json({ message: 'Hanya Manager yang bisa menambah atlet' }, { status: 403 })
    }

    const managerId = payload.id

    // 2. Parse Body dari FormDokumen dan FormInstitusion
    const body = await req.json()
    const { institution, athletes } = body

    if (!institution || !athletes || !Array.isArray(athletes)) {
      return NextResponse.json({ message: 'Payload tidak valid' }, { status: 400 })
    }

    // 3. Simpan seluruh atlet ke database
    const createdAthletes = await prisma.$transaction(
      athletes.map((athlete: any) => prisma.athlete.create({
        data: {
          manager_id: managerId,
          full_name: athlete.fullName || athlete.name,
          gender: athlete.gender === 'Perempuan' ? 'FEMALE' : 'MALE',
          // Data umur/age diubah ke tanggal lahir default untuk sementara, atau bisa dihitung
          birth_date: new Date(new Date().setFullYear(new Date().getFullYear() - parseInt(athlete.age || '15'))),
          student_id: athlete.student_id || athlete.age || 'UNKNOWN',
          institution: institution.name || 'UNKNOWN',
          status: 'PENDING',
        }
      }))
    )

    return NextResponse.json({ message: 'Berhasil menambah data', data: createdAthletes }, { status: 201 })
  } catch (error: any) {
    console.error('Submit Atlet Error:', error)
    return NextResponse.json({ message: 'Internal server error', error: error.message }, { status: 500 })
  }
}
