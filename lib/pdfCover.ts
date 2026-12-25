import type jsPDF from 'jspdf'

export type PdfCoverType = 'buku-acara' | 'buku-hasil'

const COVER_PATHS: Record<PdfCoverType, string> = {
  'buku-acara': '/covers/buku-acara.png',
  'buku-hasil': '/covers/buku-hasil.png',
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Gagal membaca gambar cover'))
    reader.readAsDataURL(blob)
  })
}

/**
 * Menambahkan gambar cover dari public/covers/ sebagai halaman pertama PDF
 * lalu berpindah ke halaman baru untuk isi dokumen.
 * Cukup ganti file di public/covers/buku-acara.png atau public/covers/buku-hasil.png
 * untuk memperbarui seluruh cover ekspor PDF.
 */
export async function prependCoverPage(doc: jsPDF, type: PdfCoverType): Promise<void> {
  try {
    const res = await fetch(COVER_PATHS[type], { cache: 'no-store' })
    if (!res.ok) return

    const blob = await res.blob()
    const dataUrl = await blobToDataUrl(blob)
    if (!dataUrl) return

    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    doc.addImage(dataUrl, 'PNG', 0, 0, pageWidth, pageHeight, undefined, 'FAST')
    doc.addPage()
  } catch (err) {
    console.warn(`Cover PDF "${type}" gagal dimuat, lanjut tanpa cover:`, err)
  }
}
