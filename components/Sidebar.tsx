'use client'

import React from 'react'
import RoleSidebar, { SidebarMenuItem } from './RoleSidebar'

const MANAGER_MENUS: SidebarMenuItem[] = [
  { name: 'Dashboard', icon: 'mingcute:home-5-fill', path: '/dashboard' },
  { name: 'Data Peserta', icon: 'mdi:users', path: '/data-peserta' },
  { name: 'Daftar Lomba', icon: 'fa-solid:swimmer', path: '/daftar-lomba' },
  { name: 'Hasil Acara', icon: 'mdi:trophy-outline', path: '/hasil-acara' },
  { name: 'Buku Acara', icon: 'ion:document', path: '/buku-acara' },
]

export default function Sidebar() {
  return (
    <RoleSidebar
      menus={MANAGER_MENUS}
      defaultName="Manager"
      defaultRole="Manager GSC"
      matchPrefix
    />
  )
}
