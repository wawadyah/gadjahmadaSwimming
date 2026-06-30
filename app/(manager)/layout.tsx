'use client'

import Sidebar from '@/components/Sidebar'
import React from 'react'

export default function ManagerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className='flex min-h-screen bg-[#F4F9F9]'>
      <Sidebar />
      <div className='flex-1'>
        {children}
      </div>
    </div>
  )
}
