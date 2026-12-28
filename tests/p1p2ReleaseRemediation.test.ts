import 'dotenv/config'
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import jwt from 'jsonwebtoken'
import { NextRequest } from 'next/server'
import {
  prisma,
  isPrismaClientCompatible,
  resolvePrismaClient,
} from '../lib/prisma'
import { getJwtSecret } from '../lib/jwt'
import middleware from '../proxy'
import { POST as approveHeat } from '../app/api/admin/hasil-acara/heat/[id]/approve/route'
import { PATCH as reviseResult } from '../app/api/admin/hasil-acara/result/[id]/route'
import { PATCH as curateCategory } from '../app/api/admin/hasil-acara/category/[id]/curate/route'
import { GET as getCategories, POST as postCategory } from '../app/api/categories/route'
import {
  GET as getCategoryById,
  PUT as putCategoryById,
  DELETE as deleteCategoryById,
} from '../app/api/categories/[id]/route'
import { GET as getHeatsLegacy, POST as postHeatLegacy } from '../app/api/heats/route'
import { POST as postResultsLegacy } from '../app/api/results/route'
import { getOperationalStandings, invalidateStandingsCache } from '../lib/standingsService'

function signToken(id: string, role: string): string {
  return jwt.sign({ id, role }, getJwtSecret(), { expiresIn: '1h' })
}

