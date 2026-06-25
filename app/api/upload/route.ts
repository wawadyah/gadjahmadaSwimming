// app/api/upload/route.ts
import { NextResponse, NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

// Inisialisasi Supabase
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
)

export async function POST(req: NextRequest) {
  try {
    // 1. Validasi Token JWT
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

    // 2. Ambil semua file dari FormData dengan .getAll()
    const formData = await req.formData()
    const files = formData.getAll('file') as File[]

    if (!files || files.length === 0) {
      return NextResponse.json({ message: 'File tidak ditemukan' }, { status: 400 })
    }

    // Array untuk menampung semua public URL hasil upload
    const uploadedUrls: string[] = []

    // 3. Looping untuk memproses dan mengunggah setiap file
    for (const file of files) {
      // Konversi ke Buffer
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)

      // Generate nama file unik
      const fileExtension = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExtension}`
      
      // 💡 Menentukan folder tujuan berdasarkan nama asal file (opsional)
      // Jika nama file mengandung kata 'bukti' atau 'payment', satukan ke folder payments
      const isPayment = file.name.toLowerCase().includes('bukti') || file.name.toLowerCase().includes('payment')
      const folderTarget = isPayment ? 'payments' : 'atlet'
      const filePath = `${folderTarget}/${fileName}`

      console.log('Uploading:', filePath)

      // 4. Upload ke Supabase Storage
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

      // 5. Ambil Public URL
      const { data: urlData } = supabase.storage
        .from('gsc-assets')
        .getPublicUrl(filePath)

      uploadedUrls.push(urlData.publicUrl)
    }

    // 6. Kembalikan respon sukses beserta daftar URL
    return NextResponse.json({
      success: true,
      // Kembalikan 'imageUrl' (string) jika hanya 1 file agar backward-compatible dengan modal lama,
      // dan 'imageUrls' (array) jika menangani banyak file sekaligus.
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