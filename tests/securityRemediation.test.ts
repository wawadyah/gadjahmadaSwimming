import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import jwt from 'jsonwebtoken'
import { NextRequest } from 'next/server'

import { getJwtSecret, signJwt, verifyJwt, validateSecurityEnv } from '../lib/jwt'
import { resolveRequestUser } from '../lib/athleteAuth'
import {
  checkRateLimit,
  clearRateLimitStore,
  getClientIpKey,
  rateLimitExceededResponse,
} from '../lib/rateLimit'

import { POST as postForgotPassword } from '../app/api/auth/forgot-password/route'
import { POST as postVerifyResetOtp } from '../app/api/auth/verify-reset-otp/route'
import { POST as postRegister } from '../app/api/auth/register/route'

import { GET as getAdminDashboard } from '../app/api/admin/dashboard/route'
import { GET as getExportExcel } from '../app/api/export-excel/route'
import { GET as getExportPayments } from '../app/api/export-excel/payments/route'
import { GET as getExportMedals } from '../app/api/export/medals/route'
import { GET as getUserById, PUT as putUserById, DELETE as deleteUserById } from '../app/api/users/[id]/route'
import { POST as postCategory } from '../app/api/categories/route'
import { PUT as putCategory, DELETE as deleteCategory } from '../app/api/categories/[id]/route'
import { GET as getHeats, POST as postHeat } from '../app/api/heats/route'
import { PATCH as patchHeat } from '../app/api/heats/[id]/route'
import { POST as postResult } from '../app/api/results/route'
import { POST as postEventBook, PATCH as patchEventBook } from '../app/api/event-book/route'
import { GET as getAdminHasilAcara } from '../app/api/admin/hasil-acara/route'
import { GET as getAdminHasilCategory } from '../app/api/admin/hasil-acara/category/[id]/route'

const TEST_SECRET = 'unit-test-only-jwt-secret-32-chars-min'

function makeReq(url: string, options?: { method?: string; token?: string; headers?: Record<string, string>; body?: unknown }) {
  const headers = new Headers(options?.headers || {})
  if (options?.token) {
    headers.set('authorization', `Bearer ${options.token}`)
  }
  return new NextRequest(url, {
    method: options?.method || 'GET',
    headers,
    ...(options?.body ? { body: JSON.stringify(options.body) } : {}),
  })
}

test('getJwtSecret fails closed when JWT_SECRET is missing or empty', () => {
  const prev = process.env.JWT_SECRET
  try {
    delete process.env.JWT_SECRET
    assert.throws(() => getJwtSecret(), /JWT_SECRET environment variable is required/)

    process.env.JWT_SECRET = '   '
    assert.throws(() => getJwtSecret(), /JWT_SECRET environment variable is required/)
  } finally {
    if (prev !== undefined) process.env.JWT_SECRET = prev
    else delete process.env.JWT_SECRET
  }
})

test('signJwt / verifyJwt round-trip and reject legacy fallback secret', () => {
  const prev = process.env.JWT_SECRET
  process.env.JWT_SECRET = TEST_SECRET
  try {
    const validToken = signJwt({ id: 'u-1', role: 'ADMIN' }, { expiresIn: '1h' })
    const decoded = verifyJwt<{ id: string; role: string }>(validToken)
    assert.equal(decoded.id, 'u-1')
    assert.equal(decoded.role, 'ADMIN')

    const forgedToken = jwt.sign({ id: 'u-1', role: 'ADMIN' }, 'super-secret-key')
    assert.throws(() => verifyJwt(forgedToken))
  } finally {
    if (prev !== undefined) process.env.JWT_SECRET = prev
    else delete process.env.JWT_SECRET
  }
})

