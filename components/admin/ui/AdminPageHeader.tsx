'use client'

import Image from 'next/image'
import React from 'react'

interface AdminPageHeaderProps {
  title: string
  actions?: React.ReactNode
  showLogo?: boolean
}

/**
 * Consistent Admin page header without redundant subtitles or breadcrumbs.
 */
export function AdminPageHeader({
  title,
  actions,
  showLogo = true,
}: AdminPageHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#198182] tracking-tight leading-tight">
        {title}
      </h1>
      <div className="flex items-center gap-3 ml-auto">
        {actions}
        {showLogo && (
          <Image
            src="/logo_gsc.png"
            alt="Logo GSC 2026"
            width={52}
            height={52}
            className="object-contain shrink-0 sm:w-[56px] sm:h-[56px]"
          />
        )}
      </div>
    </header>
  )
}
