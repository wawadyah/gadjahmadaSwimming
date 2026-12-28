'use client'

import React from 'react'

interface AdminPageLayoutProps {
  children: React.ReactNode
  className?: string
}

/**
 * Standard Admin viewport container with sidebar/navbar clearance and internal scroll.
 */
export function AdminPageLayout({ children, className = '' }: AdminPageLayoutProps) {
  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-[#F4F9F9] flex flex-col">
      <main
        className={`flex-1 w-full min-h-0 md:overflow-y-auto px-4 md:pl-[290px] md:pr-8 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:py-8 overflow-x-hidden ${className}`}
      >
        <div className="w-full max-w-[1440px] mx-auto flex flex-col gap-y-6">
          {children}
        </div>
      </main>
    </div>
  )
}