test('resolveRequestUser ignores spoofed x-user-role and x-user-id headers', () => {
  const prev = process.env.JWT_SECRET
  process.env.JWT_SECRET = TEST_SECRET
  try {
    const noJwtReq = makeReq('http://localhost/api/users/123', {
      headers: { 'x-user-role': 'ADMIN', 'x-user-id': 'admin-1' },
    })
    assert.equal(resolveRequestUser(noJwtReq), null)

    const managerToken = signJwt({ id: 'mgr-1', role: 'MANAGER' })
    const spoofedReq = makeReq('http://localhost/api/users/123', {
      token: managerToken,
      headers: { 'x-user-role': 'ADMIN', 'x-user-id': 'admin-1' },
    })
    assert.deepEqual(resolveRequestUser(spoofedReq), { id: 'mgr-1', role: 'MANAGER' })
  } finally {
    if (prev !== undefined) process.env.JWT_SECRET = prev
    else delete process.env.JWT_SECRET
  }
})

test('Unauthenticated requests with spoofed headers are rejected with 401 across all remediated routes', async () => {
  const prev = process.env.JWT_SECRET
  process.env.JWT_SECRET = TEST_SECRET
  try {
    const spoofHeaders = { 'x-user-role': 'ADMIN', 'x-user-id': 'admin-1' }
    const params = Promise.resolve({ id: 'target-1' })

    const responses = await Promise.all([
      getAdminDashboard(makeReq('http://localhost/api/admin/dashboard', { headers: spoofHeaders })),
      getExportExcel(makeReq('http://localhost/api/export-excel', { headers: spoofHeaders })),
      getExportPayments(makeReq('http://localhost/api/export-excel/payments', { headers: spoofHeaders })),
      getExportMedals(makeReq('http://localhost/api/export/medals', { headers: spoofHeaders })),
      getUserById(makeReq('http://localhost/api/users/target-1', { headers: spoofHeaders }), { params }),
      putUserById(makeReq('http://localhost/api/users/target-1', { method: 'PUT', headers: spoofHeaders, body: {} }), { params }),
      deleteUserById(makeReq('http://localhost/api/users/target-1', { method: 'DELETE', headers: spoofHeaders }), { params }),
      postCategory(makeReq('http://localhost/api/categories', { method: 'POST', headers: spoofHeaders, body: {} })),
      putCategory(makeReq('http://localhost/api/categories/target-1', { method: 'PUT', headers: spoofHeaders, body: {} }), { params }),
      deleteCategory(makeReq('http://localhost/api/categories/target-1', { method: 'DELETE', headers: spoofHeaders }), { params }),
      getHeats(makeReq('http://localhost/api/heats', { headers: spoofHeaders })),
      postHeat(makeReq('http://localhost/api/heats', { method: 'POST', headers: spoofHeaders, body: {} })),
      patchHeat(makeReq('http://localhost/api/heats/target-1', { method: 'PATCH', headers: spoofHeaders, body: {} }), { params }),
      postResult(makeReq('http://localhost/api/results', { method: 'POST', headers: spoofHeaders, body: {} })),
      postEventBook(makeReq('http://localhost/api/event-book', { method: 'POST', headers: spoofHeaders, body: {} })),
      patchEventBook(makeReq('http://localhost/api/event-book', { method: 'PATCH', headers: spoofHeaders, body: {} })),
    ])

    for (const res of responses) {
      assert.equal(res.status, 401)
    }
  } finally {
    if (prev !== undefined) process.env.JWT_SECRET = prev
    else delete process.env.JWT_SECRET
  }
})

test('MANAGER and REFEREE cannot access ADMIN-only dashboard or export routes (403)', async () => {
  const prev = process.env.JWT_SECRET
  process.env.JWT_SECRET = TEST_SECRET
  try {
    const managerToken = signJwt({ id: 'mgr-1', role: 'MANAGER' })
    const refereeToken = signJwt({ id: 'ref-1', role: 'REFEREE' })

    for (const token of [managerToken, refereeToken]) {
      const r1 = await getAdminDashboard(makeReq('http://localhost/api/admin/dashboard', { token }))
      const r2 = await getExportExcel(makeReq('http://localhost/api/export-excel', { token }))
      const r3 = await getExportPayments(makeReq('http://localhost/api/export-excel/payments', { token }))
      const r4 = await getExportMedals(makeReq('http://localhost/api/export/medals', { token }))
      const r5 = await postCategory(makeReq('http://localhost/api/categories', { method: 'POST', token, body: {} }))
      assert.equal(r1.status, 403)
      assert.equal(r2.status, 403)
      assert.equal(r3.status, 403)
      assert.equal(r4.status, 403)
      assert.equal(r5.status, 403)
    }
  } finally {
    if (prev !== undefined) process.env.JWT_SECRET = prev
    else delete process.env.JWT_SECRET
  }
})

