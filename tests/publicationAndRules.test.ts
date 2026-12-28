import 'dotenv/config'
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { signJwt } from '@/lib/jwt'
import {
  computeDetailedStandings,
  type MedalCategoryInput,
  type MedalResultRow,
} from '@/lib/medalTally'
import {
  GET as getRulesApi,
  PUT as putRulesApi,
} from '@/app/api/superadmin/competition-rules/route'
import { GET as getAuditLogsApi } from '@/app/api/superadmin/audit-logs/route'
import {
  GET as getPublicationsApi,
  POST as createDraftPublicationApi,
} from '@/app/api/superadmin/publications/route'
import { POST as transitionPublicationApi } from '@/app/api/superadmin/publications/[versionId]/transition/route'
import { GET as getPublicPublicationApi } from '@/app/api/public/publications/[slug]/route'
import { sanitizeStandingsForPublic } from '@/lib/publicationService'

function makeRow(
  id: string,
  athId: string,
  name: string,
  inst: string,
  time: string | null,
  flags: { dq?: boolean; dns?: boolean; sp?: boolean } = {}
): MedalResultRow {
  return {
    id,
    heat_id: 'h-q1',
    lane_number: 4,
    relay_team_id: null,
    finish_time: time,
    is_disqualified: Boolean(flags.dq),
    is_dns: Boolean(flags.dns),
    is_sparing: Boolean(flags.sp),
    registration: {
      bib_number: 'B1',
      seed_time: '01:00.00',
      athlete: {
        id: athId,
        full_name: name,
        institution: inst,
        institution_type: 'SMA',
        gender: 'MALE',
        age: 17,
        student_id: 'NIS-001',
      },
    },
    relay_team: null,
  }
}

