// app/api/admin/buku-acara/category/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'
import { getJwtSecret } from '@/lib/jwt'
import {
  RACE_RESULT_PARTICIPANT_INCLUDE,
  mapRaceResultParticipant,
} from '@/lib/raceResultMapper'
import { isRelayCategoryName } from '@/lib/ranking'
import { normalizeInstitutionName } from '@/lib/formatInstitution'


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

// ==================== GET ====================
// Detail heat + results untuk satu kategori (dipakai di ModalApprovalBukuAcara)
// Juga mengembalikan semua registrations (tab "Semua Peserta")
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id: categoryId } = await params

    const category = await prisma.swimmingCategory.findUnique({
      where: { id: categoryId },
    })
    if (!category) {
      return NextResponse.json({ message: 'Kategori tidak ditemukan' }, { status: 404 })
    }

    // Cari SEMUA category ID yang memiliki distance, stroke, dan gender yang sama
    const relatedCategories = await prisma.swimmingCategory.findMany({
      where: {
        distance_meters: category.distance_meters,
        stroke: category.stroke,
        gender: category.gender,
      },
      select: { id: true }
    })
    const relatedCategoryIds = relatedCategories.map(c => c.id)

    // ── Fetch heats + results ──────────────────────────────────────────────
    // Heats terikat pada primaryCategoryId (karena logika generate terbaru)
    // Untuk amannya, kita fetch heat dari semua relatedCategoryIds jika sewaktu-waktu logic berubah
    const heats = await prisma.raceHeat.findMany({
      where: { category_id: { in: relatedCategoryIds } },
      orderBy: { heat_number: 'asc' },
      include: {
        assigned_referee: { select: { id: true, name: true } },
        results: {
          orderBy: { lane_number: 'asc' },
          include: {
            ...RACE_RESULT_PARTICIPANT_INCLUDE,
            recorder: { select: { id: true, name: true } },
          },
        },
      },
    })

    const mappedHeats = heats.map((heat) => ({
      id: heat.id,
      heat_number: heat.heat_number,
      status: heat.status,
      scheduled_at: heat.scheduled_at,
      assigned_referee: heat.assigned_referee,
      results: heat.results.map((r) => {
        const p = mapRaceResultParticipant(r)
        return {
          id: r.id,
          lane_number: r.lane_number,
          athlete_name: p.athlete_name,
          athlete_id: p.athlete_id,
          team_name: p.team_name,
          relay_team_id: p.relay_team_id,
          relay_members: p.relay_members,
          institution: p.institution,
          institution_type: p.institution_type,
          gender: p.gender,
          age: p.age,
          student_id: p.student_id,
          bib_number: p.bib_number,
          seed_time: p.seed_time,
          finish_time: r.finish_time,
          finish_position: r.finish_position,
          is_disqualified: r.is_disqualified,
          disqualification_reason: r.disqualification_reason,
        }
      }),
    }))

    // ── Fetch semua registrasi (tab "Semua Peserta") ───────────────────────
    const registrations = await prisma.registration.findMany({
      where: {
        category_id: { in: relatedCategoryIds },
        status: 'APPROVED',
      },
      orderBy: { registered_at: 'asc' },
      include: {
        athlete: {
          select: {
            id: true,
            full_name: true,
            student_id: true,
            institution: true,
            institution_type: true,
            age: true,
            gender: true,
          },
        },
      },
    })

    const mappedRegistrations = registrations.map((reg) => ({
      id: reg.id,
      bib_number: reg.bib_number,
      athlete_name: reg.athlete.full_name,
      athlete_id: reg.athlete.id,
      institution: reg.athlete.institution,
      institution_type: reg.athlete.institution_type,
      gender: reg.athlete.gender,
      age: reg.athlete.age,
      student_id: reg.athlete.student_id,
      seed_time: reg.seed_time,
    }))

    const isEstafet = isRelayCategoryName(category.stroke, category.name)

    interface RelayTeamSummaryItem {
      id: string
      team_name: string
      heat_number: number | null
      lane_number: number | null
      seed_time: string | null
      bib_number: string | null
      members: Array<{
        id: string
        athlete_name: string
        bib_number: string | null
        institution: string
        institution_type: string
        gender: string
        age: number
      }>
    }

    const relayTeams: RelayTeamSummaryItem[] = []

    if (isEstafet) {
      if (mappedHeats.length > 0) {
        // Sumber paling akurat saat heat sudah digenerate: tiap (heat, lane) adalah tepat 1 tim estafet
        const rawEntries: Array<{
          key: string
          explicitName: string | null
          instKey: string
          heatNumber: number
          laneNumber: number
          seedTime: string | null
          bibNumber: string | null
          members: RelayTeamSummaryItem['members']
        }> = []

        for (const heat of mappedHeats) {
          const byLane = new Map<number, typeof heat.results>()
          for (const r of heat.results) {
            if (!byLane.has(r.lane_number)) byLane.set(r.lane_number, [])
            byLane.get(r.lane_number)!.push(r)
          }
          const lanes = Array.from(byLane.entries()).sort((a, b) => a[0] - b[0])
          for (const [lane, laneRows] of lanes) {
            const namedTeam = laneRows.find(
              (m) => Boolean(m.team_name) || (Array.isArray(m.relay_members) && m.relay_members.length > 0)
            )
            const members: RelayTeamSummaryItem['members'] =
              namedTeam && Array.isArray(namedTeam.relay_members) && namedTeam.relay_members.length > 0
                ? namedTeam.relay_members.map((rm) => ({
                    id: rm.id,
                    athlete_name: rm.full_name,
                    bib_number: namedTeam.bib_number ?? null,
                    institution: rm.institution,
                    institution_type: rm.institution_type,
                    gender: rm.gender,
                    age: rm.age ?? 0,
                  }))
                : laneRows.map((row) => ({
                    id: row.id,
                    athlete_name: row.athlete_name,
                    bib_number: row.bib_number ?? null,
                    institution: row.institution,
                    institution_type: row.institution_type,
                    gender: row.gender,
                    age: row.age ?? 0,
                  }))

            rawEntries.push({
              key: `${heat.id}-${lane}`,
              explicitName: namedTeam?.team_name?.trim() || null,
              instKey: normalizeInstitutionName(members[0]?.institution || laneRows[0]?.institution || '-'),
              heatNumber: heat.heat_number,
              laneNumber: lane,
              seedTime: laneRows[0]?.seed_time ?? null,
              bibNumber: laneRows[0]?.bib_number ?? null,
              members,
            })
          }
        }

        // Beri penomoran TIM-1, TIM-2 jika satu institusi punya lebih dari 1 tim legacy
        const instTotals = new Map<string, number>()
        for (const e of rawEntries) {
          if (!e.explicitName) {
            instTotals.set(e.instKey, (instTotals.get(e.instKey) ?? 0) + 1)
          }
        }
        const instSeq = new Map<string, number>()
        for (const e of rawEntries) {
          let teamName = e.explicitName
          if (!teamName) {
            const total = instTotals.get(e.instKey) ?? 0
            if (total > 1) {
              const idx = (instSeq.get(e.instKey) ?? 0) + 1
              instSeq.set(e.instKey, idx)
              teamName = `${e.instKey} TIM-${idx}`
            } else {
              teamName = e.instKey
            }
          }
          relayTeams.push({
            id: e.key,
            team_name: teamName,
            heat_number: e.heatNumber,
            lane_number: e.laneNumber,
            seed_time: e.seedTime,
            bib_number: e.bibNumber,
            members: e.members,
          })
        }
      } else {
        // Belum di-generate: kelompokkan registrasi legacy per institusi (4 atlet/tim) + RelayTeam terbayar
        const byInst = new Map<string, typeof mappedRegistrations>()
        for (const reg of mappedRegistrations) {
          const instKey = normalizeInstitutionName(reg.institution)
          if (!byInst.has(instKey)) byInst.set(instKey, [])
          byInst.get(instKey)!.push(reg)
        }
        for (const [instKey, regs] of byInst.entries()) {
          const chunks: Array<typeof mappedRegistrations> = []
          for (let i = 0; i < regs.length; i += 4) {
            chunks.push(regs.slice(i, i + 4))
          }
          chunks.forEach((chunk, idx) => {
            relayTeams.push({
              id: `legacy-${instKey}-${idx + 1}`,
              team_name: chunks.length > 1 ? `${instKey} TIM-${idx + 1}` : instKey,
              heat_number: null,
              lane_number: null,
              seed_time: chunk[0]?.seed_time ?? null,
              bib_number: chunk[0]?.bib_number ?? null,
              members: chunk.map((r) => ({
                id: r.id,
                athlete_name: r.athlete_name,
                bib_number: r.bib_number ?? null,
                institution: r.institution,
                institution_type: r.institution_type ?? '',
                gender: r.gender,
                age: r.age ?? 0,
              })),
            })
          })
        }

        if (category.event_number_id) {
          const paidTeams = await prisma.relayTeam.findMany({
            where: {
              event_number_id: category.event_number_id,
              team_status: 'APPROVED_LOCKED',
              payment_status: 'PAID',
            },
            include: {
              members: {
                where: { membership_status: 'CONFIRMED' },
                include: {
                  athlete: {
                    select: {
                      id: true,
                      full_name: true,
                      institution: true,
                      institution_type: true,
                      gender: true,
                      age: true,
                    },
                  },
                },
                orderBy: { created_at: 'asc' },
              },
            },
            orderBy: { created_at: 'asc' },
          })

          for (const t of paidTeams) {
            relayTeams.push({
              id: t.id,
              team_name: t.team_name,
              heat_number: null,
              lane_number: null,
              seed_time: t.seed_time,
              bib_number: t.invite_code,
              members: t.members.map((m) => ({
                id: m.id,
                athlete_name: m.athlete.full_name,
                bib_number: t.invite_code,
                institution: m.athlete.institution,
                institution_type: m.athlete.institution_type,
                gender: m.athlete.gender,
                age: m.athlete.age,
              })),
            })
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      isEstafet,
      data: mappedHeats,
      registrations: mappedRegistrations,
      relayTeams,
      totalRegistrations: isEstafet ? relayTeams.length : mappedRegistrations.length,
    })
  } catch (error: unknown) {
    console.error('❌ GET buku-acara category detail error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    )
  }
}