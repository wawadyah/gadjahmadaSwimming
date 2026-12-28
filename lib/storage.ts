import { createClient } from '@supabase/supabase-js'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const UPLOAD_BUCKET = 'gsc-assets'

/**
 * Upload an asset to Supabase Storage when configured, or fall back to
 * `public/uploads` in local development when Supabase credentials are absent.
 */
export async function uploadAsset(
  relativePath: string,
  buffer: Buffer,
  contentType: string
): Promise<string> {
  const normalizedPath = relativePath.replace(/^\/+/, '').replace(/\\/g, '/')
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()

  if (supabaseUrl && supabaseKey) {
    const supabase = createClient(supabaseUrl, supabaseKey)
    const { error: uploadError } = await supabase.storage
      .from(UPLOAD_BUCKET)
      .upload(normalizedPath, buffer, {
        contentType,
        upsert: true,
      })

    if (uploadError) {
      throw new Error(`Gagal mengunggah file: ${uploadError.message}`)
    }

    const { data: urlData } = supabase.storage
      .from(UPLOAD_BUCKET)
      .getPublicUrl(normalizedPath)

    return urlData.publicUrl
  }

  // Local development fallback when Supabase env vars are not set.
  const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads')
  const targetPath = path.resolve(uploadsRoot, normalizedPath)
  if (!targetPath.startsWith(uploadsRoot + path.sep)) {
    throw new Error('Path upload tidak valid')
  }

  await mkdir(path.dirname(targetPath), { recursive: true })
  await writeFile(targetPath, buffer)

  return `/uploads/${normalizedPath}`
}
