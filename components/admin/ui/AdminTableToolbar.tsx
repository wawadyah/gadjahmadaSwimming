'use client'

import { Icon } from '@iconify/react'
import React from 'react'

interface AdminTableToolbarProps {
  searchValue?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  filters?: React.ReactNode
  actions?: React.ReactNode
  tabs?: React.ReactNode
}

/**
 * Unified toolbar with search on the left, filters adjacent, and primary actions on the right.
 */
export function AdminTableToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Cari data...',
  filters,
  actions,
  tabs,
}: AdminTableToolbarProps) {
  return (
    <div className="flex flex-col gap-3">
      {tabs && (
        <div className="border-b border-gray-100 overflow-x-auto no-scrollbar">
          {tabs}
        </div>
      )}
      {(onSearchChange || filters || actions) && (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
            {onSearchChange && (
              <div className="relative w-full sm:w-64">
                <Icon
                  icon="mdi:magnify"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg pointer-events-none"
                />
                <input
                  type="text"
                  value={searchValue ?? ''}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full h-10 pl-9 pr-3 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder:text-gray-400 bg-white focus:outline-none focus:border-[#198182]"
                />
              </div>
            )}
            {filters}
          </div>
          {actions && (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {actions}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
