import 'dotenv/config'
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { prisma } from '../lib/prisma'
import {
  buildRelayTeamDisplayLabels,
  computeRaceRankings,
  deduplicateRelayRows,
  detectAnomalousSwimTime,
  getRelayTeamIdentityKey,
  isValidSwimTimeFormat,
  normalizeSwimTimeInput,
  parseSwimTimeToCentiseconds,
} from '../lib/ranking'
import { computeDetailedStandings, type MedalCategoryInput, type MedalResultRow } from '../lib/medalTally'
import { getOperationalStandings, invalidateStandingsCache } from '../lib/standingsService'
import { recordResultAudit } from '../lib/auditLog'

function makeLegacySwimmerRows(params: {
  heatId: string
  heatNumber: number
  laneNumber: number
  institution: string
  jenjang: 'SMA' | 'PERGURUAN TINGGI'
  finishTime: string | null
  isDq?: boolean
  isSp?: boolean
  isDns?: boolean
}) {
  return [1, 2, 3, 4].map((idx) => ({
    id: `${params.heatId}-L${params.laneNumber}-S${idx}`,
    heat_id: params.heatId,
    heat_number: params.heatNumber,
    lane_number: params.laneNumber,
    relay_team_id: null as string | null,
    team_name: null as string | null,
    institution: params.institution,
    jenjang: params.jenjang,
    gender: 'MIXED',
    finish_time: params.finishTime,
    is_disqualified: Boolean(params.isDq),
    is_sparing: Boolean(params.isSp),
    is_dns: Boolean(params.isDns),
  }))
}

