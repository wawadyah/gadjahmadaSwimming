import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@/prisma/generated'
import { canManageAthlete, getAthleteAccess, resolveAthleteAccess, resolveRequestUser, sanitizeAthleteForAccess } from '@/lib/athleteAuth'
import { checkRegistrationOpen } from '@/lib/registrationWindow'
import {
  computeRelayParticipationType,
  expireStaleRelayReservations,
  generateInviteCode,
  isEstafetEventNumber,
  isValidRelaySeedTime,
} from '@/lib/relayTeam'

class CreateRelayError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

const MAX_INVITE_CODE_RETRIES = 5

// GET /api/relay-teams
export async function GET(req: NextRequest) {
  try {
    const auth = resolveRequestUser(req)
    if (!auth) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const isAdmin = auth.role === 'ADMIN' || auth.role === 'SUPER_ADMIN'

    const where: Prisma.RelayTeamWhereInput = isAdmin
      ? {}
      : {
          OR: [
            { coordinator_user_id: auth.id },
            {
              members: {
                some: {
                  athlete: {
                    OR: [
                      { manager_id: auth.id },
                      {
                        relationships: {
                          some: { user_id: auth.id, is_active: true },
                        },
                      },
                    ],
                  },
                },
              },
            },
          ],
        }

    const teams = await prisma.relayTeam.findMany({
      where,
      include: {
        event_number: {
          select: {
            id: true,
            event_number: true,
            name: true,
            stroke: true,
            distance_meters: true,
            gender: true,
          },
        },
        coordinator: {
          select: { id: true, name: true },
        },
        payment: {
          select: {
            id: true,
            invoice_number: true,
            amount: true,
            status: true,
            screenshot_path: true,
            rejection_reason: true,
            submitted_at: true,
            verified_at: true,
          },
        },
        members: {
          include: {
            athlete: {
              select: {
                id: true,
                manager_id: true,
                full_name: true,
                gender: true,
                age: true,
                student_id: true,
                institution: true,
                institution_type: true,
                institution_address: true,
                postal_code: true,
                relationships: {
                  where: { user_id: auth.id, is_active: true },
                  select: { user_id: true, permission: true, is_active: true },
                },
              },
            },
          },
          orderBy: { created_at: 'asc' },
        },
      },
      orderBy: { created_at: 'desc' },
    })

    // Batch-resolve authoritative registration_fee per event_number_id
    const uniqueEventNumberIds = Array.from(
      new Set(teams.map((t) => t.event_number_id))
    )
    const feeMap = new Map<string, number>()
    if (uniqueEventNumberIds.length > 0) {
      const feeCategories = await prisma.swimmingCategory.findMany({
        where: { event_number_id: { in: uniqueEventNumberIds } },
        select: { event_number_id: true, registration_fee: true },
        orderBy: { created_at: 'asc' },
      })
      for (const cat of feeCategories) {
        if (cat.event_number_id && !feeMap.has(cat.event_number_id)) {
          feeMap.set(cat.event_number_id, Number(cat.registration_fee))
        }
      }
    }

    const sanitizedTeams = teams.map((team) => ({
      ...team,
      official_fee: feeMap.get(team.event_number_id) ?? 250000,
      members: team.members.map((member) => {
        const { relationships = [], manager_id, ...athleteRest } = member.athlete
        const access = isAdmin
          ? 'OWNER'
          : resolveAthleteAccess({
              managerId: manager_id,
              userId: auth.id,
              relationships,
            })
        return {
          ...member,
          can_manage: access === 'OWNER' || access === 'MANAGE',
          athlete: sanitizeAthleteForAccess(athleteRest, access, auth.role),
        }
      }),
    }))

    return NextResponse.json({ success: true, data: sanitizedTeams })
  } catch (error) {
    console.error('GET /api/relay-teams error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/relay-teams
export async function POST(req: NextRequest) {
  try {
    const auth = resolveRequestUser(req)
    if (!auth) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const regWindow = await checkRegistrationOpen()
    if (!regWindow.open) {
      return NextResponse.json(
        { message: regWindow.message || 'Pendaftaran telah ditutup' },
        { status: 403 }
      )
    }

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ message: 'Payload JSON tidak valid' }, { status: 400 })
    }

    const { event_number_id, team_name, seed_time, member_athlete_ids, auto_lock } = body as {
      event_number_id?: unknown
      team_name?: unknown
      seed_time?: unknown
      member_athlete_ids?: unknown
      auto_lock?: unknown
    }

    const rawMemberIds = Array.isArray(member_athlete_ids)
      ? member_athlete_ids.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).map((x) => x.trim())
      : []
    const uniqueMemberIds = Array.from(new Set(rawMemberIds))
    if (uniqueMemberIds.length !== rawMemberIds.length) {
      return NextResponse.json(
        { message: 'Terdapat duplikasi atlet dalam daftar anggota tim' },
        { status: 400 }
      )
    }
    if (uniqueMemberIds.length > 4) {
      return NextResponse.json(
        { message: 'Maksimal 4 atlet per tim estafet (2 Putra + 2 Putri)' },
        { status: 400 }
      )
    }
    const shouldAutoLock = auto_lock === true
    if (shouldAutoLock && uniqueMemberIds.length !== 4) {
      return NextResponse.json(
        { message: 'Tim estafet langsung terkunci wajib berisi tepat 4 atlet (2 Putra + 2 Putri)' },
        { status: 400 }
      )
    }

    if (typeof event_number_id !== 'string' || !event_number_id.trim()) {
      return NextResponse.json({ message: 'event_number_id wajib diisi' }, { status: 400 })
    }

    if (typeof team_name !== 'string' || !team_name.trim()) {
      return NextResponse.json({ message: 'team_name wajib diisi' }, { status: 400 })
    }
    const cleanTeamName = team_name.trim()
    if (cleanTeamName.length > 100) {
      return NextResponse.json(
        { message: 'team_name maksimal 100 karakter' },
        { status: 400 }
      )
    }

    let cleanSeedTime = '00:00:00:00'
    if (seed_time !== undefined && seed_time !== null && seed_time !== '') {
      if (typeof seed_time !== 'string' || !isValidRelaySeedTime(seed_time)) {
        return NextResponse.json(
          { message: 'Format seed_time tidak valid (gunakan hh:mm:ss:ms atau mm:ss.cc)' },
          { status: 400 }
        )
      }
      cleanSeedTime = seed_time.trim()
    }

    const eventNumber = await prisma.eventNumber.findUnique({
      where: { id: event_number_id.trim() },
      select: { id: true, event_number: true, name: true, stroke: true },
    })

    if (!eventNumber) {
      return NextResponse.json({ message: 'Nomor lomba tidak ditemukan' }, { status: 404 })
    }

    if (!isEstafetEventNumber(eventNumber)) {
      return NextResponse.json(
        { message: 'Nomor lomba yang dipilih bukan nomor estafet' },
        { status: 400 }
      )
    }

    // Validasi otorisasi & kelengkapan atlet jika 1 manager langsung memilih anggota tim
    let selectedAthletes: Array<{
      id: string
      full_name: string
      gender: 'MALE' | 'FEMALE' | 'MIXED'
      institution: string
    }> = []

    if (uniqueMemberIds.length > 0) {
      for (const athId of uniqueMemberIds) {
        const { exists, access } = await getAthleteAccess(athId, auth.id)
        if (!exists) {
          return NextResponse.json(
            { message: 'Salah satu atlet tidak ditemukan' },
            { status: 404 }
          )
        }
        if (!canManageAthlete(access)) {
          return NextResponse.json(
            { message: 'Anda hanya dapat langsung memilih atlet yang Anda kelola' },
            { status: 403 }
          )
        }
      }

      selectedAthletes = await prisma.athlete.findMany({
        where: { id: { in: uniqueMemberIds } },
        select: { id: true, full_name: true, gender: true, institution: true },
      })
      if (selectedAthletes.length !== uniqueMemberIds.length) {
        return NextResponse.json(
          { message: 'Salah satu atlet tidak ditemukan' },
          { status: 404 }
        )
      }

      for (const ath of selectedAthletes) {
        if (!ath.institution || !ath.institution.trim()) {
          return NextResponse.json(
            { message: `Atlet ${ath.full_name} wajib memiliki identitas institusi` },
            { status: 400 }
          )
        }
      }

      const maleCount = selectedAthletes.filter((a) => a.gender === 'MALE').length
      const femaleCount = selectedAthletes.filter((a) => a.gender === 'FEMALE').length
      if (maleCount > 2 || femaleCount > 2) {
        return NextResponse.json(
          { message: 'Komposisi estafet campuran maksimal 2 Putra dan 2 Putri' },
          { status: 400 }
        )
      }
      if (shouldAutoLock && (maleCount !== 2 || femaleCount !== 2)) {
        return NextResponse.json(
          { message: 'Tim estafet wajib memiliki tepat 2 Putra dan 2 Putri' },
          { status: 400 }
        )
      }
    }

    const now = new Date()
    let createdTeam = null
    for (let attempt = 0; attempt < MAX_INVITE_CODE_RETRIES; attempt++) {
      const inviteCode = generateInviteCode(8)
      try {
        createdTeam = await prisma.$transaction(async (tx) => {
          if (selectedAthletes.length > 0) {
            const athIds = selectedAthletes.map((a) => a.id)

            // Lepaskan undangan kedaluwarsa terlebih dahulu
            for (const athId of athIds) {
              await expireStaleRelayReservations(
                tx,
                { athleteId: athId, eventNumberId: eventNumber.id },
                now
              )
            }

            // Anti-duplikasi 1: cek konflik di RelayTeamMember aktif pada nomor estafet sama
            const existingRelayClaims = await tx.relayTeamMember.findMany({
              where: {
                athlete_id: { in: athIds },
                event_number_id: eventNumber.id,
                OR: [
                  { membership_status: 'CONFIRMED' },
                  {
                    membership_status: 'PENDING_CONFIRMATION',
                    OR: [{ expires_at: null }, { expires_at: { gte: now } }],
                  },
                ],
              },
              select: {
                athlete_id: true,
                athlete: { select: { full_name: true } },
              },
            })
            if (existingRelayClaims.length > 0) {
              const names = Array.from(
                new Set(existingRelayClaims.map((c) => c.athlete.full_name))
              ).join(', ')
              throw new CreateRelayError(
                `Atlet ${names} sudah terdaftar atau memiliki undangan aktif pada nomor estafet ini. Satu atlet hanya dapat mengikuti 1 slot per nomor lomba.`,
                409
              )
            }

            // Anti-duplikasi 2: cek konflik dengan Registration estafet legacy pada nomor estafet sama
            const existingLegacyRegs = await tx.registration.findMany({
              where: {
                athlete_id: { in: athIds },
                category: { event_number_id: eventNumber.id },
              },
              select: {
                athlete_id: true,
                athlete: { select: { full_name: true } },
              },
            })
            if (existingLegacyRegs.length > 0) {
              const names = Array.from(
                new Set(existingLegacyRegs.map((r) => r.athlete.full_name))
              ).join(', ')
              throw new CreateRelayError(
                `Atlet ${names} sudah terdaftar pada nomor estafet ini. Satu atlet hanya dapat mengikuti 1 slot per nomor lomba.`,
                409
              )
            }
          }

          const participationType =
            selectedAthletes.length > 0
              ? computeRelayParticipationType(selectedAthletes.map((a) => a.institution))
              : 'OFFICIAL'

          const team = await tx.relayTeam.create({
            data: {
              event_number_id: eventNumber.id,
              coordinator_user_id: auth.id,
              team_name: cleanTeamName,
              invite_code: inviteCode,
              participation_type: participationType,
              team_status: shouldAutoLock ? 'APPROVED_LOCKED' : 'DRAFT',
              payment_status: 'UNPAID',
              seed_time: cleanSeedTime,
              ...(shouldAutoLock
                ? {
                    submitted_at: now,
                    approved_at: now,
                    locked_at: now,
                  }
                : {}),
              ...(selectedAthletes.length > 0
                ? {
                    members: {
                      create: selectedAthletes.map((ath) => ({
                        event_number_id: eventNumber.id,
                        athlete_id: ath.id,
                        gender_snapshot: ath.gender,
                        requested_by_id: auth.id,
                        confirmed_by_id: auth.id,
                        confirmed_at: now,
                        membership_status: 'CONFIRMED',
                      })),
                    },
                  }
                : {}),
            },
            include: {
              event_number: {
                select: {
                  id: true,
                  event_number: true,
                  name: true,
                  stroke: true,
                  distance_meters: true,
                  gender: true,
                },
              },
              coordinator: {
                select: { id: true, name: true },
              },
              members: {
                include: {
                  athlete: {
                    select: {
                      id: true,
                      full_name: true,
                      gender: true,
                      institution: true,
                    },
                  },
                },
              },
            },
          })

          return team
        })
        break
      } catch (err) {
        if (err instanceof CreateRelayError) {
          return NextResponse.json({ message: err.message }, { status: err.status })
        }
        if (
          err instanceof Prisma.PrismaClientKnownRequestError &&
          err.code === 'P2002'
        ) {
          const target = Array.isArray(err.meta?.target)
            ? err.meta.target.join(',')
            : String(err.meta?.target || '')
          if (target.includes('invite_code') && attempt < MAX_INVITE_CODE_RETRIES - 1) {
            continue
          }
          return NextResponse.json(
            {
              message:
                'Salah satu atlet sudah terdaftar pada nomor estafet ini. Satu atlet hanya dapat mengikuti 1 slot per nomor lomba.',
            },
            { status: 409 }
          )
        }
        throw err
      }
    }

    if (!createdTeam) {
      return NextResponse.json(
        { message: 'Gagal menghasilkan kode undangan unik, silakan coba lagi' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Tim estafet berhasil dibuat',
        data: createdTeam,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('POST /api/relay-teams error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
