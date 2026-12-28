import 'dotenv/config'
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { NextRequest } from 'next/server'
import { GET as getAdminDashboard } from '@/app/api/admin/dashboard/route'
import { signJwt } from '@/lib/jwt'

describe('Phase 4.12: Admin UX Remediation & Workflow Closure', () => {
  it('1. SidebarAdmin includes /admin/pengaturan navigation item', () => {
    const sidebarSource = fs.readFileSync(
      path.join(process.cwd(), 'components/SidebarAdmin.tsx'),
      'utf8'
    )
    assert.match(sidebarSource, /path:\s*['"]\/admin\/pengaturan['"]/)
    assert.match(sidebarSource, /name:\s*['"]Pengaturan['"]/)
  })

  it('2. Buku Acara supports read-only modal mode for approved categories and accurate deadline label', () => {
    const bukuAcaraSource = fs.readFileSync(
      path.join(process.cwd(), 'app/admin/buku-acara/page.tsx'),
      'utf8'
    )
    const modalSource = fs.readFileSync(
      path.join(process.cwd(), 'components/admin/ModalApprovalBukuAcara.tsx'),
      'utf8'
    )
    assert.match(bukuAcaraSource, /readOnly=\{Boolean\(selectedLomba\.isCurated\)\}/)
    assert.match(bukuAcaraSource, /Disetujui · Lihat/)
    assert.doesNotMatch(bukuAcaraSource, /Terakhir dilihat/)
    assert.match(modalSource, /readOnly\?: boolean/)
    assert.match(modalSource, /Disetujui \(Mode Lihat\)/)
  })

  it('3. Verif Docs PDF export uses student_id instead of UUID substring', () => {
    const verifDocsSource = fs.readFileSync(
      path.join(process.cwd(), 'app/admin/verif-docs/page.tsx'),
      'utf8'
    )
    assert.match(verifDocsSource, /a\.student_id \|\| '-'/)
    assert.doesNotMatch(verifDocsSource, /a\.id\.substring\(0, 8\)/)
  })

  it('4. Hasil Acara has unsaved changes guard and Sementara pagination indicator', () => {
    const hasilAcaraSource = fs.readFileSync(
      path.join(process.cwd(), 'app/admin/hasil-acara/page.tsx'),
      'utf8'
    )
    assert.match(hasilAcaraSource, /Perubahan Belum Disimpan/)
    assert.match(hasilAcaraSource, /Buang & Pindah/)
    assert.match(hasilAcaraSource, /Halaman \{sementaraPage\} dari \{totalSementaraPages\}/)
  })

  it('5. Verif Estafet is disabled in Admin navigation and redirects to Verif Payment, and Dashboard Aktivitas Wasit uses AdminPagination', () => {
    const sidebarSource = fs.readFileSync(
      path.join(process.cwd(), 'components/SidebarAdmin.tsx'),
      'utf8'
    )
    const verifEstafetSource = fs.readFileSync(
      path.join(process.cwd(), 'app/admin/verif-estafet/page.tsx'),
      'utf8'
    )
    const dashboardSource = fs.readFileSync(
      path.join(process.cwd(), 'app/admin/dashboard/page.tsx'),
      'utf8'
    )
    assert.doesNotMatch(sidebarSource, /\/admin\/verif-estafet/)
    assert.match(verifEstafetSource, /Verifikasi Estafet Dinonaktifkan/)
    assert.match(verifEstafetSource, /\/admin\/verif-payment/)
    assert.match(dashboardSource, /AdminPagination/)
  })

  it('6. GET /api/admin/dashboard enforces ADMIN auth and returns 5 operational queue counters', async () => {
    const unauthReq = new NextRequest('http://localhost/api/admin/dashboard')
    const unauthRes = await getAdminDashboard(unauthReq)
    assert.equal(unauthRes.status, 401)

    const managerToken = signJwt({ id: 'mgr-1', role: 'MANAGER', username: 'mgr' })
    const mgrReq = new NextRequest('http://localhost/api/admin/dashboard', {
      headers: { cookie: `auth_token=${managerToken}` },
    })
    const mgrRes = await getAdminDashboard(mgrReq)
    assert.equal(mgrRes.status, 403)

    const adminToken = signJwt({ id: 'adm-1', role: 'ADMIN', username: 'admin' })
    const adminReq = new NextRequest('http://localhost/api/admin/dashboard', {
      headers: { cookie: `auth_token=${adminToken}` },
    })
    const adminRes = await getAdminDashboard(adminReq)
    assert.equal(adminRes.status, 200)
    const body = await adminRes.json()
    assert.equal(body.success, true)
    assert.equal(typeof body.data.perluTindakan.dokumenPerluDitinjau, 'number')
    assert.equal(typeof body.data.perluTindakan.dokumenHarusDirevisi, 'number')
    assert.equal(typeof body.data.perluTindakan.pembayaranMenunggu, 'number')
    assert.equal(typeof body.data.perluTindakan.estafetMenunggu, 'number')
    assert.equal(typeof body.data.perluTindakan.hasilMenungguKurasi, 'number')
  })
})
