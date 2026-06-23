'use client' 

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'

export default function Navbar() {
  return (
    <nav className="w-full px-6 py-4 bg-transparent absolute top-0 left-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-[76px] gap-10">

        <div className="flex items-center justify-center w-14 bg-white rounded-xl shadow-sm border border-gray-100 p-2">
          <Image 
            src="/images/logo.png"
            alt="Logo GSC" 
            width={60} 
            height={60}
            className="object-contain"
          />
        </div>

        <div className="flex items-center justify-center gap-20 text-[16px] bg-white/90 px-10 py-3 rounded-2xl border border-white/40 w-full">
          <Link href="/" className="text-gray-700 font-semibold hover:text-teal-600 transition-colors">Home</Link>
          <Link href="/competition" className="text-gray-700 font-semibold hover:text-teal-600 transition-colors">Competition</Link>
          <Link href="/timeline" className="text-gray-700 font-semibold hover:text-teal-600 transition-colors">Timeline</Link>
          <Link href="/swimeye" className="text-gray-700 font-semibold hover:text-teal-600 transition-colors">SwimEye</Link>
          <Link href="/faq" className="text-gray-700 font-semibold hover:text-teal-600 transition-colors">FAQ</Link>
        </div>

        <Link 
          href="/register" 
          className="bg-teal-700 hover:bg-teal-800 text-white font-semibold px-6 py-3 rounded-2xl shadow-md shadow-teal-700/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
        >
          Daftar
        </Link>

      </div>
    </nav>
  )
}