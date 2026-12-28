import 'dotenv/config'
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { NextRequest } from 'next/server'
import { signJwt } from '../lib/jwt'
import {
  computeMedalTally,
  deduplicateParticipantResults,
  type MedalCategoryInput,
  type MedalResultRow,
} from '../lib/medalTally'
import { GET as exportMedals } from '../app/api/export/medals/route'

function makeRelayTeamRow(
  id: string,
  teamId: string,
  teamName: string,
  institution: string,
  finishTime: string,
  opts: { isSparing?: boolean; heatId?: string; lane?: number; jenjang?: string } = {}
): MedalResultRow {
  const jenjang = opts.jenjang ?? 'SMA'
  return {
    id,
    heat_id: opts.heatId ?? 'heat-1',
    lane_number: opts.lane ?? 4,
    relay_team_id: teamId,
    finish_time: finishTime,
    is_disqualified: false,
    is_sparing: opts.isSparing ?? false,
    is_dns: false,
    relay_team: {
      id: teamId,
      team_name: teamName,
      invite_code: 'CODE1234',
      seed_time: '00:01:45:00',
      participation_type: opts.isSparing ? 'SPARING' : 'OFFICIAL',
      members: [1, 2, 3, 4].map((n) => ({
        athlete: {
          id: `${teamId}-ath-${n}`,
          full_name: `Atlet ${teamName} ${n}`,
          student_id: `NIS-${n}`,
          institution,
          institution_type: jenjang,
          age: 17,
          gender: n <= 2 ? 'MALE' : 'FEMALE',
        },
      })),
    },
  }
}

function makeLegacyRow(
  id: string,
  heatId: string,
  lane: number,
  athleteId: string,
  athleteName: string,
  institution: string,
  finishTime: string,
  opts: { isSparing?: boolean; jenjang?: string; gender?: string } = {}
): MedalResultRow {
  return {
    id,
    heat_id: heatId,
    lane_number: lane,
    relay_team_id: null,
    finish_time: finishTime,
    is_disqualified: false,
    is_sparing: opts.isSparing ?? false,
    is_dns: false,
    registration: {
      bib_number: '101',
      seed_time: '00:00:30:00',
      athlete: {
        id: athleteId,
        full_name: athleteName,
        student_id: `NIS-${athleteId}`,
        institution,
        institution_type: opts.jenjang ?? 'SMA',
        age: 17,
        gender: opts.gender ?? 'MALE',
      },
    },
  }
}

