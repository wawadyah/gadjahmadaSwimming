import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sortCategories } from '@/lib/sortRundown'
import {
  RACE_RESULT_PARTICIPANT_INCLUDE,
  mapRaceResultParticipant,
} from '@/lib/raceResultMapper'
import {
  computeDetailedStandings,
  deduplicateParticipantResults,
  isEstafetCategory,
} from '@/lib/medalTally'
import {
  computeRaceRankings,
  parseSwimTimeToCentiseconds,
} from '@/lib/ranking'
import { getCompetitionRules, toMedalTallyOptions } from '@/lib/competitionRules'
import { mergeSiblingCategoriesWithHeats } from '@/lib/eventSiblings'
import { toTitleCase } from '@/lib/formatName'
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

export async function GET(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded || (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const [curatedCategories, rules] = await Promise.all([
      prisma.swimmingCategory.findMany({
        where: {
          event_books: {
            some: { type: 'RESULT_BOOK', is_final: true }
          }
        },
        include: {
          event_number: {
            select: { event_number: true, name: true },
          },
          race_heats: {
            include: {
              results: {
                include: RACE_RESULT_PARTICIPANT_INCLUDE,
              },
            },
          },
        },
      }),
      getCompetitionRules(),
    ])

    const mergedCuratedCategories = mergeSiblingCategoriesWithHeats(curatedCategories)

    const standingsSnapshot = computeDetailedStandings(
      mergedCuratedCategories.map((cat) => ({
        id: cat.id,
        event_number: cat.event_number?.event_number ?? null,
        name: cat.event_number?.name ?? cat.name,
        stroke: cat.stroke,
        distance_meters: cat.distance_meters,
        gender: cat.gender,
        results: cat.race_heats.flatMap((h) => h.results),
      })),
      toMedalTallyOptions(rules)
    )

    const finalData = mergedCuratedCategories.map(cat => {
      const isEstafet = isEstafetCategory(cat.stroke, cat.name)
      const flattenedWithHeat = cat.race_heats.flatMap((h) =>
        h.results.map((res) => ({
          ...res,
          _heat_number: h.heat_number,
        }))
      )
      const dedupedRaw = deduplicateParticipantResults(flattenedWithHeat, isEstafet)
      const rankedRows = computeRaceRankings(
        dedupedRaw.map((res) => {
          const p = mapRaceResultParticipant(res)
          return {
            id: res.id,
            event_id: cat.event_number?.event_number ?? cat.id,
            heat_id: res.heat_id,
            heat_number: res._heat_number,
            lane_number: res.lane_number,
            athlete_id: p.athlete_id,
            athlete_name: p.team_name ? p.athlete_name : toTitleCase(p.athlete_name),
            team_name: p.team_name,
            relay_team_id: p.relay_team_id,
            relay_members: p.relay_members,
            institution: p.team_name ? p.institution : normalizeInstitutionName(p.institution),
            institution_type: p.institution_type,
            jenjang: p.institution_type,
            gender: cat.gender,
            finish_time: res.finish_time,
            is_disqualified: res.is_disqualified,
            is_sparing: res.is_sparing,
            is_dns: res.is_dns,
          }
        })
      )

      const finalResults = rankedRows
        .sort((a, b) => {
          if (a.institution_type !== b.institution_type) {
            return (a.institution_type || '').localeCompare(b.institution_type || '')
          }
          const aNonComp = a.resolved_status !== 'NO' ? 1 : 0
          const bNonComp = b.resolved_status !== 'NO' ? 1 : 0
          if (aNonComp !== bNonComp) return aNonComp - bNonComp
          const csA = parseSwimTimeToCentiseconds(a.finish_time) ?? Number.MAX_SAFE_INTEGER
          const csB = parseSwimTimeToCentiseconds(b.finish_time) ?? Number.MAX_SAFE_INTEGER
          return csA - csB
        })
        .map((r) => ({
          id: r.id,
          athlete_id: r.athlete_id,
          athlete_name: r.athlete_name,
          team_name: r.team_name,
          relay_team_id: r.relay_team_id,
          relay_members: r.relay_members,
          institution: r.institution,
          institution_type: r.institution_type,
          finish_time: r.finish_time,
          is_disqualified: r.is_disqualified,
          is_sparing: r.is_sparing,
          is_dns: r.is_dns,
          rank: r.rank_jenjang,
        }))

      return {
        id: cat.id,
        category_name: `${cat.distance_meters}m ${cat.stroke} ${cat.gender === 'MALE' ? 'Putra' : cat.gender === 'FEMALE' ? 'Putri' : 'Mix'}`,
        gender: cat.gender,
        distance_meters: cat.distance_meters,
        stroke: cat.stroke,
        results: finalResults
      }
    });

    const sortedFinalData = sortCategories(finalData);

    return NextResponse.json({
      success: true,
      data: sortedFinalData,
      standings: standingsSnapshot,
      rules: {
        quorum_enabled: rules.quorum_enabled,
        quorum_min_participants: rules.quorum_min_participants,
        include_dq_in_quorum: rules.include_dq_in_quorum,
      },
      generated_at: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Error fetching export data:', error)
    return NextResponse.json({ success: false, message: 'Server Error' }, { status: 500 })
  }
}
