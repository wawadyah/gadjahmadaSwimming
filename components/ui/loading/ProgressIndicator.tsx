import React from 'react'

export type ProgressSize = 'sm' | 'md'

export interface ProgressIndicatorProps {
  /**
   * Percentage value between 0 and 100 for determinate progress.
   * Omit or pass `null` for an indeterminate loading bar.
   */
  value?: number | null
  /** Optional visible label above the progress track. */
  label?: string
  /** Show numeric percentage when `value` is provided. */
  showValue?: boolean
  size?: ProgressSize
  className?: string
}

const SIZE_CLASS: Record<ProgressSize, string> = {
  sm: 'h-1.5',
  md: 'h-2.5',
}

/**
 * Determinate or indeterminate progress bar styled with GSC brand tokens.
 * Respects `prefers-reduced-motion: reduce` via `app/globals.css`.
 */
export function ProgressIndicator({
  value,
  label,
  showValue = false,
  size = 'sm',
  className = '',
}: ProgressIndicatorProps) {
  const isDeterminate = typeof value === 'number' && Number.isFinite(value)
  const clampedValue = isDeterminate
    ? Math.min(100, Math.max(0, Math.round(value)))
    : undefined

  return (
    <div className={`w-full flex flex-col gap-1.5 ${className}`.trim()}>
      {(label || (showValue && isDeterminate)) && (
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-hijau-tua">
          <span>{label ?? 'Memproses...'}</span>
          {showValue && isDeterminate && (
            <span className="tabular-nums font-semibold text-blue-gsc">
              {clampedValue}%
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-label={label ?? 'Status proses'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clampedValue}
        className={`w-full overflow-hidden rounded-full bg-skeleton-base ${SIZE_CLASS[size]}`}
      >
        {isDeterminate ? (
          <div
            className="h-full rounded-full bg-blue-gsc transition-[width] duration-200 ease-out"
            style={{ width: `${clampedValue}%` }}
          />
        ) : (
          <div className="h-full w-1/3 rounded-full bg-blue-gsc gsc-progress-indeterminate" />
        )}
      </div>
    </div>
  )
}

export default ProgressIndicator
