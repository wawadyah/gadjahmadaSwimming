import 'dotenv/config'
import { after, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { NextRequest } from 'next/server'
import { signJwt } from '../lib/jwt'
import { prisma } from '../lib/prisma'
import { POST as postRelayTeam } from '../app/api/relay-teams/route'
import { POST as postJoinRelayTeam } from '../app/api/relay-teams/join/route'
import { POST as postSubmitRelayTeam } from '../app/api/relay-teams/[id]/submit/route'
import { DELETE as deleteRelayMember } from '../app/api/relay-teams/[id]/members/[memberId]/route'
import { GET as adminGetRelayTeams } from '../app/api/admin/relay-teams/route'
import { PATCH as adminVerifyRelayTeam } from '../app/api/admin/relay-teams/[id]/verify/route'

function makeToken(id: string, role: string) {
  return signJwt({ id, role }, { expiresIn: '1h' })
}

describe('Fase 4: Admin Approval & Relay Team Locking (Integration)', () => {
  const createdTeamIds: string[] = []

  after(async () => {
    if (createdTeamIds.length > 0) {
      await prisma.notification.deleteMany({
        where: { related_entity_id: { in: createdTeamIds } },
      })
      await prisma.relayTeamMember.deleteMany({
        where: { relay_team_id: { in: createdTeamIds } },
      })
      await prisma.relayTeam.deleteMany({
        where: { id: { in: createdTeamIds } },
      })
    }
    await prisma.$disconnect()
  })

  it('1-6. Enforces ADMIN/SUPER_ADMIN auth, REJECT+resubmit, APPROVE+APPROVED_LOCKED, lock guards, and concurrent verify 409', async () => {
    const estafetEvent = await prisma.eventNumber.findFirst({
      where: { stroke: { contains: 'Estafet', mode: 'insensitive' } },
      orderBy: { event_number: 'asc' },
    })
    assert.ok(estafetEvent, 'Expected estafet EventNumber')

    const [manager, referee, adminUser, superAdminUser] = await Promise.all([
      prisma.user.findFirst({ where: { role: 'MANAGER' } }),
      prisma.user.findFirst({ where: { role: 'REFEREE' } }),
      prisma.user.findFirst({ where: { role: 'ADMIN' } }),
      prisma.user.findFirst({ where: { role: 'SUPER_ADMIN' } }),
    ])
    assert.ok(manager && adminUser && superAdminUser, 'Expected manager, admin, and superadmin users')

    const males = await prisma.athlete.findMany({
      where: { gender: 'MALE' },
      take: 3,
      orderBy: { created_at: 'asc' },
    })
    const females = await prisma.athlete.findMany({
      where: { gender: 'FEMALE' },
      take: 3,
      orderBy: { created_at: 'asc' },
    })
    assert.ok(males.length >= 3 && females.length >= 3)

    // Create & submit a 2P + 2W team
    const createRes = await postRelayTeam(
      new NextRequest('http://localhost/api/relay-teams', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(manager.id, 'MANAGER')}`,
        },
        body: JSON.stringify({
          event_number_id: estafetEvent.id,
          team_name: 'Team Admin Verify',
        }),
      })
    )
    assert.equal(createRes.status, 201)
    const team = (await createRes.json()).data
    createdTeamIds.push(team.id)

    for (const ath of [males[0], males[1], females[0], females[1]]) {
      await prisma.relayTeamMember.create({
        data: {
          relay_team_id: team.id,
          event_number_id: estafetEvent.id,
          athlete_id: ath.id,
          gender_snapshot: ath.gender,
          requested_by_id: manager.id,
          confirmed_by_id: ath.manager_id,
          confirmed_at: new Date(),
          membership_status: 'CONFIRMED',
        },
      })
    }

    const submitRes = await postSubmitRelayTeam(
      new NextRequest(`http://localhost/api/relay-teams/${team.id}/submit`, {
        method: 'POST',
        headers: { authorization: `Bearer ${makeToken(manager.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: team.id }) }
    )
    assert.equal(submitRes.status, 200)
    // Coordinator submit now directly locks to APPROVED_LOCKED; set legacy SUBMITTED explicitly to test legacy admin verify guard
    assert.equal((await submitRes.json()).data.team_status, 'APPROVED_LOCKED')
    await prisma.relayTeam.update({
      where: { id: team.id },
      data: { team_status: 'SUBMITTED', approved_at: null, locked_at: null },
    })

    // 1. Auth checks: 401 without JWT, 403 for MANAGER and REFEREE
    const unauthGet = await adminGetRelayTeams(
      new NextRequest('http://localhost/api/admin/relay-teams?status=SUBMITTED')
    )
    assert.equal(unauthGet.status, 401)

    const managerGet = await adminGetRelayTeams(
      new NextRequest('http://localhost/api/admin/relay-teams?status=SUBMITTED', {
        headers: { authorization: `Bearer ${makeToken(manager.id, 'MANAGER')}` },
      })
    )
    assert.equal(managerGet.status, 403)

    if (referee) {
      const refVerify = await adminVerifyRelayTeam(
        new NextRequest(`http://localhost/api/admin/relay-teams/${team.id}/verify`, {
          method: 'PATCH',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${makeToken(referee.id, 'REFEREE')}`,
          },
          body: JSON.stringify({ action: 'APPROVE' }),
        }),
        { params: Promise.resolve({ id: team.id }) }
      )
      assert.equal(refVerify.status, 403)
    }

    // ADMIN GET sees SUBMITTED team
    const adminGetRes = await adminGetRelayTeams(
      new NextRequest('http://localhost/api/admin/relay-teams?status=SUBMITTED&search=Admin%20Verify', {
        headers: { authorization: `Bearer ${makeToken(adminUser.id, 'ADMIN')}` },
      })
    )
    assert.equal(adminGetRes.status, 200)
    const adminGetBody = await adminGetRes.json()
    assert.ok(adminGetBody.data.some((t: { id: string }) => t.id === team.id))

    // 2. REJECT without reason -> 400
    const rejectNoReason = await adminVerifyRelayTeam(
      new NextRequest(`http://localhost/api/admin/relay-teams/${team.id}/verify`, {
        method: 'PATCH',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(adminUser.id, 'ADMIN')}`,
        },
        body: JSON.stringify({ action: 'REJECT', rejection_reason: '   ' }),
      }),
      { params: Promise.resolve({ id: team.id }) }
    )
    assert.equal(rejectNoReason.status, 400)

    // 3. REJECT with reason -> REJECTED + notification, then coordinator resubmits
    const rejectRes = await adminVerifyRelayTeam(
      new NextRequest(`http://localhost/api/admin/relay-teams/${team.id}/verify`, {
        method: 'PATCH',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(adminUser.id, 'ADMIN')}`,
        },
        body: JSON.stringify({
          action: 'REJECT',
          rejection_reason: 'Dokumen salah satu atlet belum lengkap',
        }),
      }),
      { params: Promise.resolve({ id: team.id }) }
    )
    assert.equal(rejectRes.status, 200)
    const rejectedData = (await rejectRes.json()).data
    assert.equal(rejectedData.team_status, 'REJECTED')
    assert.equal(rejectedData.approved_by, null)

    const resubmitRes = await postSubmitRelayTeam(
      new NextRequest(`http://localhost/api/relay-teams/${team.id}/submit`, {
        method: 'POST',
        headers: { authorization: `Bearer ${makeToken(manager.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: team.id }) }
    )
    assert.equal(resubmitRes.status, 200)
    // Re-set to SUBMITTED to exercise concurrent legacy admin verify route
    await prisma.relayTeam.update({
      where: { id: team.id },
      data: { team_status: 'SUBMITTED', approved_at: null, locked_at: null },
    })

    // 4 & 6. Concurrent APPROVE by ADMIN & SUPER_ADMIN -> 1 gets 200, 1 gets 409
    const [verA, verB] = await Promise.all([
      adminVerifyRelayTeam(
        new NextRequest(`http://localhost/api/admin/relay-teams/${team.id}/verify`, {
          method: 'PATCH',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${makeToken(adminUser.id, 'ADMIN')}`,
          },
          body: JSON.stringify({ action: 'APPROVE' }),
        }),
        { params: Promise.resolve({ id: team.id }) }
      ),
      adminVerifyRelayTeam(
        new NextRequest(`http://localhost/api/admin/relay-teams/${team.id}/verify`, {
          method: 'PATCH',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${makeToken(superAdminUser.id, 'SUPER_ADMIN')}`,
          },
          body: JSON.stringify({ action: 'APPROVE' }),
        }),
        { params: Promise.resolve({ id: team.id }) }
      ),
    ])

    assert.deepEqual([verA.status, verB.status].sort(), [200, 409])
    const approvedData = verA.status === 200 ? (await verA.json()).data : (await verB.json()).data
    assert.equal(approvedData.team_status, 'APPROVED_LOCKED')
    assert.equal(approvedData.payment_status, 'UNPAID')
    assert.ok(approvedData.approved_by)
    assert.ok(approvedData.approved_at)
    assert.ok(approvedData.locked_at)

    const notifCount = await prisma.notification.count({
      where: { related_entity_id: team.id },
    })
    assert.equal(notifCount, 2, 'Expected 1 DANGER (reject) and 1 SUCCESS (approve) notification')

    // 5. Lock guards: APPROVED_LOCKED blocks JOIN, DELETE member, and SUBMIT
    const lockedJoin = await postJoinRelayTeam(
      new NextRequest('http://localhost/api/relay-teams/join', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(males[2].manager_id, 'MANAGER')}`,
        },
        body: JSON.stringify({
          invite_code: team.invite_code,
          athlete_id: males[2].id,
        }),
      })
    )
    assert.equal(lockedJoin.status, 400)

    const oneMember = await prisma.relayTeamMember.findFirst({
      where: { relay_team_id: team.id, membership_status: 'CONFIRMED' },
    })
    assert.ok(oneMember)
    const lockedDel = await deleteRelayMember(
      new NextRequest(`http://localhost/api/relay-teams/${team.id}/members/${oneMember.id}`, {
        method: 'DELETE',
        headers: { authorization: `Bearer ${makeToken(manager.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: team.id, memberId: oneMember.id }) }
    )
    assert.equal(lockedDel.status, 409)

    const lockedSubmit = await postSubmitRelayTeam(
      new NextRequest(`http://localhost/api/relay-teams/${team.id}/submit`, {
        method: 'POST',
        headers: { authorization: `Bearer ${makeToken(manager.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: team.id }) }
    )
    assert.equal(lockedSubmit.status, 409)
  })
})
