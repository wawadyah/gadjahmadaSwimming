'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Icon } from '@iconify/react'

function SidebarSuperadmin() {
    const currentPath = usePathname()
    const menus = [
        { name: 'Dashboard', path: '/superadmin/dashboard', icon: 'mdi:home' },
        { name: 'Verif Docs', path: '/superadmin/verif-docs', icon: 'mdi:account-multiple' },
        { name: 'Verif Payment', path: '/superadmin/verif-payment', icon: 'mdi:credit-card-outline' },
        { name: 'Nomor Lomba', path: '/superadmin/nomor-lomba', icon: 'fa-solid:swimmer' },
        { name: 'Buku Acara', path: '/superadmin/buku-acara', icon: 'ion:document' },
        { name: 'Hasil Acara', path: '/superadmin/hasil-acara', icon: 'mdi:trophy-outline' },
        { name: 'Kelola Wasit', path: '/superadmin/kelola-wasit', icon: 'mdi:cog' },
        { name: 'Kelola Admin', path: '/superadmin/kelola-admin', icon: 'mdi:account-tie' },
    ]

    return (
        <aside className='w-[260px] bg-white h-screen fixed left-0 top-0 border-r border-gray-100 flex flex-col py-8 z-40 shadow-[4px_0_24px_rgba(0,0,0,0.02)] overflow-y-auto custom-scrollbar'>
            
            {/* User Profile Section */}
            <div className='flex items-center gap-x-3 px-8 mb-8'>
                <div className='w-10 h-10 rounded-full bg-[#124747] flex-shrink-0'></div>
                <div className='flex flex-col'>
                    <span className='text-sm font-extrabold text-gray-900 tracking-tight'>Farrel Raditya</span>
                    <span className='text-[10px] font-medium text-gray-500'>Superadmin GSC 001</span>
                </div>
            </div>

            {/* Navigation Menu */}
            <nav className='flex flex-col gap-y-1.5 px-6'>
                {menus.map((menu, index) => {
                    const isActive = currentPath === menu.path || (menu.path === '/superadmin/kelola-admin' && currentPath.includes('/superadmin/kelola-admin'))
                    return (
                        <Link 
                            href={menu.path} 
                            key={index}
                            className={`flex items-center gap-x-3 px-5 py-3 rounded-2xl transition-all duration-200 group ${
                                isActive 
                                ? 'bg-[#198182] text-white shadow-md shadow-[#198182]/20' 
                                : 'text-gray-500 hover:bg-[#F4F9F9] hover:text-[#198182]'
                            }`}
                        >
                            <Icon 
                                icon={menu.icon} 
                                className={`text-[18px] transition-transform duration-200 ${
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
            <div className='mt-auto pt-8 px-6 pb-4'>
                <div className='border border-gray-200 rounded-2xl p-4 flex flex-col gap-y-3 bg-[#F4F9F9]/50'>
                    <div className='flex flex-col gap-y-1'>
                        <span className='text-[11px] font-bold text-[#198182]'>Butuh Bantuan?</span>
                        <span className='text-[9px] text-gray-500 font-medium leading-relaxed'>Hubungi panitia jika terdapat kendala</span>
                    </div>
                    <button className='w-full bg-[#198182] hover:bg-[#124747] text-white text-[10px] font-bold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-x-2'>
                        <Icon icon="mdi:message-processing" className="text-sm" /> Hubungi Panitia
                    </button>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                .custom-scrollbar::-webkit-scrollbar { width: 5px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #d1d5db; }
            `}} />
        </aside>
    )
}

export default SidebarSuperadmin