describe('Relay Ranking Engine — Bug Fix & 3-Scope Verification (Synthetic)', () => {
  it('1. reproduces and fixes the reported Heat 2 anomaly (no rank 22/23/24 jump with 4-row legacy estafet + 3 heats)', () => {
    // Heat 1: 4 fast teams (2 PT, 2 SMA) — each legacy lane has 4 swimmer rows
    const heat1 = [
      ...makeLegacySwimmerRows({ heatId: 'H1', heatNumber: 1, laneNumber: 3, institution: 'UNIVERSITAS SINTETIS A', jenjang: 'PERGURUAN TINGGI', finishTime: '02:30.00' }),
      ...makeLegacySwimmerRows({ heatId: 'H1', heatNumber: 1, laneNumber: 4, institution: 'UNIVERSITAS SINTETIS B', jenjang: 'PERGURUAN TINGGI', finishTime: '02:32.50' }),
      ...makeLegacySwimmerRows({ heatId: 'H1', heatNumber: 1, laneNumber: 5, institution: 'SMA SINTETIS 1', jenjang: 'SMA', finishTime: '02:33.10' }),
      ...makeLegacySwimmerRows({ heatId: 'H1', heatNumber: 1, laneNumber: 6, institution: 'SMA SINTETIS 2', jenjang: 'SMA', finishTime: '02:34.00' }),
    ]

    // Heat 2: exact reported times (7 lanes, 4 swimmer rows each = 28 raw rows)
    const heat2 = [
      ...makeLegacySwimmerRows({ heatId: 'H2', heatNumber: 2, laneNumber: 1, institution: 'UNIVERSITAS SINTETIS C', jenjang: 'PERGURUAN TINGGI', finishTime: '02:35.20' }),
      ...makeLegacySwimmerRows({ heatId: 'H2', heatNumber: 2, laneNumber: 2, institution: 'SMA SINTETIS 3', jenjang: 'SMA', finishTime: '02:35.24' }),
      ...makeLegacySwimmerRows({ heatId: 'H2', heatNumber: 2, laneNumber: 3, institution: 'UNIVERSITAS SINTETIS D', jenjang: 'PERGURUAN TINGGI', finishTime: '02:35.25' }),
      ...makeLegacySwimmerRows({ heatId: 'H2', heatNumber: 2, laneNumber: 4, institution: 'SMA SINTETIS 4', jenjang: 'SMA', finishTime: '02:35.11' }),
      ...makeLegacySwimmerRows({ heatId: 'H2', heatNumber: 2, laneNumber: 5, institution: 'UNIVERSITAS SINTETIS E', jenjang: 'PERGURUAN TINGGI', finishTime: '02:35.20' }),
      ...makeLegacySwimmerRows({ heatId: 'H2', heatNumber: 2, laneNumber: 6, institution: 'SMA SINTETIS 5', jenjang: 'SMA', finishTime: '02:35.20' }),
      ...makeLegacySwimmerRows({ heatId: 'H2', heatNumber: 2, laneNumber: 7, institution: 'SMA SINTETIS 6', jenjang: 'SMA', finishTime: '23:42.24' }),
    ]

    // Heat 3: mixed statuses (1 valid SMA, 1 DQ, 1 DNS, 1 SP)
    const heat3 = [
      ...makeLegacySwimmerRows({ heatId: 'H3', heatNumber: 3, laneNumber: 2, institution: 'SMA SINTETIS 7', jenjang: 'SMA', finishTime: '02:34.50' }),
      ...makeLegacySwimmerRows({ heatId: 'H3', heatNumber: 3, laneNumber: 3, institution: 'SMA SINTETIS 8', jenjang: 'SMA', finishTime: '02:28.00', isDq: true }),
      ...makeLegacySwimmerRows({ heatId: 'H3', heatNumber: 3, laneNumber: 4, institution: 'UNIVERSITAS SINTETIS F', jenjang: 'PERGURUAN TINGGI', finishTime: null, isDns: true }),
      ...makeLegacySwimmerRows({ heatId: 'H3', heatNumber: 3, laneNumber: 5, institution: 'SMA SINTETIS 9', jenjang: 'SMA', finishTime: '02:20.00', isSp: true }),
    ]

    const rawRows = [...heat1, ...heat2, ...heat3]
    assert.equal(rawRows.length, 60) // 15 teams x 4 swimmer rows

    const deduped = deduplicateRelayRows(rawRows, true)
    assert.equal(deduped.length, 15) // strictly 1 row per relay team

    const ranked = computeRaceRankings(
      deduped.map((r) => ({ ...r, event_id: 'EVT-125' }))
    )

    const byHeatLane = (h: number, l: number) =>
      ranked.find((r) => r.heat_number === h && r.lane_number === l)!

    // Heat 2 rank_heat MUST be strictly 1..7 with standard competition ranking (1, 2, 2, 2, 5, 6, 7)
    assert.equal(byHeatLane(2, 4).rank_heat, 1) // 02:35.11
    assert.equal(byHeatLane(2, 1).rank_heat, 2) // 02:35.20
    assert.equal(byHeatLane(2, 5).rank_heat, 2) // 02:35.20
    assert.equal(byHeatLane(2, 6).rank_heat, 2) // 02:35.20
    assert.equal(byHeatLane(2, 2).rank_heat, 5) // 02:35.24 (NEVER 22!)
    assert.equal(byHeatLane(2, 3).rank_heat, 6) // 02:35.25 (NEVER 23!)
    assert.equal(byHeatLane(2, 7).rank_heat, 7) // 23:42.24 (NEVER 24!)

    // Rank Heat NEVER exceeds lane count in that heat
    for (const r of ranked.filter((x) => x.heat_number === 2)) {
      if (r.rank_heat !== null) {
        assert.ok(r.rank_heat >= 1 && r.rank_heat <= 7)
      }
    }

    // Rank Overall across ALL 3 heats (12 valid teams: H1 has 4 faster + H3-L2 02:34.50 = 5 faster than H2-L4!)
    assert.equal(byHeatLane(1, 3).rank_overall, 1)  // 02:30.00
    assert.equal(byHeatLane(1, 4).rank_overall, 2)  // 02:32.50
    assert.equal(byHeatLane(1, 5).rank_overall, 3)  // 02:33.10
    assert.equal(byHeatLane(1, 6).rank_overall, 4)  // 02:34.00
    assert.equal(byHeatLane(3, 2).rank_overall, 5)  // 02:34.50
    assert.equal(byHeatLane(2, 4).rank_overall, 6)  // 02:35.11
    assert.equal(byHeatLane(2, 1).rank_overall, 7)  // 02:35.20 (tie)
    assert.equal(byHeatLane(2, 5).rank_overall, 7)  // 02:35.20 (tie)
    assert.equal(byHeatLane(2, 6).rank_overall, 7)  // 02:35.20 (tie)
    assert.equal(byHeatLane(2, 2).rank_overall, 10) // 02:35.24 (7 + 3 tied = 10)
    assert.equal(byHeatLane(2, 3).rank_overall, 11) // 02:35.25
    assert.equal(byHeatLane(2, 7).rank_overall, 12) // 23:42.24

    // Rank Jenjang separates SMA vs PERGURUAN TINGGI cleanly across all 3 heats!
    // SMA valid times: H1-L5 (02:33.10 -> 1), H1-L6 (02:34.00 -> 2), H3-L2 (02:34.50 -> 3),
    //                  H2-L4 (02:35.11 -> 4), H2-L6 (02:35.20 -> 5), H2-L2 (02:35.24 -> 6), H2-L7 (23:42.24 -> 7)
    assert.equal(byHeatLane(1, 5).rank_jenjang, 1)
    assert.equal(byHeatLane(1, 6).rank_jenjang, 2)
    assert.equal(byHeatLane(3, 2).rank_jenjang, 3)
    assert.equal(byHeatLane(2, 4).rank_jenjang, 4)
    assert.equal(byHeatLane(2, 6).rank_jenjang, 5)
    assert.equal(byHeatLane(2, 2).rank_jenjang, 6)
    assert.equal(byHeatLane(2, 7).rank_jenjang, 7)

    // PT valid times: H1-L3 (02:30.00 -> 1), H1-L4 (02:32.50 -> 2),
    //                 H2-L1 (02:35.20 -> 3), H2-L5 (02:35.20 -> 3), H2-L3 (02:35.25 -> 5)
    assert.equal(byHeatLane(1, 3).rank_jenjang, 1)
    assert.equal(byHeatLane(1, 4).rank_jenjang, 2)
    assert.equal(byHeatLane(2, 1).rank_jenjang, 3)
    assert.equal(byHeatLane(2, 5).rank_jenjang, 3)
    assert.equal(byHeatLane(2, 3).rank_jenjang, 5)

    // DQ, DNS, SP all have null for all 3 rank scopes
    for (const lane of [3, 4, 5]) {
      const row = byHeatLane(3, lane)
      assert.equal(row.rank_heat, null)
      assert.equal(row.rank_overall, null)
      assert.equal(row.rank_jenjang, null)
    }
  })

  it('2. prevents heat_number collision across distinct heat_id records in the same event', () => {
    const rows = [
      { id: 'catA-h2-l1', event_id: 'EVT-125', heat_id: 'heat-uuid-A2', heat_number: 2, lane_number: 1, jenjang: 'SMA', gender: 'MIXED', finish_time: '02:35.10' },
      { id: 'catA-h2-l2', event_id: 'EVT-125', heat_id: 'heat-uuid-A2', heat_number: 2, lane_number: 2, jenjang: 'SMA', gender: 'MIXED', finish_time: '02:36.00' },
      { id: 'catB-h2-l1', event_id: 'EVT-125', heat_id: 'heat-uuid-B2', heat_number: 2, lane_number: 1, jenjang: 'PERGURUAN TINGGI', gender: 'MIXED', finish_time: '02:31.00' },
    ]
    const ranked = computeRaceRankings(rows)
    // Both heat-uuid-A2 lane 1 and heat-uuid-B2 lane 1 are rank_heat 1 in their own heat!
    assert.equal(ranked[0].rank_heat, 1)
    assert.equal(ranked[1].rank_heat, 2)
    assert.equal(ranked[2].rank_heat, 1)
    // Overall ranks across both heats: B2-L1 (1), A2-L1 (2), A2-L2 (3)
    assert.deepEqual(ranked.map((r) => r.rank_overall), [2, 3, 1])
  })

  it('3. keeps 2 relay teams from the same institution completely distinct in ranking, labels, and medal tally', () => {
    const teamA = {
      id: 'res-a',
      heat_id: 'H1',
      heat_number: 1,
      lane_number: 4,
      relay_team_id: 'team-alpha',
      team_name: 'UGM SINTETIS ALPHA',
      institution: 'UNIVERSITAS SINTETIS',
      jenjang: 'PERGURUAN TINGGI',
      gender: 'MIXED',
      finish_time: '02:20.00',
    }
    const teamB = {
      id: 'res-b',
      heat_id: 'H2',
      heat_number: 2,
      lane_number: 4,
      relay_team_id: 'team-beta',
      team_name: 'UGM SINTETIS BETA',
      institution: 'UNIVERSITAS SINTETIS',
      jenjang: 'PERGURUAN TINGGI',
      gender: 'MIXED',
      finish_time: '02:22.00',
    }
    // Plus 2 legacy teams from same SMA institution
    const smaLegacy1 = makeLegacySwimmerRows({ heatId: 'H1', heatNumber: 1, laneNumber: 5, institution: 'SMA SINTETIS X', jenjang: 'SMA', finishTime: '02:25.00' })
    const smaLegacy2 = makeLegacySwimmerRows({ heatId: 'H2', heatNumber: 2, laneNumber: 5, institution: 'SMA SINTETIS X', jenjang: 'SMA', finishTime: '02:26.00' })

    const deduped = deduplicateRelayRows([teamA, teamB, ...smaLegacy1, ...smaLegacy2], true)
    assert.equal(deduped.length, 4)

    const keys = new Set(deduped.map((r) => getRelayTeamIdentityKey(r)))
    assert.equal(keys.size, 4)

    const labels = buildRelayTeamDisplayLabels(deduped)
    assert.equal(labels.get('relay:team-alpha')?.teamLabel, 'UGM SINTETIS ALPHA')
    assert.equal(labels.get('relay:team-beta')?.teamLabel, 'UGM SINTETIS BETA')
    assert.equal(labels.get('legacy:H1:L5')?.teamLabel, 'SMA SINTETIS X TIM-1')
    assert.equal(labels.get('legacy:H2:L5')?.teamLabel, 'SMA SINTETIS X TIM-2')

    // Verify in computeDetailedStandings: 2 teams from same institution earn Gold + Silver (1 medal per team, never 4 per team)
    const makeTeamMedalRow = (
      id: string,
      relayId: string,
      teamName: string,
      institution: string,
      finishTime: string
    ): MedalResultRow => ({
      id,
      heat_id: 'H1',
      lane_number: 1,
      relay_team_id: relayId,
      finish_time: finishTime,
      is_disqualified: false,
      is_sparing: false,
      is_dns: false,
      relay_team: {
        id: relayId,
        team_name: teamName,
        invite_code: relayId,
        seed_time: '02:30.00',
        participation_type: 'OFFICIAL',
        members: [1, 2, 3, 4].map((m) => ({
          athlete: {
            id: `${relayId}-m${m}`,
            full_name: `Atlet ${relayId} ${m}`,
            student_id: `NIM-${relayId}-${m}`,
            institution,
            institution_type: 'PERGURUAN TINGGI',
            age: 20,
            gender: m <= 2 ? 'MALE' : 'FEMALE',
          },
        })),
      },
    })

    const cat: MedalCategoryInput = {
      id: 'cat-relay-same-inst',
      event_number: 125,
      name: '4 x 50 M Gaya Bebas Estafet Campuran',
      stroke: '4 x 50 M Gaya Bebas Estafet',
      distance_meters: 50,
      gender: 'MIXED',
      results: [
        makeTeamMedalRow('r1', 'team-a', 'TIM ALPHA', 'UNIVERSITAS SINTETIS', '02:20.00'),
        makeTeamMedalRow('r2', 'team-b', 'TIM BETA', 'UNIVERSITAS SINTETIS', '02:22.00'),
        makeTeamMedalRow('r3', 'team-c', 'TIM GAMMA', 'UNIVERSITAS LAIN 1', '02:24.00'),
        makeTeamMedalRow('r4', 'team-d', 'TIM DELTA', 'UNIVERSITAS LAIN 2', '02:26.00'),
      ],
    }

    const standings = computeDetailedStandings([cat], {
      quorumEnabled: true,
      minValidParticipants: 4,
      includeDqInQuorum: true,
    })
    const synthInst = standings.institutions.find((i) => i.name === 'UNIVERSITAS SINTETIS')
    assert.ok(synthInst)
    assert.equal(synthInst.emas, 1)
    assert.equal(synthInst.silver, 1)
    assert.equal(synthInst.perunggu, 0)
    assert.equal(synthInst.total, 2)
  })

  it('4. validates time format strictly and flags anomalous times non-destructively', () => {
    // Valid times
    assert.equal(isValidSwimTimeFormat('02:35.20'), true)
    assert.equal(isValidSwimTimeFormat('02:35:20'), true)
    assert.equal(normalizeSwimTimeInput('02:35:20'), '02:35.20')
    assert.equal(parseSwimTimeToCentiseconds('02:35.20'), 15520)

    // Invalid times rejected
    assert.equal(isValidSwimTimeFormat('00:00.00'), false)
    assert.equal(isValidSwimTimeFormat('01:75.00'), false)
    assert.equal(isValidSwimTimeFormat('65:10.00'), false)
    assert.equal(isValidSwimTimeFormat('99:99.99'), false)
    assert.equal(isValidSwimTimeFormat('NT'), false)
    assert.equal(parseSwimTimeToCentiseconds('01:75.00'), null)
    assert.equal(parseSwimTimeToCentiseconds('00:75:00.00'), null)

    // Anomaly warning: 23:42.24 on 4x50m relay is flagged WITHOUT mutating input
    const rawTime = '23:42.24'
    const slowCheck = detectAnomalousSwimTime(rawTime, { distanceMeters: 50, isRelay: true })
    assert.equal(slowCheck.isAnomalous, true)
    assert.ok(slowCheck.reason?.includes('23:42.24'))
    assert.equal(rawTime, '23:42.24') // unchanged

    // Too fast on 4x50m relay
    const fastCheck = detectAnomalousSwimTime('00:35.00', { distanceMeters: 50, isRelay: true })
    assert.equal(fastCheck.isAnomalous, true)

    // Normal relay time is NOT flagged
    const normalCheck = detectAnomalousSwimTime('02:35.20', { distanceMeters: 50, isRelay: true })
    assert.equal(normalCheck.isAnomalous, false)
    assert.equal(normalCheck.reason, null)
  })

  it('5. recalculates rankings immediately after admin revision, finalization, and final annulment in DB', async () => {
    const suffix = `rf_${Date.now()}`
    const createdIds = {
      userIds: [] as string[],
      athleteIds: [] as string[],
      regIds: [] as string[],
      categoryId: '',
      heatIds: [] as string[],
      eventBookId: '',
    }

    try {
      const adminUser = await prisma.user.create({
        data: {
          name: `Admin Synth ${suffix}`,
          email: `admin_${suffix}@synth.test`,
          password_hash: 'hash',
          role: 'ADMIN',
        },
      })
      createdIds.userIds.push(adminUser.id)

      const category = await prisma.swimmingCategory.create({
        data: {
          name: `4 x 50 M Gaya Bebas Estafet Synth ${suffix}`,
          stroke: '4 x 50 M Gaya Bebas Estafet',
          distance_meters: 50,
          gender: 'MIXED',
          registration_fee: 100000,
        },
      })
      createdIds.categoryId = category.id

      const heat1 = await prisma.raceHeat.create({
        data: { category_id: category.id, heat_number: 1, status: 'FINISHED' },
      })
      const heat2 = await prisma.raceHeat.create({
        data: { category_id: category.id, heat_number: 2, status: 'FINISHED' },
      })
      createdIds.heatIds.push(heat1.id, heat2.id)

      // Create 4 synthetic legacy relay teams (4 swimmers each) across 2 heats:
      // Heat 1 Lane 1 (INST A, 02:35.24), Heat 1 Lane 2 (INST B, 02:35.20),
      // Heat 2 Lane 1 (INST C, 02:35.11), Heat 2 Lane 2 (INST D, 02:35.20)
      const teamSpecs = [
        { heatId: heat1.id, lane: 1, inst: `SMA SYNTH A ${suffix}`, time: '02:35.24' },
        { heatId: heat1.id, lane: 2, inst: `SMA SYNTH B ${suffix}`, time: '02:35.20' },
        { heatId: heat2.id, lane: 1, inst: `SMA SYNTH C ${suffix}`, time: '02:35.11' },
        { heatId: heat2.id, lane: 2, inst: `SMA SYNTH D ${suffix}`, time: '02:35.20' },
      ]

      const firstResultIdByTeam: string[] = []

      for (let t = 0; t < teamSpecs.length; t++) {
        const spec = teamSpecs[t]
        for (let m = 0; m < 4; m++) {
          const ath = await prisma.athlete.create({
            data: {
              manager_id: adminUser.id,
              full_name: `Swimmer ${t}-${m} ${suffix}`,
              student_id: `SID-${suffix}-${t}-${m}`,
              institution: spec.inst,
              institution_type: 'SMA',
              institution_address: 'Jl. Sintetis No. 1',
              city: 'Yogyakarta',
              province: 'DI Yogyakarta',
              postal_code: '55281',
              age: 17,
              gender: m < 2 ? 'MALE' : 'FEMALE',
            },
          })
          createdIds.athleteIds.push(ath.id)

          const reg = await prisma.registration.create({
            data: {
              manager_id: adminUser.id,
              athlete_id: ath.id,
              category_id: category.id,
              seed_time: '02:40.00',
              fee_amount: 25000,
              participation_type: 'OFFICIAL',
            },
          })
          createdIds.regIds.push(reg.id)

          const resRow = await prisma.raceResult.create({
            data: {
              heat_id: spec.heatId,
              registration_id: reg.id,
              lane_number: spec.lane,
              finish_time: spec.time,
              is_disqualified: false,
              is_sparing: false,
              is_dns: false,
            },
          })
          if (m === 0) firstResultIdByTeam.push(resRow.id)
        }
      }

      // 1) Simulate Admin post-curation revision on Heat 1 Lane 1 (INST A): 02:35.24 -> 02:30.00
      //    Must update all 4 sibling rows in Heat 1 Lane 1, and MUST NOT touch Heat 2 Lane 1!
      await prisma.$transaction(async (tx) => {
        await tx.raceResult.updateMany({
          where: { heat_id: heat1.id, lane_number: 1, relay_team_id: null },
          data: { finish_time: '02:30.00', original_time: '02:35.24' },
        })
        await recordResultAudit(
          {
            raceResultId: firstResultIdByTeam[0],
            categoryId: category.id,
            actorId: adminUser.id,
            actorRole: 'ADMIN',
            actionType: 'TIME_REVISED',
            oldValue: { finish_time: '02:35.24' },
            newValue: { finish_time: '02:30.00' },
            reason: 'Koreksi stopwatch estafet',
          },
          tx
        )
      })

      // Verify Heat 1 Lane 1 all 4 rows updated, and Heat 2 Lane 1 untouched
      const h1l1Rows = await prisma.raceResult.findMany({ where: { heat_id: heat1.id, lane_number: 1 } })
      const h2l1Rows = await prisma.raceResult.findMany({ where: { heat_id: heat2.id, lane_number: 1 } })
      assert.ok(h1l1Rows.every((r) => r.finish_time === '02:30.00'))
      assert.ok(h2l1Rows.every((r) => r.finish_time === '02:35.11'))

      // Verify ranking updated after revision
      const allDbRows = await prisma.raceResult.findMany({
        where: { heat_id: { in: [heat1.id, heat2.id] } },
        include: { heat: true, registration: { include: { athlete: true } } },
      })
      const dedupedAfterRev = deduplicateRelayRows(
        allDbRows.map((r) => ({
          id: r.id,
          event_id: category.id,
          heat_id: r.heat_id,
          heat_number: r.heat.heat_number,
          lane_number: r.lane_number,
          relay_team_id: r.relay_team_id,
          jenjang: r.registration?.athlete.institution_type ?? 'SMA',
          gender: 'MIXED',
          finish_time: r.finish_time,
          is_disqualified: r.is_disqualified,
          is_sparing: r.is_sparing,
          is_dns: r.is_dns,
        })),
        true
      )
      assert.equal(dedupedAfterRev.length, 4)
      const rankedAfterRev = computeRaceRankings(dedupedAfterRev)
      const revH1L1 = rankedAfterRev.find((r) => r.heat_number === 1 && r.lane_number === 1)!
      const revH2L1 = rankedAfterRev.find((r) => r.heat_number === 2 && r.lane_number === 1)!
      assert.equal(revH1L1.rank_heat, 1)
      assert.equal(revH1L1.rank_overall, 1)
      assert.equal(revH1L1.rank_jenjang, 1)
      assert.equal(revH2L1.rank_heat, 1) // fastest in Heat 2
      assert.equal(revH2L1.rank_overall, 2) // 2nd overall behind revised H1-L1!
      assert.equal(revH2L1.rank_jenjang, 2)

      // 2) Finalize category -> INST A appears with 1 Gold in operational standings
      const eb = await prisma.eventBook.create({
        data: {
          category_id: category.id,
          type: 'RESULT_BOOK',
          is_curated: true,
          is_final: true,
          curated_by: adminUser.id,
          curated_at: new Date(),
          is_visible_to_manager: true,
        },
      })
      createdIds.eventBookId = eb.id
      invalidateStandingsCache()

      const standingsFinal = await getOperationalStandings({ bypassCache: true })
      const instAName = `SMA SYNTH A ${suffix}`.toUpperCase()
      const foundFinal = standingsFinal.standings.institutions.find((i) => i.name.toUpperCase() === instAName)
      assert.ok(foundFinal, 'Finalized synthetic relay winner must appear in operational standings')
      assert.equal(foundFinal.emas, 1)

      // 3) Annul finalization -> INST A immediately disappears from operational standings
      await prisma.eventBook.update({
        where: { id: eb.id },
        data: { is_final: false, is_curated: false },
      })
      invalidateStandingsCache()

      const standingsAnnulled = await getOperationalStandings({ bypassCache: true })
      const foundAfterAnnul = standingsAnnulled.standings.institutions.find(
        (i) => i.name.toUpperCase() === instAName
      )
      assert.equal(foundAfterAnnul, undefined, 'Annulled category must be excluded from operational standings')
    } finally {
      if (createdIds.categoryId) {
        await prisma.resultAuditLog.deleteMany({ where: { category_id: createdIds.categoryId } }).catch(() => {})
      }
      if (createdIds.eventBookId) {
        await prisma.eventBook.deleteMany({ where: { id: createdIds.eventBookId } }).catch(() => {})
      }
      if (createdIds.heatIds.length > 0) {
        await prisma.raceResult.deleteMany({ where: { heat_id: { in: createdIds.heatIds } } }).catch(() => {})
        await prisma.raceHeat.deleteMany({ where: { id: { in: createdIds.heatIds } } }).catch(() => {})
      }
      if (createdIds.regIds.length > 0) {
        await prisma.registration.deleteMany({ where: { id: { in: createdIds.regIds } } }).catch(() => {})
      }
      if (createdIds.athleteIds.length > 0) {
        await prisma.athlete.deleteMany({ where: { id: { in: createdIds.athleteIds } } }).catch(() => {})
      }
      if (createdIds.categoryId) {
        await prisma.swimmingCategory.deleteMany({ where: { id: createdIds.categoryId } }).catch(() => {})
      }
      if (createdIds.userIds.length > 0) {
        await prisma.user.deleteMany({ where: { id: { in: createdIds.userIds } } }).catch(() => {})
      }
      invalidateStandingsCache()
    }
  })
})
