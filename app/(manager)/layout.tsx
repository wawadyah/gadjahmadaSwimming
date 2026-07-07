'use client'

import Sidebar from '@/components/Sidebar'
import React from 'react'

export default function ManagerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className='flex flex-col md:flex-row min-h-screen bg-[#F4F9F9] pt-16 md:pt-0'>
      <Sidebar />
      <div className='flex-1 w-full min-w-0'>
        {children}
      </div>
    </div>
  )
}
