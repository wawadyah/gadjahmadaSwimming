'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Icon } from '@iconify/react'
import { usePathname, useRouter } from 'next/navigation'

function Sidebar() {
  const currentPath = usePathname()
  const router = useRouter()
  const [userName, setUserName] = useState('Memuat...')
  const [userRole, setUserRole] = useState('')
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  useEffect(() => {
    setUserName(localStorage.getItem('userName') || 'Manager')
    setUserRole(localStorage.getItem('userUsername') || 'Manager GSC')
  }, [])

  const menus = [
    { name: 'Dashboard', icon: 'mingcute:home-5-fill', path: '/dashboard' },
    { name: 'Data Peserta', icon: 'mdi:users', path: '/data-peserta' },
    { name: 'Daftar Lomba', icon: 'fa-solid:swimmer', path: '/daftar-lomba' },
    { name: 'Hasil Acara', icon: 'mdi:trophy-outline', path: '/hasil-acara' },
    { name: 'Buku Acara', icon: 'ion:document', path: '/buku-acara' },
  ]

  const handleLogout = async () => {
    // 1. Panggil API logout untuk menghapus HttpOnly cookie
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch (error) {
      console.error('Logout error:', error)
    }

    // 2. Bersihkan semua data di client storage
    localStorage.clear()
    sessionStorage.clear()

    // 3. Lempar kembali ke halaman login (hard reload)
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
          onClick={() => setIsMobileOpen(!isMobileOpen)} 
          className="text-[#198182] p-2 focus:outline-none"
        >
          <Icon icon={isMobileOpen ? "mdi:close" : "mdi:menu"} className="text-3xl" />
        </button>
      </div>

      {/* Overlay for mobile */}
      {isMobileOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/50 z-40" 
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed top-0 bottom-0 p-7 w-[233px] bg-white box-border z-50 flex flex-col justify-between overflow-y-auto custom-scrollbar transition-transform duration-300 ease-in-out ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
      <div>
        {/* Custom Dashed Border with Rounded Left Side */}
        <div 
          className="absolute top-0 right-0 bottom-0 w-[6px]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='6' height='45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M6,0 L3,0 C1.34,0 0,1.34 0,3 L0,27 C0,28.66 1.34,30 3,30 L6,30 Z' fill='%23198182' /%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat-y',
            backgroundPosition: 'right top'
          }}
        />

        {/* Profil Section */}
        <div className="profile gap-x-3 flex items-center mb-4">
          <div className="w-[45px] h-[45px] rounded-full bg-[#124747] text-white flex items-center justify-center font-bold flex-shrink-0">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <p className="font-semibold text-[16px] text-gray-900 leading-tight truncate">{userName}</p>
            <button className="text-[12px] text-gray-500 hover:text-gray-700 block text-left truncate">{userRole}</button>
          </div>
        </div>

        {/* Navigasi Utama */}
        <nav className="flex flex-col gap-3">
          {menus.map((menu) => {
            const isActive = currentPath === menu.path || (menu.path !== '/' && currentPath.startsWith(menu.path))

            return (
              <Link
                key={menu.name}
                href={menu.path}
                className={`
                  flex items-center gap-4 px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-200
                  ${isActive 
                    ? 'bg-[#198182] text-white shadow-sm' 
                    : 'text-[#198182] hover:bg-teal-50/50'
                  }
                `}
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

          {/* Tombol Logout (Berada langsung di baris navigasi utama) */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-4 px-4 py-3 rounded-xl font-semibold text-sm text-red-600 hover:bg-red-50 transition-all duration-200 text-left cursor-pointer mt-1"
          >
            <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
              <Icon icon="lucide:log-out" className="w-5 h-5" />
            </div>
            <span>Keluar Sesi</span>
          </button>
        </nav>
      </div>

      {/* Butuh bantuan card */}
      <div className="absolute bottom-8 left-7 right-7 border border-[#198182]/20 rounded-xl p-4 bg-white">
        <h4 className="text-xs font-bold text-[#198182] mb-1">Butuh Bantuan?</h4>
        <p className="text-[10px] text-gray-500 mb-3 leading-tight">Hubungi panitia jika terdapat kendala</p>
        <button onClick={() => window.open('https://wa.me/6289665874949', '_blank')} className="w-full bg-[#198182] hover:bg-[#124747] transition-colors text-white text-[10px] font-bold py-2 rounded-lg flex items-center justify-center gap-x-2">
          <Icon icon="mdi:chat" /> Hubungi Panitia
        </button>
      </div>
        <style dangerouslySetInnerHTML={{ __html: `
            @media (max-width: 768px) {
              .custom-scrollbar::-webkit-scrollbar { display: none; }
              .custom-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            }
            .custom-scrollbar::-webkit-scrollbar { width: 5px; }
            .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #d1d5db; }
        `}} />
    </div>
    </>
  )
}

export default Sidebar