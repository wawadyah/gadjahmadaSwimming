// app/api/manager/hasil-acara/category/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { computeRaceRankings } from '@/lib/ranking'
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

function compareTime(a: string | null, b: string | null): number {
  if (!a && !b) return 0
  if (!a) return 1
  if (!b) return -1
  return a.localeCompare(b)
}

// ==================== GET ====================
// Mengembalikan DUA bentuk data sekaligus untuk 1 kategori:
//
// 1. `sementara`: flat list seluruh peserta (campur jenjang, urut by
//    finish_time ASC) dengan nomor ranking — dipakai saat status masih
//    Hasil Sementara (bisa direvisi admin).
//
// 2. `final`: dikelompokkan PER JENJANG institusi (SMA, PERGURUAN TINGGI,
//    dan jenjang lain apa pun yang ada di data — grouping dinamis, tidak
//    hardcode hanya 2 nilai), masing-masing grup punya ranking 1..N sendiri
//    berdasarkan finish_time tercepat DALAM grup itu saja.
//
// Frontend memilih salah satu sesuai tab aktif (Sementara/Final) tanpa
// perlu fetch ulang — kedua bentuk dihitung dari hasil query yang sama.
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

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
    if (!category.event_books[0]?.is_curated) {
      return NextResponse.json(
        { message: 'Hasil untuk kategori ini belum dikurasi oleh admin' },
        { status: 403 }
      )
    }

    const siblingCategories = await prisma.swimmingCategory.findMany({
      where: category.event_number_id
        ? { event_number_id: category.event_number_id }
        : {
            distance_meters: category.distance_meters,
            stroke: category.stroke,
            gender: category.gender,
          },
      select: { id: true },
    })
    const relatedCategoryIds = siblingCategories.map((c) => c.id)

    const heats = await prisma.raceHeat.findMany({
      where: { category_id: { in: relatedCategoryIds.length > 0 ? relatedCategoryIds : [categoryId] } },
      orderBy: { heat_number: 'asc' },
      include: {
        results: {
          orderBy: { lane_number: 'asc' },
          include: {
            registration: {
              include: {
                athlete: {
                  select: { full_name: true, institution: true, institution_type: true },
                },
              },
            },
          },
        },
      },
    })

    // Flatten semua hasil dari seluruh heat dalam kategori ini (urut heat_number ASC, lane_number ASC)
    const allResults = heats.flatMap((heat) =>
      heat.results.map((r) => ({
        heat_number: heat.heat_number,
        lane_number: r.lane_number,
        finish_time: r.finish_time,
        is_disqualified: r.is_disqualified,
        is_sparing: r.is_sparing,
        is_dns: r.is_dns,
        athlete_name: r.registration.athlete.full_name,
        institution: r.registration.athlete.institution,
        institution_type: r.registration.athlete.institution_type,
        team_key: heat.id + '-' + r.lane_number
      }))
    )

    // ---------- Bentuk 1: Hasil Sementara (flat, campur jenjang) ----------
    const isEstafet = (category.stroke.toLowerCase().match(/estafet|4x|4 x/i) || category.name.toLowerCase().match(/estafet|4x|4 x/i));
    
    if (isEstafet) {
      const uniqueTeams = new Map();
      const counts = new Map();
      const currCounts = new Map();
      
      allResults.forEach(r => {
        if (!uniqueTeams.has(r.team_key)) {
          uniqueTeams.set(r.team_key, r);
        }
      });
      
      let uniqueRows = Array.from(uniqueTeams.values());
      uniqueRows.forEach(r => {
        // Hapus embel-embel "TIM 1", "TIM-2", "Tim X" dari nama aslinya jika sudah terlanjur ada di database
        r.institution = r.institution.replace(/\s+TIM[-\s]?\d+$/i, '').trim();
        const key = r.institution.toUpperCase();
        counts.set(key, (counts.get(key) || 0) + 1);
      });
      uniqueRows.forEach(r => {
        const key = r.institution.toUpperCase();
        if ((counts.get(key) || 0) > 1) {
          const idx = (currCounts.get(key) || 0) + 1;
          currCounts.set(key, idx);
          r.institution = `${r.institution} TIM-${idx}`;
        }
      });
      allResults.splice(0, allResults.length, ...uniqueRows);
    }

    const rankedResults = computeRaceRankings(
      allResults.map((r) => ({
        ...r,
        event_id: categoryId,
        jenjang: r.institution_type,
        gender: category.gender,
      }))
    )

    const sementara = rankedResults.map((r, idx) => ({
      heat_number: r.heat_number,
      rank: r.rank_jenjang ?? idx + 1,
      rank_heat: r.rank_heat,
      rank_jenjang: r.rank_jenjang,
      lintasan: r.lane_number,
      nama: r.athlete_name,
      kategori: r.institution_type,
      institusi: r.institution,
      waktu: r.finish_time,
      team_key: r.team_key,
      is_disqualified: r.is_disqualified,
      is_sparing: r.is_sparing,
      is_dns: r.is_dns,
    }))

    // ---------- Bentuk 2: Hasil Final (dikelompokkan per jenjang) ----------
    // Grouping dinamis berdasarkan nilai institution_type yang benar-benar
    // ada di data — tidak hardcode ke "SMA"/"PERGURUAN TINGGI" saja, supaya
    // tetap benar jika suatu saat ada jenjang lain.
    const groupMap = new Map<string, typeof allResults>()
    for (const r of allResults) {
      const key = r.institution_type || 'Lainnya'
      if (!groupMap.has(key)) groupMap.set(key, [])
      groupMap.get(key)!.push(r)
    }

    const final = Array.from(groupMap.entries()).map(([jenjang, rows]) => ({
      kategori: jenjang,
      rows: [...rows]
        .sort((a, b) => {
          const aLast = a.is_disqualified || a.is_sparing;
          const bLast = b.is_disqualified || b.is_sparing;
          if (aLast && !bLast) return 1
          if (!aLast && bLast) return -1
          return compareTime(a.finish_time, b.finish_time)
        })
        .map((r, idx) => ({
          rank: idx + 1,
          nama: r.athlete_name,
          institusi: r.institution,
          waktu: r.finish_time,
        team_key: r.team_key,
          is_disqualified: r.is_disqualified,
          is_sparing: r.is_sparing,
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
        is_final: category.event_books[0]?.is_final ?? false,
      },
      sementara,
      final,
    })
  } catch (error: any) {
    console.error('❌ GET manager/hasil-acara category detail error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}