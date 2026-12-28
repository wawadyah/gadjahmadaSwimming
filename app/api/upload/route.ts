// app/api/upload/route.ts
import { NextResponse, NextRequest } from 'next/server'
import { verifyJwt } from '@/lib/jwt'
import { checkRateLimit, rateLimitExceededResponse } from '@/lib/rateLimit'
import { validatePaymentProofFile } from '@/lib/relayPayment'
import { uploadAsset } from '@/lib/storage'

const DOC_TYPE_LABEL: Record<string, string> = {
  STUDENT_CARD:  'Surat Keterangan Mahasiswa Aktif',
  CERTIFICATE:   'Akta Kelahiran',
  IDENTITY_CARD: 'KTP',
  PHOTO:         'Foto',
  HEALTH_CERT:   'Surat Keterangan Sehat',
  OTHER:         'Dokumen',
}

function sanitizeForFilename(input: string): string {
  return input.replace(/[\/\\:*?"<>|]/g, '').trim()
}

function buildFileName(fullName: string | null, docType: string | null, originalName: string): string {
  const ext = originalName.split('.').pop() || 'pdf'

  if (!fullName || !docType) {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${ext}`
  }

  const docLabel    = DOC_TYPE_LABEL[docType] ?? docType
  const safeName    = sanitizeForFilename(fullName)
  const safeDocLabel = sanitizeForFilename(docLabel)
  const suffix      = Date.now().toString(36)

  return `${safeName}_${safeDocLabel}_${suffix}.${ext}`
}

export async function POST(req: NextRequest) {
  try {
    // ── Auth ────────────────────────────────────────────────────────────────
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.split(' ')[1]
      : req.cookies.get('auth_token')?.value || ''

    if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

    let decoded: { id?: string }
    try {
      decoded = verifyJwt<{ id?: string }>(token)
    } catch {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 })
    }

    const rl = checkRateLimit(`upload:${decoded.id || 'anon'}`, 30, 10 * 60 * 1000)
    if (!rl.allowed) {
      return rateLimitExceededResponse(rl.retryAfterSeconds)
    }

    // ── Parse FormData ───────────────────────────────────────────────────────
    // FIX: Hapus validasi Content-Type yang strict — Next.js/browser kadang
    // mengirim boundary dalam format yang sedikit berbeda. Langsung coba parse,
    // tangkap error jika gagal dengan pesan yang jelas.
    let formData: FormData
    try {
      formData = await req.formData()
    } catch (parseError: unknown) {
      console.error('❌ Gagal parse FormData:', parseError)
      console.error('Content-Type diterima:', req.headers.get('content-type'))
      return NextResponse.json(
        {
          success: false,
          message: 'Gagal membaca data upload. Pastikan request menggunakan multipart/form-data dan tidak menyertakan Content-Type header secara manual.',
        },
        { status: 400 }
      )
    }

    const files     = formData.getAll('file') as File[]
    const fullNames = formData.getAll('full_name') as string[]
    const docTypes  = formData.getAll('doc_type') as string[]

    if (!files || files.length === 0) {
      return NextResponse.json({ message: 'File tidak ditemukan dalam request' }, { status: 400 })
    }

    // ── Upload ke Supabase ───────────────────────────────────────────────────
    const uploadedUrls: string[] = []

    for (let i = 0; i < files.length; i++) {
      const file      = files[i]
      const fullName  = fullNames[i] ?? null
      const docType   = docTypes[i] ?? null

      const bytes  = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)

      const fileName = buildFileName(fullName, docType, file.name)

     const isPayment = 
        docType === 'PAYMENT_PROOF' || 
        docType === 'PAYMENT' ||
        (!fullName && (
          file.name.toLowerCase().includes('bukti') ||
          file.name.toLowerCase().includes('payment')
        ))

      const folderTarget = isPayment ? 'payments' : 'atlet'
      if (isPayment) {
        const validation = validatePaymentProofFile(buffer, file.name, file.type)
        if (!validation.valid) {
          return NextResponse.json(
            { success: false, message: validation.message },
            { status: 400 }
          )
        }
      }
      const filePath     = `${folderTarget}/${fileName}`

      console.log('📤 Uploading ke folder:', folderTarget, '-> Path:', filePath)

      const publicUrl = await uploadAsset(filePath, buffer, file.type)
      uploadedUrls.push(publicUrl)
    }

    return NextResponse.json({
      success:   true,
      imageUrl:  uploadedUrls[0], // Tetap return string untuk single upload compatibility
      imageUrls: uploadedUrls,
    })
    
  } catch (error: unknown) {
    console.error('❌ Upload Error:', error)
    const message =
      error instanceof Error ? error.message : 'Gagal memproses unggahan dokumen.'
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    )
  }
}