// app/api/payments/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'
import { Prisma } from '../../../generated' // sesuaikan path output generator Prisma kamu

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

function extractToken(req: NextRequest): string {
  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) return authHeader.split(' ')[1]
  return req.cookies.get('auth_token')?.value || ''
}

// Kunci pengelompokan 1 "invoice" = manager_id + screenshot_path
// (1 batch upload bukti transfer yang sama)
function invoiceKey(managerId: string, screenshotPath: string) {
  return `${managerId}::${screenshotPath}`
}

// Generate nomor invoice semu yang stabil dari kunci grup
// Contoh: INV-2026-<8 char hash dari managerId+screenshotPath>
function generateInvoiceNumber(managerId: string, screenshotPath: string, submittedAt: Date) {
  const year = submittedAt.getFullYear()
  const hash = Buffer.from(`${managerId}:${screenshotPath}`)
    .toString('base64')
    .replace(/[^A-Z0-9]/gi, '')
    .toUpperCase()
    .slice(0, 8)
  return `INV-${year}-${hash}`
}

// Tentukan status invoice (grup) berdasarkan status semua Payment di dalamnya
function deriveInvoiceStatus(statuses: string[]): 'PENDING' | 'SUCCESS' | 'FAILED' | 'REJECTED' | 'MIXED' {
  const unique = new Set(statuses)
  if (unique.size === 1) return statuses[0] as any
  if (unique.has('REJECTED') || unique.has('FAILED')) return 'MIXED'
  return 'MIXED'
}

// ==================== GET ====================
// List payment yang dikelompokkan per invoice (manager_id + screenshot_path)
export async function GET(req: NextRequest) {
  try {
    const token = extractToken(req)
    if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    let decoded: any
    try { decoded = jwt.verify(token, SECRET) }
    catch { return NextResponse.json({ message: 'Invalid token' }, { status: 401 }) }

    const role = decoded.role
    const userId = decoded.id

    if (!['ADMIN', 'SUPER_ADMIN', 'MANAGER'].includes(role)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status') // PENDING | SUCCESS | FAILED | REJECTED
    const managerIdFilter = searchParams.get('manager_id')
    const search = searchParams.get('search') // cari nama atlet / invoice
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '9')

    const where: Prisma.PaymentWhereInput = {}

    // Manager hanya bisa lihat pembayarannya sendiri
    if (role === 'MANAGER') {
      where.manager_id = userId
    } else if (managerIdFilter) {
      where.manager_id = managerIdFilter
    }

    const validStatuses = ['PENDING', 'SUCCESS', 'FAILED', 'REJECTED']
    if (status && validStatuses.includes(status)) {
      where.status = status as any
    }

    if (search) {
      where.registration = {
        athlete: {
          full_name: { contains: search, mode: 'insensitive' },
        },
      }
    }

    console.log('GET /api/payments — role:', role, '| where:', JSON.stringify(where))

    // Ambil seluruh payment yang relevan (grouping dilakukan di memori karena
    // tidak ada kolom invoice_id eksplisit di schema)
    const payments = await prisma.payment.findMany({
      where,
      include: {
        manager: {
          select: { id: true, name: true, institution: true },
        },
        registration: {
          select: {
            id: true,
            bib_number: true,
            fee_amount: true,
            category: {
              select: { id: true, name: true, stroke: true, distance_meters: true },
            },
            athlete: {
              select: { id: true, full_name: true, gender: true },
            },
          },
        },
      },
      orderBy: { submitted_at: 'desc' },
    })

    // ---------- Grouping jadi "invoice" ----------
    const groups = new Map<string, typeof payments>()
    for (const p of payments) {
      const key = invoiceKey(p.manager_id, p.screenshot_path)
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key)!.push(p)
    }

    let invoices = Array.from(groups.entries()).map(([key, items]) => {
      const first = items[0]
      const totalAmount = items.reduce((sum, p) => sum + Number(p.amount), 0)
      const statuses = items.map((p) => p.status)

      const individualCount = items.filter(
        (p) => !p.registration.category.name.toLowerCase().includes('estafet')
      ).length
      const relayCount = items.length - individualCount

      return {
        invoice_key: key,
        invoice_number: generateInvoiceNumber(first.manager_id, first.screenshot_path, first.submitted_at),
        manager: first.manager,
        screenshot_path: first.screenshot_path,
        submitted_at: first.submitted_at,
        status: deriveInvoiceStatus(statuses),
        total_amount: totalAmount,
        total_athletes: new Set(items.map((p) => p.registration.athlete.id)).size,
        total_categories: items.length,
        total_individual: individualCount,
        total_relay: relayCount,
        payments: items.map((p) => ({
          id: p.id,
          registration_id: p.registration_id,
          amount: p.amount,
          status: p.status,
          rejection_reason: p.rejection_reason,
          athlete_name: p.registration.athlete.full_name,
          category_name: p.registration.category.name,
          stroke: p.registration.category.stroke,
          distance_meters: p.registration.category.distance_meters,
          bib_number: p.registration.bib_number,
        })),
      }
    })

    // Urutkan invoice dari yang paling baru disubmit
    invoices.sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime())

    // ---------- Pagination manual di level invoice ----------
    const totalItems = invoices.length
    const skip = (page - 1) * limit
    const paginated = invoices.slice(skip, skip + limit)

    return NextResponse.json({
      success: true,
      data: paginated,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
      },
    })
  } catch (error: any) {
    console.error('❌ GET payments error:', error)
    return NextResponse.json(
      { message: 'Internal server error', error: error.message },
      { status: 500 }
    )
  }
}

