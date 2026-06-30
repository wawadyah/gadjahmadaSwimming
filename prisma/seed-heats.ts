import { PrismaClient } from './generated/index.js'
import { prisma } from '../lib/prisma'

const MAX_LANE_PER_HEAT = 8

function getLaneOrder(maxLane: number): number[] {
  const order: number[] = []
  const center = Math.ceil(maxLane / 2)
  let left = center - 1
  let right = center + 1
  
  order.push(center)
  while (order.length < maxLane) {
    if (left >= 1) order.push(left--)
    if (right <= maxLane && order.length < maxLane) order.push(right++)
  }
  return order
}

function assignHeatsAndLanes<T extends { id: string }>(
  sortedBySeedAsc: T[],
  maxLanePerHeat: number
): { heatNumber: number; lane: number; registration: T }[] {
  const total = sortedBySeedAsc.length
  if (total === 0) return []

  const totalHeats = Math.ceil(total / maxLanePerHeat)
  const laneOrder = getLaneOrder(maxLanePerHeat)
  const slowestFirst = [...sortedBySeedAsc].reverse()

  const chunks: T[][] = []
  for (let i = 0; i < slowestFirst.length; i += maxLanePerHeat) {
    chunks.push(slowestFirst.slice(i, i + maxLanePerHeat))
  }
  const orderedChunks = [...chunks].reverse() 

  const assignments: { heatNumber: number; lane: number; registration: T }[] = []

  orderedChunks.forEach((chunk, chunkIdx) => {
    const heatNumber = chunkIdx + 1
    const chunkFastestFirst = [...chunk].reverse()

    chunkFastestFirst.forEach((reg, idxInHeat) => {
      const lane = laneOrder[idxInHeat] ?? idxInHeat + 1
      assignments.push({ heatNumber, lane, registration: reg })
    })
  })

  return assignments
}

async function main() {
  console.log('Generating Heats...')
  const categories = await prisma.swimmingCategory.findMany({
    include: {
      registrations: {
        where: { status: { in: ['PENDING', 'APPROVED'] } },
        select: { id: true, seed_time: true, bib_number: true },
      },
    },
  })

  let totalHeatsCreated = 0
  let categoriesSkipped = 0

  const groupedMap = new Map<string, {
    primaryCategoryId: string,
    allCategoryIds: string[],
    registrations: any[]
  }>()

  for (const cat of categories) {
    const key = `${cat.distance_meters}-${cat.stroke}-${cat.gender}`
    if (!groupedMap.has(key)) {
      groupedMap.set(key, {
        primaryCategoryId: cat.id,
        allCategoryIds: [cat.id],
        registrations: [...cat.registrations]
      })
    } else {
      const existing = groupedMap.get(key)!
      existing.allCategoryIds.push(cat.id)
      existing.registrations.push(...cat.registrations)
    }
  }

  const groups = Array.from(groupedMap.values())

  await prisma.$transaction(async (tx) => {
    for (const group of groups) {
      if (group.registrations.length === 0) {
        categoriesSkipped += group.allCategoryIds.length
        continue
      }

      const oldHeats = await tx.raceHeat.findMany({
        where: { category_id: { in: group.allCategoryIds } },
        select: { id: true },
      })
      const oldHeatIds = oldHeats.map((h) => h.id)
      if (oldHeatIds.length > 0) {
        await tx.raceResult.deleteMany({ where: { heat_id: { in: oldHeatIds } } })
        await tx.raceHeat.deleteMany({ where: { id: { in: oldHeatIds } } })
      }

      const sorted = [...group.registrations].sort((a, b) =>
        a.seed_time.localeCompare(b.seed_time)
      )

      const assignments = assignHeatsAndLanes(sorted, MAX_LANE_PER_HEAT)
      const totalHeatsForGroup = Math.max(...assignments.map((a) => a.heatNumber))

      const heatIdByNumber = new Map<number, string>()
      for (let heatNumber = 1; heatNumber <= totalHeatsForGroup; heatNumber++) {
        const heat = await tx.raceHeat.create({
          data: {
            category_id: group.primaryCategoryId,
            heat_number: heatNumber,
            status: 'SCHEDULED',
          },
        })
        heatIdByNumber.set(heatNumber, heat.id)
        totalHeatsCreated++
      }

      await tx.raceResult.createMany({
        data: assignments.map((a) => ({
          heat_id: heatIdByNumber.get(a.heatNumber)!,
          registration_id: a.registration.id,
          lane_number: a.lane,
        })),
      })
    }
  })

  console.log(`Buku acara berhasil di-generate. ${totalHeatsCreated} heat dibuat.`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
