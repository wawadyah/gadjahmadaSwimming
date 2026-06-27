// app/api/wilayah/route.ts
//
// Proxy server-side untuk API publik wilayah Indonesia (emsifa/api-wilayah-indonesia,
// dihosting statis di GitHub Pages). Dibuat sebagai proxy (bukan fetch langsung dari
// client) supaya:
//   1. Tidak terkena masalah CORS dari browser.
//   2. Ada satu titik kontrol timeout & fallback kalau API eksternal down/lambat.
//
// PERINGATAN: API eksternal ini di-hosting gratis di GitHub Pages tanpa SLA resmi,
// dan punya batas bandwidth bulanan. Selalu sediakan fallback input manual di UI
// untuk kasus API ini gagal/lambat.
//
// Penggunaan:
//   GET /api/wilayah?level=province
//   GET /api/wilayah?level=regency&province_id=32
//   GET /api/wilayah?level=district&regency_id=3201

import { NextRequest, NextResponse } from 'next/server'

const BASE_URL = 'https://emsifa.github.io/api-wilayah-indonesia/api'
const TIMEOUT_MS = 5000

async function fetchWithTimeout(url: string, timeoutMs: number) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, { signal: controller.signal })
    return res
  } finally {
    clearTimeout(timeout)
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const level = searchParams.get('level') // province | regency | district
    const provinceId = searchParams.get('province_id')
    const regencyId = searchParams.get('regency_id')

    let targetUrl = ''

    if (level === 'province') {
      targetUrl = `${BASE_URL}/provinces.json`
    } else if (level === 'regency') {
      if (!provinceId) {
        return NextResponse.json({ message: 'province_id wajib diisi untuk level=regency' }, { status: 400 })
      }
      targetUrl = `${BASE_URL}/regencies/${provinceId}.json`
    } else if (level === 'district') {
      if (!regencyId) {
        return NextResponse.json({ message: 'regency_id wajib diisi untuk level=district' }, { status: 400 })
      }
      targetUrl = `${BASE_URL}/districts/${regencyId}.json`
    } else {
      return NextResponse.json(
        { message: 'level wajib salah satu dari: province, regency, district' },
        { status: 400 }
      )
    }

    const upstream = await fetchWithTimeout(targetUrl, TIMEOUT_MS)

    if (!upstream.ok) {
      console.error(`⚠️ Wilayah API upstream error: ${upstream.status} for ${targetUrl}`)
      return NextResponse.json(
        { success: false, message: 'Layanan data wilayah sedang tidak tersedia', data: [] },
        { status: 502 }
      )
    }

    const data = await upstream.json()
    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    // Termasuk kasus timeout (AbortError) — dianggap sebagai upstream tidak tersedia
    console.error('❌ GET wilayah proxy error:', error?.name === 'AbortError' ? 'Timeout' : error)
    return NextResponse.json(
      { success: false, message: 'Layanan data wilayah sedang tidak tersedia, silakan isi manual', data: [] },
      { status: 502 }
    )
  }
}
