// app/api/athletes/[id]/documents/verify/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

function getDecoded(req: NextRequest): { id: string; role: string } | null {
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : req.cookies.get('auth_token')?.value || ''
  if (!token) return null
  try {
    return jwt.verify(token, SECRET) as { id: string; role: string }
  } catch {
    return null
  }
}

// PATCH /api/athletes/[id]/documents/verify
// Body: { verifications: Record<docId, { status: 'VERIFIED'|'REJECTED', notes: string }> }
//
// Flow:
// 1. Update status tiap dokumen
// 2. Derive status atlet dari semua dokumennya:
//    - Semua VERIFIED           → atlet VERIFIED
//    - Ada 1+ REJECTED          → atlet REJECTED
//    - Selainnya (ada PENDING)  → atlet PENDING
// 3. Kirim notifikasi ke manager pemilik atlet
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (!['ADMIN', 'SUPER_ADMIN'].includes(decoded.role)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { id: athleteId } = await params
    const { verifications } = await req.json() as {
      verifications: Record<string, { status: 'VERIFIED' | 'REJECTED'; notes: string }>
    }

    if (!verifications || Object.keys(verifications).length === 0) {
      return NextResponse.json({ message: 'verifications wajib diisi' }, { status: 400 })
    }

    // Validasi: REJECTED harus ada notes
    for (const [docId, state] of Object.entries(verifications)) {
      if (state.status === 'REJECTED' && !state.notes?.trim()) {
        return NextResponse.json(
          { message: `Catatan penolakan wajib diisi untuk dokumen yang ditolak (id: ${docId})` },
          { status: 400 }
        )
      }
    }

    // Ambil data atlet + manager untuk notifikasi
    const athlete = await prisma.athlete.findUnique({
      where:  { id: athleteId },
      select: {
        id:         true,
        full_name:  true,
        manager_id: true,
        documents:  { select: { id: true, doc_type: true, status: true } },
      },
    })
    if (!athlete) {
      return NextResponse.json({ message: 'Atlet tidak ditemukan' }, { status: 404 })
    }

    // ── Transaksi: update dokumen + status atlet ───────────────────────────
    await prisma.$transaction(async (tx) => {
      // 1. Update tiap dokumen
      for (const [docId, state] of Object.entries(verifications)) {
        await tx.athleteDocument.update({
          where: { id: docId },
          data: {
            status:           state.status,
            rejection_reason: state.status === 'REJECTED' ? state.notes.trim() : null,
            verified_by:      state.status === 'VERIFIED'  ? decoded.id  : null,
            verified_at:      state.status === 'VERIFIED'  ? new Date()  : null,
          },
        })
      }

      // 2. Re-fetch status semua dokumen atlet (termasuk yang tidak diubah)
      const allDocs = await tx.athleteDocument.findMany({
        where:  { athlete_id: athleteId },
        select: { status: true },
      })

      const statuses     = allDocs.map(d => d.status)
      const hasRejected  = statuses.includes('REJECTED')
      const hasPending   = statuses.includes('PENDING')
      const allVerified  = statuses.length > 0 && statuses.every(s => s === 'VERIFIED')

      const newAthleteStatus = allVerified
        ? 'VERIFIED'
        : hasRejected
          ? 'REJECTED'
          : 'PENDING'

      const rejectedDocs = allDocs.filter(d => d.status === 'REJECTED')

      // 3. Update status atlet
      await tx.athlete.update({
        where: { id: athleteId },
        data: {
          status:           newAthleteStatus,
          rejection_reason: hasRejected
            ? 'Beberapa dokumen ditolak, silakan unggah ulang.'
            : null,
          verified_by:      allVerified ? decoded.id  : null,
          verified_at:      allVerified ? new Date()  : null,
        },
      })

      // 4. Kirim notifikasi ke manager
      const rejectedDocTypes = athlete.documents
        .filter(d => verifications[d.id]?.status === 'REJECTED')
        .map(d => d.doc_type)
        .join(', ')

      const notifTitle   = allVerified
        ? `✅ Atlet ${athlete.full_name} Telah Diverifikasi`
        : hasRejected
          ? `❌ Dokumen Atlet ${athlete.full_name} Ditolak`
          : `⏳ Dokumen Atlet ${athlete.full_name} Sedang Ditinjau`

      const notifMessage = allVerified
        ? `Seluruh dokumen atlet ${athlete.full_name} telah diverifikasi. Atlet kini dapat mendaftar nomor lomba.`
        : hasRejected
          ? `Dokumen berikut ditolak dan perlu diperbaiki: ${rejectedDocTypes}. Silakan unggah ulang dokumen yang sesuai.`
          : `Dokumen atlet ${athlete.full_name} sedang dalam proses peninjauan oleh admin.`

      await tx.notification.create({
        data: {
          recipient_id:      athlete.manager_id,
          sender_id:         decoded.id,
          title:             notifTitle,
          message:           notifMessage,
          type:              allVerified ? 'SUCCESS' : hasRejected ? 'DANGER' : 'INFO',
          related_entity_id: athleteId,
          is_read:           false,
        },
      })
    })

    return NextResponse.json({
      success: true,
      message: 'Verifikasi dokumen berhasil disimpan dan notifikasi telah dikirim.',
    })
  } catch (error: any) {
    console.error('❌ PATCH athletes/[id]/documents/verify error:', error)
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}