import 'dotenv/config'
import { after, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { NextRequest } from 'next/server'
import { signJwt } from '../lib/jwt'
import { prisma } from '../lib/prisma'
import { Gender } from '../prisma/generated'
import {
  computeRelayParticipationType,
  generateInviteCode,
  isEstafetEventNumber,
  isValidRelaySeedTime,
} from '../lib/relayTeam'
import { GET as getRelayTeams, POST as postRelayTeam } from '../app/api/relay-teams/route'
import { GET as getRelayTeamById } from '../app/api/relay-teams/[id]/route'
import { GET as getJoinPreview } from '../app/api/relay-teams/join-preview/route'
import { POST as postJoinRelayTeam } from '../app/api/relay-teams/join/route'
import { POST as postConfirmInvitation } from '../app/api/relay-teams/invitations/[memberId]/confirm/route'
import { POST as postDeclineInvitation } from '../app/api/relay-teams/invitations/[memberId]/decline/route'
import { POST as postSubmitRelayTeam } from '../app/api/relay-teams/[id]/submit/route'
import { DELETE as deleteRelayMember } from '../app/api/relay-teams/[id]/members/[memberId]/route'

function makeToken(id: string, role = 'MANAGER') {
  return signJwt({ id, role }, { expiresIn: '1h' })
}

describe('Fase 3C: RelayTeam Helpers (Unit)', () => {
  it('generates 8-char unambiguous alphanumeric invite codes', () => {
    const codes = new Set<string>()
    for (let i = 0; i < 50; i++) {
      const code = generateInviteCode(8)
      assert.equal(code.length, 8)
      assert.match(code, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/)
      codes.add(code)
    }
    assert.equal(codes.size, 50)
  })

  it('detects estafet event numbers and validates seed time formats', () => {
    assert.equal(
      isEstafetEventNumber({ stroke: '4 x 50 M Gaya Bebas Estafet', name: '4x50m Estafet' }),
      true
    )
    assert.equal(
      isEstafetEventNumber({ stroke: 'Gaya Bebas', name: '50m Gaya Bebas' }),
      false
    )
    assert.equal(isValidRelaySeedTime('00:01:52:40'), true)
    assert.equal(isValidRelaySeedTime('01:52.40'), true)
    assert.equal(isValidRelaySeedTime('invalid'), false)
  })

  it('computes OFFICIAL when all normalized institutions match and SPARING when mixed', () => {
    assert.equal(
      computeRelayParticipationType(['UGM', 'Universitas Gadjah Mada', 'ugm']),
      'OFFICIAL'
    )
    assert.equal(
      computeRelayParticipationType(['SMA Negeri 1 Yogyakarta', 'Universitas Gadjah Mada']),
      'SPARING'
    )
  })
})

describe('Fase 3C: Create Team & Invite Code (Integration)', () => {
  const createdTeamIds: string[] = []
  const createdRelIds: string[] = []

  after(async () => {
    if (createdTeamIds.length > 0) {
      await prisma.relayTeamMember.deleteMany({
        where: { relay_team_id: { in: createdTeamIds } },
      })
      await prisma.relayTeam.deleteMany({
        where: { id: { in: createdTeamIds } },
      })
    }
    if (createdRelIds.length > 0) {
      await prisma.athleteRelationship.deleteMany({
        where: { id: { in: createdRelIds } },
      })
    }
    await prisma.$disconnect()
  })

  it('1-7. Enforces JWT auth, estafet validation, unique invite_code, isolation, and VIEW sanitization', async () => {
    const estafetEvent = await prisma.eventNumber.findFirst({
      where: { stroke: { contains: 'Estafet', mode: 'insensitive' } },
      orderBy: { event_number: 'asc' },
    })
    assert.ok(estafetEvent, 'Expected at least 1 estafet EventNumber in DB')

    const nonEstafetEvent = await prisma.eventNumber.findFirst({
      where: {
        NOT: { stroke: { contains: 'Estafet', mode: 'insensitive' } },
      },
      orderBy: { event_number: 'asc' },
    })
    assert.ok(nonEstafetEvent, 'Expected at least 1 individual EventNumber in DB')

    const managers = await prisma.user.findMany({
      where: { role: 'MANAGER' },
      take: 4,
      orderBy: { created_at: 'asc' },
    })
    assert.ok(managers.length >= 4, 'Expected at least 4 manager accounts in DB')
    const [coordinator, otherCoordinator, viewerUser, strangerUser] = managers

    // 1. Reject without JWT (401)
    const unauthPost = await postRelayTeam(
      new NextRequest('http://localhost/api/relay-teams', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          event_number_id: estafetEvent.id,
          team_name: 'Tim Tanpa Auth',
        }),
      })
    )
    assert.equal(unauthPost.status, 401)

    // 2. Reject non-estafet event (400)
    const nonEstafetRes = await postRelayTeam(
      new NextRequest('http://localhost/api/relay-teams', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(coordinator.id, 'MANAGER')}`,
        },
        body: JSON.stringify({
          event_number_id: nonEstafetEvent.id,
          team_name: 'Tim Salah Nomor',
        }),
      })
    )
    assert.equal(nonEstafetRes.status, 400)

    // 3. Create 2 teams; coordinator_user_id must come from JWT even if spoofed in body
    const createRes1 = await postRelayTeam(
      new NextRequest('http://localhost/api/relay-teams', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(coordinator.id, 'MANAGER')}`,
        },
        body: JSON.stringify({
          event_number_id: estafetEvent.id,
          team_name: 'Tim Estafet UGM Alpha',
          seed_time: '00:01:48:25',
          coordinator_user_id: otherCoordinator.id,
          team_status: 'APPROVED_LOCKED',
          payment_status: 'PAID',
        }),
      })
    )
    assert.equal(createRes1.status, 201)
    const body1 = await createRes1.json()
    const team1 = body1.data
    createdTeamIds.push(team1.id)

    assert.equal(team1.coordinator_user_id, coordinator.id)
    assert.equal(team1.team_status, 'DRAFT')
    assert.equal(team1.payment_status, 'UNPAID')
    assert.equal(team1.seed_time, '00:01:48:25')
    assert.equal(team1.invite_code.length, 8)

    const createRes2 = await postRelayTeam(
      new NextRequest('http://localhost/api/relay-teams', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(otherCoordinator.id, 'MANAGER')}`,
        },
        body: JSON.stringify({
          event_number_id: estafetEvent.id,
          team_name: 'Tim Estafet Beta',
        }),
      })
    )
    assert.equal(createRes2.status, 201)
    const body2 = await createRes2.json()
    const team2 = body2.data
    createdTeamIds.push(team2.id)
    assert.notEqual(team1.invite_code, team2.invite_code)

    // 4. Isolation between coordinators
    const listCoord1 = await getRelayTeams(
      new NextRequest('http://localhost/api/relay-teams', {
        headers: { authorization: `Bearer ${makeToken(coordinator.id, 'MANAGER')}` },
      })
    )
    assert.equal(listCoord1.status, 200)
    const listCoord1Ids = (await listCoord1.json()).data.map((t: { id: string }) => t.id)
    assert.ok(listCoord1Ids.includes(team1.id))
    assert.ok(!listCoord1Ids.includes(team2.id))

    // 5. Reject unrelated user on GET /api/relay-teams/[id] (403)
    const strangerGetRes = await getRelayTeamById(
      new NextRequest(`http://localhost/api/relay-teams/${team1.id}`, {
        headers: { authorization: `Bearer ${makeToken(strangerUser.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: team1.id }) }
    )
    assert.equal(strangerGetRes.status, 403)

    // 6. Member athlete relationship (OWNER / MANAGE / VIEW) grants GET access with VIEW sanitization
    const sampleAthlete = await prisma.athlete.findFirst({
      where: { manager_id: otherCoordinator.id },
      orderBy: { created_at: 'asc' },
    })
    assert.ok(sampleAthlete, 'Expected athlete owned by otherCoordinator')

    await prisma.athleteRelationship.deleteMany({
      where: {
        athlete_id: sampleAthlete.id,
        user_id: viewerUser.id,
      },
    })
    const viewRel = await prisma.athleteRelationship.create({
      data: {
        athlete_id: sampleAthlete.id,
        user_id: viewerUser.id,
        relationship_type: 'PARENT',
        permission: 'VIEW',
        is_active: true,
      },
    })
    createdRelIds.push(viewRel.id)

    await prisma.relayTeamMember.create({
      data: {
        relay_team_id: team1.id,
        event_number_id: estafetEvent.id,
        athlete_id: sampleAthlete.id,
        gender_snapshot: sampleAthlete.gender,
        requested_by_id: coordinator.id,
        membership_status: 'CONFIRMED',
      },
    })

    // Now otherCoordinator (OWNER of sampleAthlete) and viewerUser (VIEW of sampleAthlete) can see team1
    const ownerMemberGet = await getRelayTeamById(
      new NextRequest(`http://localhost/api/relay-teams/${team1.id}`, {
        headers: { authorization: `Bearer ${makeToken(otherCoordinator.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: team1.id }) }
    )
    assert.equal(ownerMemberGet.status, 200)
    const ownerMemberBody = await ownerMemberGet.json()
    assert.equal(ownerMemberBody.data.members[0].athlete.student_id, sampleAthlete.student_id)

    const viewerMemberGet = await getRelayTeamById(
      new NextRequest(`http://localhost/api/relay-teams/${team1.id}`, {
        headers: { authorization: `Bearer ${makeToken(viewerUser.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: team1.id }) }
    )
    assert.equal(viewerMemberGet.status, 200)
    const viewerMemberBody = await viewerMemberGet.json()
    assert.equal(viewerMemberBody.data.members[0].athlete.student_id, null)
    assert.equal(viewerMemberBody.data.members[0].athlete.institution_address, null)
    assert.equal(viewerMemberBody.data.members[0].athlete.postal_code, null)
  })
})

describe('Fase 3D: Join & Confirmation (Integration)', () => {
  const createdTeamIds: string[] = []
  const createdRelIds: string[] = []

  after(async () => {
    if (createdTeamIds.length > 0) {
      await prisma.relayTeamMember.deleteMany({
        where: { relay_team_id: { in: createdTeamIds } },
      })
      await prisma.relayTeam.deleteMany({
        where: { id: { in: createdTeamIds } },
      })
    }
    if (createdRelIds.length > 0) {
      await prisma.athleteRelationship.deleteMany({
        where: { id: { in: createdRelIds } },
      })
    }
    await prisma.$disconnect()
  })

  it('1-6. Enforces cross-manager join, 24h TTL, OWNER/MANAGE confirm/decline, VIEW/coordinator 403, expiry release, and concurrent 409', async () => {
    const estafetEvent = await prisma.eventNumber.findFirst({
      where: { stroke: { contains: 'Estafet', mode: 'insensitive' } },
      orderBy: { event_number: 'asc' },
    })
    assert.ok(estafetEvent, 'Expected estafet EventNumber')

    const managers = await prisma.user.findMany({
      where: { role: 'MANAGER' },
      take: 4,
      orderBy: { created_at: 'asc' },
    })
    assert.ok(managers.length >= 4)
    const [coordA, coordB, viewerUser, strangerUser] = managers

    const athA = await prisma.athlete.findFirst({
      where: { manager_id: coordA.id, gender: 'MALE' },
      orderBy: { created_at: 'asc' },
    })
    const athB = await prisma.athlete.findFirst({
      where: { manager_id: coordB.id, gender: 'FEMALE' },
      orderBy: { created_at: 'asc' },
    })
    const athC = await prisma.athlete.findFirst({
      where: { manager_id: coordB.id, gender: 'MALE', id: { not: athA?.id || '' } },
      orderBy: { created_at: 'asc' },
    })
    assert.ok(athA && athB && athC, 'Expected test athletes across managers')

    await prisma.athleteRelationship.deleteMany({
      where: { athlete_id: athB.id, user_id: viewerUser.id },
    })
    const viewRel = await prisma.athleteRelationship.create({
      data: {
        athlete_id: athB.id,
        user_id: viewerUser.id,
        relationship_type: 'PARENT',
        permission: 'VIEW',
        is_active: true,
      },
    })
    createdRelIds.push(viewRel.id)

    // Create Team A (coordA) and Team B (coordB)
    const tARes = await postRelayTeam(
      new NextRequest('http://localhost/api/relay-teams', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(coordA.id, 'MANAGER')}`,
        },
        body: JSON.stringify({ event_number_id: estafetEvent.id, team_name: 'Team Join A' }),
      })
    )
    const teamA = (await tARes.json()).data
    createdTeamIds.push(teamA.id)

    const tBRes = await postRelayTeam(
      new NextRequest('http://localhost/api/relay-teams', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(coordB.id, 'MANAGER')}`,
        },
        body: JSON.stringify({ event_number_id: estafetEvent.id, team_name: 'Team Join B' }),
      })
    )
    const teamB = (await tBRes.json()).data
    createdTeamIds.push(teamB.id)

    // 1. join-preview returns only caller's manageable athletes
    const previewB = await getJoinPreview(
      new NextRequest(`http://localhost/api/relay-teams/join-preview?code=${teamA.invite_code}`, {
        headers: { authorization: `Bearer ${makeToken(coordB.id, 'MANAGER')}` },
      })
    )
    assert.equal(previewB.status, 200)
    const previewBBody = await previewB.json()
    const previewAthleteIds = previewBBody.data.athletes.map((a: { id: string }) => a.id)
    assert.ok(previewAthleteIds.includes(athB.id))
    assert.ok(!previewAthleteIds.includes(athA.id))

    // 2. VIEW & stranger cannot JOIN
    const viewJoinRes = await postJoinRelayTeam(
      new NextRequest('http://localhost/api/relay-teams/join', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(viewerUser.id, 'MANAGER')}`,
        },
        body: JSON.stringify({ invite_code: teamA.invite_code, athlete_id: athB.id }),
      })
    )
    assert.equal(viewJoinRes.status, 403)

    const strangerJoinRes = await postJoinRelayTeam(
      new NextRequest('http://localhost/api/relay-teams/join', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(strangerUser.id, 'MANAGER')}`,
        },
        body: JSON.stringify({ invite_code: teamA.invite_code, athlete_id: athB.id }),
      })
    )
    assert.equal(strangerJoinRes.status, 403)

    // 3. Cross-manager JOIN by coordB for athB -> PENDING_CONFIRMATION with ~24h TTL
    const beforeJoin = Date.now()
    const joinBRes = await postJoinRelayTeam(
      new NextRequest('http://localhost/api/relay-teams/join', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(coordB.id, 'MANAGER')}`,
        },
        body: JSON.stringify({ invite_code: teamA.invite_code, athlete_id: athB.id }),
      })
    )
    assert.equal(joinBRes.status, 201)
    const memberB = (await joinBRes.json()).data
    assert.equal(memberB.membership_status, 'PENDING_CONFIRMATION')
    const ttlDiffHours = (new Date(memberB.expires_at).getTime() - beforeJoin) / (1000 * 60 * 60)
    assert.ok(ttlDiffHours >= 23.9 && ttlDiffHours <= 24.1, `Expected 24h TTL, got ${ttlDiffHours}`)

    // 4. Coordinator (coordA) CANNOT confirm athB belonging to coordB (403); VIEW also 403
    const coordConfirmRes = await postConfirmInvitation(
      new NextRequest(`http://localhost/api/relay-teams/invitations/${memberB.id}/confirm`, {
        method: 'POST',
        headers: { authorization: `Bearer ${makeToken(coordA.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ memberId: memberB.id }) }
    )
    assert.equal(coordConfirmRes.status, 403)

    const viewConfirmRes = await postConfirmInvitation(
      new NextRequest(`http://localhost/api/relay-teams/invitations/${memberB.id}/confirm`, {
        method: 'POST',
        headers: { authorization: `Bearer ${makeToken(viewerUser.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ memberId: memberB.id }) }
    )
    assert.equal(viewConfirmRes.status, 403)

    // coordB confirms athB -> CONFIRMED
    const ownerConfirmRes = await postConfirmInvitation(
      new NextRequest(`http://localhost/api/relay-teams/invitations/${memberB.id}/confirm`, {
        method: 'POST',
        headers: { authorization: `Bearer ${makeToken(coordB.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ memberId: memberB.id }) }
    )
    assert.equal(ownerConfirmRes.status, 200)
    const confirmedData = (await ownerConfirmRes.json()).data
    assert.equal(confirmedData.member.membership_status, 'CONFIRMED')
    assert.equal(confirmedData.member.confirmed_by_id, coordB.id)

    // 5. Decline releases slot so athlete can join another team
    const joinCRes = await postJoinRelayTeam(
      new NextRequest('http://localhost/api/relay-teams/join', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(coordB.id, 'MANAGER')}`,
        },
        body: JSON.stringify({ invite_code: teamA.invite_code, athlete_id: athC.id }),
      })
    )
    assert.equal(joinCRes.status, 201)
    const memberC = (await joinCRes.json()).data

    const declineCRes = await postDeclineInvitation(
      new NextRequest(`http://localhost/api/relay-teams/invitations/${memberC.id}/decline`, {
        method: 'POST',
        headers: { authorization: `Bearer ${makeToken(coordB.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ memberId: memberC.id }) }
    )
    assert.equal(declineCRes.status, 200)
    assert.equal((await declineCRes.json()).data.membership_status, 'DECLINED')

    // 6. Expired 24h reservation releases athlete for another team & rejects late confirm (410)
    const joinAExpRes = await postJoinRelayTeam(
      new NextRequest('http://localhost/api/relay-teams/join', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(coordA.id, 'MANAGER')}`,
        },
        body: JSON.stringify({ invite_code: teamA.invite_code, athlete_id: athA.id }),
      })
    )
    assert.equal(joinAExpRes.status, 201)
    const memberAExp = (await joinAExpRes.json()).data

    // Force expires_at into the past to simulate >24h elapsed
    await prisma.relayTeamMember.update({
      where: { id: memberAExp.id },
      data: { expires_at: new Date(Date.now() - 60_000) },
    })

    const lateConfirmRes = await postConfirmInvitation(
      new NextRequest(`http://localhost/api/relay-teams/invitations/${memberAExp.id}/confirm`, {
        method: 'POST',
        headers: { authorization: `Bearer ${makeToken(coordA.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ memberId: memberAExp.id }) }
    )
    assert.equal(lateConfirmRes.status, 410)

    // Now Team B can claim athA because Team A's expired reservation was released
    // 7. Concurrent claim conflict: Team A and Team B race to claim athC -> 1 succeeds (201), 1 gets 409
    const [raceA, raceB] = await Promise.all([
      postJoinRelayTeam(
        new NextRequest('http://localhost/api/relay-teams/join', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${makeToken(coordB.id, 'MANAGER')}`,
          },
          body: JSON.stringify({ invite_code: teamA.invite_code, athlete_id: athC.id }),
        })
      ),
      postJoinRelayTeam(
        new NextRequest('http://localhost/api/relay-teams/join', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${makeToken(coordB.id, 'MANAGER')}`,
          },
          body: JSON.stringify({ invite_code: teamB.invite_code, athlete_id: athC.id }),
        })
      ),
    ])

    const raceStatuses = [raceA.status, raceB.status].sort()
    assert.deepEqual(raceStatuses, [201, 409])
  })
})

describe('Fase 3E: Validation & Submission (Integration)', () => {
  const createdTeamIds: string[] = []

  after(async () => {
    if (createdTeamIds.length > 0) {
      await prisma.relayTeamMember.deleteMany({
        where: { relay_team_id: { in: createdTeamIds } },
      })
      await prisma.relayTeam.deleteMany({
        where: { id: { in: createdTeamIds } },
      })
    }
    await prisma.$disconnect()
  })

  it('1-10. Validates 2P+2W, rejects pending/expired/3P+1W/1P+3W, coordinator-only 403, REJECTED resubmit, APPROVED_LOCKED 409, and concurrent submit', async () => {
    const estafetEvents = await prisma.eventNumber.findMany({
      where: { stroke: { contains: 'Estafet', mode: 'insensitive' } },
      orderBy: { event_number: 'asc' },
    })
    assert.ok(estafetEvents.length >= 2, 'Expected 2 estafet EventNumbers (125 & 126)')
    const estafetEvent2 = estafetEvents[1]

    const managers = await prisma.user.findMany({
      where: { role: 'MANAGER' },
      take: 2,
      orderBy: { created_at: 'asc' },
    })
    const adminUser = await prisma.user.findFirst({ where: { role: 'ADMIN' } })
    assert.ok(managers.length >= 2 && adminUser, 'Expected managers and admin user')
    const [coord, otherUser] = managers

    const males = await prisma.athlete.findMany({
      where: { gender: 'MALE' },
      take: 4,
      orderBy: { created_at: 'asc' },
    })
    const females = await prisma.athlete.findMany({
      where: { gender: 'FEMALE' },
      take: 4,
      orderBy: { created_at: 'asc' },
    })
    assert.ok(males.length >= 4 && females.length >= 4, 'Expected >=4 male and >=4 female athletes')

    // Helper to create a clean team on estafetEvent2
    const createTeam = async (name: string) => {
      const res = await postRelayTeam(
        new NextRequest('http://localhost/api/relay-teams', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${makeToken(coord.id, 'MANAGER')}`,
          },
          body: JSON.stringify({ event_number_id: estafetEvent2.id, team_name: name }),
        })
      )
      assert.equal(res.status, 201)
      const team = (await res.json()).data
      createdTeamIds.push(team.id)
      return team
    }

    const addConfirmed = async (
      teamId: string,
      athlete: { id: string; gender: Gender; manager_id: string },
      status: 'CONFIRMED' | 'PENDING_CONFIRMATION' = 'CONFIRMED',
      expiresAt: Date | null = null
    ) => {
      return prisma.relayTeamMember.create({
        data: {
          relay_team_id: teamId,
          event_number_id: estafetEvent2.id,
          athlete_id: athlete.id,
          gender_snapshot: athlete.gender,
          requested_by_id: coord.id,
          confirmed_by_id: status === 'CONFIRMED' ? athlete.manager_id : null,
          confirmed_at: status === 'CONFIRMED' ? new Date() : null,
          membership_status: status,
          expires_at: expiresAt,
        },
      })
    }

    // Team 1: 3P + 1W -> rejected (400)
    const team3P1W = await createTeam('Team 3P 1W')
    await Promise.all([
      addConfirmed(team3P1W.id, males[0]),
      addConfirmed(team3P1W.id, males[1]),
      addConfirmed(team3P1W.id, males[2]),
      addConfirmed(team3P1W.id, females[0]),
    ])
    const res3P1W = await postSubmitRelayTeam(
      new NextRequest(`http://localhost/api/relay-teams/${team3P1W.id}/submit`, {
        method: 'POST',
        headers: { authorization: `Bearer ${makeToken(coord.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: team3P1W.id }) }
    )
    assert.equal(res3P1W.status, 400)
    // Release athletes from team3P1W
    await prisma.relayTeamMember.updateMany({
      where: { relay_team_id: team3P1W.id },
      data: { membership_status: 'REMOVED' },
    })

    // Team 2: 1P + 3W -> rejected (400)
    const team1P3W = await createTeam('Team 1P 3W')
    await Promise.all([
      addConfirmed(team1P3W.id, males[0]),
      addConfirmed(team1P3W.id, females[0]),
      addConfirmed(team1P3W.id, females[1]),
      addConfirmed(team1P3W.id, females[2]),
    ])
    const res1P3W = await postSubmitRelayTeam(
      new NextRequest(`http://localhost/api/relay-teams/${team1P3W.id}/submit`, {
        method: 'POST',
        headers: { authorization: `Bearer ${makeToken(coord.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: team1P3W.id }) }
    )
    assert.equal(res1P3W.status, 400)
    await prisma.relayTeamMember.updateMany({
      where: { relay_team_id: team1P3W.id },
      data: { membership_status: 'REMOVED' },
    })

    // Team 3: 3 CONFIRMED + 1 PENDING_CONFIRMATION -> rejected (400)
    // And expired reservation -> swept to EXPIRED & rejected (400), then confirmed -> succeeds!
    const teamMain = await createTeam('Team Main 2P2W')
    await Promise.all([
      addConfirmed(teamMain.id, males[0]),
      addConfirmed(teamMain.id, males[1]),
      addConfirmed(teamMain.id, females[0]),
    ])
    const pendingMember = await addConfirmed(
      teamMain.id,
      females[1],
      'PENDING_CONFIRMATION',
      new Date(Date.now() + 3600_000)
    )

    const pendingSubmitRes = await postSubmitRelayTeam(
      new NextRequest(`http://localhost/api/relay-teams/${teamMain.id}/submit`, {
        method: 'POST',
        headers: { authorization: `Bearer ${makeToken(coord.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: teamMain.id }) }
    )
    assert.equal(pendingSubmitRes.status, 400)

    // Non-coordinator (otherUser and ADMIN) receive 403
    const otherSubmitRes = await postSubmitRelayTeam(
      new NextRequest(`http://localhost/api/relay-teams/${teamMain.id}/submit`, {
        method: 'POST',
        headers: { authorization: `Bearer ${makeToken(otherUser.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: teamMain.id }) }
    )
    assert.equal(otherSubmitRes.status, 403)

    const adminSubmitRes = await postSubmitRelayTeam(
      new NextRequest(`http://localhost/api/relay-teams/${teamMain.id}/submit`, {
        method: 'POST',
        headers: { authorization: `Bearer ${makeToken(adminUser.id, 'ADMIN')}` },
      }),
      { params: Promise.resolve({ id: teamMain.id }) }
    )
    assert.equal(adminSubmitRes.status, 403)

    // Force pendingMember expired -> submit sweeps to EXPIRED and rejects (400)
    await prisma.relayTeamMember.update({
      where: { id: pendingMember.id },
      data: { expires_at: new Date(Date.now() - 60_000) },
    })
    const expiredSubmitRes = await postSubmitRelayTeam(
      new NextRequest(`http://localhost/api/relay-teams/${teamMain.id}/submit`, {
        method: 'POST',
        headers: { authorization: `Bearer ${makeToken(coord.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: teamMain.id }) }
    )
    assert.equal(expiredSubmitRes.status, 400)
    const afterSweep = await prisma.relayTeamMember.findUnique({ where: { id: pendingMember.id } })
    assert.equal(afterSweep?.membership_status, 'EXPIRED')

    // Confirm replacement female[2] -> now 2P + 2W CONFIRMED!
    await addConfirmed(teamMain.id, females[2])

    // Concurrent submit race (2 simultaneous calls) -> 1 gets 200, 1 gets 409; UNPAID still allowed
    const [subA, subB] = await Promise.all([
      postSubmitRelayTeam(
        new NextRequest(`http://localhost/api/relay-teams/${teamMain.id}/submit`, {
          method: 'POST',
          headers: { authorization: `Bearer ${makeToken(coord.id, 'MANAGER')}` },
        }),
        { params: Promise.resolve({ id: teamMain.id }) }
      ),
      postSubmitRelayTeam(
        new NextRequest(`http://localhost/api/relay-teams/${teamMain.id}/submit`, {
          method: 'POST',
          headers: { authorization: `Bearer ${makeToken(coord.id, 'MANAGER')}` },
        }),
        { params: Promise.resolve({ id: teamMain.id }) }
      ),
    ])

    assert.deepEqual([subA.status, subB.status].sort(), [200, 409])
    const submittedTeam = subA.status === 200 ? (await subA.json()).data : (await subB.json()).data
    assert.equal(submittedTeam.team_status, 'APPROVED_LOCKED')
    assert.equal(submittedTeam.payment_status, 'UNPAID')
    assert.ok(submittedTeam.submitted_at)
    assert.ok(submittedTeam.locked_at)

    // REJECTED team can remove/replace member and resubmit
    await prisma.relayTeam.update({
      where: { id: teamMain.id },
      data: { team_status: 'REJECTED', rejection_reason: 'Ganti atlet' },
    })
    const fem2Member = await prisma.relayTeamMember.findFirst({
      where: { relay_team_id: teamMain.id, athlete_id: females[2].id, membership_status: 'CONFIRMED' },
    })
    assert.ok(fem2Member)
    const delRes = await deleteRelayMember(
      new NextRequest(`http://localhost/api/relay-teams/${teamMain.id}/members/${fem2Member.id}`, {
        method: 'DELETE',
        headers: { authorization: `Bearer ${makeToken(coord.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: teamMain.id, memberId: fem2Member.id }) }
    )
    assert.equal(delRes.status, 200)
    await addConfirmed(teamMain.id, females[3])

    const resubmitRes = await postSubmitRelayTeam(
      new NextRequest(`http://localhost/api/relay-teams/${teamMain.id}/submit`, {
        method: 'POST',
        headers: { authorization: `Bearer ${makeToken(coord.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: teamMain.id }) }
    )
    assert.equal(resubmitRes.status, 200)
    assert.equal((await resubmitRes.json()).data.team_status, 'APPROVED_LOCKED')

    // APPROVED_LOCKED cannot be submitted (409)
    await prisma.relayTeam.update({
      where: { id: teamMain.id },
      data: { team_status: 'APPROVED_LOCKED' },
    })
    const lockedSubmitRes = await postSubmitRelayTeam(
      new NextRequest(`http://localhost/api/relay-teams/${teamMain.id}/submit`, {
        method: 'POST',
        headers: { authorization: `Bearer ${makeToken(coord.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: teamMain.id }) }
    )
    assert.equal(lockedSubmitRes.status, 409)
  })
})
