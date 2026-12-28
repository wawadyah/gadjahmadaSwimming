export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { getPublicPublication } from '@/lib/publicationService'

/**
 * Public read-only endpoint for Published / Archived (Superseded) Standings & Book Results.
 * Strictly reads from immutable `PublicationSnapshot`. Never exposes operational tables,
 * DRAFT / IN_REVIEW snapshots, or internal/personal fields.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const versionParam = req.nextUrl.searchParams.get('version')
    let versionNumber: number | undefined

    if (versionParam !== null && versionParam.trim() !== '') {
      const parsed = Number(versionParam)
      if (!Number.isInteger(parsed) || parsed < 1) {
        return NextResponse.json({ message: 'Nomor versi tidak valid.' }, { status: 400 })
      }
      versionNumber = parsed
    }

    const result = await getPublicPublication(slug, versionNumber)
    if (!result) {
      return NextResponse.json(
        { message: 'Publikasi belum tersedia atau belum diterbitkan.' },
        { status: 404 }
      )
    }

    const cacheHeader =
      versionNumber !== undefined
        ? 'public, max-age=3600, immutable'
        : 'public, max-age=60, stale-while-revalidate=300'

    return NextResponse.json(
      { success: true, data: result },
      {
        status: 200,
        headers: {
          'Cache-Control': cacheHeader,
        },
      }
    )
  } catch (err) {
    console.error('GET /api/public/publications/[slug] error:', err)
    return NextResponse.json({ message: 'Gagal memuat publikasi.' }, { status: 500 })
  }
}
