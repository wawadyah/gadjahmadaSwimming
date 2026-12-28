import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'
import { isTeamAcceptingMembers } from '@/lib/relayTeam'

// GET /api/relay-teams/join-preview?code=XXXX
export async function GET(req: NextRequest) {
  try {
    const auth = resolveRequestUser(req)
    if (!auth) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const rawCode = req.nextUrl.searchParams.get('code')
    if (!rawCode || !rawCode.trim()) {
      return NextResponse.json({ message: 'Parameter code wajib diisi' }, { status: 400 })
    }

    const inviteCode = rawCode.trim().toUpperCase()
    const now = new Date()

    const team = await prisma.relayTeam.findUnique({
      where: { invite_code: inviteCode },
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
          where: {
            OR: [
              { membership_status: 'CONFIRMED' },
              {
                membership_status: 'PENDING_CONFIRMATION',
                OR: [{ expires_at: null }, { expires_at: { gte: now } }],
              },
            ],
          },
          select: {
            gender_snapshot: true,
            membership_status: true,
          },
        },
      },
    })

    if (!team) {
      return NextResponse.json({ message: 'Kode undangan tidak ditemukan' }, { status: 404 })
    }

    const maleCount = team.members.filter((m) => m.gender_snapshot === 'MALE').length
    const femaleCount = team.members.filter((m) => m.gender_snapshot === 'FEMALE').length

    // Fetch only athletes that caller can manage (OWNER or MANAGE)
    const manageableAthletes = await prisma.athlete.findMany({
      where: {
        OR: [
          { manager_id: auth.id },
          {
            relationships: {
              some: {
                user_id: auth.id,
                is_active: true,
                permission: { in: ['OWNER', 'MANAGE'] },
              },
            },
          },
        ],
      },
      select: {
        id: true,
        full_name: true,
        gender: true,
        institution: true,
        institution_type: true,
        relay_team_members: {
          where: {
            event_number_id: team.event_number_id,
            OR: [
              { membership_status: 'CONFIRMED' },
              {
                membership_status: 'PENDING_CONFIRMATION',
                OR: [{ expires_at: null }, { expires_at: { gte: now } }],
              },
            ],
          },
          select: { relay_team_id: true, membership_status: true },
        },
        registrations: {
          where: {
            category: { event_number_id: team.event_number_id },
          },
          select: { id: true },
        },
      },
      orderBy: { full_name: 'asc' },
    })

    const teamAccepting = isTeamAcceptingMembers(team.team_status)
    const eligibleAthletes = manageableAthletes.map((a) => {
      const hasConflict = a.relay_team_members.length > 0 || a.registrations.length > 0
      const genderFull = a.gender === 'MALE' ? maleCount >= 2 : femaleCount >= 2
      let unavailableReason: string | null = null
      if (!teamAccepting) {
        unavailableReason = 'Tim sudah tidak menerima anggota baru'
      } else if (hasConflict) {
        unavailableReason = 'Atlet sudah terdaftar/diundang pada nomor estafet ini (maksimal 1 slot per nomor)'
      } else if (genderFull) {
        unavailableReason = `Slot ${a.gender === 'MALE' ? 'Putra' : 'Putri'} pada tim ini sudah penuh`
      }

      return {
        id: a.id,
        full_name: a.full_name,
        gender: a.gender,
        institution: a.institution,
        institution_type: a.institution_type,
        eligible: unavailableReason === null,
        unavailable_reason: unavailableReason,
      }
    })

    return NextResponse.json({
      success: true,
      data: {
        team: {
          id: team.id,
          team_name: team.team_name,
          invite_code: team.invite_code,
          team_status: team.team_status,
          participation_type: team.participation_type,
          accepting_members: teamAccepting,
          event_number: team.event_number,
          coordinator: team.coordinator,
          slots: {
            total_active: team.members.length,
            male_active: maleCount,
            female_active: femaleCount,
          },
        },
        athletes: eligibleAthletes,
      },
    })
  } catch (error) {
    console.error('GET /api/relay-teams/join-preview error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
