import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  buildRelayTeamDisplayLabels,
  computeRaceRankings,
  deduplicateRelayRows,
  getRelayTeamIdentityKey,
  isRelayCategoryName,
  normalizeJenjangGroup,
  parseSwimTimeToCentiseconds,
} from '@/lib/ranking'
import {
  RACE_RESULT_PARTICIPANT_INCLUDE,
  mapRaceResultParticipant,
} from '@/lib/raceResultMapper'
import { normalizeInstitutionName } from '@/lib/formatInstitution'
import jwt from 'jsonwebtoken'
import { getJwtSecret } from '@/lib/jwt'
 
 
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
 
function compareTimeCentis(a: string | null, b: string | null): number {
  const csA = parseSwimTimeToCentiseconds(a)
  const csB = parseSwimTimeToCentiseconds(b)
  if (csA === null && csB === null) return 0
  if (csA === null) return 1
  if (csB === null) return -1
  return csA - csB
}
 
// ==================== GET ====================
// Mengembalikan DUA bentuk data sekaligus untuk 1 kategori:
//
// 1. `sementara`: flat list seluruh peserta/tim (urutan heat & lane terjaga)
//    dengan `rank_heat`, `rank_overall`, dan `rank_jenjang` berbasis centiseconds.
//
// 2. `final`: dikelompokkan PER JENJANG institusi (SMA, PERGURUAN TINGGI, dll.)
//    dengan standard competition ranking (1, 2, 2, 4). DQ/DNS/SP mendapat rank null.
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }
 
    const { id: categoryId } = await params
 
    const category = await prisma.swimmingCategory.findUnique({
      where: { id: categoryId },
      include: {
        event_books: {
          where: { type: 'RESULT_BOOK' },
          select: { is_curated: true, is_final: true },
        },
      },
    })
 
    if (!category) {
      return NextResponse.json({ message: 'Kategori tidak ditemukan' }, { status: 404 })
    }
 
    // Ambil semua kategori saudara (SMA & PERGURUAN TINGGI) untuk nomor lomba yang sama
    const siblingCategories = await prisma.swimmingCategory.findMany({
      where: category.event_number_id
        ? { event_number_id: category.event_number_id }
        : {
            distance_meters: category.distance_meters,
            stroke: category.stroke,
            gender: category.gender,
          },
      select: {
        id: true,
        event_books: {
          where: { type: 'RESULT_BOOK' },
          select: { is_curated: true, is_final: true },
        },
      },
    })
    const isAnySiblingFinal =
      Boolean(category.event_books[0]?.is_final) ||
      siblingCategories.some((s) => s.event_books[0]?.is_final)
    const relatedCategoryIds = siblingCategories.map((c) => c.id)

    const heats = await prisma.raceHeat.findMany({
      where: { category_id: { in: relatedCategoryIds.length > 0 ? relatedCategoryIds : [categoryId] } },
      orderBy: [{ heat_number: 'asc' }, { id: 'asc' }],
      include: {
        results: {
          orderBy: { lane_number: 'asc' },
          include: RACE_RESULT_PARTICIPANT_INCLUDE,
        },
      },
    })
 
    const isEstafet = isRelayCategoryName(category.stroke, category.name)

    // Flatten semua hasil dari seluruh heat dalam kategori ini (urut heat_number ASC, lane_number ASC)
    const rawResults = heats.flatMap((heat) =>
      heat.results.map((r) => {
        const p = mapRaceResultParticipant(r)
        const teamKey = getRelayTeamIdentityKey({
          id: r.id,
          relay_team_id: r.relay_team_id,
          heat_id: heat.id,
          heat_number: heat.heat_number,
          lane_number: r.lane_number,
        })
        return {
          id: r.id,
          heat_id: heat.id,
          heat_number: heat.heat_number,
          lane_number: r.lane_number,
          finish_time: r.finish_time,
          original_time: r.original_time,
          is_disqualified: r.is_disqualified,
          is_sparing: r.is_sparing,
          is_dns: r.is_dns,
          athlete_name: p.athlete_name,
          team_name: p.team_name,
          relay_team_id: p.relay_team_id,
          relay_members: p.relay_members,
          institution: p.institution,
          institution_type: normalizeJenjangGroup(p.institution_type),
          age: p.age,
          seed_time: p.seed_time,
          team_key: teamKey,
        }
      })
    )

    const allResults = deduplicateRelayRows(rawResults, isEstafet)

    if (isEstafet) {
      const teamLabels = buildRelayTeamDisplayLabels(allResults, normalizeInstitutionName)
      for (const r of allResults) {
        const label = teamLabels.get(r.team_key)
        if (label) {
          r.institution = label.institutionLabel
          if (!r.team_name) {
            r.athlete_name = label.teamLabel
          }
        }
      }
    }

    const getSortRank = (r: {
      is_dns: boolean
      is_sparing: boolean
      is_disqualified: boolean
      finish_time: string | null
    }) => {
      if (r.is_dns) return 4
      if (r.is_sparing) return 3
      if (r.is_disqualified) return 2
      if (parseSwimTimeToCentiseconds(r.finish_time) === null) return 1
      return 0
    }

    // Hitung rank_heat, rank_overall, dan rank_jenjang TANPA mengubah urutan baris
    const rankedResults = computeRaceRankings(
      allResults.map((r) => ({
        ...r,
        event_id: category.event_number_id ?? categoryId,
        heat_id: r.heat_id,
        jenjang: r.institution_type,
        gender: category.gender,
      }))
    )

    // ---------- Bentuk 1: Hasil Sementara (urutan baris tetap: heat & lane) ----------
    const sementara = rankedResults.map((r) => ({
      id: r.id,
      heat_id: r.heat_id,
      heat_number: r.heat_number,
      rank: r.rank_jenjang,
      rank_heat: r.rank_heat,
      rank_overall: r.rank_overall,
      rank_jenjang: r.rank_jenjang,
      lintasan: r.lane_number,
      nama: r.team_name ?? r.athlete_name,
      team_name: r.team_name,
      relay_team_id: r.relay_team_id,
      kategori: r.institution_type,
      institusi: r.institution,
      usia: r.age,
      seed_time: r.seed_time,
      waktu: r.finish_time,
      team_key: r.team_key,
      original_waktu: r.original_time,
      is_disqualified: r.is_disqualified,
      is_sparing: r.is_sparing,
      is_dns: r.is_dns,
    }))

    // ---------- Bentuk 2: Hasil Final (dikelompokkan per jenjang) ----------
    const groupMap = new Map<string, typeof rankedResults>()
    for (const r of rankedResults) {
      const key = r.institution_type || 'Lainnya'
      if (!groupMap.has(key)) groupMap.set(key, [])
      groupMap.get(key)!.push(r)
    }

    const final = Array.from(groupMap.entries()).map(([jenjang, rows]) => ({
      kategori: jenjang,
      rows: [...rows]
        .sort((a, b) => {
          const rankA = getSortRank(a)
          const rankB = getSortRank(b)
          if (rankA !== rankB) return rankA - rankB
          const tDiff = compareTimeCentis(a.finish_time, b.finish_time)
          if (tDiff !== 0) return tDiff
          if (a.heat_number !== b.heat_number) return a.heat_number - b.heat_number
          return a.lane_number - b.lane_number
        })
        .map((r) => ({
          id: r.id,
          heat_id: r.heat_id,
          heat_number: r.heat_number,
          lintasan: r.lane_number,
          rank: r.rank_jenjang,
          rank_heat: r.rank_heat,
          rank_overall: r.rank_overall,
          rank_jenjang: r.rank_jenjang,
          nama: r.team_name ?? r.athlete_name,
          team_name: r.team_name,
          relay_team_id: r.relay_team_id,
          institusi: r.institution,
          usia: r.age,
          seed_time: r.seed_time,
          waktu: r.finish_time,
          team_key: r.team_key,
          original_waktu: r.original_time,
          is_disqualified: r.is_disqualified,
          is_sparing: r.is_sparing,
          is_dns: r.is_dns,
        })),
    }))
 
    return NextResponse.json({
      success: true,
      category: {
        id: category.id,
        name: category.name,
        stroke: category.stroke,
        distance_meters: category.distance_meters,
        gender: category.gender,
        is_final: isAnySiblingFinal,
      },
      sementara,
      final,
    })
  } catch (error: unknown) {
    console.error('❌ GET admin/hasil-acara category detail error:', error)
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}