'use client'

import { Icon } from '@iconify/react'
import React from 'react'

export type AdminStatTone = 'warning' | 'danger' | 'success' | 'info' | 'neutral'

interface AdminStatCardProps {
  label: string
  value: React.ReactNode
  icon: string
  tone?: AdminStatTone
  actionRequired?: boolean
  meta?: React.ReactNode
  footer?: React.ReactNode
}

const TONE_STYLES: Record<AdminStatTone, { badge: string; value: string }> = {
  warning: {
    badge: 'bg-[#FFF9E6] text-[#F39C12]',
    value: 'text-[#198182]',
  },
  danger: {
    badge: 'bg-[#FCE8E6] text-[#E63946]',
    value: 'text-[#C20003]',
  },
  success: {
    badge: 'bg-[#E8F8F0] text-[#2ECC71]',
    value: 'text-[#198182]',
  },
  info: {
    badge: 'bg-[#E6F3F3] text-[#198182]',
    value: 'text-[#198182]',
  },
  neutral: {
    badge: 'bg-gray-100 text-gray-600',
    value: 'text-gray-900',
  },
}

/**
 * Standard operational stat card using .gsc-card with concise hierarchy.
 */
export function AdminStatCard({
  label,
  value,
  icon,
  tone = 'info',
  actionRequired = false,
  meta,
  footer,
}: AdminStatCardProps) {
  const styles = TONE_STYLES[tone]

  return (
    <div
      className={`gsc-card p-5 min-h-[116px] flex flex-col justify-between gap-3 ${
        actionRequired ? '!border-[#FDEBD0] bg-[#FFFDF7]' : ''
      }`}
    >
      <div className="flex items-center gap-3.5">
        <div
          className={`w-11 h-11 rounded-full flex items-center justify-center text-xl shrink-0 ${styles.badge}`}
        >
          <Icon icon={icon} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 leading-snug">
            {label}
          </p>
          <div className={`text-xl sm:text-2xl font-extrabold leading-tight tabular-nums tracking-tight mt-1.5 ${styles.value}`}>
            {value}
          </div>
        </div>
      </div>
      {meta && (
        <div className="text-[11px] font-medium text-gray-600 pt-2.5 border-t border-gray-100 leading-snug">
          {meta}
        </div>
      )}
      {footer}
    </div>
  )
}
