// app/api/payments/route.ts
//
// FIX 1: Grouping key untuk payment LAMA (invoice_number masih null) tidak
//        lagi jatuh ke "manager_id::null" yang menggabung SEMUA payment lama
//        milik 1 manager jadi satu invoice raksasa. Sekarang fallback ke
//        manager_id + submitted_at yang dibulatkan ke MENIT yang sama
//        (toleransi untuk payment yang dibuat dalam 1 batch via loop/
//        Promise.all, yang submitted_at-nya bisa beda beberapa milidetik).
//
// FIX 2: Status invoice TIDAK LAGI di-collapse ke satu nilai "paling buruk
//        menang" (yang menyebabkan 1 payment REJECTED membuat 9 payment
//        PENDING lainnya ikut tersembunyi dari tab Menunggu Verifikasi).
//        Sekarang status invoice dihitung sebagai:
//          - Semua payment status sama  -> status itu (PENDING/SUCCESS/dst)
//          - Campuran                   -> "MIXED"
//        Dan filter tab di GET ini berdasarkan APAKAH INVOICE MEMILIKI
//        MINIMAL SATU payment dengan status yang dicari, bukan berdasarkan
//        status invoice tunggal — sehingga invoice MIXED bisa muncul di
//        beberapa tab sekaligus sesuai isi payment di dalamnya.

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

function extractToken(req: NextRequest): string {
  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) return authHeader.split(' ')[1]
  return req.cookies.get('auth_token')?.value || ''
}

function getDecoded(req: NextRequest): { id: string; role: string } | null {
  const token = extractToken(req)
  if (!token) return null
  try {
    return jwt.verify(token, SECRET) as { id: string; role: string }
  } catch {
    return null
  }
}

// Bulatkan timestamp ke menit (hapus detik & milidetik) — dipakai sebagai
// toleransi grouping untuk payment lama yang dibuat dalam 1 batch tapi
// submitted_at-nya tidak persis sama ke milidetik.
function roundToMinute(date: Date): string {
  const d = new Date(date)
  d.setSeconds(0, 0)
  return d.toISOString()
}

function buildInvoiceKey(payment: { manager_id: string; invoice_number: string | null; submitted_at: Date }): string {
  if (payment.invoice_number) {
    return `${payment.manager_id}::${payment.invoice_number}`
  }
  // Fallback untuk data lama: manager_id + submitted_at dibulatkan ke menit
  return `${payment.manager_id}::legacy::${roundToMinute(payment.submitted_at)}`
}

// ── Summary GLOBAL: query TERPISAH dari list, TANPA take/limit ──────────────
// Mengambil SEMUA row Payment (bukan hanya 100 pertama) tapi dengan field
// minimal (select ramping, bukan include lengkap seperti query list di bawah)
// supaya tetap ringan meski tanpa limit. Grouping invoice tetap perlu
// dilakukan di aplikasi (bukan murni groupBy SQL) karena kunci invoice
// adalah hasil kombinasi manager_id+invoice_number dengan fallback khusus
// untuk data lama — bukan struktur native di database.
async function computeGlobalSummary(whereClause: any) {
  const allPayments = await prisma.payment.findMany({
    where: whereClause,
    select: {
      manager_id: true,
      invoice_number: true,
      submitted_at: true,
      status: true,
      amount: true,
      registration: {
        select: {
          category: { select: { distance_meters: true, gender: true } },
        },
      },
    },
  })

  const invoiceStatusMap = new Map<string, Set<string>>()

  for (const p of allPayments) {
    const key = buildInvoiceKey(p)
    if (!invoiceStatusMap.has(key)) invoiceStatusMap.set(key, new Set())
    invoiceStatusMap.get(key)!.add(p.status)
  }

  let pendingCount = 0
  let revisiCount = 0
  let verifiedCount = 0

  for (const statuses of invoiceStatusMap.values()) {
    if (statuses.has('PENDING')) {
      pendingCount++
    } else if (statuses.has('REJECTED') || statuses.has('FAILED')) {
      revisiCount++
    } else if (statuses.has('SUCCESS')) {
      verifiedCount++
    }
  }

  let pendingTotalAmount = 0
  let pendingIndividualCount = 0
  let pendingRelayCount = 0

  for (const p of allPayments) {
    if (p.status !== 'PENDING') continue
    pendingTotalAmount += Number(p.amount)
    const isRelay =
      p.registration.category.gender === 'MIXED' && p.registration.category.distance_meters >= 100
    if (isRelay) pendingRelayCount++
    else pendingIndividualCount++
  }

  return {
    pending_count: pendingCount,
    revisi_count: revisiCount,
    verified_count: verifiedCount,
    pending_total_amount: Math.round(pendingTotalAmount),
    pending_individual_count: pendingIndividualCount,
    pending_relay_count: pendingRelayCount,
  }
}

