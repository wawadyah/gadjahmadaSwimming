'use client'

import { Icon } from '@iconify/react'
import React from 'react'

interface AdminPaginationProps {
  currentPage: number
  totalPages: number
  totalItems: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (size: number) => void
  pageSizeOptions?: number[]
  sticky?: boolean
}

function getVisiblePages(currentPage: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }
  const pages: (number | 'ellipsis')[] = [1]
  const start = Math.max(2, currentPage - 1)
  const end = Math.min(totalPages - 1, currentPage + 1)

  if (start > 2) pages.push('ellipsis')
  for (let p = start; p <= end; p++) pages.push(p)
  if (end < totalPages - 1) pages.push('ellipsis')
  pages.push(totalPages)

  return pages
}

/**
 * Full-mode pagination with range info, optional page-size selector, and First/Prev/Numbers/Next/Last controls.
 */
export function AdminPagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 15, 25],
  sticky = true,
}: AdminPaginationProps) {
  const safeTotalPages = Math.max(1, totalPages)
  const safePage = Math.min(Math.max(1, currentPage), safeTotalPages)
  const start = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1
  const end = Math.min(safePage * pageSize, totalItems)
  const visiblePages = getVisiblePages(safePage, safeTotalPages)

  return (
    <div
      className={`px-4 sm:px-6 py-3 border-t border-gray-100 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        sticky ? 'sticky bottom-0 z-10' : ''
      }`}
    >
      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 font-medium">
        <span>
          {totalItems === 0
            ? 'Menampilkan 0 dari 0 data'
            : `Menampilkan ${start}–${end} dari ${totalItems} data`}
        </span>
        {onPageSizeChange && (
          <label className="inline-flex items-center gap-1.5 text-xs text-gray-500">
            <span>Tampil:</span>
            <select
              aria-label="Jumlah data per halaman"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="h-8 px-2 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#198182] cursor-pointer"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <nav aria-label="Navigasi halaman" className="flex items-center gap-1 flex-wrap">
        <button
          type="button"
          aria-label="Halaman pertama"
          disabled={safePage <= 1}
          onClick={() => onPageChange(1)}
          className="h-9 min-w-9 px-2 inline-flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#198182]"
        >
          <Icon icon="mdi:chevron-double-left" className="text-base" />
        </button>
        <button
          type="button"
          aria-label="Halaman sebelumnya"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className="h-9 min-w-9 px-2 inline-flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#198182]"
        >
          <Icon icon="mdi:chevron-left" className="text-base" />
        </button>

        {visiblePages.map((p, idx) =>
          p === 'ellipsis' ? (
            <span key={`e-${idx}`} className="px-1.5 text-xs text-gray-400 select-none">
              ...
            </span>
          ) : (
            <button
              key={p}
              type="button"
              aria-current={p === safePage ? 'page' : undefined}
              onClick={() => onPageChange(p)}
              className={`h-9 min-w-9 px-2.5 inline-flex items-center justify-center rounded-lg text-xs font-bold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#198182] ${
                p === safePage
                  ? 'bg-[#198182] text-white border border-[#198182]'
                  : 'border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          aria-label="Halaman berikutnya"
          disabled={safePage >= safeTotalPages}
          onClick={() => onPageChange(safePage + 1)}
          className="h-9 min-w-9 px-2 inline-flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#198182]"
        >
          <Icon icon="mdi:chevron-right" className="text-base" />
        </button>
        <button
          type="button"
          aria-label="Halaman terakhir"
          disabled={safePage >= safeTotalPages}
          onClick={() => onPageChange(safeTotalPages)}
          className="h-9 min-w-9 px-2 inline-flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#198182]"
        >
          <Icon icon="mdi:chevron-double-right" className="text-base" />
        </button>
      </nav>
    </div>
  )
}
