'use client' 

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    
    window.addEventListener('scroll', handleScroll)
    // Initial check
    handleScroll()
    
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <nav className={`w-full fixed top-0 left-0 z-50 transition-all duration-300 ${isScrolled ? 'px-6 py-4 bg-transparent' : 'px-0 py-0 bg-white shadow-sm'}`}>
      <div className={`max-w-7xl mx-auto flex items-center justify-between h-[76px] transition-all duration-300 ${isScrolled ? 'gap-10' : 'px-6'}`}>

        {/* Logo Section */}
        <div className={`flex items-center justify-center transition-all duration-300 ${
          isScrolled 
            ? 'w-14 bg-white rounded-xl shadow-sm border border-gray-100 p-2' 
            : 'bg-transparent border-none'
        }`}>
          <Image 
            src="/logo_gsc.png"
            alt="Logo GSC" 
            width={60} 
            height={60}
            className="object-contain"
          />
        </div>

        {/* Links Section */}
        <div className={`flex items-center justify-center gap-10 text-[16px] transition-all duration-500 ease-in-out ${
          isScrolled 
            ? 'bg-white/90 px-10 py-3 rounded-2xl border border-white/40 w-full shadow-sm backdrop-blur-md' 
            : 'bg-transparent border-none w-auto'
        }`}>
          <button onClick={() => document.getElementById('home')?.scrollIntoView({ behavior: 'smooth', block: 'center' })} className="font-semibold text-gray-700 hover:text-teal-600 transition-colors">Home</button>
          <button onClick={() => document.getElementById('competition')?.scrollIntoView({ behavior: 'smooth', block: 'center' })} className="font-semibold text-gray-700 hover:text-teal-600 transition-colors">Competition</button>
          <button onClick={() => document.getElementById('timeline')?.scrollIntoView({ behavior: 'smooth', block: 'center' })} className="font-semibold text-gray-700 hover:text-teal-600 transition-colors">Timeline</button>
          <button onClick={() => document.getElementById('swimeye')?.scrollIntoView({ behavior: 'smooth', block: 'center' })} className="font-semibold text-gray-700 hover:text-teal-600 transition-colors">SwimEye</button>
          <button onClick={() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth', block: 'center' })} className="font-semibold text-gray-700 hover:text-teal-600 transition-colors">FAQ</button>
        </div>

        {/* Button Section */}
        <Link 
          href="/login" 
          className={`font-semibold transition-all duration-300 flex items-center justify-center ${
            isScrolled
              ? 'bg-[#198182] hover:bg-teal-800 text-white px-8 py-3 rounded-2xl shadow-md shadow-teal-700/20 transform hover:-translate-y-0.5 active:translate-y-0'
              : 'bg-[#198182] hover:bg-teal-800 text-white px-6 py-2.5 rounded-xl shadow-sm'
          }`}
        >
          Daftar
        </Link>

      </div>
    </nav>
  )
}