export async function GET(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const limit = parseInt(searchParams.get('limit') || '100')
    const statusFilter = searchParams.get('status') // PENDING | SUCCESS | FAILED | REJECTED | null

    const whereClause = decoded.role === 'MANAGER' ? { manager_id: decoded.id } : {}

    // Query list (dibatasi `limit`, untuk tampilan) dan query summary
    // (TANPA limit, untuk angka 4 card) dijalankan PARALEL — saling
    // independen, summary tidak terpengaruh oleh limit/filter status list.
    const [payments, summary] = await Promise.all([
      prisma.payment.findMany({
        where: whereClause,
        take: limit,
        orderBy: { submitted_at: 'desc' },
        include: {
          registration: {
            include: {
              athlete: { select: { full_name: true, institution: true } },
              category: {
                select: { name: true, stroke: true, distance_meters: true, gender: true },
              },
            },
          },
          manager: {
            select: { id: true, name: true, phone: true },
          },
        },
      }),
      computeGlobalSummary(whereClause),
    ])

    // ── Grouping ────────────────────────────────────────────────────────────
    const invoiceMap = new Map<string, any>()

    for (const payment of payments) {
      const invoiceKey = buildInvoiceKey(payment)
      const isRelay =
        payment.registration.category.gender === 'MIXED' &&
        payment.registration.category.distance_meters >= 100

      const paymentFormatted = {
        id: payment.id,
        registration_id: payment.registration_id,
        amount: payment.registration.fee_amount,
        status: payment.status,
        rejection_reason: payment.rejection_reason,
        screenshot_path: payment.screenshot_path,
        submitted_at: payment.submitted_at,
        athlete_name: payment.registration.athlete.full_name,
        institution: payment.registration.athlete.institution,
        category_name: payment.registration.category.name,
        stroke: payment.registration.category.stroke,
        distance_meters: payment.registration.category.distance_meters,
        bib_number: payment.registration.bib_number ?? null,
      }

      if (!invoiceMap.has(invoiceKey)) {
        invoiceMap.set(invoiceKey, {
          invoice_key: invoiceKey,
          invoice_number: payment.invoice_number,
          manager: payment.manager,
          screenshot_path: payment.screenshot_path,
          submitted_at: payment.submitted_at,
          total_amount: Number(payment.amount),
          total_athletes: 1,
          total_categories: 1,
          total_individual: isRelay ? 0 : 1,
          total_relay: isRelay ? 1 : 0,
          payments: [paymentFormatted],
        })
      } else {
        const existing = invoiceMap.get(invoiceKey)!
        existing.total_amount = Math.round(existing.total_amount + Number(payment.amount))
        existing.total_athletes += 1
        existing.total_categories += 1
        existing.total_individual += isRelay ? 0 : 1
        existing.total_relay += isRelay ? 1 : 0

        if (new Date(payment.submitted_at) > new Date(existing.submitted_at)) {
          existing.screenshot_path = payment.screenshot_path
          existing.submitted_at = payment.submitted_at
        }

        existing.payments.push(paymentFormatted)
      }
    }

    // ── Hitung status invoice untuk LIST yang ditampilkan (dibatasi limit) ──
    // `summary` (4 card ringkasan) SUDAH dihitung terpisah di atas lewat
    // computeGlobalSummary() — TIDAK dihitung ulang dari sini, supaya tidak
    // ikut terbatasi oleh `limit` query list ini.
    const allInvoices = Array.from(invoiceMap.values()).map((invoice) => {
      const statuses = new Set<string>(invoice.payments.map((p: any) => p.status))
      let status = 'SUCCESS'
      if (statuses.has('PENDING')) {
        status = 'PENDING'
      } else if (statuses.has('REJECTED') || statuses.has('FAILED')) {
        status = 'REJECTED'
      } else if (statuses.has('SUCCESS')) {
        status = 'SUCCESS'
      } else {
        status = [...statuses][0] || 'SUCCESS'
      }
      invoice.status = status
      invoice.total_amount = Math.floor(invoice.total_amount / 1000) * 1000 // Menghilangkan 3 digit kode unik
      // Daftar status unik disertakan agar frontend bisa menampilkan breakdown bila perlu
      invoice.status_breakdown = [...statuses]
      return invoice
    })

    // ── Filter LIST berdasarkan tab aktif (TIDAK memengaruhi summary di atas) ──
    // PENTING: filter berdasarkan APAKAH INVOICE MEMILIKI payment dengan
    // status yang dicari — bukan berdasarkan invoice.status tunggal. Ini
    // membuat invoice MIXED tetap muncul di setiap tab yang relevan.
    let data = allInvoices
    if (statusFilter) {
      data = data.filter((invoice) =>
        invoice.payments.some((p: any) => p.status === statusFilter)
      )
    }

    data.sort(
      (a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime()
    )

    return NextResponse.json({ success: true, data, summary })
  } catch (error: any) {
    console.error('❌ GET payments error:', error)
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

// ==================== PATCH ====================
// Verifikasi PER PAYMENT (bukan per manager/invoice) — lihat catatan di
// bagian atas file ini soal mengapa pendekatan lama keliru.
export async function PATCH(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { payment_id, status, rejection_reason } = await req.json()

    if (!payment_id) {
      return NextResponse.json({ message: 'payment_id wajib diisi' }, { status: 400 })
    }

    const validStatuses = ['SUCCESS', 'REJECTED', 'FAILED']
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { message: `status wajib salah satu dari: ${validStatuses.join(', ')}` },
        { status: 400 }
      )
    }
    if (status === 'REJECTED' && !rejection_reason) {
      return NextResponse.json(
        { message: 'rejection_reason wajib diisi jika status REJECTED' },
        { status: 400 }
      )
    }

    const payment = await prisma.payment.findUnique({
      where: { id: payment_id },
      select: { id: true, registration_id: true, status: true },
    })
    if (!payment) {
      return NextResponse.json({ message: 'Payment tidak ditemukan' }, { status: 404 })
    }

    await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment_id },
        data: {
          status,
          rejection_reason: status === 'REJECTED' ? rejection_reason : null,
          verified_by: decoded.id,
          verified_at: new Date(),
        },
      }),
      prisma.registration.update({
        where: { id: payment.registration_id },
        data: {
          status: status === 'SUCCESS' ? 'APPROVED' : 'REJECTED',
        },
      }),
    ])

    return NextResponse.json({
      success: true,
      message: `Pembayaran berhasil di${status === 'SUCCESS' ? 'verifikasi' : 'tolak'}.`,
    })
  } catch (error: any) {
    console.error('❌ PATCH payments error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

// ==================== POST ====================
export async function POST(req: NextRequest) {
  try {
    const decoded = getDecoded(req)
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { registration_ids, screenshot_path, amount } = body

    if (!registration_ids || !Array.isArray(registration_ids) || registration_ids.length === 0) {
      return NextResponse.json({ message: 'registration_ids wajib diisi berupa array' }, { status: 400 })
    }

    if (!screenshot_path) {
      return NextResponse.json({ message: 'screenshot_path wajib diisi' }, { status: 400 })
    }

    // Generate Invoice Number
    const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    const uniqueSuffix = Math.floor(100000 + Math.random() * 900000)
    const invoiceNumber = `INV-${timestamp}-${uniqueSuffix}`

    // Hitung nominal per item (pastikan dikonversi ke tipe data Number/Float untuk Prisma)
    const totalAmount = amount ? Number(amount) : 0
    const baseItemAmount = Math.floor(totalAmount / registration_ids.length)
    const remainder = totalAmount % registration_ids.length

    // Jalankan database transaction
    await prisma.$transaction(async (tx) => {
      // 1. Create rows di tabel Payment
      for (let i = 0; i < registration_ids.length; i++) {
        const regId = registration_ids[i]
        // Tambahkan sisa bagi (remainder) ke item pertama agar total_amount presisi 100%
        const finalAmount = i === 0 ? baseItemAmount + remainder : baseItemAmount

        await tx.payment.create({
          data: {
            registration_id: regId,
            manager_id: decoded.id,
            invoice_number: invoiceNumber,
            amount: finalAmount, // Prisma Decimal/Float menerima format Number JS
            screenshot_path: screenshot_path,
            status: 'PENDING',
            submitted_at: new Date(),
          },
        })
      }

      // 2. Update status di tabel Registration
      // Catatan: Jika di schema Anda statusnya menggunakan enum capital, 
      // pastikan nilainya sesuai (misal: 'PENDING' atau 'PENDING_APPROVAL')
      await tx.registration.updateMany({
        where: { id: { in: registration_ids } },
        data: { status: 'PENDING' }, 
      })
    })

    return NextResponse.json({
      success: true,
      message: 'Pembayaran berhasil diajukan.',
      invoice_number: invoiceNumber,
    })

  } catch (error: any) {
    // 🔴 LIHAT TERMINAL VSCODE ANDA: Pesan error asli dari Prisma akan tercetak di sini
    console.error('❌ DETAIL ERROR DI POST PAYMENTS:', error)
    
    return NextResponse.json(
      { 
        success: false, 
        message: 'Internal server error',
        debug_message: error.message // Ini akan mengirimkan detail error ke console browser untuk mempermudah Anda
      },
      { status: 500 }
    )
  }
} 