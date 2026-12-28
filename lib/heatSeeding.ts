import { formatSeedTime } from './formatTime'
import { parseSwimTimeToCentiseconds } from './ranking'

function getCenterOutLaneOrder(maxLane: number): number[] {
  const order: number[] = []
  const center = Math.ceil(maxLane / 2)
  let left = center - 1
  let right = center + 1
  order.push(center)
  while (order.length < maxLane) {
    if (right <= maxLane) order.push(right++)
    if (left >= 1 && order.length < maxLane) order.push(left--)
  }
  return order
}

const MAX_LANE_PER_HEAT = 8

export interface HeatAssignment<T> {
  heatNumber: number
  lane: number
  registration: T
}

export function seedTimeToSortableCentis(seedTime: string | null | undefined): number {
  const formatted = formatSeedTime(seedTime)
  if (formatted === '59:99:99') return Number.MAX_SAFE_INTEGER
  const parsed = parseSwimTimeToCentiseconds(formatted)
  return parsed ?? Number.MAX_SAFE_INTEGER
}

/**
 * Official swimming heat & lane seeding:
 * - Slowest swimmers in Heat 1, fastest swimmers in the final heat (Heat N).
 * - Minimum 3 swimmers in Heat 1 when totalHeats > 1 (borrowed from Heat 2).
 * - Within each heat, fastest swimmer gets center lane (4, 5, 3, 6, 2, 7, 1, 8).
 * - Missing/NT seed_time ("00:00:00:00") is treated as slowest.
 */
export function assignOfficialHeatsAndLanes<T extends { seedTime?: string | null; seed_time?: string | null }>(
  registrations: readonly T[],
  maxLanePerHeat = MAX_LANE_PER_HEAT
): Array<HeatAssignment<T>> {
  const total = registrations.length
  if (total === 0) return []

  const sortedFastestFirst = [...registrations].sort((a, b) => {
    const tA = seedTimeToSortableCentis(a.seedTime ?? a.seed_time)
    const tB = seedTimeToSortableCentis(b.seedTime ?? b.seed_time)
    return tA - tB
  })

  const totalHeats = Math.ceil(total / maxLanePerHeat)
  const laneOrder = getCenterOutLaneOrder(maxLanePerHeat)

  const remainder = total % maxLanePerHeat
  const sizes = new Array<number>(totalHeats).fill(maxLanePerHeat)
  if (remainder > 0) {
    sizes[0] = remainder // Heat 1 (slowest) receives remainder
  }

  // Official rule: if Heat 1 has fewer than 3 swimmers and there is another heat, borrow from Heat 2
  if (totalHeats > 1 && sizes[0] < 3) {
    const needed = 3 - sizes[0]
    sizes[0] += needed
    sizes[1] -= needed
  }

  // Slice from fastest heat (last) to slowest heat (first)
  const sizesFastestToSlowest = [...sizes].reverse()
  const chunksFastestToSlowest: T[][] = []
  let offset = 0
  for (const size of sizesFastestToSlowest) {
    chunksFastestToSlowest.push(sortedFastestFirst.slice(offset, offset + size))
    offset += size
  }

  // Reorder chunks so Heat 1 is slowest and Heat N is fastest
  const orderedChunks = [...chunksFastestToSlowest].reverse()
  const assignments: Array<HeatAssignment<T>> = []

  orderedChunks.forEach((chunk, chunkIdx) => {
    const heatNumber = chunkIdx + 1
    chunk.forEach((reg, idxInHeat) => {
      const lane = laneOrder[idxInHeat] ?? idxInHeat + 1
      assignments.push({ heatNumber, lane, registration: reg })
    })
  })

  return assignments
}