describe('Work Package 1–5: Competition Rules, Audit Log & Public Snapshot Publication', () => {
  it('1. Dynamic quorum rules (quorum_enabled, min_participants, include_dq_in_quorum) work consistently', () => {
    // 2 valid timed swimmers + 1 DQ + 1 SP + 1 DNS
    // SP and DNS NEVER count toward quorum.
    // With includeDqInQuorum=true -> quorumCount=3; with includeDqInQuorum=false -> quorumCount=2.
    const cat: MedalCategoryInput = {
      id: 'cat-quorum',
      event_number: 201,
      name: '50 Meter Gaya Bebas Putra',
      stroke: 'Gaya Bebas',
      distance_meters: 50,
      gender: 'MALE',
      results: [
        makeRow('r1', 'a1', 'Adi Pratama', 'SMA Negeri 1 Harapan', '00:26.10'),
        makeRow('r2', 'a2', 'Budi Santoso', 'SMA Negeri 2 Harapan', '00:26.80'),
        makeRow('r3', 'a3', 'Candra DQ', 'SMA Negeri 3 Harapan', '00:25.00', { dq: true }),
        makeRow('r4', 'a4', 'Doni SP', 'SMA Negeri 4 Harapan', '00:25.50', { sp: true }),
        makeRow('r5', 'a5', 'Eko DNS', 'SMA Negeri 5 Harapan', null, { dns: true }),
      ],
    }

    // Default (quorum=4, includeDq=true): count=3 < 4 -> 0 medals
    const defaultRes = computeDetailedStandings([cat])
    assert.equal(defaultRes.institutions.length, 0)

    // Min=3, includeDq=true -> count=3 >= 3 -> awards medals (DQ still gets NO medal!)
    const min3WithDq = computeDetailedStandings([cat], {
      quorumEnabled: true,
      minValidParticipants: 3,
      includeDqInQuorum: true,
    })
    assert.equal(min3WithDq.institutions.length, 2)
    assert.equal(min3WithDq.individuals.some((i) => i.athleteId === 'a3'), false)

    // Min=3, includeDq=false -> count=2 < 3 -> 0 medals
    const min3NoDq = computeDetailedStandings([cat], {
      quorumEnabled: true,
      minValidParticipants: 3,
      includeDqInQuorum: false,
    })
    assert.equal(min3NoDq.institutions.length, 0)

    // Quorum disabled -> awards medals regardless of count
    const quorumOff = computeDetailedStandings([cat], {
      quorumEnabled: false,
      minValidParticipants: 10,
      includeDqInQuorum: false,
    })
    assert.equal(quorumOff.institutions.length, 2)
    assert.equal(quorumOff.individuals[0].name, 'Adi Pratama')
    assert.equal(quorumOff.individuals[0].emas, 1)

    // Public sanitization strips raw athleteId & categoryId UUIDs
    const sanitized = sanitizeStandingsForPublic(quorumOff)
    assert.equal(sanitized.individuals[0].athleteId, 'ath-1')
    assert.equal(sanitized.individuals[0].achievements[0].categoryId, 'ev-1')
  })

  it('2. SUPER_ADMIN authorization strictly blocks unauthenticated, ADMIN, MANAGER, and REFEREE', async () => {
    const adminToken = signJwt({ id: crypto.randomUUID(), role: 'ADMIN', username: 'adm' })
    const mgrToken = signJwt({ id: crypto.randomUUID(), role: 'MANAGER', username: 'mgr' })
    const refToken = signJwt({ id: crypto.randomUUID(), role: 'REFEREE', username: 'ref' })

    const unauth = await getRulesApi(new NextRequest('http://localhost/api/superadmin/competition-rules'))
    assert.equal(unauth.status, 401)

    for (const token of [adminToken, mgrToken, refToken]) {
      const headers = { cookie: `auth_token=${token}` }
      assert.equal(
        (await getRulesApi(new NextRequest('http://localhost/api/superadmin/competition-rules', { headers }))).status,
        403
      )
      assert.equal(
        (await getAuditLogsApi(new NextRequest('http://localhost/api/superadmin/audit-logs', { headers }))).status,
        403
      )
      assert.equal(
        (await getPublicationsApi(new NextRequest('http://localhost/api/superadmin/publications', { headers }))).status,
        403
      )
    }
  })

  it('3. Full SUPER_ADMIN rules update (with audit log) & immutable PublicationSnapshot v1 -> v2 versioning lifecycle', async () => {
    const superAdminId = crypto.randomUUID()
    const saToken = signJwt({ id: superAdminId, role: 'SUPER_ADMIN', username: 'sa_test' })
    const authHeaders = {
      cookie: `auth_token=${saToken}`,
      'content-type': 'application/json',
    }
    const testSlug = `test-pub-${Date.now()}`
    const originalConfig = await prisma.eventConfig.findFirst()
    const createdAuditIds: string[] = []

    try {
      // A. Update competition rules as SUPER_ADMIN and verify audit log written
      const putRes = await putRulesApi(
        new NextRequest('http://localhost/api/superadmin/competition-rules', {
          method: 'PUT',
          headers: authHeaders,
          body: JSON.stringify({
            quorum_enabled: true,
            quorum_min_participants: 3,
            include_dq_in_quorum: false,
            reason: 'Synthetic test rule update',
          }),
        })
      )
      assert.equal(putRes.status, 200)
      const putBody = await putRes.json()
      assert.equal(putBody.data.quorum_min_participants, 3)
      assert.equal(putBody.data.include_dq_in_quorum, false)

      const auditRes = await getAuditLogsApi(
        new NextRequest('http://localhost/api/superadmin/audit-logs?action_type=COMPETITION_RULES_UPDATED', {
          headers: authHeaders,
        })
      )
      assert.equal(auditRes.status, 200)
      const auditBody = await auditRes.json()
      const matchingLog = auditBody.data.find(
        (l: { actor_id: string; reason: string }) =>
          l.actor_id === superAdminId && l.reason === 'Synthetic test rule update'
      )
      assert.ok(matchingLog)
      createdAuditIds.push(matchingLog.id)

      // B. Create Draft v1 -> public endpoint must return 404 (no draft leakage)
      const draftV1Res = await createDraftPublicationApi(
        new NextRequest('http://localhost/api/superadmin/publications', {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({ slug: testSlug, title: 'Test Book 2026', release_notes: 'Rilis V1' }),
        })
      )
      assert.equal(draftV1Res.status, 201)
      const v1 = (await draftV1Res.json()).data
      assert.equal(v1.status, 'DRAFT')
      assert.equal(v1.version_number, 1)

      const pubWhileDraft = await getPublicPublicationApi(
        new NextRequest(`http://localhost/api/public/publications/${testSlug}`),
        { params: Promise.resolve({ slug: testSlug }) }
      )
      assert.equal(pubWhileDraft.status, 404)

      // C. Cannot skip IN_REVIEW -> direct publish rejected with 409
      const directPub = await transitionPublicationApi(
        new NextRequest(`http://localhost/api/superadmin/publications/${v1.id}/transition`, {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({ action: 'APPROVE_PUBLISH' }),
        }),
        { params: Promise.resolve({ versionId: v1.id }) }
      )
      assert.equal(directPub.status, 409)

      // D. SUBMIT_REVIEW -> still 404 on public API
      const reviewV1 = await transitionPublicationApi(
        new NextRequest(`http://localhost/api/superadmin/publications/${v1.id}/transition`, {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({ action: 'SUBMIT_REVIEW' }),
        }),
        { params: Promise.resolve({ versionId: v1.id }) }
      )
      assert.equal(reviewV1.status, 200)

      const pubWhileReview = await getPublicPublicationApi(
        new NextRequest(`http://localhost/api/public/publications/${testSlug}`),
        { params: Promise.resolve({ slug: testSlug }) }
      )
      assert.equal(pubWhileReview.status, 404)

      // E. APPROVE_PUBLISH v1 -> public API returns 200 with verified checksum & rules snapshot
      const pubV1 = await transitionPublicationApi(
        new NextRequest(`http://localhost/api/superadmin/publications/${v1.id}/transition`, {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({ action: 'APPROVE_PUBLISH' }),
        }),
        { params: Promise.resolve({ versionId: v1.id }) }
      )
      assert.equal(pubV1.status, 200)

      const publicV1Res = await getPublicPublicationApi(
        new NextRequest(`http://localhost/api/public/publications/${testSlug}`),
        { params: Promise.resolve({ slug: testSlug }) }
      )
      assert.equal(publicV1Res.status, 200)
      const publicV1Body = await publicV1Res.json()
      assert.equal(publicV1Body.data.version.version_number, 1)
      assert.equal(publicV1Body.data.version.status, 'PUBLISHED')
      assert.equal(publicV1Body.data.integrity.checksum_verified, true)
      assert.equal(publicV1Body.data.rules_snapshot.quorum_min_participants, 3)

      // F. Mutating operational rules later does NOT alter already-published v1 snapshot
      await putRulesApi(
        new NextRequest('http://localhost/api/superadmin/competition-rules', {
          method: 'PUT',
          headers: authHeaders,
          body: JSON.stringify({
            quorum_enabled: false,
            quorum_min_participants: 4,
            include_dq_in_quorum: true,
            reason: 'Synthetic rule change after v1 publish',
          }),
        })
      )

      const v1StillImmutable = await getPublicPublicationApi(
        new NextRequest(`http://localhost/api/public/publications/${testSlug}`),
        { params: Promise.resolve({ slug: testSlug }) }
      )
      const v1ImmBody = await v1StillImmutable.json()
      assert.equal(v1ImmBody.data.rules_snapshot.quorum_enabled, true)
      assert.equal(v1ImmBody.data.rules_snapshot.quorum_min_participants, 3)

      // G. Create & publish v2 -> v1 automatically becomes SUPERSEDED, v2 becomes sole PUBLISHED
      const draftV2 = (
        await (
          await createDraftPublicationApi(
            new NextRequest('http://localhost/api/superadmin/publications', {
              method: 'POST',
              headers: authHeaders,
              body: JSON.stringify({ slug: testSlug, release_notes: 'Revisi V2' }),
            })
          )
        ).json()
      ).data
      assert.equal(draftV2.version_number, 2)

      await transitionPublicationApi(
        new NextRequest(`http://localhost/api/superadmin/publications/${draftV2.id}/transition`, {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({ action: 'SUBMIT_REVIEW' }),
        }),
        { params: Promise.resolve({ versionId: draftV2.id }) }
      )
      await transitionPublicationApi(
        new NextRequest(`http://localhost/api/superadmin/publications/${draftV2.id}/transition`, {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({ action: 'APPROVE_PUBLISH' }),
        }),
        { params: Promise.resolve({ versionId: draftV2.id }) }
      )

      // Default public slug now returns v2 (quorum_enabled: false)
      const latestPublic = await (
        await getPublicPublicationApi(
          new NextRequest(`http://localhost/api/public/publications/${testSlug}`),
          { params: Promise.resolve({ slug: testSlug }) }
        )
      ).json()
      assert.equal(latestPublic.data.version.version_number, 2)
      assert.equal(latestPublic.data.version.status, 'PUBLISHED')
      assert.equal(latestPublic.data.rules_snapshot.quorum_enabled, false)

      // Archived v1 still accessible with status SUPERSEDED and original rules (min=3)
      const archivedV1 = await (
        await getPublicPublicationApi(
          new NextRequest(`http://localhost/api/public/publications/${testSlug}?version=1`),
          { params: Promise.resolve({ slug: testSlug }) }
        )
      ).json()
      assert.equal(archivedV1.data.version.version_number, 1)
      assert.equal(archivedV1.data.version.status, 'SUPERSEDED')
      assert.equal(archivedV1.data.rules_snapshot.quorum_min_participants, 3)

      // Attempting to mutate PUBLISHED/SUPERSEDED version returns 409 IMMUTABLE
      const mutatePublished = await transitionPublicationApi(
        new NextRequest(`http://localhost/api/superadmin/publications/${draftV2.id}/transition`, {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({ action: 'REQUEST_CHANGES' }),
        }),
        { params: Promise.resolve({ versionId: draftV2.id }) }
      )
      assert.equal(mutatePublished.status, 409)
    } finally {
      // Clean up synthetic test publication & restore original EventConfig rules
      const pub = await prisma.publication.findUnique({ where: { public_slug: testSlug } })
      if (pub) {
        const versions = await prisma.publicationVersion.findMany({
          where: { publication_id: pub.id },
          select: { id: true },
        })
        const vIds = versions.map((v) => v.id)
        if (vIds.length > 0) {
          await prisma.publicationApproval.deleteMany({ where: { publication_version_id: { in: vIds } } })
          await prisma.publicationArtifact.deleteMany({ where: { publication_version_id: { in: vIds } } })
          await prisma.publicationSnapshot.deleteMany({ where: { publication_version_id: { in: vIds } } })
          await prisma.publicationVersion.deleteMany({ where: { id: { in: vIds } } })
        }
        await prisma.publication.delete({ where: { id: pub.id } })
      }
      await prisma.resultAuditLog.deleteMany({ where: { actor_id: superAdminId } })
      if (originalConfig) {
        await prisma.eventConfig.update({
          where: { id: originalConfig.id },
          data: {
            quorum_enabled: originalConfig.quorum_enabled,
            quorum_min_participants: originalConfig.quorum_min_participants,
            include_dq_in_quorum: originalConfig.include_dq_in_quorum,
            rules_updated_by: originalConfig.rules_updated_by,
            rules_updated_at: originalConfig.rules_updated_at,
          },
        })
      }
      void createdAuditIds
    }
  })
})
