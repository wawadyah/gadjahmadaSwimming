'use client' 

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { Icon } from '@iconify/react'

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    
    window.addEventListener('scroll', handleScroll)
    handleScroll()
    
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const scrollTo = (id: string) => {
    setIsMobileMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    /* PERBAIKAN: Menyamakan padding dasar agar layout tidak bergeser patah saat di-scroll */
    <nav className={`w-full fixed top-0 left-0 z-100 transition-all duration-300 px-4 md:px-8 ${isScrolled ? 'py-4 bg-transparent' : 'py-3 md:py-5 bg-white shadow-sm'}`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between transition-all duration-300 gap-4">

        {/* 🛠️ LOGO SECTION (PERBAIKAN UTAMA):
            - Menghapus pembatasan height kontainer luar agar mengikuti proporsi gambar asli.
            - Menyesuaikan ukuran box putih dan padding (p-2) agar logo di dalamnya simetris dan lapang.
        */}
        <div className={`flex items-center justify-center transition-all duration-300 shrink-0 ${
          isScrolled 
            ? 'w-14 h-14 md:w-16 md:h-16 bg-white rounded-2xl shadow-md border border-gray-100/80 p-2.5' 
            : 'w-14 h-14 bg-transparent border-none'
        }`}>
          <Image 
            src="/logo_gsc.png"
            alt="Logo GSC" 
            width={60} 
            height={60}
            /* Menghilangkan w-[50%] agar logo memanfaatkan ruang box secara maksimal dan tidak kekecilan */
            className="object-contain w-full h-full"
            priority
          />
        </div>

        {/* Links Section (Desktop) */}
        <div className={`hidden md:flex items-center justify-center gap-8 lg:gap-10 text-[16px] transition-all duration-300 ${
          isScrolled 
            ? 'bg-white/95 px-10 py-3.5 rounded-2xl border border-white/60 w-full shadow-md backdrop-blur-md' 
            : 'bg-transparent border-none w-auto'
        }`}>
          <button onClick={() => scrollTo('home')} className="font-semibold text-gray-700 hover:text-teal-600 transition-colors">Home</button>
          <button onClick={() => scrollTo('competition')} className="font-semibold text-gray-700 hover:text-teal-600 transition-colors">Competition</button>
          <button onClick={() => scrollTo('timeline')} className="font-semibold text-gray-700 hover:text-teal-600 transition-colors">Timeline</button>
          <button onClick={() => scrollTo('swimeye')} className="font-semibold text-gray-700 hover:text-teal-600 transition-colors">SwimEye</button>
          <button onClick={() => scrollTo('faq')} className="font-semibold text-gray-700 hover:text-teal-600 transition-colors">FAQ</button>
        </div>

        {/* Desktop Button */}
        <Link 
          href="/register" 
          className={`hidden md:flex font-semibold transition-all duration-300 items-center justify-center shrink-0 ${
            isScrolled
              ? 'bg-[#198182] hover:bg-teal-800 text-white px-8 py-3.5 rounded-2xl shadow-md transform hover:-translate-y-0.5 active:translate-y-0'
              : 'bg-[#198182] hover:bg-teal-800 text-white px-6 py-2.5 rounded-xl shadow-sm'
          }`}
        >
          Daftar
        </Link>

        {/* Mobile Hamburger Icon */}
        <div className={`md:hidden flex items-center justify-center transition-all duration-300 shrink-0 ${
          isScrolled 
            ? 'w-12 h-12 bg-white rounded-xl shadow-sm border border-gray-100 p-2' 
            : 'w-12 h-12 bg-transparent border-none'
        }`}>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-[#198182] flex items-center justify-center w-full h-full">
            <Icon icon={isMobileMenuOpen ? "mdi:close" : "mdi:menu"} className="text-3xl" />
          </button>
        </div>

      </div>

      {/* Mobile Menu Dropdown */}
      <div className={`md:hidden absolute top-[85px] left-4 right-4 bg-white/95 backdrop-blur-md rounded-2xl shadow-lg border border-gray-100 p-4 flex flex-col gap-4 overflow-hidden transition-all duration-300 origin-top ${isMobileMenuOpen ? 'scale-y-100 opacity-100 pointer-events-auto' : 'scale-y-0 opacity-0 pointer-events-none'}`}>
        <button onClick={() => scrollTo('home')} className="font-semibold text-gray-700 hover:text-teal-600 text-left px-2 py-2 border-b border-gray-100">Home</button>
        <button onClick={() => scrollTo('competition')} className="font-semibold text-gray-700 hover:text-teal-600 text-left px-2 py-2 border-b border-gray-100">Competition</button>
        <button onClick={() => scrollTo('timeline')} className="font-semibold text-gray-700 hover:text-teal-600 text-left px-2 py-2 border-b border-gray-100">Timeline</button>
        <button onClick={() => scrollTo('swimeye')} className="font-semibold text-gray-700 hover:text-teal-600 text-left px-2 py-2 border-b border-gray-100">SwimEye</button>
        <button onClick={() => scrollTo('faq')} className="font-semibold text-gray-700 hover:text-teal-600 text-left px-2 py-2 mb-2">FAQ</button>
        <Link 
          href="/register" 
          onClick={() => setIsMobileMenuOpen(false)}
          className="bg-[#198182] hover:bg-teal-800 text-white px-6 py-3 rounded-xl shadow-sm font-semibold text-center"
        >
          Daftar
        </Link>
      </div>
    </nav>
  )
}