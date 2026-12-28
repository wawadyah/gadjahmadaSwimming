import React from 'react'

export type SkeletonRadius = 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: number | string
  height?: number | string
  rounded?: SkeletonRadius
}

const RADIUS_CLASS: Record<SkeletonRadius, string> = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  full: 'rounded-full',
}

/**
 * Base skeleton placeholder using GSC surface tokens (`gsc-skeleton`).
 * Automatically respects `prefers-reduced-motion: reduce` via `app/globals.css`.
 */
export function Skeleton({
  width,
  height,
  rounded = 'lg',
  className = '',
  style,
  ...props
}: SkeletonProps) {
  const inlineStyle: React.CSSProperties = {
    ...(width !== undefined ? { width } : {}),
    ...(height !== undefined ? { height } : {}),
    ...style,
  }

  return (
    <div
      aria-hidden="true"
      className={`gsc-skeleton block shrink-0 ${RADIUS_CLASS[rounded]} ${className}`.trim()}
      style={inlineStyle}
      {...props}
    />
  )
}

export default Skeleton
