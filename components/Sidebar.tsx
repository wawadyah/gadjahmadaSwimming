'use client' 

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'

function Sidebar() {
    const currentPath = usePathname()
    const menus = [
    { name: 'Dashboard', icon: '/images/sidebar/home.png', path: '/dashboard' },
    { name: 'Data Peserta', icon: '/images/sidebar/user.png', path: '/data-peserta' },
    { name: 'Daftar Lomba', icon: '/images/sidebar/swim.png', path: '/daftar-lomba' },
    { name: 'Hasil Acara', icon: '/images/sidebar/trophy.png', path: '/hasil-acara' },
    { name: 'Buku Acara', icon: '/images/sidebar/document.png', path: '/buku-acara' },
    { name: 'Pengaturan', icon: '/images/sidebar/settings.png', path: '/pengaturan' },
  ]
  return (
    <div className='
    fixed top-0 bottom-0 p-7 w-[233px] bg-white box-border z-20'>
        {/* Custom Dashed Border with Rounded Left Side */}
        <div 
          className="absolute top-0 right-0 bottom-0 w-[6px]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='3' height='45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M6,0 L3,0 C1.34,0 0,1.34 0,3 L0,27 C0,28.66 1.34,30 3,30 L6,30 Z' fill='%23198182' /%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat-y',
            backgroundPosition: 'right top'
          }}
        />

        <div className="profile gap-x-3 flex items-center mb-4">
            <div className="w-[45px] h-[45px] rounded-full bg-[#124747] flex-shrink-0"></div>
            <div>
                <p className="font-semibold text-[16px] text-gray-900 leading-tight">Salwa Dyah N</p>
                <button className="text-[12px] text-gray-500 hover:text-gray-700 block text-left">Edit profile</button>
            </div>
        </div>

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
                {/* PERBAIKAN: Menggunakan komponen Image karena source berupa path string (PNG) */}
                <div className="w-5 h-5 relative flex-shrink-0">
                  <Image 
                    src={menu.icon} 
                    alt={menu.name}
                    fill
                    className={`object-contain ${isActive ? 'invert brightness-0' : ''}`} 
                    /* Efek 'invert brightness-0' membuat ikon PNG Anda otomatis berubah jadi warna putih ketika menu aktif */
                  />
                </div>
                
                <span>{menu.name}</span>
              </Link>
            )
          })}
        </nav>
    </div>
  )
}

export default Sidebar