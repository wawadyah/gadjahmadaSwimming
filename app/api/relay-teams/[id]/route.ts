import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  resolveAthleteAccess,
  resolveRequestUser,
  sanitizeAthleteForAccess,
} from '@/lib/athleteAuth'
import { computeRelayParticipationType } from '@/lib/relayTeam'

// GET /api/relay-teams/[id]
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = resolveRequestUser(req)
    if (!auth) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const team = await prisma.relayTeam.findUnique({
      where: { id },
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
    })

    if (!team) {
      return NextResponse.json({ message: 'Tim estafet tidak ditemukan' }, { status: 404 })
    }

    const isAdmin = auth.role === 'ADMIN' || auth.role === 'SUPER_ADMIN'
    const isCoordinator = team.coordinator_user_id === auth.id

    const memberAccessList = team.members.map((m) =>
      isAdmin
        ? 'OWNER'
        : resolveAthleteAccess({
            managerId: m.athlete.manager_id,
            userId: auth.id,
            relationships: m.athlete.relationships,
          })
    )

    const hasAthleteRelation = memberAccessList.some((acc) => acc !== null)
    if (!isAdmin && !isCoordinator && !hasAthleteRelation) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const activeMembers = team.members.filter(
      (m) => m.membership_status === 'CONFIRMED'
    )
    const maleConfirmed = activeMembers.filter(
      (m) => m.gender_snapshot === 'MALE'
    ).length
    const femaleConfirmed = activeMembers.filter(
      (m) => m.gender_snapshot === 'FEMALE'
    ).length
    const pendingCount = team.members.filter(
      (m) => m.membership_status === 'PENDING_CONFIRMATION'
    ).length

    const sanitizedMembers = team.members.map((member, idx) => {
      const { relationships: _rels, manager_id: _mgr, ...athleteRest } = member.athlete
      const access = memberAccessList[idx]
      return {
        ...member,
        can_manage: access === 'OWNER' || access === 'MANAGE',
        athlete: sanitizeAthleteForAccess(athleteRest, access, auth.role),
      }
    })

    return NextResponse.json({
      success: true,
      data: {
        ...team,
        members: sanitizedMembers,
        summary: {
          total_confirmed: activeMembers.length,
          male_confirmed: maleConfirmed,
          female_confirmed: femaleConfirmed,
          pending_count: pendingCount,
          computed_participation_type: computeRelayParticipationType(
            activeMembers.map((m) => m.athlete.institution)
          ),
        },
      },
    })
  } catch (error) {
    console.error('GET /api/relay-teams/[id] error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
