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

  useEffect(() => {
    setUserName(localStorage.getItem('userName') || 'Manager')
    setUserRole(localStorage.getItem('userUsername') || 'Manager GSC')
  }, [])

  const menus = [
    { name: 'Dashboard', icon: '/images/sidebar/home.png', path: '/dashboard' },
    { name: 'Data Peserta', icon: '/images/sidebar/user.png', path: '/data-peserta' },
    { name: 'Daftar Lomba', icon: '/images/sidebar/swim.png', path: '/daftar-lomba' },
    { name: 'Hasil Acara', icon: '/images/sidebar/trophy.png', path: '/hasil-acara' },
    { name: 'Buku Acara', icon: '/images/sidebar/document.png', path: '/buku-acara' },
    { name: 'Pengaturan', icon: '/images/sidebar/settings.png', path: '/pengaturan' },
  ]

  const handleLogout = () => {
    // 1. Bersihkan sisa token di client storage
    localStorage.removeItem('token')
    sessionStorage.removeItem('token')

    // 2. Hapus cookie otentikasi auth_token
    document.cookie = 'auth_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'

    // 3. Lempar kembali ke halaman login
    router.push('/login')
    router.refresh()
  }

  return (
    <div className='fixed top-0 bottom-0 p-7 w-[233px] bg-white box-border z-20 flex flex-col justify-between'>
      <div>
        {/* Custom Dashed Border with Rounded Left Side */}
        <div 
          className="absolute top-0 right-0 bottom-0 w-[6px]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='3' height='45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M6,0 L3,0 C1.34,0 0,1.34 0,3 L0,27 C0,28.66 1.34,30 3,30 L6,30 Z' fill='%23198182' /%3E%3C/svg%3E")`,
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
                <div className="w-5 h-5 relative flex-shrink-0">
                  <Image 
                    src={menu.icon} 
                    alt={menu.name}
                    fill
                    className={`object-contain ${isActive ? 'invert brightness-0' : ''}`} 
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
        <button className="w-full bg-[#198182] text-white text-[10px] font-bold py-2 rounded-lg flex items-center justify-center gap-x-2 cursor-pointer">
          <Icon icon="mdi:chat" /> Hubungi Panitia
        </button>
      </div>
    </div>
  )
}

export default Sidebar