import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { assignOfficialHeatsAndLanes } from '../lib/heatSeeding'

describe('Official Swimming Heat & Lane Seeding', () => {
  it('places fastest swimmers in the last heat, center lane 4, and ensures >= 3 swimmers in Heat 1', () => {
    // 18 swimmers: 00:50.00 (fastest) .. 01:07.00 (slowest)
    const regs = Array.from({ length: 18 }, (_, i) => ({
      id: `r-${i + 1}`,
      seedTime: i < 10 ? `00:${50 + i}.00` : `01:0${i - 10}.00`,
    }))

    const assignments = assignOfficialHeatsAndLanes(regs, 8)
    const h1 = assignments.filter((a) => a.heatNumber === 1)
    const h2 = assignments.filter((a) => a.heatNumber === 2)
    const h3 = assignments.filter((a) => a.heatNumber === 3)

    assert.equal(h1.length, 3) // Borrowed 1 from Heat 2 so Heat 1 has 3 (not 2!)
    assert.equal(h2.length, 7)
    assert.equal(h3.length, 8) // Fastest heat is full (8 swimmers)

    // Overall fastest swimmer (r-1: 00:50.00) must be in Heat 3 Lane 4
    const fastest = assignments.find((a) => a.registration.id === 'r-1')!
    assert.equal(fastest.heatNumber, 3)
    assert.equal(fastest.lane, 4)

    // Overall slowest swimmer (r-18: 01:07.00) must be in Heat 1
    const slowest = assignments.find((a) => a.registration.id === 'r-18')!
    assert.equal(slowest.heatNumber, 1)
  })

  it('treats NT ("00:00:00:00") as slowest and places it in Heat 1', () => {
    const regs = [
      { id: 'nt', seedTime: '00:00:00:00' },
      ...Array.from({ length: 8 }, (_, i) => ({
        id: `s-${i + 1}`,
        seedTime: `00:${30 + i}.00`,
      })),
    ]
    const assignments = assignOfficialHeatsAndLanes(regs, 8)
    const ntAssign = assignments.find((a) => a.registration.id === 'nt')!
    assert.equal(ntAssign.heatNumber, 1)
    const h1 = assignments.filter((a) => a.heatNumber === 1)
    assert.equal(h1.length, 3) // 9 swimmers -> [3, 6]
  })
})