test('Rate limiter enforces limit and returns HTTP 429 with Retry-After', () => {
  const key = `test-rl-${Date.now()}`
  assert.equal(checkRateLimit(key, 2, 60_000).allowed, true)
  assert.equal(checkRateLimit(key, 2, 60_000).allowed, true)
  const blocked = checkRateLimit(key, 2, 60_000)
  assert.equal(blocked.allowed, false)
  assert.ok(blocked.retryAfterSeconds >= 1)

  const res = rateLimitExceededResponse(blocked.retryAfterSeconds)
  assert.equal(res.status, 429)
  assert.ok(res.headers.get('Retry-After'))
})

test('Debug endpoint app/api/test-config/route.ts is removed', () => {
  const debugPath = path.join(process.cwd(), 'app', 'api', 'test-config', 'route.ts')
  assert.equal(fs.existsSync(debugPath), false)
})

test('validateSecurityEnv fails closed when JWT_SECRET is missing', () => {
  const prev = process.env.JWT_SECRET
  try {
    delete process.env.JWT_SECRET
    assert.throws(() => validateSecurityEnv(), /JWT_SECRET environment variable is required/)
    process.env.JWT_SECRET = TEST_SECRET
    assert.doesNotThrow(() => validateSecurityEnv())
  } finally {
    if (prev !== undefined) process.env.JWT_SECRET = prev
    else delete process.env.JWT_SECRET
  }
})

test('getClientIpKey ignores x-forwarded-for unless TRUST_PROXY=true', () => {
  const prev = process.env.TRUST_PROXY
  try {
    delete process.env.TRUST_PROXY
    const req = makeReq('http://localhost/api/auth/login', {
      headers: { 'x-forwarded-for': '203.0.113.10, 10.0.0.1' },
    })
    assert.equal(getClientIpKey(req), 'ip:local')

    process.env.TRUST_PROXY = 'true'
    assert.equal(getClientIpKey(req), 'ip:203.0.113.10')
  } finally {
    if (prev !== undefined) process.env.TRUST_PROXY = prev
    else delete process.env.TRUST_PROXY
  }
})

test('Auth OTP and register endpoints enforce HTTP 429 when rate limit is reached', async () => {
  clearRateLimitStore()
  const email = 'rate-limit-check@example.com'

  for (let i = 0; i < 5; i++) {
    checkRateLimit(`forgot-password:ip:local:${email}`, 5, 15 * 60 * 1000)
  }
  const forgotRes = await postForgotPassword(
    makeReq('http://localhost/api/auth/forgot-password', {
      method: 'POST',
      body: { email },
    })
  )
  assert.equal(forgotRes.status, 429)
  assert.ok(forgotRes.headers.get('Retry-After'))

  for (let i = 0; i < 10; i++) {
    checkRateLimit(`verify-reset-otp:ip:local:${email}`, 10, 15 * 60 * 1000)
  }
  const verifyRes = await postVerifyResetOtp(
    makeReq('http://localhost/api/auth/verify-reset-otp', {
      method: 'POST',
      body: { email, otp: '123456' },
    })
  )
  assert.equal(verifyRes.status, 429)

  for (let i = 0; i < 10; i++) {
    checkRateLimit(`register:ip:local:${email}`, 10, 15 * 60 * 1000)
  }
  const registerRes = await postRegister(
    makeReq('http://localhost/api/auth/register', {
      method: 'POST',
      body: { email, password: 'Password123!', name: 'Test', phone: '08123456789', otp: '123456' },
    })
  )
  assert.equal(registerRes.status, 429)
  clearRateLimitStore()
})

