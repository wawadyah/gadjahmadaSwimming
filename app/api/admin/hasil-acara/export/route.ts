import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sortCategories } from '@/lib/sortRundown'
import { toTitleCase } from '@/lib/formatName'
import { normalizeInstitutionName } from '@/lib/formatInstitution'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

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

export async function GET(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded || (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const curatedCategories = await prisma.swimmingCategory.findMany({
      where: {
        event_books: {
          some: { type: 'RESULT_BOOK', is_final: true }
        }
      },
      include: {
        race_heats: {
          include: {
            results: {
              include: {
                registration: {
                  include: {
                    athlete: true
                  }
                }
              }
            }
          }
        }
      }
    })

    const finalData = curatedCategories.map(cat => {
      let resultsArr: any[] = []
      cat.race_heats.forEach(heat => {
        heat.results.forEach(res => {
          resultsArr.push({
            id: res.id,
            athlete_id: res.registration.athlete.id,
            athlete_name: toTitleCase(res.registration.athlete.full_name),
            institution: normalizeInstitutionName(res.registration.athlete.institution),
            institution_type: res.registration.athlete.institution_type,
            finish_time: res.finish_time,
            is_disqualified: res.is_disqualified,
            is_sparing: res.is_sparing,
            is_dns: res.is_dns,
          })
        })
      })

      // Group by institution_type to calculate rank correctly
      const grouped: Record<string, any[]> = {}
      resultsArr.forEach(r => {
        const key = r.institution_type || 'SMA'
        if (!grouped[key]) grouped[key] = []
        grouped[key].push(r)
      })

      const finalValidResults: any[] = []

      Object.keys(grouped).forEach(key => {
        const groupResults = grouped[key]
        groupResults.sort((a, b) => {
          const aLast = a.is_disqualified || a.is_sparing || a.is_dns;
          const bLast = b.is_disqualified || b.is_sparing || b.is_dns;
          if (aLast && !bLast) return 1;
          if (!aLast && bLast) return -1;
          if (!a.finish_time && !b.finish_time) return 0;
          if (!a.finish_time) return 1;
          if (!b.finish_time) return -1;
          return a.finish_time.localeCompare(b.finish_time);
        });

        const valid = groupResults.filter(r => !r.is_sparing && !r.is_disqualified && !r.is_dns && r.finish_time);
        valid.forEach((r, idx) => {
          r.rank = idx + 1;
          finalValidResults.push(r)
        });
      })

      return {
        id: cat.id,
        category_name: `${cat.distance_meters}m ${cat.stroke} ${cat.gender === 'MALE' ? 'Putra' : cat.gender === 'FEMALE' ? 'Putri' : 'Mix'}`,
        gender: cat.gender,
        distance_meters: cat.distance_meters,
        stroke: cat.stroke,
        results: finalValidResults
      }
    });

    const sortedFinalData = sortCategories(finalData);

    return NextResponse.json({ success: true, data: sortedFinalData })
  } catch (error) {
    console.error('Error fetching export data:', error)
    return NextResponse.json({ success: false, message: 'Server Error' }, { status: 500 })
  }
}
