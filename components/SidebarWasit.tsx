'use client' 

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Icon } from '@iconify/react'

function SidebarWasit() {
    const currentPath = usePathname()
    const menus = [
        { 
            name: 'Input Data', 
            path: '/wasit/input-data', 
            icon: 'mdi:home' 
        },
        { 
            name: 'Lihat Data', 
            path: '/wasit/lihat-data', 
            icon: 'mdi:users' 
        },
    ]

    return (
        <aside className='w-[260px] bg-white h-screen fixed left-0 top-0 border-r border-gray-100 flex flex-col py-8 z-40 shadow-[4px_0_24px_rgba(0,0,0,0.02)]'>
            
            {/* User Profile Section */}
            <div className='flex items-center gap-x-3 px-8 mb-10'>
                <div className='w-10 h-10 rounded-full bg-[#124747] flex-shrink-0'></div>
                <div className='flex flex-col'>
                    <span className='text-sm font-extrabold text-gray-900 tracking-tight'>Wasit 001</span>
                    <span className='text-[10px] font-medium text-gray-500'>Sistem Kompetisi</span>
                </div>
            </div>

            {/* Navigation Menu */}
            <nav className='flex flex-col gap-y-2 px-6'>
                {menus.map((menu, index) => {
                    const isActive = currentPath === menu.path
                    return (
                        <Link 
                            href={menu.path} 
                            key={index}
                            className={`flex items-center gap-x-3 px-5 py-3.5 rounded-2xl transition-all duration-200 group ${
                                isActive 
                                ? 'bg-[#198182] text-white shadow-md shadow-[#198182]/20' 
                                : 'text-gray-500 hover:bg-[#F4F9F9] hover:text-[#198182]'
                            }`}
                        >
                            <Icon 
                                icon={menu.icon} 
                                className={`text-[20px] transition-transform duration-200 ${
                                    isActive ? 'scale-110' : 'group-hover:scale-110'
                                }`} 
                            />
                            <span className={`text-xs ${isActive ? 'font-bold' : 'font-semibold'}`}>
                                {menu.name}
                            </span>
                        </Link>
                    )
                })}
            </nav>

            {/* Help Button Footer */}
            <div className='mt-auto px-6'>
                <div className='border border-gray-200 rounded-2xl p-4 flex flex-col gap-y-3 bg-[#F4F9F9]/50'>
                    <div className='flex flex-col gap-y-1'>
                        <span className='text-xs font-bold text-[#198182]'>Butuh Bantuan?</span>
                        <span className='text-[10px] text-gray-500 font-medium leading-relaxed'>Hubungi panitia jika terdapat kendala</span>
                    </div>
                    <button className='w-full bg-[#198182] hover:bg-[#124747] text-white text-[10px] font-bold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-x-2'>
                        <Icon icon="mdi:message-processing" className="text-sm" /> Hubungi Panitia
                    </button>
                </div>
            </div>
        </aside>
    )
}

export default SidebarWasit