test('Rate limiter resets expired windows and bounds map capacity', async () => {
  clearRateLimitStore()
  const key = 'expiry-check-key'
  assert.equal(checkRateLimit(key, 1, 10).allowed, true)
  assert.equal(checkRateLimit(key, 1, 10).allowed, false)

  await new Promise((resolve) => setTimeout(resolve, 20))
  assert.equal(checkRateLimit(key, 1, 10).allowed, true)

  for (let i = 0; i < 10_005; i++) {
    checkRateLimit(`cap-${i}`, 5, 60_000)
  }
  assert.equal(checkRateLimit('cap-new', 5, 60_000).allowed, true)
  clearRateLimitStore()
})

test('getClientIpKey handles whitespace, x-real-ip, and empty proxy headers safely', () => {
  const prev = process.env.TRUST_PROXY
  try {
    process.env.TRUST_PROXY = 'true'
    const realIpReq = makeReq('http://localhost/api/auth/login', {
      headers: { 'x-real-ip': '198.51.100.42' },
    })
    assert.equal(getClientIpKey(realIpReq), 'ip:198.51.100.42')

    const emptyReq = makeReq('http://localhost/api/auth/login', {
      headers: { 'x-forwarded-for': '   ' },
    })
    assert.equal(getClientIpKey(emptyReq), 'ip:local')
  } finally {
    if (prev !== undefined) process.env.TRUST_PROXY = prev
    else delete process.env.TRUST_PROXY
  }
})

test('instrumentation register() enforces JWT_SECRET in production runtime but skips build phase', async () => {
  const { register } = await import('../instrumentation')
  const prevEnv = process.env.NODE_ENV
  const prevRuntime = process.env.NEXT_RUNTIME
  const prevPhase = process.env.NEXT_PHASE
  const prevSecret = process.env.JWT_SECRET

  try {
    Object.assign(process.env, {
      NODE_ENV: 'production',
      NEXT_RUNTIME: 'nodejs',
    })
    delete process.env.JWT_SECRET

    process.env.NEXT_PHASE = 'phase-production-build'
    await assert.doesNotReject(() => register())

    delete process.env.NEXT_PHASE
    await assert.rejects(() => register(), /JWT_SECRET environment variable is required/)

    process.env.JWT_SECRET = TEST_SECRET
    await assert.doesNotReject(() => register())
  } finally {
    if (prevEnv !== undefined) Object.assign(process.env, { NODE_ENV: prevEnv })
    if (prevRuntime !== undefined) process.env.NEXT_RUNTIME = prevRuntime
    else delete process.env.NEXT_RUNTIME
    if (prevPhase !== undefined) process.env.NEXT_PHASE = prevPhase
    else delete process.env.NEXT_PHASE
    if (prevSecret !== undefined) process.env.JWT_SECRET = prevSecret
    else delete process.env.JWT_SECRET
  }
})

test('MANAGER and REFEREE cannot access ADMIN-only hasil-acara routes (401/403)', async () => {
  const prev = process.env.JWT_SECRET
  process.env.JWT_SECRET = TEST_SECRET
  try {
    const params = Promise.resolve({ id: '00000000-0000-4000-8000-000000000001' })
    const unauth1 = await getAdminHasilAcara(makeReq('http://localhost/api/admin/hasil-acara'))
    const unauth2 = await getAdminHasilCategory(
      makeReq('http://localhost/api/admin/hasil-acara/category/00000000-0000-4000-8000-000000000001'),
      { params }
    )
    assert.equal(unauth1.status, 401)
    assert.equal(unauth2.status, 401)

    for (const role of ['MANAGER', 'REFEREE'] as const) {
      const token = signJwt({ id: `user-${role}`, role })
      const r1 = await getAdminHasilAcara(makeReq('http://localhost/api/admin/hasil-acara', { token }))
      const r2 = await getAdminHasilCategory(
        makeReq('http://localhost/api/admin/hasil-acara/category/00000000-0000-4000-8000-000000000001', { token }),
        { params }
      )
      assert.equal(r1.status, 403)
      assert.equal(r2.status, 403)
    }
  } finally {
    if (prev !== undefined) process.env.JWT_SECRET = prev
    else delete process.env.JWT_SECRET
  }
})
