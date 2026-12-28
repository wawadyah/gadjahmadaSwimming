import 'dotenv/config'
import { after, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { NextRequest } from 'next/server'
import { signJwt } from '../lib/jwt'
import { prisma } from '../lib/prisma'
import { POST as generateBukuAcara } from '../app/api/admin/buku-acara/generate/route'
import { GET as adminGetBukuAcaraCategory } from '../app/api/admin/buku-acara/category/[id]/route'
import { GET as managerGetBukuAcaraCategory } from '../app/api/manager/buku-acara/[id]/route'
import { GET as adminGetHasilCategory } from '../app/api/admin/hasil-acara/category/[id]/route'
import { GET as adminGetHasilHeat } from '../app/api/admin/hasil-acara/heat/[id]/route'
import { GET as managerGetHasilCategory } from '../app/api/manager/hasil-acara/category/[id]/route'
import { POST as refereePostResults } from '../app/api/referee/results/route'

function makeToken(id: string, role: string) {
  return signJwt({ id, role }, { expiresIn: '1h' })
}

describe('Fase 6.2: RaceResult CHECK Constraint & Buku Acara RelayTeam Integration', () => {
  let tempEventNumberId: string | null = null
  let tempCategoryId: string | null = null
  const createdTeamIds: string[] = []

  after(async () => {
    if (tempCategoryId) {
      const heats = await prisma.raceHeat.findMany({
        where: { category_id: tempCategoryId },
        select: { id: true },
      })
      const heatIds = heats.map((h) => h.id)
      if (heatIds.length > 0) {
        await prisma.raceResult.deleteMany({ where: { heat_id: { in: heatIds } } })
        await prisma.raceHeat.deleteMany({ where: { id: { in: heatIds } } })
      }
      await prisma.swimmingCategory.deleteMany({ where: { id: tempCategoryId } })
    }
    if (createdTeamIds.length > 0) {
      await prisma.relayPayment.deleteMany({
        where: { relay_team_id: { in: createdTeamIds } },
      })
      await prisma.relayTeamMember.deleteMany({
        where: { relay_team_id: { in: createdTeamIds } },
      })
      await prisma.relayTeam.deleteMany({
        where: { id: { in: createdTeamIds } },
      })
    }
    if (tempEventNumberId) {
      await prisma.eventNumber.deleteMany({ where: { id: tempEventNumberId } })
    }
    await prisma.$disconnect()
  })

  it('1. Enforces CHECK constraint on RaceResult participant source', async () => {
    const anyHeat = await prisma.raceHeat.findFirst({ select: { id: true } })
    const anyReg = await prisma.registration.findFirst({ select: { id: true } })
    assert.ok(anyHeat && anyReg)

    // Both null must fail
    await assert.rejects(() =>
      prisma.$executeRaw`
        INSERT INTO "RaceResult" ("id", "heat_id", "registration_id", "relay_team_id", "lane_number")
        VALUES (gen_random_uuid(), ${anyHeat.id}::uuid, NULL, NULL, 1)
      `
    )

    // Both non-null must fail
    await assert.rejects(() =>
      prisma.$executeRaw`
        INSERT INTO "RaceResult" ("id", "heat_id", "registration_id", "relay_team_id", "lane_number")
        VALUES (gen_random_uuid(), ${anyHeat.id}::uuid, ${anyReg.id}::uuid, gen_random_uuid(), 1)
      `
    )
  })

  it('2. Includes only APPROVED_LOCKED + PAID RelayTeams in Buku Acara generate and is idempotent', async () => {
    const [adminUser, manager] = await Promise.all([
      prisma.user.findFirst({ where: { role: 'ADMIN' } }),
      prisma.user.findFirst({ where: { role: 'MANAGER' } }),
    ])
    assert.ok(adminUser && manager)

    const tempEvent = await prisma.eventNumber.create({
      data: {
        event_number: 999,
        name: '4 x 25 M Test Estafet Mix',
        stroke: '4 x 25 M Test Estafet',
        distance_meters: 25,
        gender: 'MIXED',
      },
    })
    tempEventNumberId = tempEvent.id

    const tempCategory = await prisma.swimmingCategory.create({
      data: {
        event_number_id: tempEvent.id,
        name: '4x25m Test Estafet Mix (SMA)',
        stroke: '4 x 25 M Test Estafet',
        distance_meters: 25,
        gender: 'MIXED',
        education_level: 'SMA',
        registration_fee: 250000,
      },
    })
    tempCategoryId = tempCategory.id

    // Create 4 RelayTeams:
    // 1. APPROVED_LOCKED + PAID (OFFICIAL) -> INCLUDED
    // 2. APPROVED_LOCKED + PAID (SPARING) -> INCLUDED with is_sparing=true
    // 3. APPROVED_LOCKED + UNPAID -> EXCLUDED
    // 4. SUBMITTED + PAID -> EXCLUDED
    const teamPaidOfficial = await prisma.relayTeam.create({
      data: {
        event_number_id: tempEvent.id,
        coordinator_user_id: manager.id,
        team_name: 'Paid Official Team',
        invite_code: 'F6TEST01',
        participation_type: 'OFFICIAL',
        team_status: 'APPROVED_LOCKED',
        payment_status: 'PAID',
        seed_time: '00:01:45:00',
      },
    })
    const teamPaidSparing = await prisma.relayTeam.create({
      data: {
        event_number_id: tempEvent.id,
        coordinator_user_id: manager.id,
        team_name: 'Paid Sparing Team',
        invite_code: 'F6TEST02',
        participation_type: 'SPARING',
        team_status: 'APPROVED_LOCKED',
        payment_status: 'PAID',
        seed_time: '00:01:40:00',
      },
    })
    const teamUnpaid = await prisma.relayTeam.create({
      data: {
        event_number_id: tempEvent.id,
        coordinator_user_id: manager.id,
        team_name: 'Unpaid Locked Team',
        invite_code: 'F6TEST03',
        participation_type: 'OFFICIAL',
        team_status: 'APPROVED_LOCKED',
        payment_status: 'UNPAID',
        seed_time: '00:01:50:00',
      },
    })
    const teamNotApproved = await prisma.relayTeam.create({
      data: {
        event_number_id: tempEvent.id,
        coordinator_user_id: manager.id,
        team_name: 'Submitted Only Team',
        invite_code: 'F6TEST04',
        participation_type: 'OFFICIAL',
        team_status: 'SUBMITTED',
        payment_status: 'PAID',
        seed_time: '00:01:55:00',
      },
    })
    createdTeamIds.push(
      teamPaidOfficial.id,
      teamPaidSparing.id,
      teamUnpaid.id,
      teamNotApproved.id
    )

    // Run generate twice (idempotency check)
    const genReq1 = new NextRequest('http://localhost/api/admin/buku-acara/generate', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${makeToken(adminUser.id, 'ADMIN')}`,
      },
      body: JSON.stringify({ categoryId: tempCategory.id }),
    })
    const genRes1 = await generateBukuAcara(genReq1)
    assert.equal(genRes1.status, 200)

    const genReq2 = new NextRequest('http://localhost/api/admin/buku-acara/generate', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${makeToken(adminUser.id, 'ADMIN')}`,
      },
      body: JSON.stringify({ categoryId: tempCategory.id }),
    })
    const genRes2 = await generateBukuAcara(genReq2)
    assert.equal(genRes2.status, 200)

    const heats = await prisma.raceHeat.findMany({
      where: { category_id: tempCategory.id },
      include: { results: true },
    })
    assert.equal(heats.length, 1)
    assert.equal(heats[0].results.length, 2)

    const resOfficial = heats[0].results.find((r) => r.relay_team_id === teamPaidOfficial.id)
    const resSparing = heats[0].results.find((r) => r.relay_team_id === teamPaidSparing.id)
    const resUnpaid = heats[0].results.find((r) => r.relay_team_id === teamUnpaid.id)
    const resSubmitted = heats[0].results.find((r) => r.relay_team_id === teamNotApproved.id)

    assert.ok(resOfficial)
    assert.equal(resOfficial.registration_id, null)
    assert.equal(resOfficial.is_sparing, false)

    assert.ok(resSparing)
    assert.equal(resSparing.registration_id, null)
    assert.equal(resSparing.is_sparing, true)

    assert.equal(resUnpaid, undefined)
    assert.equal(resSubmitted, undefined)
  })

  it('3. Fase 6.3: Buku Acara, Referee Results, and Hasil Acara read 4-member RelayTeam and legacy/individual results cleanly', async () => {
    const [adminUser, manager, referee] = await Promise.all([
      prisma.user.findFirst({ where: { role: 'ADMIN' } }),
      prisma.user.findFirst({ where: { role: 'MANAGER' } }),
      prisma.user.findFirst({ where: { role: 'REFEREE' } }),
    ])
    assert.ok(adminUser && manager && referee)

    const males = await prisma.athlete.findMany({ where: { gender: 'MALE' }, take: 2 })
    const females = await prisma.athlete.findMany({ where: { gender: 'FEMALE' }, take: 2 })
    assert.ok(males.length === 2 && females.length === 2)

    const tempEvent = await prisma.eventNumber.create({
      data: {
        event_number: 998,
        name: '4 x 25 M Test Hasil Estafet',
        stroke: '4 x 25 M Test Hasil Estafet',
        distance_meters: 25,
        gender: 'MIXED',
      },
    })
    const tempCat = await prisma.swimmingCategory.create({
      data: {
        event_number_id: tempEvent.id,
        name: '4x25m Test Hasil Estafet (SMA)',
        stroke: '4 x 25 M Test Hasil Estafet',
        distance_meters: 25,
        gender: 'MIXED',
        education_level: 'SMA',
        registration_fee: 250000,
      },
    })

    const team = await prisma.relayTeam.create({
      data: {
        event_number_id: tempEvent.id,
        coordinator_user_id: manager.id,
        team_name: 'Tim Hasil Estafet 6.3',
        invite_code: 'F63RES01',
        participation_type: 'OFFICIAL',
        team_status: 'APPROVED_LOCKED',
        payment_status: 'PAID',
        seed_time: '00:01:42:00',
      },
    })
    createdTeamIds.push(team.id)

    for (const ath of [...males, ...females]) {
      await prisma.relayTeamMember.create({
        data: {
          relay_team_id: team.id,
          event_number_id: tempEvent.id,
          athlete_id: ath.id,
          gender_snapshot: ath.gender,
          requested_by_id: manager.id,
          confirmed_by_id: ath.manager_id,
          confirmed_at: new Date(),
          membership_status: 'CONFIRMED',
        },
      })
    }

    try {
      const genRes = await generateBukuAcara(
        new NextRequest('http://localhost/api/admin/buku-acara/generate', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${makeToken(adminUser.id, 'ADMIN')}`,
          },
          body: JSON.stringify({ categoryId: tempCat.id }),
        })
      )
      assert.equal(genRes.status, 200)

      // 1. Admin & Manager Buku Acara detail returns team + 4 members
      const adminBookRes = await adminGetBukuAcaraCategory(
        new NextRequest(`http://localhost/api/admin/buku-acara/category/${tempCat.id}`, {
          headers: { authorization: `Bearer ${makeToken(adminUser.id, 'ADMIN')}` },
        }),
        { params: Promise.resolve({ id: tempCat.id }) }
      )
      assert.equal(adminBookRes.status, 200)
      const adminBookBody = await adminBookRes.json()
      const heat = adminBookBody.data[0]
      assert.equal(heat.results.length, 1)
      assert.equal(heat.results[0].team_name, 'Tim Hasil Estafet 6.3')
      assert.equal(heat.results[0].relay_members.length, 4)

      // Manager buku-acara needs PROGRAM_BOOK visible
      await prisma.eventBook.create({
        data: {
          category_id: tempCat.id,
          type: 'PROGRAM_BOOK',
          is_curated: true,
          is_visible_to_manager: true,
        },
      })
      const mgrBookRes = await managerGetBukuAcaraCategory(
        new NextRequest(`http://localhost/api/manager/buku-acara/${tempCat.id}`, {
          headers: { authorization: `Bearer ${makeToken(manager.id, 'MANAGER')}` },
        }),
        { params: Promise.resolve({ id: tempCat.id }) }
      )
      assert.equal(mgrBookRes.status, 200)
      const mgrBookBody = await mgrBookRes.json()
      assert.equal(mgrBookBody.data[0].results[0].relay_members.length, 4)

      // 2. Referee records finish time for RelayTeam
      const refPostRes = await refereePostResults(
        new NextRequest('http://localhost/api/referee/results', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${makeToken(referee.id, 'REFEREE')}`,
          },
          body: JSON.stringify({
            heat_id: heat.id,
            results: [{ relay_team_id: team.id, finish_time: '01:41.55' }],
          }),
        })
      )
      assert.equal(refPostRes.status, 200)

      // 3. Admin & Manager Hasil Acara return RelayTeam result cleanly
      const adminHasilHeatRes = await adminGetHasilHeat(
        new NextRequest(`http://localhost/api/admin/hasil-acara/heat/${heat.id}`, {
          headers: { authorization: `Bearer ${makeToken(adminUser.id, 'ADMIN')}` },
        }),
        { params: Promise.resolve({ id: heat.id }) }
      )
      assert.equal(adminHasilHeatRes.status, 200)
      const adminHasilHeatBody = await adminHasilHeatRes.json()
      assert.equal(adminHasilHeatBody.data[0].finish_time, '01:41.55')
      assert.equal(adminHasilHeatBody.data[0].relay_members.length, 4)

      const adminHasilCatRes = await adminGetHasilCategory(
        new NextRequest(`http://localhost/api/admin/hasil-acara/category/${tempCat.id}`, {
          headers: { authorization: `Bearer ${makeToken(adminUser.id, 'ADMIN')}` },
        }),
        { params: Promise.resolve({ id: tempCat.id }) }
      )
      assert.equal(adminHasilCatRes.status, 200)
      const adminHasilCatBody = await adminHasilCatRes.json()
      assert.equal(adminHasilCatBody.sementara[0].waktu, '01:41.55')

      await prisma.eventBook.create({
        data: {
          category_id: tempCat.id,
          type: 'RESULT_BOOK',
          is_curated: true,
          is_final: true,
          is_visible_to_manager: true,
        },
      })
      const mgrHasilCatRes = await managerGetHasilCategory(
        new NextRequest(`http://localhost/api/manager/hasil-acara/category/${tempCat.id}`, {
          headers: { authorization: `Bearer ${makeToken(manager.id, 'MANAGER')}` },
        }),
        { params: Promise.resolve({ id: tempCat.id }) }
      )
      assert.equal(mgrHasilCatRes.status, 200)
      const mgrHasilCatBody = await mgrHasilCatRes.json()
      assert.equal(mgrHasilCatBody.sementara[0].waktu, '01:41.55')
    } finally {
      await prisma.refereeLog.deleteMany({
        where: { action_text: { contains: tempCat.id } },
      })
      await prisma.eventBook.deleteMany({ where: { category_id: tempCat.id } })
      const heats = await prisma.raceHeat.findMany({
        where: { category_id: tempCat.id },
        select: { id: true },
      })
      const hIds = heats.map((h) => h.id)
      if (hIds.length > 0) {
        await prisma.raceResult.deleteMany({ where: { heat_id: { in: hIds } } })
        await prisma.raceHeat.deleteMany({ where: { id: { in: hIds } } })
      }
      await prisma.swimmingCategory.deleteMany({ where: { id: tempCat.id } })
      await prisma.relayTeamMember.deleteMany({ where: { relay_team_id: team.id } })
      await prisma.relayTeam.deleteMany({ where: { id: team.id } })
      await prisma.eventNumber.deleteMany({ where: { id: tempEvent.id } })
    }
  })
})
