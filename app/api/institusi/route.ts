// app/api/institusi/route.ts
//
// Proxy server-side untuk search nama institusi.
//
// PENTING — keterbatasan yang harus disadari:
//   - Untuk PERGURUAN TINGGI: memakai wrapper publik PDDikti pihak ketiga
//     (pddikti.rone.dev), BUKAN API resmi Kemendiktisaintek. Wrapper ini
//     punya mekanisme "traffic protection" yang bisa mengembalikan HTTP 503
//     saat trafik tinggi, dan bisa berhenti dikembangkan/down kapan saja
//     karena bukan layanan resmi pemerintah.
//   - Untuk SMA: TIDAK ADA API publik resmi maupun wrapper pihak ketiga yang
//     menyediakan search-by-nama (yang ditemukan hanya search-by-NPSN, kurang
//     cocok untuk dropdown-search). Untuk jenjang SMA, endpoint ini akan
//     selalu mengembalikan array kosong dengan flag `unsupported: true` —
//     frontend WAJIB fallback ke text-input manual untuk kasus ini.
//
// Penggunaan:
//   GET /api/institusi?type=PT&q=gadjah+mada
//   GET /api/institusi?type=SMA&q=apa+saja   -> selalu { unsupported: true, data: [] }

import { NextRequest, NextResponse } from 'next/server'

const PDDIKTI_BASE_URL = 'https://pddikti.rone.dev/api'
const TIMEOUT_MS = 6000

async function fetchWithTimeout(url: string, timeoutMs: number) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { signal: controller.signal })
  } finally {
    clearTimeout(timeout)
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type') // 'SMA' | 'PT'
    const q = searchParams.get('q')?.trim()

    if (!q || q.length < 3) {
      return NextResponse.json({ success: true, data: [], message: 'Ketik minimal 3 karakter' })
    }

    if (type === 'SMA') {
      // Tidak ada sumber data resmi/stabil untuk search SMA by nama.
      // Frontend WAJIB menangani flag `unsupported` ini dengan fallback manual.
      return NextResponse.json({
        success: true,
        unsupported: true,
        message: 'Pencarian institusi SMA belum didukung, silakan isi manual',
        data: [],
      })
    }

    if (type !== 'PT') {
      return NextResponse.json({ message: 'type wajib SMA atau PT' }, { status: 400 })
    }

    const targetUrl = `${PDDIKTI_BASE_URL}/search/all/${encodeURIComponent(q)}/`
    const upstream = await fetchWithTimeout(targetUrl, TIMEOUT_MS)

    if (!upstream.ok) {
      // Termasuk kasus HTTP 503 dari "traffic protection" PDDikti wrapper
      console.error(`⚠️ PDDikti upstream error: ${upstream.status} for query "${q}"`)
      return NextResponse.json({
        success: false,
        message: 'Layanan pencarian institusi sedang tidak tersedia, silakan isi manual',
        data: [],
      }, { status: 502 })
    }

    const json = await upstream.json()
    const ptList = json?.data?.pt ?? []

    // Field di dalam objek `pt` belum terkonfirmasi 100% (kemungkinan nama_pt/kode_pt
    // atau nm_pt/kode_pt, dsb tergantung versi upstream) — kode defensif untuk
    // beberapa kemungkinan nama field.
    const formatted = (Array.isArray(ptList) ? ptList : []).map((item: any) => ({
      id: item.id ?? item.kode_pt ?? item.kode ?? null,
      name: item.nama_pt ?? item.nama ?? item.nm_pt ?? item.name ?? 'Tidak diketahui',
      raw: item, // disertakan untuk debugging jika field di atas tidak sesuai data asli
    }))

    return NextResponse.json({ success: true, data: formatted })
  } catch (error: any) {
    console.error('❌ GET institusi proxy error:', error?.name === 'AbortError' ? 'Timeout' : error)
    return NextResponse.json({
      success: false,
      message: 'Layanan pencarian institusi sedang tidak tersedia, silakan isi manual',
      data: [],
    }, { status: 502 })
  }
}
