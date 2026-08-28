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
function getLaneOrder(maxLane: number): number[] {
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
function assignHeatsAndLanes<T>(
  sortedBySeedAsc: T[],
  maxLanePerHeat: number
): { heatNumber: number; lane: number; registration: T }[] {
  const total = sortedBySeedAsc.length
  if (total === 0) return []

  const totalHeats = Math.ceil(total / maxLanePerHeat)
  const laneOrder = getLaneOrder(maxLanePerHeat)

  const remainder = total % maxLanePerHeat
  const sizes = new Array(totalHeats).fill(maxLanePerHeat)
  if (remainder > 0) {
    sizes[0] = remainder // Heat 1 (paling lambat) menerima sisa peserta
  }

  // Aturan standar: jika heat pertama kurang dari 3 peserta, pinjam dari heat berikutnya
  // Contoh: 49 peserta (7 heat) -> sisa 1 di heat pertama. Pinjam 2 dari heat 2 -> 3 dan 6.
  if (totalHeats > 1 && sizes[0] < 3) {
    const needed = 3 - sizes[0]
    sizes[0] += needed
    sizes[1] -= needed
  }

  // sizes saat ini urutannya dari heat paling lambat ke paling cepat
  // misal: [3, 6, 8, 8, 8, 8, 8]
  const sizesFastestToSlowest = [...sizes].reverse()
  
  const chunksFastestToSlowest: T[][] = []
  let offset = 0
  for (const size of sizesFastestToSlowest) {
    // slice dari yang tercepat ke yang paling lambat
    chunksFastestToSlowest.push(sortedBySeedAsc.slice(offset, offset + size))
    offset += size
  }

  // Urutkan ulang chunk dari yang paling lambat (Heat 1) sampai tercepat (Heat Terakhir)
  const orderedChunks = [...chunksFastestToSlowest].reverse()
  const assignments: { heatNumber: number; lane: number; registration: T }[] = []

  orderedChunks.forEach((chunk, chunkIdx) => {
    const heatNumber = chunkIdx + 1
    // chunk saat ini urutannya sudah [tercepat_di_heat_ini, ..., paling_lambat_di_heat_ini]
    chunk.forEach((reg, idxInHeat) => {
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

    const body = await req.json().catch(() => ({}))
    const targetCategoryId = body.categoryId

    let whereClause = {}
    if (targetCategoryId) {
      const targetCat = await prisma.swimmingCategory.findUnique({ where: { id: targetCategoryId } })
      if (targetCat) {
        whereClause = {
          distance_meters: targetCat.distance_meters,
          stroke: targetCat.stroke,
          gender: targetCat.gender,
        }
      } else {
        whereClause = { id: targetCategoryId } // Fallback, walau kemungkinan tidak valid
      }
    }

    const categories = await prisma.swimmingCategory.findMany({
      where: whereClause,
      include: {
        registrations: {
          where: { status: 'APPROVED' },
          select: { 
            id: true, 
            seed_time: true, 
            bib_number: true,
            manager_id: true,
            athlete: { select: { institution: true, gender: true } }
          },
        },
      },
    })

    if (categories.length === 0) {
      return NextResponse.json({ message: 'Belum ada kategori lomba terdaftar' }, { status: 400 })
    }

    let totalHeatsCreated = 0
    let categoriesSkipped = 0

    // Group categories by "distance-stroke-gender"
    const groupedMap = new Map<string, {
      primaryCategoryId: string,
      allCategoryIds: string[],
      stroke: string,
      gender: string,
      registrations: any[]
    }>()

    for (const cat of categories) {
      const key = `${cat.distance_meters}-${cat.stroke}-${cat.gender}`
      if (!groupedMap.has(key)) {
        groupedMap.set(key, {
          primaryCategoryId: cat.id,
          allCategoryIds: [cat.id],
          stroke: cat.stroke,
          gender: cat.gender,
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

        // Hapus heat + hasil lama untuk semua kategori dalam grup ini
        const oldHeats = await tx.raceHeat.findMany({
          where: { category_id: { in: group.allCategoryIds } },
          select: { id: true },
        })
        const oldHeatIds = oldHeats.map((h) => h.id)
        if (oldHeatIds.length > 0) {
          await tx.raceResult.deleteMany({ where: { heat_id: { in: oldHeatIds } } })
          await tx.raceHeat.deleteMany({ where: { id: { in: oldHeatIds } } })
        }

        // Urutkan semua peserta gabungan berdasarkan seed_time ASC
        const getSortTime = (t: string) => {
          if (!t || !t.trim()) return '99:59:59.99'
          const numericValue = t.replace(/[^0-9]/g, '')
          if (numericValue === '' || Number(numericValue) === 0) {
            return '99:59:59.99'
          }
          return t
        }

        const isEstafet = group.stroke.toLowerCase().includes('estafet')

        let assignments: { heatNumber: number; lane: number; registration: any }[] = []

        if (isEstafet) {
          // Kelompokkan atlet berdasarkan manager_id
          const managerGroups = new Map<string, any[]>()
          for (const reg of group.registrations) {
            if (!managerGroups.has(reg.manager_id)) managerGroups.set(reg.manager_id, [])
            managerGroups.get(reg.manager_id)!.push(reg)
          }

          // Buat tim beranggotakan 4 orang
          const teams: { seed_time: string; members: any[] }[] = []
          for (const [managerId, regs] of managerGroups.entries()) {
            if (group.gender === 'MIXED') {
              const males = regs.filter(r => r.athlete.gender === 'MALE');
              const females = regs.filter(r => r.athlete.gender === 'FEMALE');
              
              let mIdx = 0;
              let fIdx = 0;
              
              while (mIdx + 1 < males.length && fIdx + 1 < females.length) {
                const teamMembers = [males[mIdx], males[mIdx + 1], females[fIdx], females[fIdx + 1]];
                teams.push({
                  seed_time: teamMembers[0]?.seed_time || '99:59:59.99',
                  members: teamMembers
                });
                mIdx += 2;
                fIdx += 2;
              }
              
              // Sisa atlet dimasukkan sembarangan jika manajer tidak mendaftar genap (fallback)
              const remaining = [...males.slice(mIdx), ...females.slice(fIdx)];
              for (let i = 0; i < remaining.length; i += 4) {
                const members = remaining.slice(i, i + 4);
                teams.push({
                  seed_time: members[0]?.seed_time || '99:59:59.99',
                  members
                });
              }
            } else {
              for (let i = 0; i < regs.length; i += 4) {
                const members = regs.slice(i, i + 4)
                teams.push({
                  seed_time: members[0]?.seed_time || '99:59:59.99',
                  members
                })
              }
            }
          }

          // Urutkan tim berdasarkan seed_time
          const sortedTeams = teams.sort((a, b) =>
            getSortTime(a.seed_time).localeCompare(getSortTime(b.seed_time))
          )

          const teamAssignments = assignHeatsAndLanes(sortedTeams, MAX_LANE_PER_HEAT)

          // Flatten ke individual registration assignments
          teamAssignments.forEach(ta => {
            ta.registration.members.forEach((member: any) => {
              assignments.push({
                heatNumber: ta.heatNumber,
                lane: ta.lane,
                registration: member
              })
            })
          })
        } else {
          const sorted = [...group.registrations].sort((a, b) =>
            getSortTime(a.seed_time).localeCompare(getSortTime(b.seed_time))
          )
          assignments = assignHeatsAndLanes(sorted, MAX_LANE_PER_HEAT)
        }

        const totalHeatsForGroup = assignments.length > 0 ? Math.max(...assignments.map((a) => a.heatNumber)) : 0

        // Buat RaceHeat dan assign ke primaryCategoryId
        const heatIdByNumber = new Map<number, string>()
        for (let heatNumber = 1; heatNumber <= totalHeatsForGroup; heatNumber++) {
          const heat = await tx.raceHeat.create({
            data: {
              category_id: group.primaryCategoryId, // Assigned to primary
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
