// app/api/admin/buku-acara/generate/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { seedTimeToSortableCentis } from '@/lib/heatSeeding'
import { recordResultAudit } from '@/lib/auditLog'
import { invalidateStandingsCache } from '@/lib/standingsService'
import jwt from 'jsonwebtoken'
import { getJwtSecret } from '@/lib/jwt'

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
    return jwt.verify(token, getJwtSecret()) as { id: string; role: string }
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
    const forceRegenerateFinished = body.force_regenerate_finished === true
    const reason = typeof body.reason === 'string' ? body.reason.trim() : ''

    if (forceRegenerateFinished && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { message: 'Hanya SUPER_ADMIN yang dapat memaksa regenerasi heat yang sudah FINISHED.' },
        { status: 403 }
      )
    }
    if (forceRegenerateFinished && reason.length < 5) {
      return NextResponse.json(
        { message: 'Alasan (reason minimal 5 karakter) wajib diisi untuk regenerasi paksa.' },
        { status: 400 }
      )
    }

    let whereClause = {}
    if (targetCategoryId) {
      const targetCat = await prisma.swimmingCategory.findUnique({ where: { id: targetCategoryId } })
      if (targetCat) {
        whereClause = targetCat.event_number_id
          ? { event_number_id: targetCat.event_number_id }
          : {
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
      orderBy: [{ id: 'asc' }],
      include: {
        registrations: {
          where: { status: 'APPROVED' },
          orderBy: { registered_at: 'asc' },
          select: { 
            id: true, 
            athlete_id: true,
            seed_time: true, 
            bib_number: true,
            manager_id: true,
            participation_type: true,
            athlete: { select: { institution: true, gender: true } }
          },
        },
      },
    })

    if (categories.length === 0) {
      return NextResponse.json({ message: 'Belum ada kategori lomba terdaftar' }, { status: 400 })
    }

    const allEventNumberIds = Array.from(
      new Set(
        categories
          .map((c) => c.event_number_id)
          .filter((id): id is string => Boolean(id))
      )
    )

    const eligibleRelayTeams =
      allEventNumberIds.length > 0
        ? await prisma.relayTeam.findMany({
            where: {
              event_number_id: { in: allEventNumberIds },
              team_status: 'APPROVED_LOCKED',
              payment_status: 'PAID',
            },
            include: {
              members: {
                where: { membership_status: 'CONFIRMED' },
                select: { athlete_id: true },
              },
            },
            orderBy: { created_at: 'asc' },
          })
        : []

    let totalHeatsCreated = 0
    let categoriesSkipped = 0

    // Group categories by "distance-stroke-gender"
    const groupedMap = new Map<string, {
      primaryCategoryId: string,
      allCategoryIds: string[],
      eventNumberIds: Set<string>,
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
          eventNumberIds: new Set(cat.event_number_id ? [cat.event_number_id] : []),
          stroke: cat.stroke,
          gender: cat.gender,
          registrations: [...cat.registrations]
        })
      } else {
        const existing = groupedMap.get(key)!
        existing.allCategoryIds.push(cat.id)
        if (cat.event_number_id) existing.eventNumberIds.add(cat.event_number_id)
        existing.registrations.push(...cat.registrations)
      }
    }

    const groups = Array.from(groupedMap.values())

    // ── PROTECTION GUARD: Periksa seluruh kategori saudara sebelum menghapus heat/hasil ──
    const allGroupCategoryIds = groups.flatMap((g) => g.allCategoryIds)
    const [existingHeatsAll, existingResultBooksAll] = await Promise.all([
      prisma.raceHeat.findMany({
        where: { category_id: { in: allGroupCategoryIds } },
        select: {
          id: true,
          category_id: true,
          status: true,
          results: {
            select: {
              finish_time: true,
              is_disqualified: true,
              is_dns: true,
            },
          },
        },
      }),
      prisma.eventBook.findMany({
        where: {
          category_id: { in: allGroupCategoryIds },
          type: 'RESULT_BOOK',
        },
        select: {
          category_id: true,
          is_curated: true,
          is_final: true,
        },
      }),
    ])

    const protectedGroups: Array<{ label: string; reason: string }> = []
    const safeGroups: typeof groups = []

    for (const group of groups) {
      const catIdSet = new Set(group.allCategoryIds)
      const groupHeats = existingHeatsAll.filter((h) => catIdSet.has(h.category_id))
      const groupResultBooks = existingResultBooksAll.filter((eb) => catIdSet.has(eb.category_id))
      const label = `${group.stroke} (${group.gender})`

      const hasFinalBook = groupResultBooks.some((eb) => eb.is_final)
      const hasFinishedHeat = groupHeats.some((h) => h.status === 'FINISHED')
      const hasRecordedResults = groupHeats.some((h) =>
        h.results.some((r) => Boolean(r.finish_time) || r.is_disqualified || r.is_dns)
      )

      // Hasil FINAL tidak pernah boleh dihapus oleh generator Buku Acara (wajib batalkan final secara eksplisit)
      if (hasFinalBook) {
        protectedGroups.push({
          label,
          reason: 'Kategori sudah memiliki RESULT_BOOK berstatus FINAL dan tidak boleh di-generate ulang.',
        })
        continue
      }

      if ((hasFinishedHeat || hasRecordedResults) && !forceRegenerateFinished) {
        protectedGroups.push({
          label,
          reason: 'Kategori sudah memiliki heat FINISHED atau catatan hasil lomba.',
        })
        continue
      }

      safeGroups.push(group)
    }

    // Jika target kategori spesifik diminta namun dilindungi, tolak eksplisit dengan HTTP 409
    if (targetCategoryId && protectedGroups.length > 0 && safeGroups.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: protectedGroups[0].reason,
          protected_groups: protectedGroups,
        },
        { status: 409 }
      )
    }

    if (safeGroups.length === 0 && protectedGroups.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'Seluruh nomor lomba yang dipilih sudah memiliki hasil FINISHED/FINAL dan dilindungi dari regenerasi.',
          protected_groups: protectedGroups,
        },
        { status: 409 }
      )
    }

    await prisma.$transaction(async (tx) => {
      for (const group of safeGroups) {
        const isEstafet = group.stroke.toLowerCase().includes('estafet')
        const groupRelayTeams = isEstafet
          ? eligibleRelayTeams.filter((rt) =>
              group.eventNumberIds.has(rt.event_number_id)
            )
          : []

        if (group.registrations.length === 0 && groupRelayTeams.length === 0) {
          categoriesSkipped += group.allCategoryIds.length
          continue
        }

        // Hapus heat + hasil lama dan reset status kurasi Buku Acara untuk semua kategori aman dalam grup ini
        const oldHeats = await tx.raceHeat.findMany({
          where: { category_id: { in: group.allCategoryIds } },
          select: { id: true, status: true },
        })
        const oldHeatIds = oldHeats.map((h) => h.id)
        if (oldHeatIds.length > 0) {
          if (forceRegenerateFinished && oldHeats.some((h) => h.status === 'FINISHED')) {
            await recordResultAudit(
              {
                categoryId: group.primaryCategoryId,
                actorId: decoded.id,
                actorRole: decoded.role,
                actionType: 'RESULT_REVISED',
                oldValue: {
                  regenerated_category_ids: group.allCategoryIds,
                  deleted_heat_count: oldHeatIds.length,
                },
                newValue: {
                  regenerated_by_force: true,
                },
                reason,
              },
              tx
            )
          }
          await tx.raceResult.deleteMany({ where: { heat_id: { in: oldHeatIds } } })
          await tx.raceHeat.deleteMany({ where: { id: { in: oldHeatIds } } })
        }

        await tx.eventBook.updateMany({
          where: {
            category_id: { in: group.allCategoryIds },
            type: 'PROGRAM_BOOK',
          },
          data: {
            is_curated: false,
            is_visible_to_manager: false,
            curated_by: null,
            curated_at: null,
          },
        })

        let assignments: Array<
          | { heatNumber: number; lane: number; registration: any; relayTeamId?: undefined; isSparing?: boolean }
          | { heatNumber: number; lane: number; registration?: undefined; relayTeamId: string; isSparing: boolean }
        > = []

        if (isEstafet) {
          const claimedAthleteIds = new Set<string>()
          const relayEntries: Array<{
            kind: 'RELAY_TEAM'
            teamId: string
            seed_time: string
            isSparing: boolean
          }> = []

          for (const rt of groupRelayTeams) {
            for (const m of rt.members) claimedAthleteIds.add(m.athlete_id)
            relayEntries.push({
              kind: 'RELAY_TEAM',
              teamId: rt.id,
              seed_time: rt.seed_time || '99:59:59.99',
              isSparing: rt.participation_type === 'SPARING',
            })
          }

          // Kelompokkan registrasi estafet legacy berdasarkan manager_id (skip atlet yang sudah masuk RelayTeam)
          const managerGroups = new Map<string, any[]>()
          for (const reg of group.registrations) {
            if (claimedAthleteIds.has(reg.athlete_id)) continue
            if (!managerGroups.has(reg.manager_id)) managerGroups.set(reg.manager_id, [])
            managerGroups.get(reg.manager_id)!.push(reg)
          }

          const legacyEntries: Array<{
            kind: 'LEGACY'
            seed_time: string
            members: any[]
          }> = []
          for (const [, regs] of managerGroups.entries()) {
            for (let i = 0; i < regs.length; i += 4) {
              const members = regs.slice(i, i + 4)
              legacyEntries.push({
                kind: 'LEGACY',
                seed_time: members[0]?.seed_time || '99:59:59.99',
                members,
              })
            }
          }

          const combinedTeams = [...relayEntries, ...legacyEntries].sort(
            (a, b) => seedTimeToSortableCentis(a.seed_time) - seedTimeToSortableCentis(b.seed_time)
          )

          const teamAssignments = assignHeatsAndLanes(combinedTeams, MAX_LANE_PER_HEAT)

          teamAssignments.forEach((ta) => {
            if (ta.registration.kind === 'RELAY_TEAM') {
              assignments.push({
                heatNumber: ta.heatNumber,
                lane: ta.lane,
                relayTeamId: ta.registration.teamId,
                isSparing: ta.registration.isSparing,
              })
            } else {
              ta.registration.members.forEach((member: any) => {
                assignments.push({
                  heatNumber: ta.heatNumber,
                  lane: ta.lane,
                  registration: member,
                })
              })
            }
          })
        } else {
          const sorted = [...group.registrations].sort(
            (a, b) => seedTimeToSortableCentis(a.seed_time) - seedTimeToSortableCentis(b.seed_time)
          )
          assignments = assignHeatsAndLanes(sorted, MAX_LANE_PER_HEAT)
        }

        const totalHeatsForGroup = assignments.length > 0 ? Math.max(...assignments.map((a) => a.heatNumber)) : 0
        if (totalHeatsForGroup === 0) {
          categoriesSkipped += group.allCategoryIds.length
          continue
        }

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
          data: assignments.map((a) =>
            a.relayTeamId
              ? {
                  heat_id: heatIdByNumber.get(a.heatNumber)!,
                  relay_team_id: a.relayTeamId,
                  registration_id: null,
                  lane_number: a.lane,
                  is_sparing: a.isSparing ?? false,
                }
              : {
                  heat_id: heatIdByNumber.get(a.heatNumber)!,
                  registration_id: a.registration.id,
                  relay_team_id: null,
                  lane_number: a.lane,
                  is_sparing: a.registration.participation_type === 'SPARING',
                }
          ),
        })
      }
    })

    invalidateStandingsCache()

    return NextResponse.json({
      success: true,
      message: `Buku acara berhasil di-generate. ${totalHeatsCreated} heat dibuat untuk ${categories.length - categoriesSkipped - protectedGroups.length} kategori.${
        categoriesSkipped > 0 ? ` ${categoriesSkipped} kategori dilewati (tidak ada peserta).` : ''
      }${
        protectedGroups.length > 0
          ? ` ${protectedGroups.length} nomor lomba dilindungi (sudah memiliki hasil FINISHED/FINAL).`
          : ''
      }`,
      protected_groups: protectedGroups,
    })
  } catch (error: unknown) {
    console.error('❌ POST generate buku acara error:', error)
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : 'Gagal generate buku acara' },
      { status: 500 }
    )
  }
}
