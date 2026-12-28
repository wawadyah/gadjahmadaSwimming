import 'dotenv/config'
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { NextRequest } from 'next/server'
import {
  computeDetailedStandings,
  type MedalCategoryInput,
  type MedalResultRow,
} from '@/lib/medalTally'
import { GET as getStandingsApi } from '@/app/api/standings/route'
import { signJwt } from '@/lib/jwt'

function makeIndividualRow(opts: {
  id: string
  athleteId: string
  athleteName: string
  institution: string
  jenjang?: 'SMA' | 'PERGURUAN TINGGI'
  gender?: 'MALE' | 'FEMALE'
  finishTime: string | null
  lane: number
  isDq?: boolean
  isDns?: boolean
  isSparing?: boolean
}): MedalResultRow {
  return {
    id: opts.id,
    heat_id: 'heat-1',
    lane_number: opts.lane,
    relay_team_id: null,
    finish_time: opts.finishTime,
    is_disqualified: Boolean(opts.isDq),
    is_sparing: Boolean(opts.isSparing),
    is_dns: Boolean(opts.isDns),
    registration: {
      bib_number: `B-${opts.lane}`,
      seed_time: '01:00.00',
      athlete: {
        id: opts.athleteId,
        full_name: opts.athleteName,
        institution: opts.institution,
        institution_type: opts.jenjang ?? 'PERGURUAN TINGGI',
        gender: opts.gender ?? 'MALE',
        age: 20,
        student_id: `STD-${opts.lane}`,
      },
    },
    relay_team: null,
  }
}

function makeRelayTeamRow(opts: {
  id: string
  relayTeamId: string
  teamName: string
  institution: string
  jenjang?: 'SMA' | 'PERGURUAN TINGGI'
  finishTime: string | null
  lane: number
  members: string[]
  isDq?: boolean
  isSparing?: boolean
}): MedalResultRow {
  return {
    id: opts.id,
    heat_id: 'heat-relay-1',
    lane_number: opts.lane,
    relay_team_id: opts.relayTeamId,
    finish_time: opts.finishTime,
    is_disqualified: Boolean(opts.isDq),
    is_sparing: Boolean(opts.isSparing),
    is_dns: false,
    registration: null,
    relay_team: {
      id: opts.relayTeamId,
      team_name: opts.teamName,
      invite_code: 'CODE1234',
      seed_time: '01:50.00',
      participation_type: opts.isSparing ? 'SPARING' : 'OFFICIAL',
      members: opts.members.map((name, idx) => ({
        athlete: {
          id: `${opts.relayTeamId}-ath-${idx}`,
          full_name: name,
          institution: opts.institution,
          institution_type: opts.jenjang ?? 'PERGURUAN TINGGI',
          gender: idx < 2 ? 'MALE' : 'FEMALE',
          age: 20,
          student_id: `R-${idx}`,
        },
      })),
    },
  }
}