function makeReq(
  url: string,
  options?: { method?: string; token?: string; body?: unknown; cookies?: Record<string, string> }
): NextRequest {
  const headers: Record<string, string> = {}
  if (options?.token) headers.authorization = `Bearer ${options.token}`
  if (options?.body !== undefined) headers['content-type'] = 'application/json'
  if (options?.cookies) {
    headers.cookie = Object.entries(options.cookies)
      .map(([k, v]) => `${k}=${v}`)
      .join('; ')
  }
  return new NextRequest(url, {
    method: options?.method ?? 'GET',
    headers,
    ...(options?.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  })
}

describe('P1 + P2 Release Remediation — Infrastructure, Integrity, Audit & RBAC Suite', () => {
  it('1. P1-2 Backup failure & SHA-256 mismatch detection', () => {
    const root = process.cwd()

    // A) Backup against non-existent container must fail non-zero and never claim success
    const badBackup = spawnSync('bash', [path.join(root, 'scripts/backup.sh')], {
      cwd: root,
      env: { ...process.env, CONTAINER_NAME: 'nonexistent_gsc_pg_container_xyz' },
      encoding: 'utf8',
    })
    assert.notEqual(badBackup.status, 0, 'backup.sh must fail when container does not exist')
    assert.ok(
      badBackup.stderr.includes('is not running'),
      `Expected clear container error message, got: ${badBackup.stderr}`
    )

    // B) Restore verification must fail immediately on SHA-256 mismatch before touching DB
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gsc-checksum-test-'))
    try {
      const fakeBackup = path.join(tmpDir, 'fake_backup.sql.gz')
      const fakeSha = path.join(tmpDir, 'fake_backup.sql.gz.sha256')
      fs.writeFileSync(fakeBackup, 'not-a-valid-backup-bytes')
      fs.writeFileSync(
        fakeSha,
        '0000000000000000000000000000000000000000000000000000000000000000  fake_backup.sql.gz\n'
      )

      const badRestore = spawnSync(
        'bash',
        [path.join(root, 'scripts/restore-verify.sh'), fakeBackup, fakeSha],
        { cwd: root, encoding: 'utf8' }
      )
      assert.notEqual(badRestore.status, 0, 'restore-verify.sh must reject tampered SHA-256 checksum')
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true })
    }
  })

  it('2. P1-3 Prisma singleton detects stale hot-reload client and reuses single pg.Pool', () => {
    // Real client passes compatibility check
    assert.equal(isPrismaClientCompatible(prisma), true)

    // Stale client missing newly generated delegates fails compatibility check
    let disconnected = false
    const staleMock = {
      user: {},
      athlete: {},
      eventBook: {},
      $disconnect: async () => {
        disconnected = true
      },
    }
    assert.equal(isPrismaClientCompatible(staleMock), false)

    const originalClient = globalThis.prismaGlobal
    const originalPool = globalThis.prismaPoolGlobal
    try {
      // Simulate stale cached singleton in dev HMR
      globalThis.prismaGlobal = staleMock as unknown as typeof prisma
      const refreshed = resolvePrismaClient()
      assert.equal(isPrismaClientCompatible(refreshed), true)
      assert.equal(disconnected, true, 'Stale cached PrismaClient must be disconnected on swap')
      assert.equal(
        globalThis.prismaPoolGlobal,
        originalPool,
        'Hot-reload swap must reuse the single pg.Pool without leaking connections'
      )
    } finally {
      // Restore original client so other tests continue cleanly
      if (globalThis.prismaGlobal && globalThis.prismaGlobal !== originalClient) {
        void globalThis.prismaGlobal.$disconnect().catch(() => {})
      }
      globalThis.prismaGlobal = originalClient
    }
  })

  it('3. P2-3 Proxy RBAC allows SUPER_ADMIN on /admin/* without expanding other roles', () => {
    const checkRedirect = (pathname: string, role: string) => {
      const req = makeReq(`http://localhost${pathname}`, {
        cookies: { auth_token: 'dummy', role },
      })
      const res = middleware(req)
      return res.headers.get('location')
    }

    // SUPER_ADMIN allowed on /superadmin and /admin, blocked on /wasit and /dashboard
    assert.equal(checkRedirect('/superadmin/pengaturan-kompetisi', 'SUPER_ADMIN'), null)
    assert.equal(checkRedirect('/admin/hasil-acara', 'SUPER_ADMIN'), null)
    assert.ok(checkRedirect('/wasit/input-data', 'SUPER_ADMIN')?.endsWith('/login'))

    // ADMIN allowed on /admin, blocked on /superadmin
    assert.equal(checkRedirect('/admin/hasil-acara', 'ADMIN'), null)
    assert.ok(checkRedirect('/superadmin/pengaturan-kompetisi', 'ADMIN')?.endsWith('/login'))

    // MANAGER and REFEREE strictly isolated
    assert.ok(checkRedirect('/admin/hasil-acara', 'MANAGER')?.endsWith('/login'))
    assert.ok(checkRedirect('/superadmin/pengaturan-kompetisi', 'MANAGER')?.endsWith('/login'))
    assert.ok(checkRedirect('/admin/hasil-acara', 'REFEREE')?.endsWith('/login'))
    assert.equal(checkRedirect('/wasit/input-data', 'REFEREE'), null)
  })

  it('4. P2-1, P2-2, P2-3 DB Integration: Heat approval audit (idempotent), FINAL lock + REVERT with reason, cache invalidation, and Legacy RBAC', async () => {
    const suffix = `p1p2_${Date.now()}`
    const created = {
      userIds: [] as string[],
      eventNumberId: '',
      categoryIds: [] as string[],
      extraCategoryId: '',
      athleteIds: [] as string[],
      regIds: [] as string[],
      heatIds: [] as string[],
    }

    try {
      const [superAdmin, adminUser, refereeUser, managerUser] = await Promise.all([
        prisma.user.create({
          data: { name: `SA ${suffix}`, email: `sa_${suffix}@synth.test`, password_hash: 'h', role: 'SUPER_ADMIN' },
        }),
        prisma.user.create({
          data: { name: `ADM ${suffix}`, email: `adm_${suffix}@synth.test`, password_hash: 'h', role: 'ADMIN' },
        }),
        prisma.user.create({
          data: { name: `REF ${suffix}`, email: `ref_${suffix}@synth.test`, password_hash: 'h', role: 'REFEREE' },
        }),
        prisma.user.create({
          data: { name: `MGR ${suffix}`, email: `mgr_${suffix}@synth.test`, password_hash: 'h', role: 'MANAGER' },
        }),
      ])
      created.userIds.push(superAdmin.id, adminUser.id, refereeUser.id, managerUser.id)

      const saToken = signToken(superAdmin.id, 'SUPER_ADMIN')
      const adminToken = signToken(adminUser.id, 'ADMIN')
      const refToken = signToken(refereeUser.id, 'REFEREE')
      const mgrToken = signToken(managerUser.id, 'MANAGER')

      // Synthetic event with 4 athletes (meets default quorum 4)
      const evNum = await prisma.eventNumber.create({
        data: {
          event_number: 9500 + (Date.now() % 400),
          name: `50m Gaya Bebas Synth ${suffix}`,
          stroke: 'Gaya Bebas',
          distance_meters: 50,
          gender: 'MALE',
        },
      })
      created.eventNumberId = evNum.id

      const catSma = await prisma.swimmingCategory.create({
        data: {
          event_number_id: evNum.id,
          name: `Gaya Bebas 50m Putra Synth ${suffix} (SMA)`,
          stroke: 'Gaya Bebas',
          distance_meters: 50,
          gender: 'MALE',
          registration_fee: 50000,
        },
      })
      const catPt = await prisma.swimmingCategory.create({
        data: {
          event_number_id: evNum.id,
          name: `Gaya Bebas 50m Putra Synth ${suffix} (PERGURUAN TINGGI)`,
          stroke: 'Gaya Bebas',
          distance_meters: 50,
          gender: 'MALE',
          registration_fee: 50000,
        },
      })
      created.categoryIds.push(catSma.id, catPt.id)

      const heat = await prisma.raceHeat.create({
        data: {
          category_id: catSma.id,
          heat_number: 1,
          status: 'FINISHED',
          is_curated: false,
          assigned_referee_id: refereeUser.id,
        },
      })
      created.heatIds.push(heat.id)

      const resultIds: string[] = []
      const synthInst = `SMA CACHE TEST ${suffix}`
      for (let i = 0; i < 4; i++) {
        const ath = await prisma.athlete.create({
          data: {
            manager_id: managerUser.id,
            full_name: `Swimmer P2 ${i} ${suffix}`,
            student_id: `P2SID-${suffix}-${i}`,
            institution: i === 0 ? synthInst : `SMA LAIN ${i} ${suffix}`,
            institution_type: 'SMA',
            institution_address: 'Jl. Audit',
            city: 'Yogyakarta',
            province: 'DI Yogyakarta',
            postal_code: '55281',
            age: 17,
            gender: 'MALE',
          },
        })
        created.athleteIds.push(ath.id)

        const reg = await prisma.registration.create({
          data: {
            manager_id: managerUser.id,
            athlete_id: ath.id,
            category_id: catSma.id,
            seed_time: '00:29.00',
            fee_amount: 50000,
            status: 'APPROVED',
            participation_type: 'OFFICIAL',
          },
        })
        created.regIds.push(reg.id)

        const r = await prisma.raceResult.create({
          data: {
            heat_id: heat.id,
            registration_id: reg.id,
            lane_number: i + 1,
            finish_time: `00:2${6 + i}.10`,
          },
        })
        resultIds.push(r.id)
      }

      // ── P2-1: Heat Approval Audit + Idempotent Retry ──
      const app1 = await approveHeat(
        makeReq(`http://localhost/api/admin/hasil-acara/heat/${heat.id}/approve`, {
          method: 'POST',
          token: adminToken,
          body: { reason: 'Verifikasi heat 1 selesai' },
        }),
        { params: Promise.resolve({ id: heat.id }) }
      )
      assert.equal(app1.status, 200)
      const logsAfterFirst = await prisma.resultAuditLog.count({
        where: { category_id: catSma.id, action_type: 'CATEGORY_CURATED' },
      })
      assert.equal(logsAfterFirst, 1, 'First heat approval must record exactly 1 ResultAuditLog')

      // Retry must NOT create a duplicate ResultAuditLog
      const app2 = await approveHeat(
        makeReq(`http://localhost/api/admin/hasil-acara/heat/${heat.id}/approve`, {
          method: 'POST',
          token: adminToken,
        }),
        { params: Promise.resolve({ id: heat.id }) }
      )
      assert.equal(app2.status, 200)
      const app2Json = await app2.json()
      assert.equal(app2Json.already_curated, true)
      const logsAfterRetry = await prisma.resultAuditLog.count({
        where: { category_id: catSma.id, action_type: 'CATEGORY_CURATED' },
      })
      assert.equal(logsAfterRetry, 1, 'Retry of heat approval must not create duplicate ResultAuditLog')

      // ── P2-2: Finalize -> Reject Direct Revision -> REVERT (require reason) -> Revise with Reason -> Cache Invalidation ──
      const finRes = await curateCategory(
        makeReq(`http://localhost/api/admin/hasil-acara/category/${catSma.id}/curate`, {
          method: 'PATCH',
          token: adminToken,
          body: { action: 'FINALIZE', reason: 'Finalisasi resmi kategori sintetis' },
        }),
        { params: Promise.resolve({ id: catSma.id }) }
      )
      assert.equal(finRes.status, 200)

      // Populate operational standings cache (NOT bypassCache) and verify synthInst appears
      const cachedFinal = await getOperationalStandings()
      assert.ok(
        cachedFinal.standings.institutions.some((i) => i.name.toUpperCase() === synthInst.toUpperCase()),
        'Finalized winner must appear in cached operational standings'
      )

      // Direct PATCH result/[id] on FINAL category -> 409 Conflict (even with valid reason!)
      const blockedRev = await reviseResult(
        makeReq(`http://localhost/api/admin/hasil-acara/result/${resultIds[0]}`, {
          method: 'PATCH',
          token: adminToken,
          body: { finish_time: '00:25.50', reason: 'Mencoba ubah final langsung' },
        }),
        { params: Promise.resolve({ id: resultIds[0] }) }
      )
      assert.equal(blockedRev.status, 409)

      // Legacy POST /api/results on FINAL category -> also 409 Conflict (no bypass!)
      const blockedLegacy = await postResultsLegacy(
        makeReq('http://localhost/api/results', {
          method: 'POST',
          token: saToken,
          body: {
            heat_id: heat.id,
            registration_id: created.regIds[0],
            lane_number: 1,
            finish_time: '00:25.50',
          },
        })
      )
      assert.equal(blockedLegacy.status, 409)

      // REVERT on FINAL without reason -> 400 Bad Request
      const revertNoReason = await curateCategory(
        makeReq(`http://localhost/api/admin/hasil-acara/category/${catSma.id}/curate`, {
          method: 'PATCH',
          token: saToken,
          body: { action: 'REVERT' },
        }),
        { params: Promise.resolve({ id: catSma.id }) }
      )
      assert.equal(revertNoReason.status, 400)

      // REVERT on FINAL WITH reason -> 200 + invalidates standings cache immediately!
      const revertOk = await curateCategory(
        makeReq(`http://localhost/api/admin/hasil-acara/category/${catSma.id}/curate`, {
          method: 'PATCH',
          token: saToken,
          body: { action: 'REVERT', reason: 'Protes resmi disetujui untuk koreksi waktu' },
        }),
        { params: Promise.resolve({ id: catSma.id }) }
      )
      assert.equal(revertOk.status, 200)

      // Cache invalidation check: calling getOperationalStandings() WITHOUT bypassCache must immediately drop synthInst!
      const cachedAfterRevert = await getOperationalStandings()
      assert.equal(
        cachedAfterRevert.standings.institutions.some((i) => i.name.toUpperCase() === synthInst.toUpperCase()),
        false,
        'Standings cache must be invalidated immediately after FINAL REVERT'
      )

      // PATCH result/[id] without reason -> 400 Bad Request
      const revNoReason = await reviseResult(
        makeReq(`http://localhost/api/admin/hasil-acara/result/${resultIds[0]}`, {
          method: 'PATCH',
          token: adminToken,
          body: { finish_time: '00:25.90' },
        }),
        { params: Promise.resolve({ id: resultIds[0] }) }
      )
      assert.equal(revNoReason.status, 400)

      // PATCH result/[id] WITH reason after REVERT -> 200 + atomic ResultAuditLog
      const revOk = await reviseResult(
        makeReq(`http://localhost/api/admin/hasil-acara/result/${resultIds[0]}`, {
          method: 'PATCH',
          token: adminToken,
          body: { finish_time: '00:25.90', reason: 'Koreksi catatan touchpad lane 1' },
        }),
        { params: Promise.resolve({ id: resultIds[0] }) }
      )
      assert.equal(revOk.status, 200)

      const revAudit = await prisma.resultAuditLog.findFirst({
        where: { race_result_id: resultIds[0], action_type: 'TIME_REVISED' },
      })
      assert.ok(revAudit)
      assert.equal(revAudit.actor_id, adminUser.id)
      assert.equal(revAudit.reason, 'Koreksi catatan touchpad lane 1')

      // ── P2-3: Legacy Route RBAC (SUPER_ADMIN allowed; MANAGER/REFEREE/unauth restricted) ──
      assert.equal((await getCategories(makeReq('http://localhost/api/categories'))).status, 401)
      assert.equal(
        (await getCategoryById(makeReq(`http://localhost/api/categories/${catSma.id}`), { params: Promise.resolve({ id: catSma.id }) })).status,
        401
      )
      // MANAGER cannot see athlete registrations PII on GET /api/categories/[id]
      const mgrCatRes = await getCategoryById(
        makeReq(`http://localhost/api/categories/${catSma.id}`, { token: mgrToken }),
        { params: Promise.resolve({ id: catSma.id }) }
      )
      assert.equal(mgrCatRes.status, 200)
      const mgrCatJson = await mgrCatRes.json()
      assert.equal(mgrCatJson.data.registrations, undefined, 'MANAGER must not receive full athlete registrations PII')

      // MANAGER blocked on GET /api/heats (403) and POST /api/heats (403)
      assert.equal((await getHeatsLegacy(makeReq('http://localhost/api/heats', { token: mgrToken }))).status, 403)
      assert.equal(
        (await postHeatLegacy(makeReq('http://localhost/api/heats', { method: 'POST', token: mgrToken, body: { category_id: catSma.id, heat_number: 9 } }))).status,
        403
      )
      // REFEREE blocked on POST /api/categories (403)
      assert.equal(
        (await postCategory(makeReq('http://localhost/api/categories', { method: 'POST', token: refToken, body: { name: 'X', stroke: 'Gaya Bebas', distance_meters: 50, gender: 'MALE', registration_fee: 10000 } }))).status,
        403
      )

      // SUPER_ADMIN allowed on POST/PUT/DELETE /api/categories and GET /api/heats
      assert.equal((await getHeatsLegacy(makeReq(`http://localhost/api/heats?category_id=${catSma.id}`, { token: saToken }))).status, 200)
      const saCreateCat = await postCategory(
        makeReq('http://localhost/api/categories', {
          method: 'POST',
          token: saToken,
          body: {
            name: `Temp SA Cat ${suffix}`,
            stroke: 'Gaya Bebas',
            distance_meters: 50,
            gender: 'MALE',
            registration_fee: 50000,
          },
        })
      )
      assert.equal(saCreateCat.status, 201)
      const saCatBody = await saCreateCat.json()
      created.extraCategoryId = saCatBody.data.id

      const saPutCat = await putCategoryById(
        makeReq(`http://localhost/api/categories/${created.extraCategoryId}`, {
          method: 'PUT',
          token: saToken,
          body: { name: `Temp SA Cat Updated ${suffix}` },
        }),
        { params: Promise.resolve({ id: created.extraCategoryId }) }
      )
      assert.equal(saPutCat.status, 200)

      const saDelCat = await deleteCategoryById(
        makeReq(`http://localhost/api/categories/${created.extraCategoryId}`, {
          method: 'DELETE',
          token: saToken,
        }),
        { params: Promise.resolve({ id: created.extraCategoryId }) }
      )
      assert.equal(saDelCat.status, 200)
      created.extraCategoryId = ''
    } finally {
      if (created.extraCategoryId) {
        await prisma.swimmingCategory.deleteMany({ where: { id: created.extraCategoryId } }).catch(() => {})
      }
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
