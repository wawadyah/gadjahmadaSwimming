  'use client'
  import React, { useState } from 'react'
  import { Icon } from '@iconify/react'
  import { AppDialog } from '@/components/ui/overlays'
  import { Skeleton } from '@/components/ui/loading'

  interface ModalBuktiPembayaranProps {
    isOpen: boolean
    onClose: () => void
    invoiceNumber: string
    screenshotUrl: string
    manager?: string
    total?: string
  }

  export default function ModalBuktiPembayaran({
    isOpen,
    onClose,
    invoiceNumber,
    screenshotUrl,
    manager,
    total,
  }: ModalBuktiPembayaranProps) {
    const [isZoomed, setIsZoomed] = useState(false)
    const [imgError, setImgError] = useState(false)
    const [isImgLoading, setIsImgLoading] = useState(true)

    // Reset state saat url berubah
    React.useEffect(() => {
      setIsImgLoading(true)
      setImgError(false)
    }, [screenshotUrl])

    if (!isOpen) return null

    return (
      <>
        <AppDialog
          open={isOpen && !isZoomed}
          onOpenChange={(open) => {
            if (!open) onClose()
          }}
          title="Bukti Pembayaran"
          description={invoiceNumber}
          size="sm"
        >
          <div className="flex flex-col gap-y-4">

          {/* Info Invoice */}
          <div className="flex flex-col gap-y-2 border-b border-gray-100 pb-4">
            {manager && (
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-medium text-gray-500">Manager</span>
                <span className="text-[11px] font-bold text-gray-900 flex items-center gap-x-1">
                  <Icon icon="mdi:account" /> {manager}
                </span>
              </div>
            )}

            {total && (
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-medium text-gray-500">Total Pembayaran</span>
                <span className="text-[11px] font-extrabold text-[#198182]">{total}</span>
              </div>
            )}
          </div>

          {/* Gambar Bukti */}
          <div className="flex flex-col gap-y-2">
            <div
              role={!imgError ? 'button' : undefined}
              tabIndex={!imgError ? 0 : undefined}
              aria-label={!imgError ? `Perbesar bukti pembayaran ${invoiceNumber}` : undefined}
              onKeyDown={(e) => {
                if (!imgError && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault()
                  setIsZoomed(true)
                }
              }}
              className="relative w-full h-[360px] rounded-xl overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center cursor-zoom-in group shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#198182]"
              onClick={() => !imgError && setIsZoomed(true)}
            >
              {!imgError ? (
                <>
                  {isImgLoading && (
                    <Skeleton className="absolute inset-0 w-full h-full rounded-xl" />
                  )}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={screenshotUrl}
                    alt={`Bukti pembayaran ${invoiceNumber}`}
                    className={`w-full h-full object-contain ${isImgLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
                    onLoad={() => setIsImgLoading(false)}
                    onError={() => { setImgError(true); setIsImgLoading(false); }}
                  />
                </>
              ) : (
                <div className="flex flex-col items-center gap-y-2 text-gray-400 py-12">
                  <Icon icon="mdi:image-off-outline" className="text-4xl" />
                  <span className="text-[11px] font-medium">Gambar tidak dapat dimuat</span>
                </div>
              )}

              {!imgError && (
                <div className="absolute bottom-2 right-2 bg-black/50 text-white text-[10px] font-bold px-2 py-1 rounded-md flex items-center gap-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Icon icon="mdi:magnify-plus-outline" /> Perbesar
                </div>
              )}
            </div>

            <a
              href={screenshotUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-10 inline-flex items-center gap-x-1 self-end text-[11px] font-bold text-[#198182] hover:text-[#124747] transition-colors px-1"
            >
              Buka di tab baru <Icon icon="mdi:open-in-new" />
            </a>
          </div>

          {/* Tombol Tutup */}
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-11 bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold py-3 rounded-xl transition-colors mt-1 cursor-pointer"
          >
            Tutup
          </button>
          </div>
        </AppDialog>

        {/* Lightbox Zoom (sibling AppDialog — tidak nested) */}
        <AppDialog
          open={isOpen && isZoomed && !imgError}
          onOpenChange={(open) => {
            if (!open) setIsZoomed(false)
          }}
          title={`Pratinjau Bukti Pembayaran — ${invoiceNumber}`}
          size="xl"
        >
          <div className="flex flex-col items-center gap-y-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={screenshotUrl}
              alt={`Bukti pembayaran ${invoiceNumber} (perbesar)`}
              className="max-w-full max-h-[75vh] object-contain rounded-lg"
            />
            <button
              type="button"
              onClick={() => setIsZoomed(false)}
              className="min-h-11 px-6 py-2.5 bg-[#124747] hover:bg-[#198182] text-white text-xs font-bold rounded-xl cursor-pointer transition-colors"
            >
              Kembali ke Detail
            </button>
          </div>
        </AppDialog>
      </>
    )
  }
