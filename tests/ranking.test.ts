import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  computeRaceRankings,
  normalizeJenjangGroup,
  parseSwimTimeToCentiseconds,
  resolveRaceStatus,
  type RankableRaceRow,
} from '../lib/ranking'

describe('Swim Time & Status Helpers', () => {
  it('parses valid mm:ss.cc, hh:mm:ss.cc, ss.cc and rejects invalid/empty times', () => {
    assert.equal(parseSwimTimeToCentiseconds('00:27.15'), 2715)
    assert.equal(parseSwimTimeToCentiseconds('01:02.05'), 6205)
    assert.equal(parseSwimTimeToCentiseconds('00:01:02.05'), 6205)
    assert.equal(parseSwimTimeToCentiseconds('27.15'), 2715)
    assert.equal(parseSwimTimeToCentiseconds('NT'), null)
    assert.equal(parseSwimTimeToCentiseconds(''), null)
    assert.equal(parseSwimTimeToCentiseconds(null), null)
    assert.equal(parseSwimTimeToCentiseconds('00:00.00'), null)
  })

  it('resolves status flags and explicit codes consistently', () => {
    assert.equal(resolveRaceStatus({ heat_number: 1 }), 'NO')
    assert.equal(resolveRaceStatus({ heat_number: 1, is_disqualified: true }), 'DQ')
    assert.equal(resolveRaceStatus({ heat_number: 1, is_sparing: true }), 'SP')
    assert.equal(resolveRaceStatus({ heat_number: 1, is_dns: true }), 'DNS')
    assert.equal(resolveRaceStatus({ heat_number: 1, status: 'DQ' }), 'DQ')
    assert.equal(normalizeJenjangGroup('PT'), 'PERGURUAN TINGGI')
    assert.equal(normalizeJenjangGroup('SMA SEDERAJAT'), 'SMA')
  })
})

