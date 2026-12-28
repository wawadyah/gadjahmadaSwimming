import 'dotenv/config'
import { after, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { NextRequest } from 'next/server'
import { signJwt } from '../lib/jwt'
import { prisma } from '../lib/prisma'
import {
  MAX_PAYMENT_PROOF_BYTES,
  validatePaymentProofFile,
  validatePaymentProofUrl,
} from '../lib/relayPayment'
import { POST as postRelayTeam } from '../app/api/relay-teams/route'
import { POST as postSubmitRelayTeam } from '../app/api/relay-teams/[id]/submit/route'
import {
  GET as getRelayTeamPayment,
  POST as postRelayTeamPayment,
} from '../app/api/relay-teams/[id]/payment/route'
import { GET as getUnifiedPayments } from '../app/api/payments/route'
import { GET as adminGetRelayPayments } from '../app/api/admin/relay-payments/route'
import { PATCH as adminVerifyRelayPayment } from '../app/api/admin/relay-payments/[id]/verify/route'

function makeToken(id: string, role: string) {
  return signJwt({ id, role }, { expiresIn: '1h' })
}

describe('Fase 5: RelayPayment File & URL Security (Unit)', () => {
  it('validates magic bytes, size <= 5MB, extensions, and safe URLs', () => {
    const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00])
    assert.equal(validatePaymentProofFile(validPng, 'bukti.png', 'image/png').valid, true)

    const validPdf = Buffer.from('%PDF-1.4\n...')
    assert.equal(validatePaymentProofFile(validPdf, 'bukti.pdf', 'application/pdf').valid, true)

    // Spoofed extension/MIME with plain text bytes must fail
    const fakePng = Buffer.from('not-a-png-file')
    assert.equal(validatePaymentProofFile(fakePng, 'fake.png', 'image/png').valid, false)

    // Oversized file > 5MB must fail
    const oversized = Buffer.alloc(MAX_PAYMENT_PROOF_BYTES + 1, 0xff)
    oversized[0] = 0xff
    oversized[1] = 0xd8
    oversized[2] = 0xff
    assert.equal(validatePaymentProofFile(oversized, 'big.jpg', 'image/jpeg').valid, false)

    assert.equal(validatePaymentProofUrl('https://cdn.example.com/payments/proof.png').valid, true)
    assert.equal(validatePaymentProofUrl('javascript:alert(1).png').valid, false)
    assert.equal(validatePaymentProofUrl('https://cdn.example.com/evil.exe').valid, false)
  })
})

