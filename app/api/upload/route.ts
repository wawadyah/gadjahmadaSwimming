  // app/api/upload/route.ts
  import { NextResponse, NextRequest } from 'next/server'
  import { createClient } from '@supabase/supabase-js'
  import jwt from 'jsonwebtoken'

  const SECRET = process.env.JWT_SECRET || 'super-secret-key'

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  )

  // Label tampilan untuk tiap doc_type — dipakai sebagai bagian "JENIS DOKUMEN"
  // pada nama file. Hanya 2 jenis dokumen atlet yang relevan untuk form ini;
  // sisanya (PHOTO, IDENTITY_CARD, OTHER) tetap didukung untuk kompatibilitas
  // fitur lain yang mungkin masih memakai route upload ini (misal bukti bayar).
  const DOC_TYPE_LABEL: Record<string, string> = {
    STUDENT_CARD: 'Surat Keterangan Mahasiswa Aktif',
    CERTIFICATE: 'Akta Kelahiran',
    IDENTITY_CARD: 'KTP',
    PHOTO: 'Foto',
    HEALTH_CERT: 'Surat Keterangan Sehat',
    OTHER: 'Dokumen',
  }

  // Hanya membersihkan karakter yang BENAR-BENAR tidak valid di nama file
  // (bisa merusak path storage). Spasi dan karakter biasa lain dibiarkan apa
  // adanya sesuai keputusan produk.
  function sanitizeForFilename(input: string): string {
    return input.replace(/[\/\\:*?"<>|]/g, '').trim()
  }

  function buildFileName(fullName: string | null, docType: string | null, originalName: string): string {
    const ext = originalName.split('.').pop() || 'pdf'

    if (!fullName || !docType) {
      // Fallback ke skema lama (Date.now + random) jika metadata tidak dikirim —
      // menjaga kompatibilitas untuk pemanggil lain yang belum mengirim fullName/doc_type
      return `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${ext}`
    }

    const docLabel = DOC_TYPE_LABEL[docType] ?? docType
    const safeName = sanitizeForFilename(fullName)
    const safeDocLabel = sanitizeForFilename(docLabel)

    // Tambahkan suffix timestamp pendek untuk menghindari nama file identik
    // tertimpa jika atlet yang sama upload ulang dokumen yang sama
    const suffix = Date.now().toString(36)

    return `${safeName}_${safeDocLabel}_${suffix}.${ext}`
  }

  export async function POST(req: NextRequest) {
    try {
      const authHeader = req.headers.get('authorization')
      let token = ''
      if (authHeader?.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1]
      } else {
        token = req.cookies.get('auth_token')?.value || ''
      }

      if (!token) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
      }

      try {
        jwt.verify(token, SECRET)
      } catch {
        return NextResponse.json({ message: 'Invalid token' }, { status: 401 })
      }

      const formData = await req.formData()
      const files = formData.getAll('file') as File[]

      // Metadata baru: nama atlet & jenis dokumen, dikirim 1:1 dengan `files`
      // (karena pemanggil saat ini mengupload 1 file per request, array ini
      // biasanya berisi 1 elemen — tapi tetap didukung untuk banyak file).
      const fullNames = formData.getAll('full_name') as string[]
      const docTypes = formData.getAll('doc_type') as string[]

      if (!files || files.length === 0) {
        return NextResponse.json({ message: 'File tidak ditemukan' }, { status: 400 })
      }

      const uploadedUrls: string[] = []

      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const fullName = fullNames[i] ?? null
        const docType = docTypes[i] ?? null

        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)

        const fileName = buildFileName(fullName, docType, file.name)

        // Folder tujuan: dokumen atlet (fullName+docType ada) -> 'atlet',
        // selain itu (misal bukti pembayaran dari fitur lain) -> deteksi lama tetap dipakai
        const isPayment = !fullName && (file.name.toLowerCase().includes('bukti') || file.name.toLowerCase().includes('payment'))
        const folderTarget = isPayment ? 'payments' : 'atlet'
        const filePath = `${folderTarget}/${fileName}`

        console.log('Uploading:', filePath)

        const { error: uploadError } = await supabase.storage
          .from('gsc-assets')
          .upload(filePath, buffer, {
            contentType: file.type,
            upsert: true,
          })

        if (uploadError) {
          console.error(`Supabase upload error bagi file ${file.name}:`, uploadError)
          throw new Error(`Gagal mengunggah ${file.name}: ${uploadError.message}`)
        }

        const { data: urlData } = supabase.storage
          .from('gsc-assets')
          .getPublicUrl(filePath)

        uploadedUrls.push(urlData.publicUrl)
      }

      return NextResponse.json({
        success: true,
        imageUrl: uploadedUrls[0],
        imageUrls: uploadedUrls,
      })

    } catch (error: any) {
      console.error('❌ Upload Error:', error)
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 500 }
      )
    }
  }
