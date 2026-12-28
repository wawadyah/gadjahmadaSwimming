export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'
import {
  DEFAULT_PUBLICATION_SLUG,
  buildCurrentPublicationSnapshotData,
  createDraftPublicationVersion,
} from '@/lib/publicationService'

function requireSuperAdmin(req: NextRequest) {
  const user = resolveRequestUser(req)
  if (!user) return { error: NextResponse.json({ message: 'Unauthorized' }, { status: 401 }) }
  if (user.role !== 'SUPER_ADMIN') {
    return { error: NextResponse.json({ message: 'Forbidden: SUPER_ADMIN only' }, { status: 403 }) }
  }
  return { user }
}

export async function GET(req: NextRequest) {
  const { error } = requireSuperAdmin(req)
  if (error) return error

  try {
    const slug = (req.nextUrl.searchParams.get('slug') || DEFAULT_PUBLICATION_SLUG)
      .trim()
      .toLowerCase()

    const [publication, liveCheck] = await Promise.all([
      prisma.publication.findUnique({
        where: { public_slug: slug },
        include: {
          versions: {
            orderBy: { version_number: 'desc' },
            include: {
              snapshot: {
                select: {
                  id: true,
                  schema_version: true,
                  rules_snapshot_json: true,
                  payload_sha256: true,
                  source_fingerprint: true,
                  generated_at: true,
                  payload_json: true,
                },
              },
              approvals: {
                orderBy: { created_at: 'desc' },
              },
            },
          },
        },
      }),
      buildCurrentPublicationSnapshotData(),
    ])

    const publishedVersion = publication?.versions.find((v) => v.status === 'PUBLISHED') ?? null
    const hasOperationalDrift = Boolean(
      publishedVersion?.snapshot &&
        publishedVersion.snapshot.source_fingerprint !== liveCheck.sourceFingerprint
    )

    return NextResponse.json({
      success: true,
      data: {
        slug,
        publication,
        currentSourceFingerprint: liveCheck.sourceFingerprint,
        currentFinalizedCategoriesCount: liveCheck.payload.finalizedCategoriesCount,
        hasOperationalDrift,
      },
    })
  } catch (err) {
    console.error('GET /api/superadmin/publications error:', err)
    return NextResponse.json({ message: 'Gagal memuat daftar publikasi.' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const { user, error } = requireSuperAdmin(req)
  if (error || !user) return error!

  try {
    const body = await req.json().catch(() => ({}))
    const version = await createDraftPublicationVersion({
      slug: typeof body.slug === 'string' ? body.slug : DEFAULT_PUBLICATION_SLUG,
      title: typeof body.title === 'string' ? body.title : undefined,
      actorId: user.id,
      releaseNotes: typeof body.release_notes === 'string' ? body.release_notes : null,
    })

    return NextResponse.json(
      {
        success: true,
        message: `Draft publikasi ${version.publication_code} berhasil dibuat.`,
        data: version,
      },
      { status: 201 }
    )
  } catch (err) {
    console.error('POST /api/superadmin/publications error:', err)
    return NextResponse.json({ message: 'Gagal membuat draft publikasi.' }, { status: 500 })
  }
}
