import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  compareBukuAcara,
  compareHasilAcara,
  compareWasitItems,
  deriveCategoryEventStatus,
  formatMasterEventName,
} from '../lib/eventStatus'
import { getCategoryNumber } from '../lib/sortRundown'

describe('Canonical Event Status & Master Naming', () => {
  it('derives consistent event status across all modules from actual heats', () => {
    assert.equal(deriveCategoryEventStatus([]), 'SCHEDULED')
    assert.equal(deriveCategoryEventStatus([{ status: 'SCHEDULED' }]), 'SCHEDULED')
    assert.equal(deriveCategoryEventStatus([{ status: 'ON_GOING' }, { status: 'SCHEDULED' }]), 'ON_GOING')
    assert.equal(deriveCategoryEventStatus([{ status: 'FINISHED' }, { status: 'SCHEDULED' }]), 'ON_GOING')
    assert.equal(deriveCategoryEventStatus([{ status: 'FINISHED' }, { status: 'FINISHED' }]), 'FINISHED')
  })

  it('formats canonical master event names and matches official rundown numbers', () => {
    assert.equal(formatMasterEventName(200, 'Gaya Bebas', 'MALE'), '200 Meter Gaya Bebas Putra')
    assert.equal(formatMasterEventName(100, 'Gaya Dada', 'FEMALE'), '100 Meter Gaya Dada Putri')
    assert.equal(getCategoryNumber(200, 'Gaya Dada', 'MALE'), 109)
    assert.equal(getCategoryNumber(200, 'Gaya Dada', 'FEMALE'), 110)
    assert.equal(getCategoryNumber(100, 'Gaya Kupu-Kupu', 'MALE'), 121)
    assert.equal(getCategoryNumber(100, 'Gaya Kupu-Kupu', 'FEMALE'), 122)
    assert.equal(getCategoryNumber(50, 'Gaya Bebas', 'MALE'), 123)
    assert.equal(getCategoryNumber(50, 'Gaya Bebas', 'FEMALE'), 124)
  })
})

describe('Module Ordering Rules', () => {
  it('Buku Acara sorts by event_number ASC, then heat_number ASC', () => {
    const items = [
      { id: 'c', event_number: 105, heat_number: 2, distance_meters: 50, stroke: 'Gaya Kupu-Kupu', gender: 'MALE' },
      { id: 'a', event_number: 101, heat_number: 2, distance_meters: 200, stroke: 'Gaya Bebas', gender: 'MALE' },
      { id: 'b', event_number: 101, heat_number: 1, distance_meters: 200, stroke: 'Gaya Bebas', gender: 'MALE' },
      { id: 'd', event_number: 103, heat_number: 1, distance_meters: 100, stroke: 'Gaya Dada', gender: 'MALE' },
    ]
    const sorted = [...items].sort(compareBukuAcara)
    assert.deepEqual(sorted.map((x) => x.id), ['b', 'a', 'd', 'c'])
  })

  it('Hasil Acara sorts ON_GOING -> FINISHED -> SCHEDULED, then event_number ASC', () => {
    const items = [
      { event_number: 101, event_status: 'FINISHED' as const, distance_meters: 200, stroke: 'Gaya Bebas', gender: 'MALE' },
      { event_number: 104, event_status: 'SCHEDULED' as const, distance_meters: 100, stroke: 'Gaya Dada', gender: 'FEMALE' },
      { event_number: 103, event_status: 'ON_GOING' as const, distance_meters: 100, stroke: 'Gaya Dada', gender: 'MALE' },
      { event_number: 105, event_status: 'SCHEDULED' as const, distance_meters: 50, stroke: 'Gaya Kupu-Kupu', gender: 'MALE' },
      { event_number: 102, event_status: 'FINISHED' as const, distance_meters: 200, stroke: 'Gaya Bebas', gender: 'FEMALE' },
    ]
    const sorted = [...items].sort(compareHasilAcara)
    assert.deepEqual(sorted.map((x) => x.event_number), [103, 101, 102, 104, 105])
  })

  it('Wasit / Input Data sorts ON_GOING -> SCHEDULED -> FINISHED, then event_number ASC, heat_number ASC', () => {
    const items = [
      { id: 'fin-101', event_number: 101, heat_number: 1, event_status: 'FINISHED' as const, distance_meters: 200, stroke: 'Gaya Bebas', gender: 'MALE' },
      { id: 'sch-105', event_number: 105, heat_number: 1, event_status: 'SCHEDULED' as const, distance_meters: 50, stroke: 'Gaya Kupu-Kupu', gender: 'MALE' },
      { id: 'sch-102', event_number: 102, heat_number: 1, event_status: 'SCHEDULED' as const, distance_meters: 200, stroke: 'Gaya Bebas', gender: 'FEMALE' },
      { id: 'ong-104', event_number: 104, heat_number: 1, event_status: 'ON_GOING' as const, distance_meters: 100, stroke: 'Gaya Dada', gender: 'FEMALE' },
    ]
    const sorted = [...items].sort(compareWasitItems)
    assert.deepEqual(sorted.map((x) => x.id), ['ong-104', 'sch-102', 'sch-105', 'fin-101'])
  })
})
