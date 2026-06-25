import { NextResponse, NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'super-secret-key'

// Inisialisasi Supabase langsung — tidak perlu cookies untuk storage upload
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

    // 2. Ambil file dari FormData
    const formData = await req.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ message: 'File tidak ditemukan' }, { status: 400 })
    }

    // 3. Konversi ke Buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // 4. Generate nama file unik
    const fileExtension = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExtension}`
    const filePath = `atlet/${fileName}`

    console.log('Uploading:', filePath)
    console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)

    // 5. Upload ke Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('gsc-assets')
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: true,
      })

    if (uploadError) {
      console.error('Supabase upload error:', uploadError)
      throw new Error(uploadError.message)
    }

    // 6. Ambil Public URL
    const { data: urlData } = supabase.storage
      .from('gsc-assets')
      .getPublicUrl(filePath)

    return NextResponse.json({
      success: true,
      imageUrl: urlData.publicUrl,
    })

  } catch (error: any) {
    console.error('❌ Upload Error:', error)
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    )
  }
}