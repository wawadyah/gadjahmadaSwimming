import 'dotenv/config'
import { after, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { NextRequest } from 'next/server'
import { signJwt } from '../lib/jwt'
import { prisma } from '../lib/prisma'
import { computeRaceRankings } from '../lib/ranking'
import {
  GET as getRegistrations,
  POST as postRegistration,
} from '../app/api/registrations/route'
import { GET as getRegistrationSummary } from '../app/api/registrations/summary/[athleteId]/route'
import { POST as postPayment } from '../app/api/payments/route'
import { GET as exportMedals } from '../app/api/export/medals/route'

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'test-only-jwt-secret-reg-part'
}

function makeToken(id: string, role = 'MANAGER') {
  return signJwt({ id, role })
}

function getAthleteEduLevel(instType: string | null | undefined) {
  const upper = (instType || '').toUpperCase()
  return upper === 'PT' || upper === 'PERGURUAN_TINGGI' || upper === 'PERGURUAN TINGGI'
    ? 'PERGURUAN_TINGGI'
    : 'SMA'
}

describe('Fase 2: Individual Registration Official / Sparing Partner', () => {
  const createdRegIds: string[] = []
  const createdRelIds: string[] = []

  after(async () => {
    if (createdRegIds.length > 0) {
      await prisma.payment.deleteMany({
        where: { registration_id: { in: createdRegIds } },
      })
      await prisma.registration.deleteMany({
        where: { id: { in: createdRegIds } },
      })
    }
    if (createdRelIds.length > 0) {
      await prisma.athleteRelationship.deleteMany({
        where: { id: { in: createdRelIds } },
      })
    }
    await prisma.$disconnect()
  })

  it('1. Legacy RaceResult.is_sparing=true rows were backfilled to Registration.participation_type=SPARING', async () => {
    const sparingResults = await prisma.raceResult.findMany({
      where: { is_sparing: true },
      include: {
        registration: { select: { id: true, participation_type: true } },
        relay_team: { select: { id: true, participation_type: true } },
      },
    })
    const individualSparing = sparingResults.filter((r) => r.registration_id !== null)
    assert.ok(individualSparing.length >= 2, 'Expected at least 2 legacy individual sparing RaceResults')

    for (const r of sparingResults) {
      const hasRegistration = r.registration_id !== null
      const hasRelayTeam = r.relay_team_id !== null
      assert.notEqual(
        hasRegistration,
        hasRelayTeam,
        `RaceResult ${r.id} must reference exactly one of registration_id or relay_team_id`
      )
      if (hasRegistration) {
        assert.ok(r.registration)
        assert.equal(r.registration.participation_type, 'SPARING')
      } else {
        assert.ok(r.relay_team)
        assert.equal(r.relay_team.participation_type, 'SPARING')
      }
    }
  })

  it('2-5. Supports mixed Official+Sparing, backward compatibility, atomic 409 duplicate/concurrency, authz, and collective payment', async () => {
    // Pick an athlete with at most 5 existing registrations and >= 4 unregistered matching individual categories
    const candidates = await prisma.athlete.findMany({
      include: { registrations: { select: { category_id: true } } },
      orderBy: { created_at: 'asc' },
      take: 20,
    })

    let athlete = candidates[0]
    let availableCats: Array<{ id: string; registration_fee: unknown }> = []

    for (const cand of candidates) {
      if (cand.registrations.length > 5) continue
      const eduLevel = getAthleteEduLevel(cand.institution_type)
      const registeredSet = new Set(cand.registrations.map((r) => r.category_id))
      const cats = await prisma.swimmingCategory.findMany({
        where: {
          gender: cand.gender,
          education_level: eduLevel,
          NOT: { stroke: { contains: 'Estafet', mode: 'insensitive' } },
        },
        orderBy: { distance_meters: 'asc' },
      })
      const openCats = cats.filter((c) => !registeredSet.has(c.id))
      if (openCats.length >= 4) {
        athlete = cand
        availableCats = openCats
        break
      }
    }

    assert.ok(availableCats.length >= 4, 'Expected at least 4 open individual categories for test athlete')

    const [catOfficial, catSparing, catLegacyDefault, catConcurrent] = availableCats

    const otherManagers = await prisma.user.findMany({
      where: { role: 'MANAGER', id: { not: athlete.manager_id } },
      take: 3,
      orderBy: { created_at: 'asc' },
    })
    assert.ok(otherManagers.length >= 3, 'Expected 3 other manager accounts')
    const [coachUser, viewerUser, strangerUser] = otherManagers

    await prisma.athleteRelationship.deleteMany({
      where: {
        athlete_id: athlete.id,
        user_id: { in: [coachUser.id, viewerUser.id, strangerUser.id] },
      },
    })

    const coachRel = await prisma.athleteRelationship.create({
      data: {
        athlete_id: athlete.id,
        user_id: coachUser.id,
        relationship_type: 'COACH',
        permission: 'MANAGE',
        is_active: true,
      },
    })
    createdRelIds.push(coachRel.id)

    const viewerRel = await prisma.athleteRelationship.create({
      data: {
        athlete_id: athlete.id,
        user_id: viewerUser.id,
        relationship_type: 'PARENT',
        permission: 'VIEW',
        is_active: true,
      },
    })
    createdRelIds.push(viewerRel.id)

    // 1. Register 1 OFFICIAL + 1 SPARING in one request
    const mixedRes = await postRegistration(
      new NextRequest('http://localhost/api/registrations', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(athlete.manager_id, 'MANAGER')}`,
        },
        body: JSON.stringify({
          athlete_id: athlete.id,
          category_ids: [catOfficial.id, catSparing.id],
          seed_times: {
            [catOfficial.id]: '00:00:28:50',
            [catSparing.id]: '00:01:05:10',
          },
          participation_types: {
            [catOfficial.id]: 'OFFICIAL',
            [catSparing.id]: 'SPARING',
          },
        }),
      })
    )
    assert.equal(mixedRes.status, 201)
    const mixedBody = await mixedRes.json()
    assert.equal(mixedBody.data.length, 2)
    for (const r of mixedBody.data) createdRegIds.push(r.id)

    const officialReg = mixedBody.data.find((r: { category_id: string }) => r.category_id === catOfficial.id)
    const sparingReg = mixedBody.data.find((r: { category_id: string }) => r.category_id === catSparing.id)
    assert.equal(officialReg.participation_type, 'OFFICIAL')
    assert.equal(sparingReg.participation_type, 'SPARING')

    // 2. Backward compatibility: request without participation_types defaults to OFFICIAL
    const legacyRes = await postRegistration(
      new NextRequest('http://localhost/api/registrations', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(athlete.manager_id, 'MANAGER')}`,
        },
        body: JSON.stringify({
          athlete_id: athlete.id,
          category_ids: [catLegacyDefault.id],
        }),
      })
    )
    assert.equal(legacyRes.status, 201)
    const legacyBody = await legacyRes.json()
    assert.equal(legacyBody.data[0].participation_type, 'OFFICIAL')
    createdRegIds.push(legacyBody.data[0].id)

    // GET /api/registrations & summary include participation_type
    const getRegRes = await getRegistrations(
      new NextRequest('http://localhost/api/registrations', {
        headers: { authorization: `Bearer ${makeToken(athlete.manager_id, 'MANAGER')}` },
      })
    )
    assert.equal(getRegRes.status, 200)
    const getRegBody = await getRegRes.json()
    const fetchedSparing = getRegBody.data.find((r: { id: string }) => r.id === sparingReg.id)
    assert.equal(fetchedSparing.participation_type, 'SPARING')

    const summaryRes = await getRegistrationSummary(
      new NextRequest(`http://localhost/api/registrations/summary/${athlete.id}`, {
        headers: { authorization: `Bearer ${makeToken(viewerUser.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ athleteId: athlete.id }) }
    )
    assert.equal(summaryRes.status, 200)
    const summaryBody = await summaryRes.json()
    const summarySparing = summaryBody.registrations.find((r: { id: string }) => r.id === sparingReg.id)
    assert.equal(summarySparing.participation_type, 'SPARING')

    // 3. Sequential duplicate returns 409
    const dupRes = await postRegistration(
      new NextRequest('http://localhost/api/registrations', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(athlete.manager_id, 'MANAGER')}`,
        },
        body: JSON.stringify({
          athlete_id: athlete.id,
          category_ids: [catSparing.id],
        }),
      })
    )
    assert.equal(dupRes.status, 409)

    // Concurrent duplicate from OWNER and COACH (MANAGE) -> 1 succeeds (201), 1 gets 409
    const [resA, resB] = await Promise.all([
      postRegistration(
        new NextRequest('http://localhost/api/registrations', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${makeToken(athlete.manager_id, 'MANAGER')}`,
          },
          body: JSON.stringify({
            athlete_id: athlete.id,
            category_ids: [catConcurrent.id],
            participation_types: { [catConcurrent.id]: 'SPARING' },
          }),
        })
      ),
      postRegistration(
        new NextRequest('http://localhost/api/registrations', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${makeToken(coachUser.id, 'MANAGER')}`,
          },
          body: JSON.stringify({
            athlete_id: athlete.id,
            category_ids: [catConcurrent.id],
            participation_types: { [catConcurrent.id]: 'OFFICIAL' },
          }),
        })
      ),
    ])

    const statuses = [resA.status, resB.status].sort()
    assert.deepEqual(statuses, [201, 409])
    const winnerBody = resA.status === 201 ? await resA.json() : await resB.json()
    createdRegIds.push(winnerBody.data[0].id)

    const concurrentCount = await prisma.registration.count({
      where: { athlete_id: athlete.id, category_id: catConcurrent.id },
    })
    assert.equal(concurrentCount, 1)

    // 4. VIEW and stranger rejected (403); mismatched education_level/gender rejected (400)
    const viewerPost = await postRegistration(
      new NextRequest('http://localhost/api/registrations', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(viewerUser.id, 'MANAGER')}`,
        },
        body: JSON.stringify({
          athlete_id: athlete.id,
          category_ids: [catOfficial.id],
        }),
      })
    )
    assert.equal(viewerPost.status, 403)

    const strangerPost = await postRegistration(
      new NextRequest('http://localhost/api/registrations', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(strangerUser.id, 'MANAGER')}`,
        },
        body: JSON.stringify({
          athlete_id: athlete.id,
          category_ids: [catOfficial.id],
        }),
      })
    )
    assert.equal(strangerPost.status, 403)

    const wrongEduLevel = getAthleteEduLevel(athlete.institution_type) === 'SMA'
      ? 'PERGURUAN_TINGGI'
      : 'SMA'
    const wrongCategory = await prisma.swimmingCategory.findFirst({
      where: {
        education_level: wrongEduLevel,
        NOT: { stroke: { contains: 'Estafet', mode: 'insensitive' } },
      },
    })
    if (wrongCategory) {
      const wrongEduRes = await postRegistration(
        new NextRequest('http://localhost/api/registrations', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${makeToken(athlete.manager_id, 'MANAGER')}`,
          },
          body: JSON.stringify({
            athlete_id: athlete.id,
            category_ids: [wrongCategory.id],
          }),
        })
      )
      assert.equal(wrongEduRes.status, 400)
    }

    // 5. Collective payment for mixed Official + Sparing succeeds with 1 invoice
    const totalFee =
      Number(officialReg.fee_amount) + Number(sparingReg.fee_amount)
    const payRes = await postPayment(
      new NextRequest('http://localhost/api/payments', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(athlete.manager_id, 'MANAGER')}`,
        },
        body: JSON.stringify({
          registration_ids: [officialReg.id, sparingReg.id],
          screenshot_path: 'https://example.com/fase2-collective.png',
          amount: totalFee,
        }),
      })
    )
    assert.equal(payRes.status, 200)
    const payBody = await payRes.json()
    assert.ok(payBody.invoice_number)

    const savedPayments = await prisma.payment.findMany({
      where: { registration_id: { in: [officialReg.id, sparingReg.id] } },
    })
    assert.equal(savedPayments.length, 2)
    assert.equal(savedPayments[0].invoice_number, payBody.invoice_number)
    assert.equal(savedPayments[1].invoice_number, payBody.invoice_number)
  })

  it('6 & 7. Sparing keeps finish time in results, gets no competitive rank, and medals export succeeds', () => {
    const ranked = computeRaceRankings([
      {
        id: 'sparing-fastest',
        event_id: 'ev-1',
        heat_number: 1,
        lane_number: 4,
        jenjang: 'SMA',
        gender: 'MALE',
        finish_time: '00:25.00',
        is_sparing: true,
      },
      {
        id: 'official-second',
        event_id: 'ev-1',
        heat_number: 1,
        lane_number: 5,
        jenjang: 'SMA',
        gender: 'MALE',
        finish_time: '00:28.10',
        is_sparing: false,
      },
    ])

    const sparingRow = ranked.find((r) => r.id === 'sparing-fastest')!
    const officialRow = ranked.find((r) => r.id === 'official-second')!

    assert.equal(sparingRow.resolved_status, 'SP')
    assert.equal(sparingRow.rank_heat, null)
    assert.equal(sparingRow.rank_jenjang, null)
    assert.equal(officialRow.resolved_status, 'NO')
    assert.equal(officialRow.rank_heat, 1)
    assert.equal(officialRow.rank_jenjang, 1)
  })

  it('8. GET /api/export/medals succeeds without errors', async () => {
    const req = new NextRequest('http://localhost/api/export/medals', {
      headers: { authorization: `Bearer ${makeToken('test-admin', 'ADMIN')}` },
    })
    const res = await exportMedals(req)
    assert.equal(res.status, 200)
  })
})
