'use client'

import React from 'react'
import RoleSidebar, { SidebarMenuItem } from './RoleSidebar'

const ADMIN_MENUS: SidebarMenuItem[] = [
  { name: 'Dashboard', icon: 'mingcute:home-5-fill', path: '/admin/dashboard' },
  { name: 'Verif Docs', icon: 'mdi:users', path: '/admin/verif-docs' },
  { name: 'Verif Payment', icon: 'gridicons:user', path: '/admin/verif-payment' },
  { name: 'Nomor Lomba', icon: 'fa-solid:swimmer', path: '/admin/nomor-lomba' },
  { name: 'Buku Acara', icon: 'ion:document', path: '/admin/buku-acara' },
  { name: 'Hasil Acara', icon: 'ep:success-filled', path: '/admin/hasil-acara' },
  { name: 'Kelola Wasit', icon: 'stash:arrow-up-solid', path: '/admin/kelola-wasit' },
  { name: 'Pengaturan', icon: 'mdi:cog', path: '/admin/pengaturan' },
]

export default function SidebarAdmin() {
  return (
    <RoleSidebar
      menus={ADMIN_MENUS}
      defaultName="Admin"
      defaultRole="Admin GSC"
    />
  )
}
