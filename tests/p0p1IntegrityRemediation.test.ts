import 'dotenv/config'
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import jwt from 'jsonwebtoken'
import { NextRequest } from 'next/server'
import { prisma } from '../lib/prisma'
import { getJwtSecret } from '../lib/jwt'
import { PATCH as curateCategory } from '../app/api/admin/hasil-acara/category/[id]/curate/route'
import { GET as getResultsLegacy, POST as postResultsLegacy } from '../app/api/results/route'
import { GET as getHeatById, PATCH as patchHeatById } from '../app/api/heats/[id]/route'
import { GET as getEventBook } from '../app/api/event-book/route'
import { POST as generateBukuAcara } from '../app/api/admin/buku-acara/generate/route'
import { computeDetailedStandings, type MedalCategoryInput } from '../lib/medalTally'
import { buildStandingsExcelRows } from '../lib/excelStandings'
import { buildPdfIntegritySummary } from '../lib/pdfStandings'
import { computeSha256, type PublicSnapshotPayload } from '../lib/publicationService'
import { invalidateStandingsCache } from '../lib/standingsService'

function signToken(id: string, role: string): string {
  return jwt.sign({ id, role }, getJwtSecret(), { expiresIn: '1h' })
}

function makeReq(
  url: string,
  options?: { method?: string; token?: string; body?: unknown }
): NextRequest {
  const headers: Record<string, string> = {}
  if (options?.token) headers.authorization = `Bearer ${options.token}`
  if (options?.body !== undefined) headers['content-type'] = 'application/json'
  return new NextRequest(url, {
    method: options?.method ?? 'GET',
    headers,
    ...(options?.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  })
}

describe('P0 + P1 System Integrity Remediation — Full Regression Suite (Synthetic)', () => {
  it('1. WP-A & WP-D Static Guards: ConfirmDialog handles rejections safely & Admin Excel uses server standings only', () => {
    const root = process.cwd()
    const confirmSrc = fs.readFileSync(
      path.join(root, 'components/ui/overlays/ConfirmDialog.tsx'),
      'utf8'
    )
    assert.ok(confirmSrc.includes('catch'), 'ConfirmDialog must catch async onConfirm errors to prevent Runtime Error overlay')
    assert.ok(confirmSrc.includes('outcome !== false'), 'ConfirmDialog must stay open when onConfirm returns false')

    const adminHasilSrc = fs.readFileSync(
      path.join(root, 'app/admin/hasil-acara/page.tsx'),
      'utf8'
    )
    assert.ok(adminHasilSrc.includes('buildStandingsExcelRows'), 'Admin Excel export must delegate to shared server-standings builder')
    assert.ok(!adminHasilSrc.includes('const athletesStats'), 'Duplicate client-side medal aggregation must be removed')
    assert.ok(adminHasilSrc.includes('allHeatsFinished'), 'Approval/finalization buttons must be gated by allHeatsFinished')

    const eventConfigSrc = fs.readFileSync(
      path.join(root, 'app/api/event-config/route.ts'),
      'utf8'
    )
    assert.ok(!eventConfigSrc.includes("new Date('2024-01-01')"), 'Hardcoded 2024-01-01 registration_close hack must be removed')
  })

  it('2. WP-D Quorum Consistency: Excel export matches computeDetailedStandings, PublicationSnapshot, and PDF checksum', () => {
    const makeIndRow = (id: string, name: string, inst: string, time: string) => ({
      id,
      heat_id: 'h-q1',
      lane_number: 1,
      relay_team_id: null,
      finish_time: time,
      is_disqualified: false,
      is_sparing: false,
      is_dns: false,
      registration: {
        bib_number: id,
        seed_time: time,
        athlete: {
          id: `ath-${id}`,
          full_name: name,
          student_id: `SID-${id}`,
          institution: inst,
          institution_type: 'SMA',
          age: 17,
          gender: 'MALE',
        },
      },
    })

    // Only 3 valid participants (< default quorum 4)
    const categories: MedalCategoryInput[] = [
      {
        id: 'cat-quorum-test',
        event_number: 101,
        name: '50m Gaya Bebas Putra',
        stroke: 'Gaya Bebas',
        distance_meters: 50,
        gender: 'MALE',
        results: [
          makeIndRow('r1', 'Atlet Satu', 'SMA QUORUM A', '00:26.10'),
          makeIndRow('r2', 'Atlet Dua', 'SMA QUORUM B', '00:27.20'),
          makeIndRow('r3', 'Atlet Tiga', 'SMA QUORUM C', '00:28.30'),
        ],
      },
    ]

    // Quorum ON (min 4): 0 medals in standings AND 0 medals in Excel
    const standingsQuorumOn = computeDetailedStandings(categories, {
      quorumEnabled: true,
      minValidParticipants: 4,
      includeDqInQuorum: true,
    })
    assert.equal(standingsQuorumOn.institutions.length, 0)
    const excelQuorumOn = buildStandingsExcelRows(standingsQuorumOn, {
      rules: { quorum_enabled: true, quorum_min_participants: 4, include_dq_in_quorum: true },
      generatedAt: '2026-12-27T16:00:00.000Z',
    })
    assert.equal(
      excelQuorumOn.some((row) => row.includes('SMA QUORUM A')),
      false,
      'Excel must not award medals when quorum is not met'
    )

    // Quorum OFF: exact medals in standings AND Excel AND PDF integrity header
    const standingsQuorumOff = computeDetailedStandings(categories, {
      quorumEnabled: false,
      minValidParticipants: 4,
      includeDqInQuorum: true,
    })
    assert.equal(standingsQuorumOff.institutions.length, 3)
    const excelQuorumOff = buildStandingsExcelRows(standingsQuorumOff, {
      rules: { quorum_enabled: false, quorum_min_participants: 4, include_dq_in_quorum: true },
    })
    assert.equal(
      excelQuorumOff.some((row) => row.includes('SMA QUORUM A') && row[2] === 1),
      true,
      'Excel must reflect exact Gold medal from server standings when quorum is disabled'
    )

    const mockSnapshot: PublicSnapshotPayload = {
      schemaVersion: 1,
      eventName: 'GSC 2026 Synth',
      eventLocation: 'Yogyakarta',
      generatedAt: '2026-12-27T16:00:00.000Z',
      finalizedCategoriesCount: 1,
      rules: { quorum_enabled: false, quorum_min_participants: 4, include_dq_in_quorum: true },
      standings: standingsQuorumOff,
      events: [],
    }
    const sha = computeSha256(mockSnapshot)
    const pdfLines = buildPdfIntegritySummary(mockSnapshot, 'PUB-GSC2026-V1', { payloadSha256: sha })
    assert.ok(pdfLines.some((l) => l.includes('PUB-GSC2026-V1')))
    assert.ok(pdfLines.some((l) => l.includes(sha)))
  })

  it('3. WP-A, WP-B, WP-C Full DB Integration: Sibling curation/finalization, Legacy API RBAC/PII/Audit/RelaySync, and Buku Acara Regeneration Protection', async () => {
    const suffix = `p0p1_${Date.now()}`
    const created = {
      userIds: [] as string[],
      eventNumberId: '',
      categoryIds: [] as string[],
      athleteIds: [] as string[],
      regIds: [] as string[],
      heatIds: [] as string[],
    }

    try {
      const [adminUser, superAdminUser, refAssigned, refOther, managerUser] = await Promise.all([
        prisma.user.create({
          data: { name: `Admin ${suffix}`, email: `adm_${suffix}@synth.test`, password_hash: 'h', role: 'ADMIN' },
        }),
        prisma.user.create({
          data: { name: `Super ${suffix}`, email: `sa_${suffix}@synth.test`, password_hash: 'h', role: 'SUPER_ADMIN' },
        }),
        prisma.user.create({
          data: { name: `RefA ${suffix}`, email: `refa_secret_${suffix}@synth.test`, password_hash: 'h', role: 'REFEREE' },
        }),
        prisma.user.create({
          data: { name: `RefB ${suffix}`, email: `refb_secret_${suffix}@synth.test`, password_hash: 'h', role: 'REFEREE' },
        }),
        prisma.user.create({
          data: { name: `Mgr ${suffix}`, email: `mgr_${suffix}@synth.test`, password_hash: 'h', role: 'MANAGER' },
        }),
      ])
      created.userIds.push(adminUser.id, superAdminUser.id, refAssigned.id, refOther.id, managerUser.id)

      const adminToken = signToken(adminUser.id, 'ADMIN')
      const refAssignedToken = signToken(refAssigned.id, 'REFEREE')
      const refOtherToken = signToken(refOther.id, 'REFEREE')
      const managerToken = signToken(managerUser.id, 'MANAGER')

      // Create synthetic master event number + 2 sibling categories (SMA with 0 heats, PT with 2 heats)
      const masterEv = await prisma.eventNumber.create({
        data: {
          event_number: 9000 + (Date.now() % 900),
          name: `4 x 50 M Gaya Bebas Estafet Synth ${suffix}`,
          stroke: '4 x 50 M Gaya Bebas Estafet',
          distance_meters: 50,
          gender: 'MIXED',
        },
      })
      created.eventNumberId = masterEv.id

      const catSma = await prisma.swimmingCategory.create({
        data: {
          event_number_id: masterEv.id,
          name: `4 x 50 M Gaya Bebas Estafet Synth ${suffix} (SMA)`,
          stroke: '4 x 50 M Gaya Bebas Estafet',
          distance_meters: 50,
          gender: 'MIXED',
          registration_fee: 100000,
        },
      })
      const catPt = await prisma.swimmingCategory.create({
        data: {
          event_number_id: masterEv.id,
          name: `4 x 50 M Gaya Bebas Estafet Synth ${suffix} (PERGURUAN TINGGI)`,
          stroke: '4 x 50 M Gaya Bebas Estafet',
          distance_meters: 50,
          gender: 'MIXED',
          registration_fee: 100000,
        },
      })
      created.categoryIds.push(catSma.id, catPt.id)

      // Place ALL heats on catPt (so catSma has 0 heats — exact sibling mismatch scenario!)
      const heat1 = await prisma.raceHeat.create({
        data: {
          category_id: catPt.id,
          heat_number: 1,
          status: 'ON_GOING',
          assigned_referee_id: refAssigned.id,
        },
      })
      const heat2 = await prisma.raceHeat.create({
        data: {
          category_id: catPt.id,
          heat_number: 2,
          status: 'FINISHED',
          assigned_referee_id: refAssigned.id,
        },
      })
      created.heatIds.push(heat1.id, heat2.id)

      // Create 4 legacy swimmers in Heat 1 Lane 4 (same relay team)
      for (let i = 0; i < 4; i++) {
        const ath = await prisma.athlete.create({
          data: {
            manager_id: managerUser.id,
            full_name: `Relay Swimmer ${i} ${suffix}`,
            student_id: `RSID-${suffix}-${i}`,
            institution: `SMA SYNTH ${suffix}`,
            institution_type: 'SMA',
            institution_address: 'Jl. Test',
            city: 'Yogyakarta',
            province: 'DI Yogyakarta',
            postal_code: '55281',
            age: 17,
            gender: i < 2 ? 'MALE' : 'FEMALE',
          },
        })
        created.athleteIds.push(ath.id)

        const reg = await prisma.registration.create({
          data: {
            manager_id: managerUser.id,
            athlete_id: ath.id,
            category_id: catSma.id,
            seed_time: '02:35.00',
            fee_amount: 25000,
            status: 'APPROVED',
            participation_type: 'OFFICIAL',
          },
        })
        created.regIds.push(reg.id)

        await prisma.raceResult.create({
          data: {
            heat_id: heat1.id,
            registration_id: reg.id,
            lane_number: 4,
            finish_time: null,
          },
        })
      }

      // ── WP-B: Legacy API Security & PII Checks ──
      // 1) Unauthenticated -> 401
      assert.equal((await getResultsLegacy(makeReq(`http://localhost/api/results?heat_id=${heat1.id}`))).status, 401)
      assert.equal((await getHeatById(makeReq(`http://localhost/api/heats/${heat1.id}`), { params: Promise.resolve({ id: heat1.id }) })).status, 401)
      assert.equal((await getEventBook(makeReq('http://localhost/api/event-book'))).status, 401)

      // 2) MANAGER blocked from operational raw results and heats -> 403
      assert.equal((await getResultsLegacy(makeReq(`http://localhost/api/results?heat_id=${heat1.id}`, { token: managerToken }))).status, 403)
      assert.equal((await getHeatById(makeReq(`http://localhost/api/heats/${heat1.id}`, { token: managerToken }), { params: Promise.resolve({ id: heat1.id }) })).status, 403)

      // 3) Unassigned REFEREE blocked -> 403
      assert.equal((await getHeatById(makeReq(`http://localhost/api/heats/${heat1.id}`, { token: refOtherToken }), { params: Promise.resolve({ id: heat1.id }) })).status, 403)

      // 4) Authorized ADMIN gets heat WITHOUT referee email PII
      const heatOkRes = await getHeatById(
        makeReq(`http://localhost/api/heats/${heat1.id}`, { token: adminToken }),
        { params: Promise.resolve({ id: heat1.id }) }
      )
      assert.equal(heatOkRes.status, 200)
      const heatBody = await heatOkRes.json()
      assert.equal(heatBody.data.assigned_referee.email, undefined, 'Referee email PII must never be exposed')
      assert.equal(heatBody.data.assigned_referee.name, `RefA ${suffix}`)

      // 5) POST /api/results rejects invalid time format (01:75.00 -> 400)
      const badTimeRes = await postResultsLegacy(
        makeReq('http://localhost/api/results', {
          method: 'POST',
          token: refAssignedToken,
          body: {
            heat_id: heat1.id,
            registration_id: created.regIds[0],
            lane_number: 4,
            finish_time: '01:75.00',
          },
        })
      )
      assert.equal(badTimeRes.status, 400)

      // 6) POST /api/results on valid legacy estafet lane atomically syncs all 4 rows + writes ResultAuditLog
      const goodPostRes = await postResultsLegacy(
        makeReq('http://localhost/api/results', {
          method: 'POST',
          token: refAssignedToken,
          body: {
            heat_id: heat1.id,
            registration_id: created.regIds[0],
            lane_number: 4,
            finish_time: '02:31.45',
          },
        })
      )
      assert.equal(goodPostRes.status, 201)

      const syncedLaneRows = await prisma.raceResult.findMany({ where: { heat_id: heat1.id, lane_number: 4 } })
      assert.equal(syncedLaneRows.length, 4)
      assert.ok(syncedLaneRows.every((r) => r.finish_time === '02:31.45'), 'All 4 legacy relay rows must sync atomically')

      const postAuditLogs = await prisma.resultAuditLog.findMany({ where: { category_id: catPt.id } })
      assert.ok(postAuditLogs.length >= 1, 'POST /api/results must record ResultAuditLog')

      // ── WP-A: Sibling Category Curation & Finalization ──
      // 7) Calling CURATE on catSma (0 heats) while catPt still has 1 ON_GOING heat -> 400 (1/2 finished)
      const prematureCurate = await curateCategory(
        makeReq(`http://localhost/api/admin/hasil-acara/category/${catSma.id}/curate`, {
          method: 'PATCH',
          token: adminToken,
          body: { action: 'CURATE' },
        }),
        { params: Promise.resolve({ id: catSma.id }) }
      )
      assert.equal(prematureCurate.status, 400)
      const prematureJson = await prematureCurate.json()
      assert.equal(prematureJson.finished_heats, 1)
      assert.equal(prematureJson.total_heats, 2)

      // 8) Finish heat1 via PATCH /api/heats/[id] (tests fixed ON_GOING/FINISHED enum + audit log)
      const finishPatch = await patchHeatById(
        makeReq(`http://localhost/api/heats/${heat1.id}`, {
          method: 'PATCH',
          token: refAssignedToken,
          body: { status: 'FINISHED' },
        }),
        { params: Promise.resolve({ id: heat1.id }) }
      )
      assert.equal(finishPatch.status, 200)

      // 9) Now FINALIZE via catSma.id (the sibling with 0 heats!) -> 200 & syncs EventBook to BOTH catSma and catPt!
      const finalizeRes = await curateCategory(
        makeReq(`http://localhost/api/admin/hasil-acara/category/${catSma.id}/curate`, {
          method: 'PATCH',
          token: adminToken,
          body: { action: 'FINALIZE', reason: 'Semua heat estafet selesai' },
        }),
        { params: Promise.resolve({ id: catSma.id }) }
      )
      assert.equal(finalizeRes.status, 200)
      const finalizeJson = await finalizeRes.json()
      assert.equal(finalizeJson.synced_categories_count, 2)

      const syncedBooks = await prisma.eventBook.findMany({
        where: { category_id: { in: [catSma.id, catPt.id] }, type: 'RESULT_BOOK' },
      })
      assert.equal(syncedBooks.length, 2)
      assert.ok(syncedBooks.every((b) => b.is_curated && b.is_final), 'Both sibling EventBooks must be FINAL')

      // ── WP-B: Reject mutations after FINAL ──
      // 10) POST /api/results on FINAL category -> 409 Conflict (even for ADMIN!)
      const mutateFinalRes = await postResultsLegacy(
        makeReq('http://localhost/api/results', {
          method: 'POST',
          token: adminToken,
          body: {
            heat_id: heat1.id,
            registration_id: created.regIds[0],
            lane_number: 4,
            finish_time: '02:20.00',
          },
        })
      )
      assert.equal(mutateFinalRes.status, 409)

      // ── WP-C: Protect Buku Acara Regeneration against FINAL / FINISHED results ──
      // 11) POST /api/admin/buku-acara/generate targeting catSma (or catPt) -> 409 Conflict & heats/results preserved!
      const regenFinalRes = await generateBukuAcara(
        makeReq('http://localhost/api/admin/buku-acara/generate', {
          method: 'POST',
          token: adminToken,
          body: { categoryId: catSma.id },
        })
      )
      assert.equal(regenFinalRes.status, 409)

      // Verify heats and timed results were NOT deleted!
      const heatsAfterAttempt = await prisma.raceHeat.count({ where: { category_id: { in: [catSma.id, catPt.id] } } })
      const timedAfterAttempt = await prisma.raceResult.count({
        where: { heat_id: heat1.id, finish_time: '02:31.45' },
      })
      assert.equal(heatsAfterAttempt, 2, 'Protected heats must remain untouched')
      assert.equal(timedAfterAttempt, 4, 'Protected timed results must remain untouched')
    } finally {
      if (created.categoryIds.length > 0) {
        await prisma.resultAuditLog.deleteMany({ where: { category_id: { in: created.categoryIds } } }).catch(() => {})
        await prisma.eventBook.deleteMany({ where: { category_id: { in: created.categoryIds } } }).catch(() => {})
      }
      if (created.heatIds.length > 0) {
        await prisma.raceResult.deleteMany({ where: { heat_id: { in: created.heatIds } } }).catch(() => {})
        await prisma.raceHeat.deleteMany({ where: { id: { in: created.heatIds } } }).catch(() => {})
      }
      if (created.regIds.length > 0) {
        await prisma.registration.deleteMany({ where: { id: { in: created.regIds } } }).catch(() => {})
      }
      if (created.athleteIds.length > 0) {
        await prisma.athlete.deleteMany({ where: { id: { in: created.athleteIds } } }).catch(() => {})
      }
      if (created.categoryIds.length > 0) {
        await prisma.swimmingCategory.deleteMany({ where: { id: { in: created.categoryIds } } }).catch(() => {})
      }
      if (created.eventNumberId) {
        await prisma.eventNumber.deleteMany({ where: { id: created.eventNumberId } }).catch(() => {})
      }
      if (created.userIds.length > 0) {
        await prisma.user.deleteMany({ where: { id: { in: created.userIds } } }).catch(() => {})
      }
      invalidateStandingsCache()
    }
  })
})
