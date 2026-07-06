  'use client'
  import React, { useState } from 'react'
  import { Icon } from '@iconify/react'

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
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
        <div className="bg-white w-full max-w-[420px] rounded-3xl p-7 shadow-2xl relative flex flex-col gap-y-4 animate-in fade-in zoom-in-95 duration-200">

          {/* Header Modal */}
          <div className="flex items-center justify-between pb-1">
            <h3 className="text-sm font-bold text-[#124747]">Bukti Pembayaran</h3>
            <button
              onClick={onClose}
              className="text-gray-900 hover:text-red-500 text-xl font-black p-1 cursor-pointer transition-colors"
            >
              <Icon icon="mdi:close" />
            </button>
          </div>

          {/* Info Invoice */}
          <div className="flex flex-col gap-y-2 border-b border-gray-100 pb-4">
            <h2 className="text-lg font-bold text-gray-900">{invoiceNumber}</h2>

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
              className="relative w-full rounded-xl overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center cursor-zoom-in group"
              style={{ minHeight: '280px', maxHeight: '420px' }}
              onClick={() => !imgError && setIsZoomed(true)}
            >
              {!imgError ? (
                <>
                  {isImgLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-y-2 bg-gray-50 text-gray-400 z-10">
                      <Icon icon="mdi:loading" className="animate-spin text-4xl text-[#198182]" />
                      <span className="text-[11px] font-medium">Memuat gambar...</span>
                    </div>
                  )}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={screenshotUrl}
                    alt={`Bukti pembayaran ${invoiceNumber}`}
                    className={`w-full h-full object-contain ${isImgLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
                    style={{ maxHeight: '420px' }}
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
              className="text-[11px] font-bold text-[#198182] hover:text-[#124747] flex items-center gap-x-1 self-end transition-colors"
            >
              Buka di tab baru <Icon icon="mdi:open-in-new" />
            </a>
          </div>

          {/* Tombol Tutup */}
          <button
            onClick={onClose}
            className="w-full bg-[#198182] hover:bg-[#124747] text-white text-xs font-bold py-3 rounded-xl transition-colors mt-1"
          >
            Tutup
          </button>
        </div>

        {/* Lightbox Zoom */}
        {isZoomed && !imgError && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-6 cursor-zoom-out"
            onClick={() => setIsZoomed(false)}
          >
            <button
              onClick={() => setIsZoomed(false)}
              className="absolute top-5 right-5 text-white text-2xl p-2 hover:text-gray-300"
            >
              <Icon icon="mdi:close" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={screenshotUrl}
              alt={`Bukti pembayaran ${invoiceNumber} (perbesar)`}
              className="max-w-full max-h-full object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}
      </div>
    )
  }