describe('Dual Ranking Engine — All 10 Required Scenarios', () => {
  it('1. ranks two participants in the same heat with different times without moving rows', () => {
    const rows: RankableRaceRow[] = [
      { id: 'r1', heat_number: 1, lane_number: 4, jenjang: 'SMA', gender: 'MALE', finish_time: '00:28.50', status: 'NO' },
      { id: 'r2', heat_number: 1, lane_number: 5, jenjang: 'SMA', gender: 'MALE', finish_time: '00:27.10', status: 'NO' },
    ]
    const ranked = computeRaceRankings(rows)
    assert.deepEqual(ranked.map((r) => r.id), ['r1', 'r2'])
    assert.equal(ranked[0].rank_heat, 2)
    assert.equal(ranked[1].rank_heat, 1)
    assert.equal(ranked[0].rank_jenjang, 2)
    assert.equal(ranked[1].rank_jenjang, 1)
  })

  it('2. ranks participants across different heats independently for rank_heat vs globally for rank_jenjang', () => {
    const rows: RankableRaceRow[] = [
      { id: 'h1-l4', heat_number: 1, lane_number: 4, jenjang: 'SMA', gender: 'MALE', finish_time: '00:29.00', status: 'NO' },
      { id: 'h2-l8', heat_number: 2, lane_number: 8, jenjang: 'SMA', gender: 'MALE', finish_time: '00:26.50', status: 'NO' },
      { id: 'h2-l4', heat_number: 2, lane_number: 4, jenjang: 'SMA', gender: 'MALE', finish_time: '00:27.00', status: 'NO' },
    ]
    const ranked = computeRaceRankings(rows)
    // Heat 1 has only h1-l4 -> rank_heat 1, rank_jenjang 3
    assert.equal(ranked[0].rank_heat, 1)
    assert.equal(ranked[0].rank_jenjang, 3)
    // Heat 2 Lane 8 is fastest overall -> stays at index 1, lane 8, gets rank_heat 1 & rank_jenjang 1
    assert.equal(ranked[1].lane_number, 8)
    assert.equal(ranked[1].rank_heat, 1)
    assert.equal(ranked[1].rank_jenjang, 1)
    // Heat 2 Lane 4 -> rank_heat 2, rank_jenjang 2
    assert.equal(ranked[2].rank_heat, 2)
    assert.equal(ranked[2].rank_jenjang, 2)
  })

  it('3. separates rank_jenjang between SMA and PERGURUAN TINGGI while sharing rank_heat in the same heat', () => {
    const rows: RankableRaceRow[] = [
      { id: 'sma-1', heat_number: 1, lane_number: 3, jenjang: 'SMA', gender: 'MALE', finish_time: '00:28.00', status: 'NO' },
      { id: 'pt-1', heat_number: 1, lane_number: 4, jenjang: 'PERGURUAN TINGGI', gender: 'MALE', finish_time: '00:26.80', status: 'NO' },
    ]
    const ranked = computeRaceRankings(rows)
    assert.equal(ranked[0].rank_heat, 2)
    assert.equal(ranked[0].rank_jenjang, 1) // Fastest SMA!
    assert.equal(ranked[1].rank_heat, 1)
    assert.equal(ranked[1].rank_jenjang, 1) // Fastest PT!
  })

  it('4. separates putra (MALE) and putri (FEMALE) in rank_jenjang', () => {
    const rows: RankableRaceRow[] = [
      { id: 'm1', heat_number: 1, lane_number: 4, jenjang: 'SMA', gender: 'MALE', finish_time: '00:27.00', status: 'NO' },
      { id: 'f1', heat_number: 1, lane_number: 5, jenjang: 'SMA', gender: 'FEMALE', finish_time: '00:29.50', status: 'NO' },
    ]
    const ranked = computeRaceRankings(rows)
    assert.equal(ranked[0].rank_jenjang, 1)
    assert.equal(ranked[1].rank_jenjang, 1)
  })

  it('5. assigns shared ranking (1, 1, 3) for identical finish times', () => {
    const rows: RankableRaceRow[] = [
      { id: 'a', heat_number: 1, lane_number: 3, jenjang: 'SMA', gender: 'FEMALE', finish_time: '00:30.00', status: 'NO' },
      { id: 'b', heat_number: 1, lane_number: 4, jenjang: 'SMA', gender: 'FEMALE', finish_time: '00:30.00', status: 'NO' },
      { id: 'c', heat_number: 1, lane_number: 5, jenjang: 'SMA', gender: 'FEMALE', finish_time: '00:31.20', status: 'NO' },
    ]
    const ranked = computeRaceRankings(rows)
    assert.deepEqual(ranked.map((r) => r.rank_heat), [1, 1, 3])
    assert.deepEqual(ranked.map((r) => r.rank_jenjang), [1, 1, 3])
  })

  it('6 & 7. dynamically recalculates when finish_time changes or status changes from NO to DQ without reordering', () => {
    const initial: RankableRaceRow[] = [
      { id: 'p1', heat_number: 1, lane_number: 1, jenjang: 'SMA', gender: 'MALE', finish_time: '00:27.00', status: 'NO' },
      { id: 'p2', heat_number: 1, lane_number: 2, jenjang: 'SMA', gender: 'MALE', finish_time: '00:28.00', status: 'NO' },
      { id: 'p3', heat_number: 1, lane_number: 8, jenjang: 'SMA', gender: 'MALE', finish_time: '00:29.00', status: 'NO' },
    ]
    const first = computeRaceRankings(initial)
    assert.deepEqual(first.map((r) => r.rank_heat), [1, 2, 3])

    // Update p3 finish_time to fastest & change p1 from NO to DQ
    const updated = initial.map((r) =>
      r.id === 'p3' ? { ...r, finish_time: '00:26.00' } : r.id === 'p1' ? { ...r, status: 'DQ' as const } : r
    )
    const second = computeRaceRankings(updated)
    // Row positions & lanes strictly unchanged
    assert.deepEqual(second.map((r) => [r.id, r.lane_number]), [['p1', 1], ['p2', 2], ['p3', 8]])
    assert.deepEqual(second.map((r) => r.rank_heat), [null, 2, 1])
    assert.deepEqual(second.map((r) => r.rank_jenjang), [null, 2, 1])
  })

  it('8 & 9. excludes missing finish_time, SP, DNS, and empty lanes from competitive ranking while preserving row order', () => {
    const rows: RankableRaceRow[] = [
      { id: 'empty-lane', heat_number: 1, lane_number: 1, jenjang: 'SMA', gender: 'MALE', finish_time: null, status: 'NO' },
      { id: 'sp-swimmer', heat_number: 1, lane_number: 2, jenjang: 'SMA', gender: 'MALE', finish_time: '00:25.00', status: 'SP' },
      { id: 'dns-swimmer', heat_number: 1, lane_number: 3, jenjang: 'SMA', gender: 'MALE', finish_time: null, status: 'DNS' },
      { id: 'valid-swimmer', heat_number: 1, lane_number: 4, jenjang: 'SMA', gender: 'MALE', finish_time: '00:28.00', status: 'NO' },
    ]
    const ranked = computeRaceRankings(rows)
    assert.deepEqual(ranked.map((r) => r.id), ['empty-lane', 'sp-swimmer', 'dns-swimmer', 'valid-swimmer'])
    assert.deepEqual(ranked.map((r) => r.rank_heat), [null, null, null, 1])
    assert.deepEqual(ranked.map((r) => r.rank_jenjang), [null, null, null, 1])
  })
})
