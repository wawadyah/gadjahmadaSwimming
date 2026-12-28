import 'dotenv/config'
import { after, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { NextRequest } from 'next/server'
import { signJwt } from '../lib/jwt'
import {
  canDeleteAthlete,
  canManageAthlete,
  canViewAthlete,
  getAthleteAccess,
  resolveAthleteAccess,
  upsertAthleteRelationship,
} from '../lib/athleteAuth'
import { prisma } from '../lib/prisma'
import { backfillAthleteRelationships } from '../prisma/backfill-athlete-relationships'
import { GET as getAthletesList } from '../app/api/athletes/route'
import {
  GET as getAthleteById,
  PATCH as patchAthleteById,
  PUT as putAthleteById,
} from '../app/api/athletes/[id]/route'
import {
  GET as getAthleteDocuments,
  POST as postAthleteDocument,
} from '../app/api/athletes/[id]/documents/route'
import { PATCH as verifyDocumentById } from '../app/api/documents/[id]/verify/route'
import { PATCH as verifyPaymentById } from '../app/api/payments/[id]/verify/route'
import { POST as postRegistration } from '../app/api/registrations/route'
import { DELETE as deleteRegistrationById } from '../app/api/registrations/[id]/route'
import { GET as getRegistrationSummary } from '../app/api/registrations/summary/[athleteId]/route'
import { POST as postPayment } from '../app/api/payments/route'

function makeToken(id: string, role = 'MANAGER') {
  return signJwt({ id, role }, { expiresIn: '1h' })
}

describe('Fase 1: AthleteRelationship & Authorization (Unit)', () => {
  const legacyManagerId = '11111111-1111-4111-8111-111111111111'
  const coachUserId = '22222222-2222-4222-8222-222222222222'
  const parentUserId = '33333333-3333-4333-8333-333333333333'
  const unrelatedUserId = '44444444-4444-4444-8444-444444444444'

  const relationships = [
    { user_id: coachUserId, permission: 'MANAGE' as const, is_active: true },
    { user_id: parentUserId, permission: 'VIEW' as const, is_active: true },
    { user_id: unrelatedUserId, permission: 'MANAGE' as const, is_active: false },
  ]

  it('Legacy manager_id always resolves to OWNER even if its relationship row is inactive', () => {
    const access = resolveAthleteAccess({
      managerId: legacyManagerId,
      userId: legacyManagerId,
      relationships: [
        { user_id: legacyManagerId, permission: 'VIEW', is_active: false },
      ],
    })
    assert.equal(access, 'OWNER')
    assert.equal(canViewAthlete(access), true)
    assert.equal(canManageAthlete(access), true)
    assert.equal(canDeleteAthlete(access), true)
  })

  it('Second account with active MANAGE can view & manage, but cannot delete', () => {
    const access = resolveAthleteAccess({
      managerId: legacyManagerId,
      userId: coachUserId,
      relationships,
    })
    assert.equal(access, 'MANAGE')
    assert.equal(canViewAthlete(access), true)
    assert.equal(canManageAthlete(access), true)
    assert.equal(canDeleteAthlete(access), false)
  })

  it('Account with VIEW permission can view only, cannot manage or delete', () => {
    const access = resolveAthleteAccess({
      managerId: legacyManagerId,
      userId: parentUserId,
      relationships,
    })
    assert.equal(access, 'VIEW')
    assert.equal(canViewAthlete(access), true)
    assert.equal(canManageAthlete(access), false)
    assert.equal(canDeleteAthlete(access), false)
  })

  it('Unrelated or inactive user resolves to null (denied)', () => {
    const inactiveAccess = resolveAthleteAccess({
      managerId: legacyManagerId,
      userId: unrelatedUserId,
      relationships,
    })
    assert.equal(inactiveAccess, null)
    assert.equal(canViewAthlete(inactiveAccess), false)
    assert.equal(canManageAthlete(inactiveAccess), false)
    assert.equal(canDeleteAthlete(inactiveAccess), false)
  })
})

describe('Fase 1 Security Remediation: End-to-End Integration Tests', () => {
  const createdRelIds: string[] = []
  const createdRegIds: string[] = []
  const createdDocIds: string[] = []
  let originalAthleteStatus: 'PENDING' | 'VERIFIED' | 'REJECTED' | null = null
  let testedAthleteId: string | null = null

  after(async () => {
    if (createdRegIds.length > 0) {
      await prisma.payment.deleteMany({ where: { registration_id: { in: createdRegIds } } })
      await prisma.registration.deleteMany({ where: { id: { in: createdRegIds } } })
    }
    if (createdDocIds.length > 0) {
      await prisma.athleteDocument.deleteMany({ where: { id: { in: createdDocIds } } })
    }
    if (createdRelIds.length > 0) {
      await prisma.athleteRelationship.deleteMany({ where: { id: { in: createdRelIds } } })
    }
    if (testedAthleteId && originalAthleteStatus) {
      await prisma.athlete.update({
        where: { id: testedAthleteId },
        data: { status: originalAthleteStatus },
      })
    }
    await prisma.$disconnect()
  })

  it('Backfill is idempotent and produces zero duplicates on repeated runs', async () => {
    const first = await backfillAthleteRelationships(prisma)
    const second = await backfillAthleteRelationships(prisma)

    assert.equal(first.invalidManagerCount, 0)
    assert.equal(second.createdCount, 0)
    assert.equal(second.afterCount, first.afterCount)
    assert.ok(second.afterCount >= second.totalAthletes)
  })

  it('1-14. Enforces JWT-only auth, anti-spoofing, DELETE reg, POST payments, docs, summary, VIEW privacy, and race safety', async () => {
    const athlete = await prisma.athlete.findFirst({
      include: { documents: true },
      orderBy: { created_at: 'asc' },
    })
    assert.ok(athlete, 'Expected at least 1 athlete in development DB')
    testedAthleteId = athlete.id
    originalAthleteStatus = athlete.status

    const otherManagers = await prisma.user.findMany({
      where: { role: 'MANAGER', id: { not: athlete.manager_id } },
      take: 3,
      orderBy: { created_at: 'asc' },
    })
    assert.ok(otherManagers.length >= 3, 'Expected at least 3 other manager accounts in DB')

    const [coachUser, viewerUser, strangerUser] = otherManagers

    await prisma.athleteRelationship.deleteMany({
      where: {
        athlete_id: athlete.id,
        user_id: { in: [coachUser.id, viewerUser.id, strangerUser.id] },
      },
    })

    const coachRel = await prisma.athleteRelationship.create({
      data: {
        athlete_id: athlete.id,
        user_id: coachUser.id,
        relationship_type: 'COACH',
        permission: 'MANAGE',
        is_active: true,
      },
    })
    createdRelIds.push(coachRel.id)

    const viewerRel = await prisma.athleteRelationship.create({
      data: {
        athlete_id: athlete.id,
        user_id: viewerUser.id,
        relationship_type: 'PARENT',
        permission: 'VIEW',
        is_active: true,
      },
    })
    createdRelIds.push(viewerRel.id)

    // 1 & 2. Spoofed x-user-role: ADMIN and x-user-id: <owner> with stranger's JWT must be rejected (403)
    const spoofGetRes = await getAthleteById(
      new NextRequest(`http://localhost/api/athletes/${athlete.id}`, {
        headers: {
          authorization: `Bearer ${makeToken(strangerUser.id, 'MANAGER')}`,
          'x-user-role': 'ADMIN',
          'x-user-id': athlete.manager_id,
        },
      }),
      { params: Promise.resolve({ id: athlete.id }) }
    )
    assert.equal(spoofGetRes.status, 403)

    const spoofPutRes = await putAthleteById(
      new NextRequest(`http://localhost/api/athletes/${athlete.id}`, {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(strangerUser.id, 'MANAGER')}`,
          'x-user-role': 'MANAGER',
          'x-user-id': athlete.manager_id,
        },
        body: JSON.stringify({ full_name: 'Hacked' }),
      }),
      { params: Promise.resolve({ id: athlete.id }) }
    )
    assert.equal(spoofPutRes.status, 403)

    // 3. PATCH admin endpoints cannot be bypassed with spoofed x-user-role: ADMIN
    const spoofAdminAthletePatch = await patchAthleteById(
      new NextRequest(`http://localhost/api/athletes/${athlete.id}`, {
        method: 'PATCH',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(strangerUser.id, 'MANAGER')}`,
          'x-user-role': 'ADMIN',
          'x-user-id': strangerUser.id,
        },
        body: JSON.stringify({ status: 'VERIFIED' }),
      }),
      { params: Promise.resolve({ id: athlete.id }) }
    )
    assert.equal(spoofAdminAthletePatch.status, 403)

    const anyDoc = await prisma.athleteDocument.findFirst({ select: { id: true } })
    if (anyDoc) {
      const spoofDocVerify = await verifyDocumentById(
        new NextRequest(`http://localhost/api/documents/${anyDoc.id}/verify`, {
          method: 'PATCH',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${makeToken(strangerUser.id, 'MANAGER')}`,
            'x-user-role': 'ADMIN',
            'x-user-id': strangerUser.id,
          },
          body: JSON.stringify({ status: 'APPROVED' }),
        }),
        { params: Promise.resolve({ id: anyDoc.id }) }
      )
      assert.equal(spoofDocVerify.status, 403)
    }

    const anyPayment = await prisma.payment.findFirst({ select: { id: true } })
    if (anyPayment) {
      const spoofPayVerify = await verifyPaymentById(
        new NextRequest(`http://localhost/api/payments/${anyPayment.id}/verify`, {
          method: 'PATCH',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${makeToken(strangerUser.id, 'MANAGER')}`,
            'x-user-role': 'ADMIN',
            'x-user-id': strangerUser.id,
          },
          body: JSON.stringify({ status: 'VERIFIED' }),
        }),
        { params: Promise.resolve({ id: anyPayment.id }) }
      )
      assert.equal(spoofPayVerify.status, 403)
    }

    // 4, 5, 6. DELETE /api/registrations/[id] checks JWT and OWNER/MANAGE vs VIEW/unrelated
    const eduLevel =
      athlete.institution_type === 'PT' ||
      athlete.institution_type === 'PERGURUAN_TINGGI' ||
      athlete.institution_type === 'PERGURUAN TINGGI'
        ? 'PERGURUAN_TINGGI'
        : 'SMA'
    const category = await prisma.swimmingCategory.findFirst({
      where: {
        gender: athlete.gender,
        education_level: eduLevel,
        NOT: { stroke: { contains: 'Estafet', mode: 'insensitive' } },
        registrations: { none: { athlete_id: athlete.id } },
      },
    })
    assert.ok(category, 'Expected an unregistered category for testing registration')

    const tempReg = await prisma.registration.create({
      data: {
        athlete_id: athlete.id,
        category_id: category.id,
        manager_id: athlete.manager_id,
        fee_amount: 100000,
        status: 'PENDING',
      },
    })
    createdRegIds.push(tempReg.id)

    const unauthDelReg = await deleteRegistrationById(
      new NextRequest(`http://localhost/api/registrations/${tempReg.id}`, {
        method: 'DELETE',
      }),
      { params: Promise.resolve({ id: tempReg.id }) }
    )
    assert.equal(unauthDelReg.status, 401)

    const strangerDelReg = await deleteRegistrationById(
      new NextRequest(`http://localhost/api/registrations/${tempReg.id}`, {
        method: 'DELETE',
        headers: { authorization: `Bearer ${makeToken(strangerUser.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: tempReg.id }) }
    )
    assert.equal(strangerDelReg.status, 403)

    const viewerDelReg = await deleteRegistrationById(
      new NextRequest(`http://localhost/api/registrations/${tempReg.id}`, {
        method: 'DELETE',
        headers: { authorization: `Bearer ${makeToken(viewerUser.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: tempReg.id }) }
    )
    assert.equal(viewerDelReg.status, 403)

    const coachDelReg = await deleteRegistrationById(
      new NextRequest(`http://localhost/api/registrations/${tempReg.id}`, {
        method: 'DELETE',
        headers: { authorization: `Bearer ${makeToken(coachUser.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: tempReg.id }) }
    )
    assert.equal(coachDelReg.status, 200)

    // 7 & 8. POST /api/payments rejects other athlete's registration & rejects entire batch on mixed ownership
    const ownReg = await prisma.registration.create({
      data: {
        athlete_id: athlete.id,
        category_id: category.id,
        manager_id: athlete.manager_id,
        fee_amount: 100000,
        status: 'PENDING',
      },
    })
    createdRegIds.push(ownReg.id)

    const foreignAthlete = await prisma.athlete.findFirst({
      where: {
        manager_id: { not: athlete.manager_id },
        id: { not: athlete.id },
      },
    })
    assert.ok(foreignAthlete, 'Expected another manager athlete in DB')

    const foreignCategory = await prisma.swimmingCategory.findFirst({
      where: {
        gender: foreignAthlete.gender,
        registrations: { none: { athlete_id: foreignAthlete.id } },
      },
    })
    assert.ok(foreignCategory, 'Expected unregistered category for foreign athlete')

    const foreignReg = await prisma.registration.create({
      data: {
        athlete_id: foreignAthlete.id,
        category_id: foreignCategory.id,
        manager_id: foreignAthlete.manager_id,
        fee_amount: 100000,
        status: 'PENDING',
      },
    })
    createdRegIds.push(foreignReg.id)

    const paymentSingleForeignRes = await postPayment(
      new NextRequest('http://localhost/api/payments', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(athlete.manager_id, 'MANAGER')}`,
        },
        body: JSON.stringify({
          registration_ids: [foreignReg.id],
          screenshot_path: 'https://example.com/proof.png',
          amount: 100000,
        }),
      })
    )
    assert.equal(paymentSingleForeignRes.status, 403)

    const paymentMixedBatchRes = await postPayment(
      new NextRequest('http://localhost/api/payments', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(athlete.manager_id, 'MANAGER')}`,
        },
        body: JSON.stringify({
          registration_ids: [ownReg.id, foreignReg.id],
          screenshot_path: 'https://example.com/proof.png',
          amount: 200000,
        }),
      })
    )
    assert.equal(paymentMixedBatchRes.status, 403)

    const partialPaymentsCount = await prisma.payment.count({
      where: { registration_id: { in: [ownReg.id, foreignReg.id] } },
    })
    assert.equal(partialPaymentsCount, 0, 'No partial payment may be created on batch rejection')

    // 9. AthleteDocument GET/POST permissions + VIEW file_path redaction
    const viewerDocsGetRes = await getAthleteDocuments(
      new NextRequest(`http://localhost/api/athletes/${athlete.id}/documents`, {
        headers: { authorization: `Bearer ${makeToken(viewerUser.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: athlete.id }) }
    )
    assert.equal(viewerDocsGetRes.status, 200)
    const viewerDocsBody = await viewerDocsGetRes.json()
    for (const doc of viewerDocsBody.data) {
      assert.equal(doc.file_path, null, 'VIEW must not receive raw file_path')
    }

    const viewerDocPostRes = await postAthleteDocument(
      new NextRequest(`http://localhost/api/athletes/${athlete.id}/documents`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(viewerUser.id, 'MANAGER')}`,
        },
        body: JSON.stringify({
          doc_type: 'OTHER',
          file_path: 'https://example.com/x.pdf',
          file_name: 'x.pdf',
        }),
      }),
      { params: Promise.resolve({ id: athlete.id }) }
    )
    assert.equal(viewerDocPostRes.status, 403)

    const coachDocPostRes = await postAthleteDocument(
      new NextRequest(`http://localhost/api/athletes/${athlete.id}/documents`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(coachUser.id, 'MANAGER')}`,
        },
        body: JSON.stringify({
          doc_type: 'OTHER',
          file_path: 'https://example.com/coach-doc.pdf',
          file_name: 'coach-doc.pdf',
        }),
      }),
      { params: Promise.resolve({ id: athlete.id }) }
    )
    assert.equal(coachDocPostRes.status, 201)
    const coachDocBody = await coachDocPostRes.json()
    if (coachDocBody?.data?.id) createdDocIds.push(coachDocBody.data.id)

    // 10. Registration Summary respects permissions
    const viewerSummaryRes = await getRegistrationSummary(
      new NextRequest(`http://localhost/api/registrations/summary/${athlete.id}`, {
        headers: { authorization: `Bearer ${makeToken(viewerUser.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ athleteId: athlete.id }) }
    )
    assert.equal(viewerSummaryRes.status, 200)

    const strangerSummaryRes = await getRegistrationSummary(
      new NextRequest(`http://localhost/api/registrations/summary/${athlete.id}`, {
        headers: { authorization: `Bearer ${makeToken(strangerUser.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ athleteId: athlete.id }) }
    )
    assert.equal(strangerSummaryRes.status, 403)

    // 11. Legacy manager remains OWNER even if its AthleteRelationship is inactive
    const legacyRelRow = await prisma.athleteRelationship.findUnique({
      where: {
        athlete_id_user_id: { athlete_id: athlete.id, user_id: athlete.manager_id },
      },
    })
    assert.ok(legacyRelRow, 'Expected backfilled relationship row for legacy manager')
    await prisma.athleteRelationship.update({
      where: { id: legacyRelRow.id },
      data: { is_active: false },
    })
    try {
      const legacyAccessAfterDeactivate = await getAthleteAccess(athlete.id, athlete.manager_id)
      assert.equal(legacyAccessAfterDeactivate.access, 'OWNER')
    } finally {
      await prisma.athleteRelationship.update({
        where: { id: legacyRelRow.id },
        data: { is_active: true },
      })
    }

    // 12. MANAGE relationship cannot promote itself to OWNER
    await assert.rejects(
      () =>
        upsertAthleteRelationship({
          actorUserId: coachUser.id,
          actorRole: 'MANAGER',
          athleteId: athlete.id,
          targetUserId: coachUser.id,
          relationshipType: 'COACH',
          permission: 'OWNER',
        }),
      /FORBIDDEN_OWNER_REQUIRED/
    )

    // 13. Concurrent upsertAthleteRelationship calls do not create duplicates
    const concurrentResults = await Promise.all([
      upsertAthleteRelationship({
        actorUserId: athlete.manager_id,
        actorRole: 'MANAGER',
        athleteId: athlete.id,
        targetUserId: coachUser.id,
        relationshipType: 'COACH',
        permission: 'MANAGE',
      }),
      upsertAthleteRelationship({
        actorUserId: athlete.manager_id,
        actorRole: 'MANAGER',
        athleteId: athlete.id,
        targetUserId: coachUser.id,
        relationshipType: 'COACH',
        permission: 'MANAGE',
      }),
    ])
    assert.equal(concurrentResults[0].id, concurrentResults[1].id)

    // 14. Legacy GET /api/athletes redacts PII for VIEW and preserves full data for OWNER
    const viewerDetailRes = await getAthleteById(
      new NextRequest(`http://localhost/api/athletes/${athlete.id}`, {
        headers: { authorization: `Bearer ${makeToken(viewerUser.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: athlete.id }) }
    )
    assert.equal(viewerDetailRes.status, 200)
    const viewerDetailBody = await viewerDetailRes.json()
    assert.equal(viewerDetailBody.data.student_id, null)
    assert.equal(viewerDetailBody.data.institution_address, null)

    const ownerListRes = await getAthletesList(
      new NextRequest('http://localhost/api/athletes?limit=5', {
        headers: { authorization: `Bearer ${makeToken(athlete.manager_id, 'MANAGER')}` },
      })
    )
    assert.equal(ownerListRes.status, 200)

    // Legacy POST /api/registrations by owner succeeds
    await prisma.registration.delete({ where: { id: ownReg.id } })
    const legacyRegRes = await postRegistration(
      new NextRequest('http://localhost/api/registrations', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(athlete.manager_id, 'MANAGER')}`,
        },
        body: JSON.stringify({
          athlete_id: athlete.id,
          category_ids: [category.id],
        }),
      })
    )
    assert.equal(legacyRegRes.status, 201)
    const legacyRegBody = await legacyRegRes.json()
    if (Array.isArray(legacyRegBody?.data)) {
      for (const r of legacyRegBody.data) {
        if (r?.id) createdRegIds.push(r.id)
      }
    }
  })
})
