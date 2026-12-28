'use client'

import React from 'react'
import RoleSidebar, { SidebarMenuItem } from './RoleSidebar'

const SUPERADMIN_MENUS: SidebarMenuItem[] = [
  { name: 'Kelola Admin', icon: 'mdi:account-tie', path: '/superadmin/kelola-admin' },
  { name: 'Waktu Tanding', icon: 'mdi:calendar-clock', path: '/superadmin/waktu-pertandingan' },
  { name: 'Aturan & Publikasi', icon: 'mdi:tune-variant', path: '/superadmin/pengaturan-kompetisi' },
]

export default function SidebarSuperadmin() {
  return (
    <RoleSidebar
      menus={SUPERADMIN_MENUS}
      defaultName="Superadmin"
      defaultRole="Superadmin GSC"
      matchPrefix
    />
  )
}
