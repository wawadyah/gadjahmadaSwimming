'use client'

import React, { useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Icon } from '@iconify/react'

const emptySubscribe = () => () => {}

export interface SidebarMenuItem {
  name: string
  icon: string
  path: string
}

interface RoleSidebarProps {
  menus: SidebarMenuItem[]
  defaultName: string
  defaultRole: string
  matchPrefix?: boolean
}

export default function RoleSidebar({
  menus,
  defaultName,
  defaultRole,
  matchPrefix = false,
}: RoleSidebarProps) {
  const currentPath = usePathname()
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false)
  const userName = isClient ? (localStorage.getItem('userName') || defaultName) : defaultName
  const userRole = isClient ? (localStorage.getItem('userUsername') || defaultRole) : defaultRole

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch (error) {
      console.error('Logout error:', error)
    }
    localStorage.clear()
    sessionStorage.clear()
    window.location.href = '/login'
  }

  return (
    <>
      {/* Mobile Navbar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-40 flex items-center justify-between px-4 drop-shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#124747] text-white flex items-center justify-center font-bold">
            {userName.charAt(0).toUpperCase()}
          </div>
          <span className="font-extrabold text-[#198182] text-lg truncate max-w-[150px]">{userName}</span>
        </div>
        <button
          type="button"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="text-[#198182] min-w-11 min-h-11 flex items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#198182] cursor-pointer"
          aria-label="Toggle Menu"
        >
          <Icon icon={isMobileOpen ? 'mdi:close' : 'mdi:menu'} className="text-3xl" />
        </button>
      </div>

      {/* Overlay for mobile */}
      {isMobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Unified Sidebar (w-[265px] across all roles) */}
      <aside
        className={`fixed top-0 bottom-0 left-0 p-7 w-[265px] bg-white box-border z-50 flex flex-col justify-between overflow-y-auto custom-scrollbar transition-transform duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Custom Dashed Border with Rounded Left Side */}
        <div
          className="absolute top-0 right-0 bottom-0 w-[6px]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='6' height='45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M6,0 L3,0 C1.34,0 0,1.34 0,3 L0,27 C0,28.66 1.34,30 3,30 L6,30 Z' fill='%23198182' /%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat-y',
            backgroundPosition: 'right top',
          }}
        />

        <div>
          {/* Profile Section */}
          <div className="profile gap-x-3 flex items-center mb-6">
            <div className="w-[45px] h-[45px] rounded-full bg-[#124747] text-white flex items-center justify-center font-bold flex-shrink-0">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="font-semibold text-[16px] text-gray-900 leading-tight truncate">{userName}</p>
              <span className="text-[11px] text-gray-500 block text-left truncate">{userRole}</span>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="flex flex-col gap-2">
            {menus.map((menu) => {
              const isActive =
                currentPath === menu.path ||
                (matchPrefix && menu.path !== '/' && currentPath.startsWith(menu.path))

              return (
                <Link
                  key={menu.path}
                  href={menu.path}
                  onClick={() => setIsMobileOpen(false)}
                  className={`flex items-center gap-4 px-4 py-3.5 rounded-xl font-bold text-[13px] transition-all duration-200 ${
                    isActive
                      ? 'bg-[#198182] text-white shadow-sm'
                      : 'text-[#198182] hover:bg-[#E6F3F3]'
                  }`}
                >
                  <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                    <Icon
                      icon={menu.icon}
                      className={`text-xl ${isActive ? 'text-white' : 'text-[#198182]'}`}
                    />
                  </div>
                  <span>{menu.name}</span>
                </Link>
              )
            })}

            <button
              onClick={handleLogout}
              className="flex items-center gap-4 px-4 py-3.5 rounded-xl font-bold text-[13px] text-red-600 hover:bg-red-50 transition-all duration-200 text-left cursor-pointer mt-1"
            >
              <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                <Icon icon="lucide:log-out" className="text-xl" />
              </div>
              <span>Keluar Sesi</span>
            </button>
          </nav>
        </div>

        {/* Help Card */}
        <div className="mt-8 border border-[#198182]/20 rounded-xl p-4 bg-white relative">
          <h4 className="text-xs font-bold text-[#198182] mb-1">Butuh Bantuan?</h4>
          <p className="text-[10px] text-gray-500 mb-3 leading-tight">
            Hubungi panitia jika terdapat kendala
          </p>
          <button
            type="button"
            onClick={() => window.open('https://wa.me/6289665874949', '_blank')}
            className="w-full min-h-11 bg-[#198182] hover:bg-[#124747] transition-colors text-white text-[10px] font-bold py-2.5 rounded-lg flex items-center justify-center gap-x-2 cursor-pointer"
          >
            <Icon icon="mdi:chat" className="text-sm" /> Hubungi Panitia
          </button>
        </div>

        <style
          dangerouslySetInnerHTML={{
            __html: `
              @media (max-width: 768px) {
                .custom-scrollbar::-webkit-scrollbar { display: none; }
                .custom-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
              }
              .custom-scrollbar::-webkit-scrollbar { width: 5px; }
              .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
              .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
              .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #d1d5db; }
            `,
          }}
        />
      </aside>
    </>
  )
}
