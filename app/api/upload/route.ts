// app/api/upload/route.ts
import { NextResponse, NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
)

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

    try {
      jwt.verify(token, SECRET)
    } catch {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 })
    }

    // ── Parse FormData ───────────────────────────────────────────────────────
    // FIX: Hapus validasi Content-Type yang strict — Next.js/browser kadang
    // mengirim boundary dalam format yang sedikit berbeda. Langsung coba parse,
    // tangkap error jika gagal dengan pesan yang jelas.
    let formData: FormData
    try {
      formData = await req.formData()
    } catch (parseError: any) {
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
      const filePath     = `${folderTarget}/${fileName}`

      console.log('📤 Uploading ke folder:', folderTarget, '-> Path:', filePath)

      const { error: uploadError } = await supabase.storage
        .from('gsc-assets')
        .upload(filePath, buffer, {
          contentType: file.type,
          upsert: true,
        })

      if (uploadError) {
        console.error(`Supabase upload error untuk ${file.name}:`, uploadError)
        throw new Error(`Gagal mengunggah ${file.name}: ${uploadError.message}`)
      }

      const { data: urlData } = supabase.storage
        .from('gsc-assets')
        .getPublicUrl(filePath)

      uploadedUrls.push(urlData.publicUrl)
    }

    return NextResponse.json({
      success:   true,
      imageUrl:  uploadedUrls[0], // Tetap return string untuk single upload compatibility
      imageUrls: uploadedUrls,
    })
    
  } catch (error: any) {
    console.error('❌ Upload Error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal memproses unggahan dokumen.' },
      { status: 500 }
    )
  }
}