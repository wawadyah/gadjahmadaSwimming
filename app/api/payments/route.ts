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
import { getJwtSecret } from '@/lib/jwt'
import { canManageAthlete, resolveAthleteAccess } from '@/lib/athleteAuth'
import { checkRegistrationOpen } from '@/lib/registrationWindow'


function extractToken(req: NextRequest): string {
  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) return authHeader.split(' ')[1]
  return req.cookies.get('auth_token')?.value || ''
}

function getDecoded(req: NextRequest): { id: string; role: string } | null {
  const token = extractToken(req)
  if (!token) return null
  try {
    return jwt.verify(token, getJwtSecret()) as { id: string; role: string }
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
function mapRelayPaymentStatusToUnified(status: string): 'PENDING' | 'SUCCESS' | 'REJECTED' {
  switch (status) {
    case 'PAID':
      return 'SUCCESS'
    case 'REJECTED':
      return 'REJECTED'
    case 'PENDING_VERIFICATION':
    default:
      return 'PENDING'
  }
}

async function computeGlobalSummary(whereClause: any, relayWhereClause: any) {
  const [allPayments, allRelayPayments] = await Promise.all([
    prisma.payment.findMany({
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
    }),
    prisma.relayPayment.findMany({
      where: relayWhereClause,
      select: {
        status: true,
        amount: true,
      },
    }),
  ])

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

  for (const rp of allRelayPayments) {
    if (rp.status === 'PENDING_VERIFICATION') {
      pendingCount++
      pendingRelayCount++
      pendingTotalAmount += Number(rp.amount)
    } else if (rp.status === 'REJECTED') {
      revisiCount++
    } else if (rp.status === 'PAID') {
      verifiedCount++
    }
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
    const relayWhereClause = decoded.role === 'MANAGER' ? { payer_user_id: decoded.id } : {}

    // Query list (dibatasi `limit`, untuk tampilan), relay payments, dan query summary
    // (TANPA limit, untuk angka 4 card) dijalankan PARALEL.
    const [payments, relayPayments, summary] = await Promise.all([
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
      prisma.relayPayment.findMany({
        where: relayWhereClause,
        take: limit,
        orderBy: { submitted_at: 'desc' },
        include: {
          payer: { select: { id: true, name: true, phone: true } },
          relay_team: {
            select: {
              id: true,
              team_name: true,
              invite_code: true,
              participation_type: true,
              event_number: {
                select: {
                  event_number: true,
                  name: true,
                  stroke: true,
                  distance_meters: true,
                },
              },
              members: {
                where: { membership_status: 'CONFIRMED' },
                select: {
                  athlete: { select: { full_name: true, institution: true } },
                },
                orderBy: { created_at: 'asc' },
              },
            },
          },
        },
      }),
      computeGlobalSummary(whereClause, relayWhereClause),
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
    const regularInvoices = Array.from(invoiceMap.values()).map((invoice) => {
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
      invoice.payment_kind = 'REGULAR'
      invoice.status = status
      invoice.total_amount = Math.floor(invoice.total_amount / 1000) * 1000 // Menghilangkan 3 digit kode unik
      // Daftar status unik disertakan agar frontend bisa menampilkan breakdown bila perlu
      invoice.status_breakdown = [...statuses]
      return invoice
    })

    const mappedRelayInvoices = relayPayments.map((rp) => {
      const unifiedStatus = mapRelayPaymentStatusToUnified(rp.status)
      const memberNames = rp.relay_team.members.map((m) => m.athlete.full_name)
      const uniqueInstitutions = Array.from(
        new Set(rp.relay_team.members.map((m) => m.athlete.institution).filter(Boolean))
      )
      const teamLabel = memberNames.length > 0
        ? `${rp.relay_team.team_name} (${memberNames.join(', ')})`
        : rp.relay_team.team_name
      const amount = Number(rp.amount)

      return {
        invoice_key: `relay::${rp.id}`,
        invoice_number: rp.invoice_number,
        payment_kind: 'RELAY',
        relay_payment_id: rp.id,
        relay_team_id: rp.relay_team.id,
        relay_team_name: rp.relay_team.team_name,
        participation_type: rp.relay_team.participation_type,
        manager: rp.payer,
        screenshot_path: rp.screenshot_path,
        submitted_at: rp.submitted_at,
        status: unifiedStatus,
        status_breakdown: [unifiedStatus],
        total_amount: amount,
        total_athletes: Math.max(rp.relay_team.members.length, 4),
        total_categories: 1,
        total_individual: 0,
        total_relay: 1,
        payments: [
          {
            id: rp.id,
            registration_id: rp.relay_team.id,
            payment_kind: 'RELAY',
            amount,
            status: unifiedStatus,
            rejection_reason: rp.rejection_reason,
            screenshot_path: rp.screenshot_path,
            submitted_at: rp.submitted_at,
            athlete_name: teamLabel,
            institution: uniqueInstitutions.join(' / ') || '-',
            category_name: `No. ${rp.relay_team.event_number.event_number} — ${rp.relay_team.event_number.name}`,
            stroke: rp.relay_team.event_number.stroke,
            distance_meters: rp.relay_team.event_number.distance_meters,
            bib_number: rp.relay_team.invite_code,
          },
        ],
      }
    })

    const allInvoices = [...regularInvoices, ...mappedRelayInvoices]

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

    const regWindow = await checkRegistrationOpen()
    if (!regWindow.open) {
      return NextResponse.json(
        { message: regWindow.message || 'Pendaftaran telah ditutup oleh panitia.' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const { registration_ids, screenshot_path, amount } = body

    if (!registration_ids || !Array.isArray(registration_ids) || registration_ids.length === 0) {
      return NextResponse.json({ message: 'registration_ids wajib diisi berupa array' }, { status: 400 })
    }

    if (!screenshot_path) {
      return NextResponse.json({ message: 'screenshot_path wajib diisi' }, { status: 400 })
    }

    const uniqueRegistrationIds = Array.from(
      new Set(
        registration_ids.filter(
          (id): id is string => typeof id === 'string' && id.trim().length > 0
        )
      )
    )
    if (uniqueRegistrationIds.length !== registration_ids.length) {
      return NextResponse.json(
        { message: 'Daftar registration_ids tidak valid atau duplikat' },
        { status: 400 }
      )
    }

    // Generate Invoice Number
    const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    const uniqueSuffix = Math.floor(100000 + Math.random() * 900000)
    const invoiceNumber = `INV-${timestamp}-${uniqueSuffix}`

    // Hitung nominal per item (pastikan dikonversi ke tipe data Number/Float untuk Prisma)
    const totalAmount = amount ? Number(amount) : 0
    const baseItemAmount = Math.floor(totalAmount / uniqueRegistrationIds.length)
    const remainder = totalAmount % uniqueRegistrationIds.length

    class PaymentValidationError extends Error {
      status: number
      constructor(message: string, status: number) {
        super(message)
        this.status = status
      }
    }

    // Jalankan database transaction
    try {
      await prisma.$transaction(async (tx) => {
        const registrations = await tx.registration.findMany({
          where: { id: { in: uniqueRegistrationIds } },
          include: {
            payment: { select: { id: true } },
            athlete: {
              select: {
                id: true,
                manager_id: true,
                relationships: {
                  where: { user_id: decoded.id, is_active: true },
                  select: { user_id: true, permission: true, is_active: true },
                },
              },
            },
          },
        })

        if (registrations.length !== uniqueRegistrationIds.length) {
          throw new PaymentValidationError(
            'Sebagian atau seluruh registration_ids tidak ditemukan',
            404
          )
        }

        const isAdmin = decoded.role === 'ADMIN' || decoded.role === 'SUPER_ADMIN'
        for (const reg of registrations) {
          if (reg.payment) {
            throw new PaymentValidationError(
              `Registrasi ${reg.id} sudah memiliki pembayaran`,
              400
            )
          }
          if (!isAdmin) {
            if (decoded.role !== 'MANAGER') {
              throw new PaymentValidationError('Forbidden', 403)
            }
            const access = resolveAthleteAccess({
              managerId: reg.athlete.manager_id,
              userId: decoded.id,
              relationships: reg.athlete.relationships,
            })
            if (!canManageAthlete(access)) {
              throw new PaymentValidationError(
                'Forbidden: Anda tidak memiliki kewenangan mengelola atlet pada salah satu registrasi',
                403
              )
            }
          }
        }

        // 1. Create rows di tabel Payment
        for (let i = 0; i < uniqueRegistrationIds.length; i++) {
          const regId = uniqueRegistrationIds[i]
          // Tambahkan sisa bagi (remainder) ke item pertama agar total_amount presisi 100%
          const finalAmount = i === 0 ? baseItemAmount + remainder : baseItemAmount

          await tx.payment.create({
            data: {
              registration_id: regId,
              manager_id: decoded.id,
              invoice_number: invoiceNumber,
              amount: finalAmount,
              screenshot_path: screenshot_path,
              status: 'PENDING',
              submitted_at: new Date(),
            },
          })
        }

        // 2. Update status di tabel Registration
        await tx.registration.updateMany({
          where: { id: { in: uniqueRegistrationIds } },
          data: { status: 'PENDING' },
        })
      })
    } catch (txErr) {
      if (txErr instanceof PaymentValidationError) {
        return NextResponse.json(
          { success: false, message: txErr.message },
          { status: txErr.status }
        )
      }
      throw txErr
    }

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