// ==================== POST ====================
// Manager mengirim bukti pembayaran untuk seluruh registration PENDING miliknya
export async function POST(req: NextRequest) {
  try {
    const token = extractToken(req)
    if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    let decoded: any
    try { decoded = jwt.verify(token, SECRET) }
    catch { return NextResponse.json({ message: 'Invalid token' }, { status: 401 }) }

    if (decoded.role !== 'MANAGER') {
      return NextResponse.json({ message: 'Forbidden: Hanya Manager yang dapat mengirim bukti pendaftaran' }, { status: 403 })
    }

    const managerId = decoded.id
    const { athlete_id, registration_ids, receipt_url } = await req.json()

    if (!receipt_url) {
      return NextResponse.json({ message: 'receipt_url wajib dilampirkan' }, { status: 400 })
    }
    if (!athlete_id && !registration_ids) {
      return NextResponse.json(
        { message: 'Wajib menyertakan athlete_id atau registration_ids[]' },
        { status: 400 }
      )
    }

    const result = await prisma.$transaction(async (tx) => {
      // Cari registrasi PENDING milik manager ini, baik berdasarkan 1 atlet
      // atau berdasarkan daftar registration_ids spesifik (mendukung 1 invoice
      // berisi beberapa atlet sekaligus)
      const pendingRegistrations = await tx.registration.findMany({
        where: {
          manager_id: managerId,
          status: 'PENDING',
          ...(athlete_id ? { athlete_id } : {}),
          ...(registration_ids ? { id: { in: registration_ids } } : {}),
          payment: null, // pastikan belum punya payment (relasi 1:1 unik)
        },
      })

      if (pendingRegistrations.length === 0) {
        throw new Error('Tidak ada pendaftaran nomor lomba berstatus PENDING yang belum dibayar.')
      }

      const createdPayments = []
      for (const reg of pendingRegistrations) {
        const payment = await tx.payment.create({
          data: {
            registration_id: reg.id,
            manager_id: managerId,
            amount: reg.fee_amount,
            screenshot_path: receipt_url,
            status: 'PENDING',
          },
        })
        createdPayments.push(payment)
      }

      return createdPayments
    })

    return NextResponse.json({
      success: true,
      message: `Berhasil mengirim bukti transfer untuk ${result.length} nomor lomba.`,
      data: result,
    }, { status: 201 })

  } catch (error: any) {
    console.error('❌ POST payments error:', error)
    return NextResponse.json({ message: error.message || 'Internal server error' }, { status: 500 })
  }
}

// ==================== PATCH ====================
// Admin verifikasi 1 invoice (grup payment) sekaligus: Terima / Tolak
export async function PATCH(req: NextRequest) {
  try {
    const token = extractToken(req)
    if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    let decoded: any
    try { decoded = jwt.verify(token, SECRET) }
    catch { return NextResponse.json({ message: 'Invalid token' }, { status: 401 }) }

    if (decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden: Hanya Admin yang dapat memverifikasi pembayaran' }, { status: 403 })
    }

    const adminId = decoded.id
    const body = await req.json()
    const { manager_id, screenshot_path, status, rejection_reason } = body

    // manager_id + screenshot_path = kunci invoice yang mau diverifikasi
    if (!manager_id || !screenshot_path) {
      return NextResponse.json(
        { message: 'manager_id dan screenshot_path wajib dilampirkan (kunci invoice)' },
        { status: 400 }
      )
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

    // Ambil semua payment dalam grup invoice ini
    const paymentsInInvoice = await prisma.payment.findMany({
      where: { manager_id, screenshot_path },
      select: { id: true, registration_id: true },
    })

    if (paymentsInInvoice.length === 0) {
      return NextResponse.json({ message: 'Invoice tidak ditemukan' }, { status: 404 })
    }

    const paymentIds = paymentsInInvoice.map((p) => p.id)
    const registrationIds = paymentsInInvoice.map((p) => p.registration_id)

    await prisma.$transaction([
      // Update seluruh Payment dalam grup sekaligus
      prisma.payment.updateMany({
        where: { id: { in: paymentIds } },
        data: {
          status,
          rejection_reason: status === 'REJECTED' ? rejection_reason : null,
          verified_by: adminId,
          verified_at: new Date(),
        },
      }),
      // Sinkronkan status Registration terkait
      prisma.registration.updateMany({
        where: { id: { in: registrationIds } },
        data: {
          status: status === 'SUCCESS' ? 'APPROVED' : 'REJECTED',
        },
      }),
    ])

    return NextResponse.json({
      success: true,
      message: `${paymentIds.length} pembayaran dalam invoice berhasil di${status === 'SUCCESS' ? 'verifikasi' : 'tolak'}.`,
    })

  } catch (error: any) {
    console.error('❌ PATCH payments error:', error)
    return NextResponse.json(
      { message: 'Internal server error', error: error.message },
      { status: 500 }
    )
  }
}
