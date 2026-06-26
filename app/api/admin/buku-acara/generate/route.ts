// app/api/admin/buku-acara/generate/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'
const MAX_LANE_PER_HEAT = 8

function extractToken(req: NextRequest): string {
  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) return authHeader.split(' ')[1]
  return req.cookies.get('auth_token')?.value || ''
}

function getDecoded(req: NextRequest): { id: string; role: string } | null {
  const token = extractToken(req)
  if (!token) return null
  try {
    return jwt.verify(token, SECRET) as { id: string; role: string }
  } catch {
    return null
  }
}

/**
 * Urutan lane standar kompetisi renang: atlet tercepat ditempatkan di lane
 * tengah, bukan di lane 1. Untuk 8 lintasan, urutan pengisian dari yang
 * tercepat ke yang paling lambat dalam 1 heat adalah:
 * lane 4, 5, 3, 6, 2, 7, 1, 8
 */
const LANE_ORDER_BY_SPEED: Record<number, number[]> = {
  8: [4, 5, 3, 6, 2, 7, 1, 8],
  6: [3, 4, 2, 5, 1, 6],
  // fallback dibuat dinamis di bawah jika maxLane bukan salah satu dari ini
}

function getLaneOrder(maxLane: number): number[] {
  if (LANE_ORDER_BY_SPEED[maxLane]) return LANE_ORDER_BY_SPEED[maxLane]
  // Fallback umum: bangun urutan tengah-keluar untuk N lane berapa pun
  const order: number[] = []
  let left = Math.ceil(maxLane / 2)
  let right = left + 1
  while (order.length < maxLane) {
    if (left >= 1) order.push(left--)
    if (right <= maxLane) order.push(right++)
  }
  return order
}

/**
 * Bagi N peserta (sudah terurut by seed_time ASC = tercepat dulu) ke
 * sejumlah heat, maksimal MAX_LANE_PER_HEAT per heat.
 *
 * Pola "circle seeding": heat TERAKHIR (paling lambat) diisi penuh duluan
 * dari peserta paling lambat, sehingga jika jumlah peserta tidak kelipatan
 * 8, heat-heat awal (final/tercepat) tetap penuh 8 lane, dan sisa peserta
 * "ganjil" jatuh ke heat paling akhir/lambat.
 *
 * Dalam satu heat, atlet tercepat di heat tersebut ditempatkan di lane
 * tengah sesuai LANE_ORDER_BY_SPEED.
 */
function assignHeatsAndLanes<T extends { id: string }>(
  sortedBySeedAsc: T[],
  maxLanePerHeat: number
): { heatNumber: number; lane: number; registration: T }[] {
  const total = sortedBySeedAsc.length
  if (total === 0) return []

  const totalHeats = Math.ceil(total / maxLanePerHeat)
  const laneOrder = getLaneOrder(maxLanePerHeat)

  // Urutan dari paling lambat ke tercepat, untuk mengisi heat dari belakang
  const slowestFirst = [...sortedBySeedAsc].reverse()

  // chunks[0] = isi heat TERAKHIR (paling lambat), dst mundur
  const chunks: T[][] = []
  for (let i = 0; i < slowestFirst.length; i += maxLanePerHeat) {
    chunks.push(slowestFirst.slice(i, i + maxLanePerHeat))
  }
  // chunks sekarang: chunks[0] = grup paling lambat, chunks[last] = grup tercepat (final)
  // heat_number harus dari 1 (final/tercepat) sampai totalHeats (paling lambat)
  // jadi kita reverse urutan chunk, lalu heat_number = index+1
  const orderedChunks = [...chunks].reverse() // index 0 = heat 1 (tercepat)

  const assignments: { heatNumber: number; lane: number; registration: T }[] = []

  orderedChunks.forEach((chunk, chunkIdx) => {
    const heatNumber = chunkIdx + 1
    // Di dalam chunk, urutan saat ini masih "paling lambat -> tercepat"
    // (karena berasal dari slowestFirst), maka untuk pengisian lane
    // tengah-keluar berdasarkan kecepatan, kita balik agar tercepat dulu:
    const chunkFastestFirst = [...chunk].reverse()

    chunkFastestFirst.forEach((reg, idxInHeat) => {
      const lane = laneOrder[idxInHeat] ?? idxInHeat + 1
      assignments.push({ heatNumber, lane, registration: reg })
    })
  })

  return assignments
}

// ==================== POST ====================
// Generate ulang seluruh RaceHeat + RaceResult untuk SEMUA kategori sekaligus.
// Kategori yang sudah punya heat akan di-hapus dan dibuat ulang dari awal.
export async function POST(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const categories = await prisma.swimmingCategory.findMany({
      include: {
        registrations: {
          where: { status: { in: ['PENDING', 'APPROVED'] } },
          select: { id: true, seed_time: true, bib_number: true },
        },
      },
    })

    if (categories.length === 0) {
      return NextResponse.json({ message: 'Belum ada kategori lomba terdaftar' }, { status: 400 })
    }

    let totalHeatsCreated = 0
    let categoriesSkipped = 0

    await prisma.$transaction(async (tx) => {
      for (const category of categories) {
        if (category.registrations.length === 0) {
          categoriesSkipped++
          continue
        }

        // Hapus heat + hasil lama untuk kategori ini (generate ulang/timpa)
        const oldHeats = await tx.raceHeat.findMany({
          where: { category_id: category.id },
          select: { id: true },
        })
        const oldHeatIds = oldHeats.map((h) => h.id)
        if (oldHeatIds.length > 0) {
          await tx.raceResult.deleteMany({ where: { heat_id: { in: oldHeatIds } } })
          await tx.raceHeat.deleteMany({ where: { id: { in: oldHeatIds } } })
        }

        // Urutkan peserta berdasarkan seed_time ASC (tercepat dulu).
        // seed_time bertipe string format "00:00:00:00" — diasumsikan
        // urut secara leksikografis sudah benar karena format tetap (zero-padded).
        const sorted = [...category.registrations].sort((a, b) =>
          a.seed_time.localeCompare(b.seed_time)
        )

        const assignments = assignHeatsAndLanes(sorted, MAX_LANE_PER_HEAT)
        const totalHeatsForCategory = Math.max(...assignments.map((a) => a.heatNumber))

        // Buat RaceHeat satu per satu (perlu id sebelum insert RaceResult)
        const heatIdByNumber = new Map<number, string>()
        for (let heatNumber = 1; heatNumber <= totalHeatsForCategory; heatNumber++) {
          const heat = await tx.raceHeat.create({
            data: {
              category_id: category.id,
              heat_number: heatNumber,
              status: 'SCHEDULED',
            },
          })
          heatIdByNumber.set(heatNumber, heat.id)
          totalHeatsCreated++
        }

        // Insert semua RaceResult (lane assignment) sekaligus
        await tx.raceResult.createMany({
          data: assignments.map((a) => ({
            heat_id: heatIdByNumber.get(a.heatNumber)!,
            registration_id: a.registration.id,
            lane_number: a.lane,
          })),
        })
      }
    })

    return NextResponse.json({
      success: true,
      message: `Buku acara berhasil di-generate. ${totalHeatsCreated} heat dibuat untuk ${categories.length - categoriesSkipped} kategori.${
        categoriesSkipped > 0 ? ` ${categoriesSkipped} kategori dilewati (tidak ada peserta).` : ''
      }`,
    })
  } catch (error: any) {
    console.error('❌ POST generate buku acara error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal generate buku acara' },
      { status: 500 }
    )
  }
}
