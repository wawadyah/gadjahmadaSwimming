'use client'

import SidebarAdmin from '@/components/SidebarAdmin'
import React from 'react'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <SidebarAdmin />
      {children}
    </div>
  )
}
