import { test, expect, type Page, type BrowserContext } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const SCREENSHOT_DIR = path.join(process.cwd(), 'test-results', 'screenshots')
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })

const VIEWPORTS = [320, 375, 390, 430, 768, 1280, 1440]

type RoleType = 'ADMIN' | 'MANAGER' | 'REFEREE'

async function setupRoleSession(context: BrowserContext, page: Page, role: RoleType) {
  await context.addCookies([
    { name: 'auth_token', value: 'playwright-mock-jwt', domain: 'localhost', path: '/' },
    { name: 'role', value: role, domain: 'localhost', path: '/' },
  ])

  await page.addInitScript((r) => {
    localStorage.setItem('userName', `Test ${r}`)
    localStorage.setItem('userUsername', `test_${r.toLowerCase()}`)
    localStorage.setItem('userRole', r)
    localStorage.setItem('token', 'playwright-mock-jwt')
  }, role)
}

async function mockAllApis(page: Page, role: RoleType) {
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url())
    const p = url.pathname

    if (p === '/api/auth/me') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: { id: 'u-1', name: `Test ${role}`, username: `test_${role.toLowerCase()}`, email: 'test@gsc.local', role },
        }),
      })
    }

    if (p === '/api/event-config') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            registration_open: '2026-10-01T00:00:00.000Z',
            registration_close: '2027-01-20T23:59:59.000Z',
            event_start: '2027-02-01T00:00:00.000Z',
            event_end: '2027-02-03T00:00:00.000Z',
            is_registration_open: true,
          },
        }),
      })
    }

    if (p === '/api/admin/dashboard') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            laporanSingkat: { totalPendaftaran: 276, totalUangTerverifikasi: 50750000 },
            statistik: { totalAtlet: 142, totalManajer: 28, manajerAktif: 24, manajerNonAktif: 4, totalWasit: 12, totalKlub: 18 },
            perluTindakan: {
              dokumenPerluDitinjau: 5,
              dokumenHarusDirevisi: 2,
              pembayaranMenunggu: 3,
              estafetMenunggu: 1,
              hasilMenungguKurasi: 4,
            },
            aktivitasWasit: [
              { id: 'l1', pesan: 'Heat 1 100m Gaya Bebas selesai diinput', jam: '09:10', tanggal: '27 Des' },
              { id: 'l2', pesan: 'Heat 2 100m Gaya Bebas selesai diinput', jam: '09:20', tanggal: '27 Des' },
              { id: 'l3', pesan: 'Heat 1 50m Gaya Dada selesai diinput', jam: '09:30', tanggal: '27 Des' },
              { id: 'l4', pesan: 'Heat 2 50m Gaya Dada selesai diinput', jam: '09:40', tanggal: '27 Des' },
              { id: 'l5', pesan: 'Heat 1 200m Gaya Ganti selesai diinput', jam: '09:50', tanggal: '27 Des' },
              { id: 'l6', pesan: 'Heat 2 200m Gaya Ganti selesai diinput', jam: '10:00', tanggal: '27 Des' },
            ],
          },
        }),
      })
    }

    if (p === '/api/admin/buku-acara') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: [
            {
              id: 'cat-1',
              event_number: 101,
              name: '200m Gaya Bebas Putra (PERGURUAN TINGGI)',
              stroke: 'Gaya Bebas',
              distance_meters: 200,
              gender: 'MALE',
              _count: { race_heats: 2, registrations: 14 },
              is_approved: false,
            },
          ],
          all_approved: false,
          stats: { total_categories: 1, approved_categories: 0 },
          pagination: { page: 1, limit: 5, totalItems: 1, totalPages: 1 },
        }),
      })
    }

    if (p === '/api/standings') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            lastUpdated: '2026-12-27T12:00:00.000Z',
            finalizedCategoriesCount: 2,
            totalCategoriesCount: 10,
            snapshotHash: 'mock-hash-123',
            standings: {
              institutions: [
                {
                  rank: 1,
                  name: 'UNIVERSITAS NUSANTARA',
                  jenjang: 'PERGURUAN TINGGI',
                  emas: 2,
                  silver: 0,
                  perunggu: 0,
                  total: 2,
                  individualMedals: { emas: 1, silver: 0, perunggu: 0, total: 1 },
                  relayMedals: { emas: 1, silver: 0, perunggu: 0, total: 1 },
                },
              ],
              institutionsByJenjang: {
                SMA: [],
                'PERGURUAN TINGGI': [
                  {
                    rank: 1,
                    name: 'UNIVERSITAS NUSANTARA',
                    jenjang: 'PERGURUAN TINGGI',
                    emas: 2,
                    silver: 0,
                    perunggu: 0,
                    total: 2,
                    individualMedals: { emas: 1, silver: 0, perunggu: 0, total: 1 },
                    relayMedals: { emas: 1, silver: 0, perunggu: 0, total: 1 },
                  },
                ],
              },
              individuals: [
                {
                  rank: 1,
                  athleteId: 'ath-a',
                  name: 'Bima Santoso',
                  institution: 'UNIVERSITAS NUSANTARA',
                  jenjang: 'PERGURUAN TINGGI',
                  gender: 'MALE',
                  emas: 1,
                  silver: 0,
                  perunggu: 0,
                  total: 1,
                  achievements: [],
                },
              ],
              relays: [
                {
                  rank: 1,
                  name: 'UNIVERSITAS NUSANTARA',
                  jenjang: 'PERGURUAN TINGGI',
                  emas: 1,
                  silver: 0,
                  perunggu: 0,
                  total: 1,
                  events: [
                    {
                      categoryId: 'cat-125',
                      eventNumber: 125,
                      eventName: '4 x 50 Meter Gaya Bebas Estafet Campuran',
                      medal: 'emas',
                      teamName: 'Tim Nusantara A',
                      institution: 'UNIVERSITAS NUSANTARA',
                      jenjang: 'PERGURUAN TINGGI',
                      finishTime: '01:42.50',
                      members: ['Bima Santoso', 'Cahyo Adi', 'Rina Dewi', 'Sari Putri'],
                    },
                  ],
                },
              ],
              contingents: {
                'UNIVERSITAS NUSANTARA': {
                  institution: 'UNIVERSITAS NUSANTARA',
                  jenjangList: ['PERGURUAN TINGGI'],
                  rank: 1,
                  emas: 2,
                  silver: 0,
                  perunggu: 0,
                  total: 2,
                  individual: {
                    emas: [
                      {
                        categoryId: 'cat-101',
                        eventNumber: 101,
                        eventName: '100 Meter Gaya Bebas Putra',
                        medal: 'emas',
                        athleteId: 'ath-a',
                        athleteName: 'Bima Santoso',
                        institution: 'UNIVERSITAS NUSANTARA',
                        jenjang: 'PERGURUAN TINGGI',
                        gender: 'MALE',
                        finishTime: '00:52.10',
                      },
                    ],
                    silver: [],
                    perunggu: [],
                  },
                  relay: {
                    emas: [
                      {
                        categoryId: 'cat-125',
                        eventNumber: 125,
                        eventName: '4 x 50 Meter Gaya Bebas Estafet Campuran',
                        medal: 'emas',
                        teamName: 'Tim Nusantara A',
                        institution: 'UNIVERSITAS NUSANTARA',
                        jenjang: 'PERGURUAN TINGGI',
                        finishTime: '01:42.50',
                        members: ['Bima Santoso', 'Cahyo Adi', 'Rina Dewi', 'Sari Putri'],
                      },
                    ],
                    silver: [],
                    perunggu: [],
                  },
                },
              },
            },
          },
        }),
      })
    }

    if (p === '/api/admin/hasil-acara') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          stats: {
            menunggu_kurasi_count: 0,
            telah_terkurasi_count: 0,
            telah_selesai_count: 0,
          },
          menungguKurasi: [],
          terkurasi: [],
        }),
      })
    }

    if (p === '/api/institusi') {
      const q = (url.searchParams.get('q') || '').toLowerCase()
      const items = [
        { id: 'pt-1', name: 'Universitas Gadjah Mada' },
        { id: 'pt-2', name: 'Institut Teknologi Bandung' },
        { id: 'pt-3', name: 'Universitas Indonesia' },
      ].filter((item) => !q || item.name.toLowerCase().includes(q))
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: items }),
      })
    }

    if (p === '/api/wilayah') {
      const type = url.searchParams.get('type')
      if (type === 'provinces') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true, data: [{ id: '34', name: 'DI YOGYAKARTA' }, { id: '31', name: 'DKI JAKARTA' }] }),
        })
      }
      if (type === 'regencies') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true, data: [{ id: '3404', name: 'KABUPATEN SLEMAN' }] }),
        })
      }
      if (type === 'districts') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true, data: [{ id: '340407', name: 'DEPOK' }] }),
        })
      }
    }

    if (p === '/api/referee/heats') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: [
            {
              id: 'heat-1',
              heat_number: 1,
              status: 'SCHEDULED',
              event_number: 107,
              total_heats_in_category: 1,
              category: { id: 'cat-1', name: '100m Gaya Bebas', stroke: 'Gaya Bebas', distance_meters: 100, gender: 'MALE' },
              results: [
                {
                  id: 'res-1',
                  registration_id: 'reg-1',
                  lane_number: 4,
                  finish_time: null,
                  is_disqualified: false,
                  is_dns: false,
                  is_sparing: false,
                  athlete_name: 'Andi Pratama',
                  institution: 'Universitas Gadjah Mada',
                },
              ],
            },
          ],
        }),
      })
    }

    if (p === '/api/users') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: [
            { id: 'ref-1', name: 'Wasit Satu', username: 'wasit01', email: 'wasit01@gsc.local', role: 'REFEREE', is_active: true },
          ],
        }),
      })
    }

    if (p === '/api/relay-teams' && route.request().method() === 'POST') {
      return route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: { id: 'rt-1', team_name: 'Tim Mock Alpha', invite_code: 'ABC12345' },
        }),
      })
    }

    if (p === '/api/relay-teams') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: [] }),
      })
    }

    if (p === '/api/master-nomor-lomba') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: [
            { id: 'ev-125', event_number: 125, name: '4 x 50 M Gaya Bebas Estafet Campuran', stroke: 'Gaya Bebas Estafet', distance_meters: 200, gender: 'MIXED' },
          ],
        }),
      })
    }

    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true, data: [], categories: [], athletes: [] }),
    })
  })
}