describe('GSC 2026 Standings & Medal Classification (Synthetic Data)', () => {
  const baseIndividualCategory: MedalCategoryInput = {
    id: 'cat-101',
    event_number: 101,
    name: '100 Meter Gaya Bebas Putra',
    stroke: 'Gaya Bebas',
    distance_meters: 100,
    gender: 'MALE',
    results: [
      makeIndividualRow({
        id: 'r1',
        athleteId: 'ath-a',
        athleteName: 'Bima Santoso',
        institution: 'Universitas Nusantara',
        finishTime: '00:52.10',
        lane: 4,
      }),
      makeIndividualRow({
        id: 'r2',
        athleteId: 'ath-b',
        athleteName: 'Darma Putra',
        institution: 'Institut Harapan',
        finishTime: '00:53.40',
        lane: 5,
      }),
      makeIndividualRow({
        id: 'r3',
        athleteId: 'ath-c',
        athleteName: 'Eko Wijaya',
        institution: 'Institut Harapan',
        finishTime: '00:54.20',
        lane: 3,
      }),
      makeIndividualRow({
        id: 'r4',
        athleteId: 'ath-d',
        athleteName: 'Fajar Pratama',
        institution: 'Universitas Pelita',
        finishTime: '00:55.00',
        lane: 6,
      }),
      // DQ, DNS, SP must not receive competitive medals
      makeIndividualRow({
        id: 'r5',
        athleteId: 'ath-dq',
        athleteName: 'Gilang DQ',
        institution: 'Universitas Pelita',
        finishTime: '00:49.00',
        lane: 2,
        isDq: true,
      }),
      makeIndividualRow({
        id: 'r6',
        athleteId: 'ath-sp',
        athleteName: 'Hendra Sparing',
        institution: 'Universitas Sparing',
        finishTime: '00:48.00',
        lane: 7,
        isSparing: true,
      }),
      makeIndividualRow({
        id: 'r7',
        athleteId: 'ath-dns',
        athleteName: 'Indra DNS',
        institution: 'Universitas DNS',
        finishTime: null,
        lane: 1,
        isDns: true,
      }),
    ],
  }

  const baseRelayCategory: MedalCategoryInput = {
    id: 'cat-125',
    event_number: 125,
    name: '4 x 50 Meter Gaya Bebas Estafet Campuran',
    stroke: 'Gaya Bebas Estafet',
    distance_meters: 200,
    gender: 'MIXED',
    results: [
      makeRelayTeamRow({
        id: 'rr1',
        relayTeamId: 'rt-1',
        teamName: 'Tim Nusantara A',
        institution: 'Universitas Nusantara',
        finishTime: '01:42.50',
        lane: 4,
        members: ['Bima Santoso', 'Cahyo Adi', 'Rina Dewi', 'Sari Putri'],
      }),
      makeRelayTeamRow({
        id: 'rr2',
        relayTeamId: 'rt-2',
        teamName: 'Tim Harapan A',
        institution: 'Institut Harapan',
        finishTime: '01:44.10',
        lane: 5,
        members: ['Darma Putra', 'Eko Wijaya', 'Tia Lestari', 'Umi Sari'],
      }),
      makeRelayTeamRow({
        id: 'rr3',
        relayTeamId: 'rt-3',
        teamName: 'Tim Pelita A',
        institution: 'Universitas Pelita',
        finishTime: '01:45.00',
        lane: 3,
        members: ['Fajar Pratama', 'Gani Surya', 'Vina Ayu', 'Wati Ningrum'],
      }),
      makeRelayTeamRow({
        id: 'rr4',
        relayTeamId: 'rt-4',
        teamName: 'Tim Merdeka A',
        institution: 'Universitas Merdeka',
        finishTime: '01:48.20',
        lane: 6,
        members: ['Hadi Kusuma', 'Irfan Hakim', 'Yuniarti', 'Zahra'],
      }),
    ],
  }

  it('1. Ranks Gold -> Silver -> Bronze (never total medals first), excludes relay from Individual, and deduplicates 1 relay = 1 medal', () => {
    const standings = computeDetailedStandings([baseIndividualCategory, baseRelayCategory])

    // Institution: Universitas Nusantara has 2 Gold (1 ind + 1 relay) vs Institut Harapan (0 Gold, 2 Silver, 1 Bronze = 3 total!)
    // Gold-first rule MUST place Universitas Nusantara Rank 1 despite lower total medals!
    assert.equal(standings.institutions[0].name, 'UNIVERSITAS NUSANTARA')
    assert.equal(standings.institutions[0].rank, 1)
    assert.equal(standings.institutions[0].emas, 2)
    assert.equal(standings.institutions[0].total, 2)
    assert.equal(standings.institutions[0].individualMedals.emas, 1)
    assert.equal(standings.institutions[0].relayMedals.emas, 1)

    assert.equal(standings.institutions[1].name, 'INSTITUT HARAPAN')
    assert.equal(standings.institutions[1].rank, 2)
    assert.equal(standings.institutions[1].emas, 0)
    assert.equal(standings.institutions[1].silver, 2)
    assert.equal(standings.institutions[1].perunggu, 1)
    assert.equal(standings.institutions[1].total, 3)

    // Individual standings strictly exclude relay medals: Bima Santoso has 1 Gold (NOT 2)
    const bima = standings.individuals.find((i) => i.athleteId === 'ath-a')
    assert.ok(bima)
    assert.equal(bima.emas, 1)
    assert.equal(bima.total, 1)

    // Relay standings: 1 medal per team + retains all 4 member names
    const relayNusantara = standings.relays.find((r) => r.name === 'UNIVERSITAS NUSANTARA')
    assert.ok(relayNusantara)
    assert.equal(relayNusantara.emas, 1)
    assert.equal(relayNusantara.total, 1)
    assert.equal(relayNusantara.events[0].members.length, 4)
    assert.deepEqual(relayNusantara.events[0].members, [
      'Bima Santoso',
      'Cahyo Adi',
      'Rina Dewi',
      'Sari Putri',
    ])

    // DQ, SP, DNS excluded from all medal tables
    assert.equal(standings.individuals.some((i) => i.athleteId === 'ath-dq'), false)
    assert.equal(standings.individuals.some((i) => i.athleteId === 'ath-sp'), false)
    assert.equal(standings.individuals.some((i) => i.athleteId === 'ath-dns'), false)
  })

  it('2. Contingent Side Drawer breakdown separates Individual vs Relay with zero double counting', () => {
    const standings = computeDetailedStandings([baseIndividualCategory, baseRelayCategory])
    const detail = standings.contingents['UNIVERSITAS NUSANTARA']
    assert.ok(detail)
    assert.equal(detail.emas, 2)
    assert.equal(detail.total, 2)
    assert.equal(detail.individual.emas.length, 1)
    assert.equal(detail.relay.emas.length, 1)
    assert.equal(
      detail.individual.emas.length +
        detail.individual.silver.length +
        detail.individual.perunggu.length +
        detail.relay.emas.length +
        detail.relay.silver.length +
        detail.relay.perunggu.length,
      detail.total
    )
  })

  it('3. Result revision & final cancellation dynamically update standings order', () => {
    // Revise ath-b time to 00:51.00 (faster than ath-a 00:52.10)
    const revisedCategory: MedalCategoryInput = {
      ...baseIndividualCategory,
      results: baseIndividualCategory.results.map((r) =>
        r.id === 'r2' ? { ...r, finish_time: '00:51.00' } : r
      ),
    }
    const afterRevision = computeDetailedStandings([revisedCategory])
    assert.equal(afterRevision.individuals[0].athleteId, 'ath-b')
    assert.equal(afterRevision.individuals[0].emas, 1)
    assert.equal(afterRevision.institutions[0].name, 'INSTITUT HARAPAN')

    // Annulment / cancellation of final event removes its medals completely
    const afterCancellation = computeDetailedStandings([])
    assert.equal(afterCancellation.institutions.length, 0)
    assert.equal(afterCancellation.individuals.length, 0)
    assert.equal(afterCancellation.relays.length, 0)
  })

  it('4. GET /api/standings enforces authentication and returns clean competition standings', async () => {
    const unauthReq = new NextRequest('http://localhost/api/standings')
    const unauthRes = await getStandingsApi(unauthReq)
    assert.equal(unauthRes.status, 401)

    const mgrToken = signJwt({ id: 'mgr-1', role: 'MANAGER', username: 'mgr' })
    const mgrReq = new NextRequest('http://localhost/api/standings', {
      headers: { cookie: `auth_token=${mgrToken}` },
    })
    const mgrRes = await getStandingsApi(mgrReq)
    assert.equal(mgrRes.status, 200)
    const body = await mgrRes.json()
    assert.equal(body.success, true)
    assert.ok(body.data.snapshotHash)
    assert.ok(Array.isArray(body.data.standings.institutions))
    assert.ok(Array.isArray(body.data.standings.individuals))
    assert.ok(Array.isArray(body.data.standings.relays))
  })
})
