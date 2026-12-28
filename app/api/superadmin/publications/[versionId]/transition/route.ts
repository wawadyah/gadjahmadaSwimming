export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { resolveRequestUser } from '@/lib/athleteAuth'
import {
  transitionPublicationVersion,
  type PublicationTransitionAction,
} from '@/lib/publicationService'

const ALLOWED_ACTIONS = new Set<PublicationTransitionAction>([
  'SUBMIT_REVIEW',
  'REQUEST_CHANGES',
  'APPROVE_PUBLISH',
])

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ versionId: string }> }
) {
  const user = resolveRequestUser(req)
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }
  if (user.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ message: 'Forbidden: SUPER_ADMIN only' }, { status: 403 })
  }

  try {
    const { versionId } = await params
    const body = await req.json()
    const action = body?.action as PublicationTransitionAction
    const notes = typeof body?.notes === 'string' ? body.notes : null

    if (!ALLOWED_ACTIONS.has(action)) {
      return NextResponse.json(
        { message: 'action wajib salah satu dari: SUBMIT_REVIEW, REQUEST_CHANGES, APPROVE_PUBLISH' },
        { status: 400 }
      )
    }

    const updated = await transitionPublicationVersion({
      versionId,
      actorId: user.id,
      action,
      notes,
    })

    return NextResponse.json({
      success: true,
      message: `Status versi ${updated.publication_code} diperbarui menjadi ${updated.status}.`,
      data: updated,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Gagal mengubah status publikasi.'
    if (msg.startsWith('NOT_FOUND:')) {
      return NextResponse.json({ message: msg.replace('NOT_FOUND:', '').trim() }, { status: 404 })
    }
    if (
      msg.startsWith('INVALID_TRANSITION:') ||
      msg.startsWith('IMMUTABLE:') ||
      msg.startsWith('INVALID_STATE:')
    ) {
      return NextResponse.json({ message: msg.split(':').slice(1).join(':').trim() }, { status: 409 })
    }
    console.error('POST /api/superadmin/publications/[versionId]/transition error:', err)
    return NextResponse.json({ message: msg }, { status: 500 })
  }
}