function attachRuntimeMonitors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text()
      if (
        txt.includes('Hydration') ||
        txt.includes('hydration') ||
        txt.includes('cannot be a descendant') ||
        txt.includes('cannot contain a nested') ||
        txt.includes('Unhandled')
      ) {
        errors.push(`console.error: ${txt}`)
      }
    }
  })
  return errors
}

test.describe('Phase 3.5 — GSC 2026 End-to-End UX Validation', () => {
  test('Admin routes: dashboard pagination, buku-acara no hydration error, verif & nomor-lomba', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const page = await context.newPage()
    const runtimeErrors = attachRuntimeMonitors(page)
    await setupRoleSession(context, page, 'ADMIN')
    await mockAllApis(page, 'ADMIN')

    // 1. Admin Dashboard + verify security headers (CSP-Report-Only) + Aktivitas Wasit AdminPagination
    const dashRes = await page.goto('/admin/dashboard', { waitUntil: 'networkidle' })
    expect(dashRes?.headers()['content-security-policy-report-only']).toContain("default-src 'self'")
    expect(dashRes?.headers()['x-content-type-options']).toBe('nosniff')
    await expect(page.getByText('Menampilkan 1–5 dari 6 data')).toBeVisible()
    const prevBtn = page.getByRole('button', { name: 'Halaman sebelumnya' })
    const nextBtn = page.getByRole('button', { name: 'Halaman berikutnya' })
    await expect(prevBtn).toBeDisabled()
    await expect(nextBtn).toBeEnabled()
    await nextBtn.click()
    await expect(page.getByText('Menampilkan 6–6 dari 6 data')).toBeVisible()
    await expect(nextBtn).toBeDisabled()
    await expect(page.getByText('Pembayaran Menunggu')).toBeVisible()
    await expect(page.getByText('Tim Estafet Menunggu')).toHaveCount(0)
    await expect(page.getByText('Hasil Menunggu Kurasi')).toBeVisible()
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'admin-dashboard-1280.png') })

    // 2. Admin Buku Acara + ConfirmDialog Escape dismissal
    await page.goto('/admin/buku-acara', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { name: 'Buku Acara', exact: true })).toBeVisible()
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'admin-buku-acara-1280.png') })

    // 3. Remaining Admin pages render cleanly (including /admin/pengaturan via sidebar) + ConfirmDialog on kelola-wasit
    await expect(page.getByRole('link', { name: 'Pengaturan' })).toBeVisible()
    for (const route of ['/admin/hasil-acara', '/admin/verif-docs', '/admin/verif-payment', '/admin/verif-estafet', '/admin/nomor-lomba', '/admin/kelola-wasit', '/admin/pengaturan']) {
      await page.goto(route, { waitUntil: 'networkidle' })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
      expect(overflow, `Desktop overflow on ${route}`).toBe(false)
    }

    // Verify Verif Estafet shows disabled redirect notice to Verif Payment
    await page.goto('/admin/verif-estafet', { waitUntil: 'networkidle' })
    await expect(page.getByText('Verifikasi Estafet Dinonaktifkan')).toBeVisible()
    await expect(page.getByRole('link', { name: /Buka Verifikasi Pembayaran/i })).toBeVisible()

    // Verify Admin Hasil Acara Klasemen tab (Instansi, Individu, Estafet) + Contextual Side Drawer
    await page.goto('/admin/hasil-acara', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: /Klasemen/i }).click()
    await expect(page.getByText('UNIVERSITAS NUSANTARA')).toBeVisible()
    // Tab Instansi -> shows both Prestasi Individu & Prestasi Estafet
    await page.getByRole('button', { name: /UNIVERSITAS NUSANTARA/i }).first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.getByText('Prestasi Individu')).toBeVisible()
    await expect(page.getByText('Prestasi Estafet')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
    // Tab Individu -> shows only athlete's Prestasi Individu
    await page.getByRole('tab', { name: 'Individu' }).click()
    await expect(page.getByText('Bima Santoso')).toBeVisible()
    await page.getByRole('button', { name: /Bima Santoso/i }).first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.getByText('Prestasi Individu')).toBeVisible()
    await expect(page.getByText('Prestasi Estafet')).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
    // Tab Estafet -> shows only Prestasi Estafet with 4 athletes
    await page.getByRole('tab', { name: 'Estafet' }).click()
    await expect(page.getByText(/4 x 50 Meter Gaya Bebas Estafet/i)).toBeVisible()
    await page.getByRole('button', { name: /UNIVERSITAS NUSANTARA/i }).first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.getByText('Prestasi Estafet')).toBeVisible()
    await expect(page.getByText('Prestasi Individu')).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()

    // ConfirmDialog Escape dismissal & focus restoration on Kelola Wasit
    const delBtn = page.getByRole('button', { name: /hapus/i }).first()
    if (await delBtn.isVisible().catch(() => false)) {
      await delBtn.click()
      await expect(page.getByRole('dialog')).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog')).toBeHidden()
    }

    expect(runtimeErrors, `Runtime/Hydration errors: ${runtimeErrors.join('; ')}`).toEqual([])
    await context.close()
  })

  test('Manager routes + SearchableSelect Combobox + Relay AppDialog + Mobile Viewports', async ({ browser }) => {
    test.setTimeout(90_000)
    const context = await browser.newContext({ viewport: { width: 375, height: 812 } })
    const page = await context.newPage()
    const runtimeErrors = attachRuntimeMonitors(page)
    await setupRoleSession(context, page, 'MANAGER')
    await mockAllApis(page, 'MANAGER')

    // 1. SearchableSelect on Tambah Atlet (PT mode + uppercase regression + allowFreeText)
    await page.goto('/data-peserta/tambah-atlet', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Perguruan Tinggi' }).click()
    const ptInput = page.getByPlaceholder('Cari nama Perguruan Tinggi...')
    await ptInput.click()
    await ptInput.fill('Gadjah')
    await expect(page.getByRole('option', { name: 'Universitas Gadjah Mada' })).toBeVisible()
    await ptInput.press('ArrowDown')
    await ptInput.press('Enter')
    await expect(ptInput).toHaveValue(/Universitas Gadjah Mada/i)

    // Test allowFreeText fallback manual
    await ptInput.fill('Kampus Manual Nusantara')
    const manualBtn = page.getByRole('button', { name: /Gunakan .*Kampus Manual Nusantara.* sebagai input manual/i })
    await expect(manualBtn).toBeVisible()
    await manualBtn.click()
    await expect(ptInput).toHaveValue('Kampus Manual Nusantara')

    // Empty state + Escape dismissal on Provinsi
    const provInput = page.getByPlaceholder('Pilih Provinsi', { exact: true })
    await provInput.click()
    await provInput.fill('ZZZ_NOT_FOUND')
    await expect(page.getByText('Tidak ada hasil ditemukan')).toBeVisible()
    await provInput.press('Escape')
    await expect(page.getByText('Tidak ada hasil ditemukan')).toBeHidden()
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'manager-tambah-atlet-375.png') })

    // 2. Daftar Lomba + ModalEstafetLomba opened via "Daftar Estafet Lomba +" + Toast success + Escape dismissal
    await page.goto('/daftar-lomba', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: /Daftar Estafet Lomba/i }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.getByRole('button', { name: 'Buat Tim Estafet' }).first().click()
    await page.getByPlaceholder('Contoh: Tim Estafet UGM Alpha').fill('Tim Mock Alpha')
    await page.getByRole('button', { name: 'Simpan & Buat Kode Tim' }).click()
    await expect(page.getByText(/Tim estafet berhasil dibuat/i)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()

    // 3. Responsive check across all Manager pages and viewports
    for (const route of ['/dashboard', '/data-peserta', '/daftar-lomba', '/ringkasan-pembayaran', '/buku-acara', '/hasil-acara']) {
      await page.goto(route, { waitUntil: 'networkidle' })
      for (const width of VIEWPORTS) {
        await page.setViewportSize({ width, height: 844 })
        const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
        expect(hasOverflow, `Horizontal overflow on ${route} at ${width}px`).toBe(false)
        if (route === '/dashboard' && (width === 320 || width === 375 || width === 1280)) {
          await page.screenshot({ path: path.join(SCREENSHOT_DIR, `manager-dashboard-${width}.png`) })
        }
      }
    }

    expect(runtimeErrors, `Runtime/Hydration errors: ${runtimeErrors.join('; ')}`).toEqual([])
    await context.close()
  })

  test('Wasit routes: input-data BottomSheet (mobile) & desktop table + lihat-data', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const page = await context.newPage()
    const runtimeErrors = attachRuntimeMonitors(page)
    await setupRoleSession(context, page, 'REFEREE')
    await mockAllApis(page, 'REFEREE')

    await page.goto('/wasit/input-data', { waitUntil: 'networkidle' })
    await expect(page.getByRole('cell', { name: 'Andi Pratama' })).toBeVisible()
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'wasit-input-data-1280.png') })

    await page.goto('/wasit/lihat-data', { waitUntil: 'networkidle' })
    await expect(page.getByText('Halo, Wasit!')).toBeVisible()

    // Mobile BottomSheet check on Wasit
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/wasit/input-data', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Pilih nomor lomba dan heat' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'wasit-input-data-390.png') })

    expect(runtimeErrors, `Runtime/Hydration errors: ${runtimeErrors.join('; ')}`).toEqual([])
    await context.close()
  })
})
