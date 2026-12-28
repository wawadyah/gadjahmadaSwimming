import React from 'react'
import { Skeleton } from './Skeleton'

export interface TableSkeletonProps {
  /** Number of placeholder data rows. Defaults to 5. */
  rows?: number
  /** Number of columns per row. Defaults to 5. */
  columns?: number
  /** Whether to render a header bar placeholder. Defaults to true. */
  showHeader?: boolean
  /** Whether to render a filter/toolbar placeholder above the table. */
  showToolbar?: boolean
  /** Screen-reader label for loading status. */
  label?: string
  className?: string
}

/**
 * Reusable table skeleton preserving tabular structure and row height
 * to prevent Cumulative Layout Shift (CLS) on data tables.
 */
export function TableSkeleton({
  rows = 5,
  columns = 5,
  showHeader = true,
  showToolbar = false,
  label = 'Memuat data tabel...',
  className = '',
}: TableSkeletonProps) {
  const cellWidths = ['w-3/4', 'w-5/6', 'w-2/3', 'w-1/2', 'w-4/5']

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={`w-full rounded-2xl border border-blue-gsc/10 bg-white overflow-hidden shadow-glass ${className}`.trim()}
    >
      {showToolbar && (
        <div className="p-4 md:px-6 border-b border-abu flex flex-wrap items-center justify-between gap-3">
          <Skeleton height={36} className="w-full sm:w-64" rounded="xl" />
          <div className="flex items-center gap-2">
            <Skeleton height={36} width={104} rounded="xl" />
            <Skeleton height={36} width={104} rounded="xl" />
          </div>
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <div className="min-w-[540px]">
          {showHeader && (
            <div
              className="grid gap-4 px-4 md:px-6 py-3.5 bg-abu border-b border-blue-gsc/10"
              style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: columns }).map((_, colIdx) => (
                <Skeleton
                  key={colIdx}
                  height={12}
                  className={colIdx === 0 ? 'w-16' : 'w-24'}
                  rounded="md"
                />
              ))}
            </div>
          )}

          <div className="divide-y divide-abu">
            {Array.from({ length: rows }).map((_, rowIdx) => (
              <div
                key={rowIdx}
                className="grid gap-4 px-4 md:px-6 py-4 items-center"
                style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: columns }).map((_, colIdx) => (
                  <Skeleton
                    key={colIdx}
                    height={14}
                    className={
                      colIdx === 0
                        ? 'w-10'
                        : cellWidths[(rowIdx + colIdx) % cellWidths.length]
                    }
                    rounded="md"
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <span className="sr-only">{label}</span>
    </div>
  )
}

export default TableSkeleton