describe('Fase 5: RelayPayment End-to-End & Concurrency (Integration)', () => {
  const createdTeamIds: string[] = []

  after(async () => {
    if (createdTeamIds.length > 0) {
      await prisma.notification.deleteMany({
        where: { related_entity_id: { in: createdTeamIds } },
      })
      const payments = await prisma.relayPayment.findMany({
        where: { relay_team_id: { in: createdTeamIds } },
        select: { id: true },
      })
      if (payments.length > 0) {
        await prisma.notification.deleteMany({
          where: { related_entity_id: { in: payments.map((p) => p.id) } },
        })
      }
      await prisma.relayPayment.deleteMany({
        where: { relay_team_id: { in: createdTeamIds } },
      })
      await prisma.relayTeamMember.deleteMany({
        where: { relay_team_id: { in: createdTeamIds } },
      })
      await prisma.relayTeam.deleteMany({
        where: { id: { in: createdTeamIds } },
      })
    }
    await prisma.$disconnect()
  })

  it('1-11. Enforces APPROVED_LOCKED, coordinator-only 403, server fee, re-upload without duplicate, concurrent verify 409, notifications, and 538 individual Payments intact', async () => {
    const initialIndividualPayments = await prisma.payment.count()

    const estafetEvent = await prisma.eventNumber.findFirst({
      where: { stroke: { contains: 'Estafet', mode: 'insensitive' } },
      orderBy: { event_number: 'asc' },
    })
    assert.ok(estafetEvent)

    const [coord, otherManager, adminUser, superAdminUser] = await Promise.all([
      prisma.user.findFirst({ where: { role: 'MANAGER' }, orderBy: { created_at: 'asc' } }),
      prisma.user.findFirst({ where: { role: 'MANAGER' }, skip: 1, orderBy: { created_at: 'asc' } }),
      prisma.user.findFirst({ where: { role: 'ADMIN' } }),
      prisma.user.findFirst({ where: { role: 'SUPER_ADMIN' } }),
    ])
    assert.ok(coord && otherManager && adminUser && superAdminUser)

    const males = await prisma.athlete.findMany({ where: { gender: 'MALE' }, take: 2 })
    const females = await prisma.athlete.findMany({ where: { gender: 'FEMALE' }, take: 2 })
    assert.ok(males.length === 2 && females.length === 2)

    const createRes = await postRelayTeam(
      new NextRequest('http://localhost/api/relay-teams', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(coord.id, 'MANAGER')}`,
        },
        body: JSON.stringify({ event_number_id: estafetEvent.id, team_name: 'Team Payment Test' }),
      })
    )
    const team = (await createRes.json()).data
    createdTeamIds.push(team.id)

    // Cannot pay while DRAFT (409)
    const draftPayRes = await postRelayTeamPayment(
      new NextRequest(`http://localhost/api/relay-teams/${team.id}/payment`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(coord.id, 'MANAGER')}`,
        },
        body: JSON.stringify({ screenshot_path: 'https://example.com/proof1.png' }),
      }),
      { params: Promise.resolve({ id: team.id }) }
    )
    assert.equal(draftPayRes.status, 409)

    // Add 2P + 2W, submit, and admin approve -> APPROVED_LOCKED
    for (const ath of [...males, ...females]) {
      await prisma.relayTeamMember.create({
        data: {
          relay_team_id: team.id,
          event_number_id: estafetEvent.id,
          athlete_id: ath.id,
          gender_snapshot: ath.gender,
          requested_by_id: coord.id,
          confirmed_by_id: ath.manager_id,
          confirmed_at: new Date(),
          membership_status: 'CONFIRMED',
        },
      })
    }

    const subRes = await postSubmitRelayTeam(
      new NextRequest(`http://localhost/api/relay-teams/${team.id}/submit`, {
        method: 'POST',
        headers: { authorization: `Bearer ${makeToken(coord.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: team.id }) }
    )
    assert.equal(subRes.status, 200)
    assert.equal((await subRes.json()).data.team_status, 'APPROVED_LOCKED')

    // Non-coordinator gets 403
    const otherPayRes = await postRelayTeamPayment(
      new NextRequest(`http://localhost/api/relay-teams/${team.id}/payment`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(otherManager.id, 'MANAGER')}`,
        },
        body: JSON.stringify({ screenshot_path: 'https://example.com/proof1.png' }),
      }),
      { params: Promise.resolve({ id: team.id }) }
    )
    assert.equal(otherPayRes.status, 403)

    // Coordinator submits payment with tampered amount: 1 -> server ignores and sets 250000
    const payRes1 = await postRelayTeamPayment(
      new NextRequest(`http://localhost/api/relay-teams/${team.id}/payment`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(coord.id, 'MANAGER')}`,
        },
        body: JSON.stringify({
          screenshot_path: 'https://example.com/proof1.png',
          amount: 1,
        }),
      }),
      { params: Promise.resolve({ id: team.id }) }
    )
    assert.equal(payRes1.status, 201)
    const payBody1 = (await payRes1.json()).data
    assert.equal(Number(payBody1.payment.amount), 250000)
    assert.equal(payBody1.team.team_status, 'APPROVED_LOCKED')
    assert.equal(payBody1.team.payment_status, 'PENDING_VERIFICATION')

    const getPayRes = await getRelayTeamPayment(
      new NextRequest(`http://localhost/api/relay-teams/${team.id}/payment`, {
        headers: { authorization: `Bearer ${makeToken(coord.id, 'MANAGER')}` },
      }),
      { params: Promise.resolve({ id: team.id }) }
    )
    assert.equal(getPayRes.status, 200)
    assert.equal((await getPayRes.json()).data.official_fee, 250000)

    // Admin lists payments (both dedicated relay-payments and unified /api/payments)
    const adminListRes = await adminGetRelayPayments(
      new NextRequest('http://localhost/api/admin/relay-payments?status=PENDING_VERIFICATION', {
        headers: { authorization: `Bearer ${makeToken(adminUser.id, 'ADMIN')}` },
      })
    )
    assert.equal(adminListRes.status, 200)
    assert.ok(
      (await adminListRes.json()).data.some(
        (p: { id: string }) => p.id === payBody1.payment.id
      )
    )

    const unifiedListRes = await getUnifiedPayments(
      new NextRequest('http://localhost/api/payments?limit=9999&status=PENDING', {
        headers: { authorization: `Bearer ${makeToken(adminUser.id, 'ADMIN')}` },
      })
    )
    assert.equal(unifiedListRes.status, 200)
    const unifiedBody = await unifiedListRes.json()
    assert.ok(
      unifiedBody.data.some(
        (inv: { payment_kind?: string; relay_payment_id?: string }) =>
          inv.payment_kind === 'RELAY' && inv.relay_payment_id === payBody1.payment.id
      ),
      'Expected RelayPayment to appear in unified GET /api/payments for admin verif-payment'
    )

    // Admin rejects payment -> team_status stays APPROVED_LOCKED, payment_status -> REJECTED
    const rejPayRes = await adminVerifyRelayPayment(
      new NextRequest(`http://localhost/api/admin/relay-payments/${payBody1.payment.id}/verify`, {
        method: 'PATCH',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(adminUser.id, 'ADMIN')}`,
        },
        body: JSON.stringify({
          action: 'REJECT',
          rejection_reason: 'Bukti transfer buram',
        }),
      }),
      { params: Promise.resolve({ id: payBody1.payment.id }) }
    )
    assert.equal(rejPayRes.status, 200)
    const rejData = (await rejPayRes.json()).data
    assert.equal(rejData.team.team_status, 'APPROVED_LOCKED')
    assert.equal(rejData.team.payment_status, 'REJECTED')

    // Coordinator re-uploads after REJECTED -> updates same RelayPayment row (no duplicate)
    const reuploadRes = await postRelayTeamPayment(
      new NextRequest(`http://localhost/api/relay-teams/${team.id}/payment`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${makeToken(coord.id, 'MANAGER')}`,
        },
        body: JSON.stringify({ screenshot_path: 'https://example.com/proof2.webp' }),
      }),
      { params: Promise.resolve({ id: team.id }) }
    )
    assert.equal(reuploadRes.status, 201)
    const reuploadPaymentId = (await reuploadRes.json()).data.payment.id
    assert.equal(reuploadPaymentId, payBody1.payment.id)

    const relayPaymentCount = await prisma.relayPayment.count({
      where: { relay_team_id: team.id },
    })
    assert.equal(relayPaymentCount, 1)

    // Concurrent admin verify -> 1 gets 200, 1 gets 409
    const [vA, vB] = await Promise.all([
      adminVerifyRelayPayment(
        new NextRequest(`http://localhost/api/admin/relay-payments/${reuploadPaymentId}/verify`, {
          method: 'PATCH',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${makeToken(adminUser.id, 'ADMIN')}`,
          },
          body: JSON.stringify({ action: 'APPROVE' }),
        }),
        { params: Promise.resolve({ id: reuploadPaymentId }) }
      ),
      adminVerifyRelayPayment(
        new NextRequest(`http://localhost/api/admin/relay-payments/${reuploadPaymentId}/verify`, {
          method: 'PATCH',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${makeToken(superAdminUser.id, 'SUPER_ADMIN')}`,
          },
          body: JSON.stringify({ action: 'APPROVE' }),
        }),
        { params: Promise.resolve({ id: reuploadPaymentId }) }
      ),
    ])
    assert.deepEqual([vA.status, vB.status].sort(), [200, 409])
    const paidData = vA.status === 200 ? (await vA.json()).data : (await vB.json()).data
    assert.equal(paidData.payment.status, 'PAID')
    assert.equal(paidData.team.team_status, 'APPROVED_LOCKED')
    assert.equal(paidData.team.payment_status, 'PAID')

    // Notifications recorded (1 reject + 1 paid on payment)
    const payNotifs = await prisma.notification.count({
      where: { related_entity_id: reuploadPaymentId },
    })
    assert.equal(payNotifs, 2)

    // 538 individual Payments untouched
    const finalIndividualPayments = await prisma.payment.count()
    assert.equal(finalIndividualPayments, initialIndividualPayments)
  })
})
