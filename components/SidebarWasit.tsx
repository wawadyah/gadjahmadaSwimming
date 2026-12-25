'use client'

import React from 'react'
import RoleSidebar, { SidebarMenuItem } from './RoleSidebar'

const WASIT_MENUS: SidebarMenuItem[] = [
  { name: 'Input Data', path: '/wasit/input-data', icon: 'mdi:home' },
  { name: 'Lihat Data', path: '/wasit/lihat-data', icon: 'mdi:users' },
]

export default function SidebarWasit() {
  return (
    <RoleSidebar
      menus={WASIT_MENUS}
      defaultName="Wasit"
      defaultRole="Wasit GSC"
    />
  )
}
