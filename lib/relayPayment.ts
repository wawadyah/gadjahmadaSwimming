import { randomInt } from 'crypto'
import { Prisma } from '@/prisma/generated'

export const MAX_PAYMENT_PROOF_BYTES = 5 * 1024 * 1024 // 5 MB

export const ALLOWED_PAYMENT_EXTENSIONS = new Set([
  'jpg',
  'jpeg',
  'png',
  'webp',
  'pdf',
])

export const ALLOWED_PAYMENT_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
])

/**
 * Validates actual file signature (magic bytes), extension, MIME type, and size
 * for payment proof uploads (never trusts Content-Type alone).
 */
export function validatePaymentProofFile(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): { valid: boolean; message?: string } {
  if (!buffer || buffer.length === 0) {
    return { valid: false, message: 'File bukti pembayaran kosong' }
  }
  if (buffer.length > MAX_PAYMENT_PROOF_BYTES) {
    return { valid: false, message: 'Ukuran file bukti pembayaran maksimal 5 MB' }
  }

  const ext = fileName.split('.').pop()?.toLowerCase() || ''
  if (!ALLOWED_PAYMENT_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      message: 'Ekstensi file tidak didukung. Gunakan JPEG, PNG, WebP, atau PDF.',
    }
  }

  if (mimeType && !ALLOWED_PAYMENT_MIME_TYPES.has(mimeType.toLowerCase())) {
    return {
      valid: false,
      message: 'Tipe MIME file tidak didukung. Gunakan JPEG, PNG, WebP, atau PDF.',
    }
  }

  const isJpeg =
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  const isPng =
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  const isWebp =
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  const isPdf =
    buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-'

  if (!isJpeg && !isPng && !isWebp && !isPdf) {
    return {
      valid: false,
      message: 'Isi file tidak cocok dengan format JPEG, PNG, WebP, atau PDF.',
    }
  }

  return { valid: true }
}

/**
 * Validates screenshot_path URL safety and allowed extension.
 */
export function validatePaymentProofUrl(rawUrl: unknown): {
  valid: boolean
  url?: string
  message?: string
} {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return { valid: false, message: 'screenshot_path wajib diisi' }
  }
  const trimmed = rawUrl.trim()
  if (trimmed.length > 1000) {
    return { valid: false, message: 'URL bukti pembayaran terlalu panjang' }
  }

  const lower = trimmed.toLowerCase()
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return { valid: false, message: 'URL bukti pembayaran tidak valid' }
  }

  if (!lower.startsWith('https://') && !lower.startsWith('/')) {
    return {
      valid: false,
      message: 'URL bukti pembayaran harus berupa tautan HTTPS atau path aman',
    }
  }

  const pathWithoutQuery = lower.split('?')[0]
  const ext = pathWithoutQuery.split('.').pop() || ''
  if (!ALLOWED_PAYMENT_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      message: 'Format file bukti pembayaran harus JPG, JPEG, PNG, WebP, atau PDF',
    }
  }

  return { valid: true, url: trimmed }
}

export function generateRelayInvoiceNumber(now = new Date()): string {
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, '')
  const randomPart = randomInt(100000, 999999)
  return `RELAY-${datePart}-${randomPart}`
}

/**
 * Resolves the authoritative relay registration fee from SwimmingCategory in DB.
 */
export async function resolveRelayEventFee(
  tx: Prisma.TransactionClient,
  eventNumberId: string
): Promise<number> {
  const categories = await tx.swimmingCategory.findMany({
    where: { event_number_id: eventNumberId },
    select: { registration_fee: true },
    orderBy: { created_at: 'asc' },
  })

  if (categories.length === 0) {
    throw new Error('Kategori tarif untuk nomor estafet tidak ditemukan')
  }

  return Number(categories[0].registration_fee)
}
