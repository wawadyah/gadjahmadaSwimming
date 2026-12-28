import React from 'react'
import { Skeleton } from './Skeleton'

export interface CardSkeletonProps {
  /** Number of body text lines to render. Defaults to 2. */
  lines?: number
  /** Show an icon/avatar circle in the card header. */
  showAvatar?: boolean
  /** Show a footer action bar placeholder. */
  showFooter?: boolean
  /** Optional minimum height class to lock container height and prevent CLS. */
  minHeightClass?: string
  /** Screen-reader label for loading status. */
  label?: string
  className?: string
}

/**
 * Reusable card skeleton for dashboard stat cards, relay team cards,
 * and verification summary cards across all GSC roles.
 */
export function CardSkeleton({
  lines = 2,
  showAvatar = false,
  showFooter = false,
  minHeightClass = 'min-h-[120px]',
  label = 'Memuat kartu data...',
  className = '',
}: CardSkeletonProps) {
  const lineWidths = ['w-full', 'w-5/6', 'w-2/3', 'w-3/4']

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={`w-full rounded-2xl border border-blue-gsc/10 bg-white p-4 md:p-6 shadow-glass flex flex-col justify-between gap-4 ${minHeightClass} ${className}`.trim()}
    >
      <div className="flex items-start gap-4">
        {showAvatar && (
          <Skeleton width={44} height={44} rounded="full" />
        )}
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <Skeleton height={16} className="w-2/5 max-w-[180px]" rounded="md" />
          <Skeleton height={12} className="w-3/5 max-w-[240px]" rounded="md" />
        </div>
      </div>

      {lines > 0 && (
        <div className="flex flex-col gap-2">
          {Array.from({ length: lines }).map((_, idx) => (
            <Skeleton
              key={idx}
              height={12}
              className={lineWidths[idx % lineWidths.length]}
              rounded="md"
            />
          ))}
        </div>
      )}

      {showFooter && (
        <div className="pt-2 border-t border-abu flex items-center justify-between gap-3">
          <Skeleton height={24} width={96} rounded="full" />
          <Skeleton height={32} width={112} rounded="xl" />
        </div>
      )}

      <span className="sr-only">{label}</span>
    </div>
  )
}

export default CardSkeleton
