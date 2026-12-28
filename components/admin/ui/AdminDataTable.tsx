'use client'

import React from 'react'
import { TableSkeleton } from '@/components/ui/loading'
import { AdminPagination } from './AdminPagination'

export interface AdminColumn<T> {
  key: string
  header: string
  align?: 'left' | 'center' | 'right'
  className?: string
  render?: (row: T, index: number) => React.ReactNode
}

interface AdminDataTableProps<T> {
  columns: AdminColumn<T>[]
  data: T[]
  rowKey: (row: T, index: number) => string
  renderRow?: (row: T, index: number) => React.ReactNode
  toolbar?: React.ReactNode
  loading?: boolean
  loadingLabel?: string
  error?: string | null
  emptyMessage?: string
  pagination?: {
    currentPage: number
    totalPages: number
    totalItems: number
    pageSize: number
    onPageChange: (page: number) => void
    onPageSizeChange?: (size: number) => void
    pageSizeOptions?: number[]
  }
  maxHeightClass?: string
}

/**
 * Reusable Admin operational table with sticky header, internal scroll,
 * loading/empty/error states, and sticky full-mode pagination.
 */
export function AdminDataTable<T>({
  columns,
  data,
  rowKey,
  renderRow,
  toolbar,
  loading = false,
  loadingLabel = 'Memuat data...',
  error = null,
  emptyMessage = 'Tidak ada data ditemukan.',
  pagination,
  maxHeightClass = 'max-h-[60vh]',
}: AdminDataTableProps<T>) {
  return (
    <section className="gsc-table-card flex flex-col">
      {toolbar && <div className="p-4 sm:p-6 pb-4 border-b border-gray-100">{toolbar}</div>}

      {error && (
        <div
          role="alert"
          className="mx-4 sm:mx-6 mt-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-4 py-3 rounded-xl"
        >
          {error}
        </div>
      )}

      {loading && data.length === 0 ? (
        <div className="p-4 sm:p-6">
          <TableSkeleton rows={6} columns={columns.length} label={loadingLabel} />
        </div>
      ) : (
        <div className={`overflow-auto custom-scrollbar ${maxHeightClass}`}>
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-gray-50 border-b border-gray-100">
              <tr className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`py-3.5 px-4 whitespace-nowrap ${
                      col.align === 'center'
                        ? 'text-center'
                        : col.align === 'right'
                        ? 'text-right'
                        : 'text-left'
                    } ${col.className ?? ''}`}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs">
              {data.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="py-10 px-4 text-center text-gray-400 font-medium"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                data.map((row, idx) =>
                  renderRow ? (
                    <React.Fragment key={rowKey(row, idx)}>
                      {renderRow(row, idx)}
                    </React.Fragment>
                  ) : (
                    <tr
                      key={rowKey(row, idx)}
                      className="hover:bg-gray-50/70 transition-colors"
                    >
                      {columns.map((col) => (
                        <td
                          key={col.key}
                          className={`py-3.5 px-4 ${
                            col.align === 'center'
                              ? 'text-center'
                              : col.align === 'right'
                              ? 'text-right'
                              : 'text-left'
                          } ${col.className ?? ''}`}
                        >
                          {col.render ? col.render(row, idx) : null}
                        </td>
                      ))}
                    </tr>
                  )
                )
              )}
            </tbody>
          </table>
        </div>
      )}

      {pagination && (
        <AdminPagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          pageSize={pagination.pageSize}
          onPageChange={pagination.onPageChange}
          onPageSizeChange={pagination.onPageSizeChange}
          pageSizeOptions={pagination.pageSizeOptions}
        />
      )}
    </section>
  )
}
