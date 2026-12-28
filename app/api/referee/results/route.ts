// app/api/referee/results/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'
import { getJwtSecret } from '@/lib/jwt'
import { isValidSwimTimeFormat, normalizeSwimTimeInput } from '@/lib/ranking'
import { invalidateStandingsCache } from '@/lib/standingsService'


function getDecoded(req: NextRequest): { id: string; role: string } | null {
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : req.cookies.get('auth_token')?.value || ''
  if (!token) return null
  try {
    return jwt.verify(token, getJwtSecret()) as { id: string; role: string }
  } catch {
    return null
  }
}

interface ResultPayload {
  result_id?: string
  registration_id?: string | null
  relay_team_id?: string | null
  finish_time?: string | null
  is_disqualified?: boolean
  is_sparing?: boolean
  is_dns?: boolean
}

// POST /api/referee/results
// Body: { heat_id: string, results: ResultPayload[] }
// - Hanya wasit yang di-assign ke heat tersebut yang boleh submit
// - UPSERT sungguhan ke RaceResult (create jika baris belum ada untuk
//   kombinasi heat_id+registration_id, update jika sudah ada) — sebelumnya
//   pakai updateMany yang diam-diam tidak melakukan apa pun (0 baris
//   terubah, tanpa error) jika baris belum ada sama sekali.
// - Catat log aksi wasit ke RefereeLog
// - TIDAK mengubah status RaceHeat — perubahan status FINISHED dilakukan
//   lewat aksi terpisah: PATCH /api/referee/heats/[id]/finish
export async function POST(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (decoded.role !== 'REFEREE') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { heat_id, results }: { heat_id: string; results: ResultPayload[] } = body

    if (!heat_id || !Array.isArray(results) || results.length === 0) {
      return NextResponse.json(
        { message: 'heat_id dan results wajib diisi' },
        { status: 400 }
      )
    }

    // Pastikan wasit ini memang di-assign ke heat tersebut
    const heat = await prisma.raceHeat.findUnique({
      where: { id: heat_id },
      select: { assigned_referee_id: true, status: true },
    })

    if (!heat) {
      return NextResponse.json({ message: 'Heat tidak ditemukan' }, { status: 404 })
    }
    if (heat.status === 'FINISHED') {
      return NextResponse.json({ message: 'Heat sudah selesai, data tidak dapat diubah' }, { status: 400 })
    }

    // Validasi format waktu ketat: mm:ss.cc (00 <= mm < 60, 00 <= ss < 60, total > 0)
    for (const r of results) {
      const normalized = normalizeSwimTimeInput(r.finish_time)
      if (normalized && !isValidSwimTimeFormat(normalized)) {
        return NextResponse.json(
          { message: `Format waktu salah: "${r.finish_time}". Gunakan mm:ss.cc dengan menit & detik < 60 (contoh: 00:27.15)` },
          { status: 400 }
        )
      }
    }

    const registrationIds = results
      .map((r) => r.registration_id)
      .filter((id): id is string => typeof id === 'string' && id.length > 0)
    const relayTeamIds = results
      .map((r) => r.relay_team_id)
      .filter((id): id is string => typeof id === 'string' && id.length > 0)
    const resultIds = results
      .map((r) => r.result_id)
      .filter((id): id is string => typeof id === 'string' && id.length > 0)

    if (registrationIds.length > 0) {
      const validRegistrations = await prisma.registration.findMany({
        where: { id: { in: registrationIds } },
        select: { id: true },
      })
      const validIdSet = new Set(validRegistrations.map((r) => r.id))
      const invalidIds = registrationIds.filter((id) => !validIdSet.has(id))
      if (invalidIds.length > 0) {
        return NextResponse.json(
          { message: `registration_id tidak valid: ${invalidIds.join(', ')}` },
          { status: 400 }
        )
      }
    }

    if (relayTeamIds.length > 0) {
      const validTeams = await prisma.relayTeam.findMany({
        where: { id: { in: relayTeamIds } },
        select: { id: true },
      })
      const validTeamSet = new Set(validTeams.map((t) => t.id))
      const invalidTeamIds = relayTeamIds.filter((id) => !validTeamSet.has(id))
      if (invalidTeamIds.length > 0) {
        return NextResponse.json(
          { message: `relay_team_id tidak valid: ${invalidTeamIds.join(', ')}` },
          { status: 400 }
        )
      }
    }

    await prisma.$transaction(async (tx) => {
      const existingResults = await tx.raceResult.findMany({
        where: {
          heat_id,
          OR: [
            ...(registrationIds.length > 0 ? [{ registration_id: { in: registrationIds } }] : []),
            ...(relayTeamIds.length > 0 ? [{ relay_team_id: { in: relayTeamIds } }] : []),
            ...(resultIds.length > 0 ? [{ id: { in: resultIds } }] : []),
          ],
        },
        select: { id: true, registration_id: true, relay_team_id: true },
      })
      const existingByRegId = new Map(
        existingResults
          .filter((r) => r.registration_id)
          .map((r) => [r.registration_id!, r.id])
      )
      const existingByRelayId = new Map(
        existingResults
          .filter((r) => r.relay_team_id)
          .map((r) => [r.relay_team_id!, r.id])
      )
      const existingById = new Set(existingResults.map((r) => r.id))

      for (const r of results) {
        const existingId =
          (r.result_id && existingById.has(r.result_id) ? r.result_id : undefined) ||
          (r.registration_id ? existingByRegId.get(r.registration_id) : undefined) ||
          (r.relay_team_id ? existingByRelayId.get(r.relay_team_id) : undefined)
        const trimmedTime = normalizeSwimTimeInput(r.finish_time)
        const isDq = r.is_disqualified === true
        const isSp = r.is_sparing === true
        const isDns = r.is_dns === true

        if (existingId) {
          await tx.raceResult.update({
            where: { id: existingId },
            data: {
              finish_time: trimmedTime,
              is_disqualified: isDq,
              is_sparing: isSp,
              is_dns: isDns,
              recorded_by: decoded.id,
              recorded_at: new Date(),
            },
          })
        } else if (r.registration_id || r.relay_team_id) {
          await tx.raceResult.create({
            data: {
              heat_id,
              registration_id: r.registration_id || null,
              relay_team_id: r.relay_team_id || null,
              lane_number: 0,
              finish_time: trimmedTime,
              is_disqualified: isDq,
              is_sparing: isSp,
              is_dns: isDns,
              recorded_by: decoded.id,
              recorded_at: new Date(),
            },
          })
        }
      }

      const [wasit, heatInfo] = await Promise.all([
        tx.user.findUnique({
          where: { id: decoded.id },
          select: { name: true },
        }),
        tx.raceHeat.findUnique({
          where: { id: heat_id },
          select: {
            heat_number: true,
            category: {
              select: { name: true, event_number: true },
            },
          },
        }),
      ])
      const actorName = wasit?.name?.trim() || 'Wasit'
      const actionText = heatInfo?.category?.name
        ? `${actorName} menginput hasil ${heatInfo.category.name}, Heat ${heatInfo.heat_number}`
        : `${actorName} menginput hasil lomba`

      await tx.refereeLog.create({
        data: {
          referee_id: decoded.id,
          action_text: actionText,
        },
      })
    })

    invalidateStandingsCache()

    return NextResponse.json({
      success: true,
      message: 'Data hasil berhasil dikirim ke Admin',
    })
  } catch (error: unknown) {
    console.error('❌ POST referee/results error:', error)
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