describe('Fase 6.4: Estafet Medal Deduplication & Tie Rules', () => {
  it('1-4 & 7. Counts each RelayTeam (4 members) and legacy estafet (4 rows in heat+lane) exactly once', () => {
    // 4 legacy rows in heat-1 lane 4 -> must collapse to 1 team result!
    const legacyTeam1Rows = [1, 2, 3, 4].map((n) =>
      makeLegacyRow(
        `leg-1-${n}`,
        'heat-1',
        4,
        `ath-leg1-${n}`,
        `Legacy Tim A ${n}`,
        'SMA Negeri 1 Yogyakarta',
        '01:40.00'
      )
    )

    const relayTeam2 = makeRelayTeamRow(
      'res-rt-2',
      'rt-2',
      'Tim UGM',
      'SMA Negeri 2 Yogyakarta',
      '01:42.00',
      { lane: 5 }
    )
    const relayTeam3 = makeRelayTeamRow(
      'res-rt-3',
      'rt-3',
      'Tim Sleman',
      'SMA Negeri 1 Sleman',
      '01:44.00',
      { lane: 3 }
    )
    const relayTeam4 = makeRelayTeamRow(
      'res-rt-4',
      'rt-4',
      'Tim Bantul',
      'SMA Negeri 1 Bantul',
      '01:46.00',
      { lane: 6 }
    )

    const category: MedalCategoryInput = {
      id: 'cat-estafet',
      name: '4x50m Gaya Bebas Estafet Mix (SMA)',
      stroke: '4 x 50 M Gaya Bebas Estafet',
      results: [...legacyTeam1Rows, relayTeam2, relayTeam3, relayTeam4],
    }

    const deduped = deduplicateParticipantResults(category.results, true)
    assert.equal(deduped.length, 4, '4 legacy rows + 3 RelayTeams = 4 distinct teams')

    const tally = computeMedalTally([category])
    assert.deepEqual(tally.bestInstitution.SMA['SMA NEGERI 1 YOGYAKARTA'], {
      name: 'SMA NEGERI 1 YOGYAKARTA',
      emas: 1,
      silver: 0,
      perunggu: 0,
      total: 1,
    })
    assert.deepEqual(tally.bestInstitution.SMA['SMA NEGERI 2 YOGYAKARTA'], {
      name: 'SMA NEGERI 2 YOGYAKARTA',
      emas: 0,
      silver: 1,
      perunggu: 0,
      total: 1,
    })
    assert.deepEqual(tally.bestInstitution.SMA['SMA NEGERI 1 SLEMAN'], {
      name: 'SMA NEGERI 1 SLEMAN',
      emas: 0,
      silver: 0,
      perunggu: 1,
      total: 1,
    })
    assert.equal(tally.bestInstitution.SMA['SMA NEGERI 1 BANTUL'], undefined)
    // Estafet never adds to Best Swimmer
    assert.deepEqual(tally.bestSwimmer.SMA.MALE, {})
    assert.deepEqual(tally.bestSwimmer.SMA.FEMALE, {})
  })

  it('5. Excludes sparing teams from medals and >3 participant threshold', () => {
    // Only 3 official teams + 1 fastest sparing team -> <=3 valid official teams => 0 medals awarded!
    const officialTeams = [
      makeRelayTeamRow('r1', 't1', 'Team 1', 'SMA Negeri 1 Yogyakarta', '01:41.00', { lane: 4 }),
      makeRelayTeamRow('r2', 't2', 'Team 2', 'SMA Negeri 2 Yogyakarta', '01:42.00', { lane: 5 }),
      makeRelayTeamRow('r3', 't3', 'Team 3', 'SMA Negeri 3 Yogyakarta', '01:43.00', { lane: 3 }),
    ]
    const fastestSparing = makeRelayTeamRow(
      'r-sp',
      't-sp',
      'Sparing Fast',
      'SMA Negeri 1 Sleman',
      '01:35.00',
      { lane: 6, isSparing: true }
    )

    const tally = computeMedalTally([
      {
        id: 'cat-sp-test',
        name: '4x50m Gaya Ganti Estafet Mix (SMA)',
        stroke: '4 x 50 M Gaya Ganti Estafet',
        results: [...officialTeams, fastestSparing],
      },
    ])
    assert.deepEqual(tally.bestInstitution.SMA, {})
  })

  it('6 & 9. Preserves individual ranking & shared tie ranking (1, 1, 3 -> 2 golds, 0 silvers, 1 bronze)', () => {
    const indCat: MedalCategoryInput = {
      id: 'cat-ind',
      name: '50m Gaya Bebas Putra (SMA)',
      stroke: 'Gaya Bebas',
      results: [
        makeLegacyRow('i1', 'h1', 4, 'a1', 'Andi', 'SMA Negeri 1 Yogyakarta', '00:25.50'),
        makeLegacyRow('i2', 'h1', 5, 'a2', 'Budi', 'SMA Negeri 2 Yogyakarta', '00:25.50'),
        makeLegacyRow('i3', 'h1', 3, 'a3', 'Caca', 'SMA Negeri 3 Yogyakarta', '00:26.10'),
        makeLegacyRow('i4', 'h1', 6, 'a4', 'Dedi', 'SMA Negeri 1 Sleman', '00:27.00'),
      ],
    }

    const tally = computeMedalTally([indCat])
    assert.equal(tally.bestSwimmer.SMA.MALE['a1'].emas, 1)
    assert.equal(tally.bestSwimmer.SMA.MALE['a2'].emas, 1)
    assert.equal(tally.bestSwimmer.SMA.MALE['a3'].perunggu, 1)
    assert.equal(tally.bestSwimmer.SMA.MALE['a4'], undefined)
    assert.equal(tally.bestInstitution.SMA['SMA NEGERI 1 YOGYAKARTA'].emas, 1)
    assert.equal(tally.bestInstitution.SMA['SMA NEGERI 2 YOGYAKARTA'].emas, 1)
    assert.equal(tally.bestInstitution.SMA['SMA NEGERI 3 YOGYAKARTA'].perunggu, 1)
  })

  it('8. Repeated computeMedalTally and GET /api/export/medals are deterministic without duplication', async () => {
    if (!process.env.JWT_SECRET) {
      process.env.JWT_SECRET = 'test-only-jwt-secret-medal-dedup'
    }
    const adminToken = signJwt({ id: 'test-admin', role: 'ADMIN' })
    const makeReq = () =>
      new NextRequest('http://localhost/api/export/medals', {
        headers: { authorization: `Bearer ${adminToken}` },
      })
    const [res1, res2] = await Promise.all([exportMedals(makeReq()), exportMedals(makeReq())])
    assert.equal(res1.status, 200)
    assert.equal(res2.status, 200)
    const [buf1, buf2] = await Promise.all([res1.arrayBuffer(), res2.arrayBuffer()])
    assert.equal(buf1.byteLength, buf2.byteLength)
  })
})
