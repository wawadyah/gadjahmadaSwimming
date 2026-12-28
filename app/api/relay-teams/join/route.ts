import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@/prisma/generated'
import {
  canManageAthlete,
  getAthleteAccess,
  resolveRequestUser,
} from '@/lib/athleteAuth'
import { checkRegistrationOpen } from '@/lib/registrationWindow'
import {
  computeRelayInviteExpiry,
  expireStaleRelayReservations,
  isEstafetEventNumber,
  isTeamAcceptingMembers,
} from '@/lib/relayTeam'

class JoinRelayError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

// POST /api/relay-teams/join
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

    const { invite_code, athlete_id } = body as {
      invite_code?: unknown
      athlete_id?: unknown
    }

    if (typeof invite_code !== 'string' || !invite_code.trim()) {
      return NextResponse.json({ message: 'invite_code wajib diisi' }, { status: 400 })
    }
    if (typeof athlete_id !== 'string' || !athlete_id.trim()) {
      return NextResponse.json({ message: 'athlete_id wajib diisi' }, { status: 400 })
    }

    const cleanCode = invite_code.trim().toUpperCase()
    const cleanAthleteId = athlete_id.trim()

    // Enforce Fase 1 authorization: only OWNER or MANAGE can join an athlete
    const { exists, access } = await getAthleteAccess(cleanAthleteId, auth.id)
    if (!exists) {
      return NextResponse.json({ message: 'Atlet tidak ditemukan' }, { status: 404 })
    }
    if (!canManageAthlete(access)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const now = new Date()
    const expiresAt = computeRelayInviteExpiry(now)

    const member = await prisma.$transaction(async (tx) => {
      const team = await tx.relayTeam.findUnique({
        where: { invite_code: cleanCode },
        include: {
          event_number: { select: { id: true, name: true, stroke: true } },
        },
      })

      if (!team) {
        throw new JoinRelayError('Kode undangan tidak ditemukan', 404)
      }

      // Lock RelayTeam row to serialize concurrent slot checks
      await tx.$queryRaw`SELECT id FROM "RelayTeam" WHERE id = ${team.id}::uuid FOR UPDATE`

      if (!isEstafetEventNumber(team.event_number)) {
        throw new JoinRelayError('Nomor lomba tim bukan nomor estafet', 400)
      }

      if (!isTeamAcceptingMembers(team.team_status)) {
        throw new JoinRelayError(
          'Tim sudah tidak menerima anggota baru pada status saat ini',
          400
        )
      }

      const athlete = await tx.athlete.findUnique({
        where: { id: cleanAthleteId },
        select: { id: true, gender: true, institution: true },
      })
      if (!athlete) {
        throw new JoinRelayError('Atlet tidak ditemukan', 404)
      }
      if (!athlete.institution || !athlete.institution.trim()) {
        throw new JoinRelayError(
          'Atlet wajib memiliki identitas institusi sebelum bergabung tim estafet',
          400
        )
      }

      // Release stale PENDING_CONFIRMATION reservations before slot & conflict checks
      await expireStaleRelayReservations(
        tx,
        { relayTeamId: team.id, eventNumberId: team.event_number_id },
        now
      )
      await expireStaleRelayReservations(
        tx,
        { athleteId: cleanAthleteId, eventNumberId: team.event_number_id },
        now
      )

      // Anti-duplikasi 1: cek klaim aktif pada nomor estafet yang sama di RelayTeam lain
      const existingActiveEventClaim = await tx.relayTeamMember.findFirst({
        where: {
          athlete_id: cleanAthleteId,
          event_number_id: team.event_number_id,
          OR: [
            { membership_status: 'CONFIRMED' },
            {
              membership_status: 'PENDING_CONFIRMATION',
              OR: [{ expires_at: null }, { expires_at: { gte: now } }],
            },
          ],
        },
        select: { id: true, relay_team_id: true },
      })
      if (existingActiveEventClaim) {
        throw new JoinRelayError(
          existingActiveEventClaim.relay_team_id === team.id
            ? 'Atlet sudah tergabung atau menunggu konfirmasi pada tim ini'
            : 'Atlet sudah terdaftar atau memiliki undangan aktif pada nomor estafet ini. Satu atlet hanya dapat mengikuti 1 slot per nomor lomba.',
          409
        )
      }

      // Anti-duplikasi 2: cek registrasi estafet legacy pada nomor lomba yang sama
      const existingLegacyReg = await tx.registration.findFirst({
        where: {
          athlete_id: cleanAthleteId,
          category: { event_number_id: team.event_number_id },
        },
        select: { id: true },
      })
      if (existingLegacyReg) {
        throw new JoinRelayError(
          'Atlet sudah terdaftar pada nomor estafet ini. Satu atlet hanya dapat mengikuti 1 slot per nomor lomba.',
          409
        )
      }

      const activeTeamMembers = await tx.relayTeamMember.findMany({
        where: {
          relay_team_id: team.id,
          membership_status: { in: ['PENDING_CONFIRMATION', 'CONFIRMED'] },
        },
        select: { id: true, athlete_id: true, gender_snapshot: true },
      })

      if (activeTeamMembers.length >= 4) {
        throw new JoinRelayError('Tim estafet sudah penuh (maksimal 4 anggota)', 409)
      }

      const sameGenderCount = activeTeamMembers.filter(
        (m) => m.gender_snapshot === athlete.gender
      ).length
      if (sameGenderCount >= 2) {
        throw new JoinRelayError(
          `Slot ${athlete.gender === 'MALE' ? 'Putra' : 'Putri'} pada tim ini sudah penuh (maksimal 2)`,
          409
        )
      }

      // Check if an inactive row (DECLINED/EXPIRED/REMOVED) exists for this (team, athlete)
      const existingSameTeam = await tx.relayTeamMember.findUnique({
        where: {
          relay_team_id_athlete_id: {
            relay_team_id: team.id,
            athlete_id: cleanAthleteId,
          },
        },
        select: { id: true, membership_status: true },
      })

      if (existingSameTeam) {
        if (
          existingSameTeam.membership_status === 'PENDING_CONFIRMATION' ||
          existingSameTeam.membership_status === 'CONFIRMED'
        ) {
          throw new JoinRelayError('Atlet sudah tergabung atau menunggu konfirmasi pada tim ini', 409)
        }
        return tx.relayTeamMember.update({
          where: { id: existingSameTeam.id },
          data: {
            gender_snapshot: athlete.gender,
            requested_by_id: auth.id,
            confirmed_by_id: null,
            confirmed_at: null,
            membership_status: 'PENDING_CONFIRMATION',
            expires_at: expiresAt,
          },
        })
      }

      return tx.relayTeamMember.create({
        data: {
          relay_team_id: team.id,
          event_number_id: team.event_number_id,
          athlete_id: cleanAthleteId,
          gender_snapshot: athlete.gender,
          requested_by_id: auth.id,
          membership_status: 'PENDING_CONFIRMATION',
          expires_at: expiresAt,
        },
      })
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Permintaan bergabung berhasil dibuat dan menunggu konfirmasi (berlaku 24 jam)',
        data: member,
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof JoinRelayError) {
      return NextResponse.json({ message: error.message }, { status: error.status })
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return NextResponse.json(
        { message: 'Atlet sudah memiliki klaim aktif atau undangan tertunda pada nomor estafet ini' },
        { status: 409 }
      )
    }
    console.error('POST /api/relay-teams/join error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
