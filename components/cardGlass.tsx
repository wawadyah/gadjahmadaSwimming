'use client' 

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'

function cardGlass() {
  return (
    <div className="z-70 max-w-md w-[636]  mx-auto p-8 rounded-[32px] relative overflow-hidden transform transition-all data-twe-ripple-init
      backdrop-blur-[4px] 
      bg-[linear-gradient(180deg,rgba(203,244,244,0.4)_13%,rgba(132,214,215,0.35)_41%,rgba(191,255,255,0.3)_100%)]
      border border-white/40
      shadow-[0_1px_4px_rgba(0,0,0,0.25)]"
    >
      {/* JUDUL */}
      <h2 className="text-3xl font-serif font-bold text-teal-950 mb-6">Daftar</h2>

      <form className="flex flex-col gap-4">
        {/* INPUT EMAIL */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-teal-950">
            E-mail<span className="text-red-500">*</span>
          </label>
          <input 
            type="email" 
            placeholder="name@gmail.com"
            className="w-full px-4 py-3 bg-white/60 border border-teal-900/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/40 text-teal-950 placeholder-teal-900/40"
          />
        </div>

        {/* INPUT PASSWORD */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-teal-950">
            Password<span className="text-red-500">*</span>
          </label>
          <input 
            type="password" 
            placeholder="Harus memiliki minimal 6 karakter!"
            className="w-full px-4 py-3 bg-white/60 border border-teal-900/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/40 text-teal-950 placeholder-teal-900/40"
          />
          <a href="#" className="text-xs font-semibold text-teal-900 hover:underline self-start">Lupa password?</a>
        </div>

        {/* INPUT CONFIRM PASSWORD */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-teal-950">
            Confirm Password<span className="text-red-500">*</span>
          </label>
          <input 
            type="password" 
            placeholder="Harus memiliki minimal 6 karakter!"
            className="w-full px-4 py-3 bg-white/60 border border-teal-900/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/40 text-teal-950 placeholder-teal-900/40"
          />
          <a href="#" className="text-xs font-semibold text-teal-900 hover:underline self-start">Lupa password?</a>
        </div>

        {/* FOOTER TEXT */}
        <p className="text-xs text-center text-teal-950 font-medium mt-2">
          Sudah punya akun? <a href="/login" className="font-bold hover:underline">Masuk</a>
        </p>

        {/* BUTTON DAFTAR */}
        <button 
          type="submit"
          className="w-full mt-2 bg-teal-950 hover:bg-teal-900 text-white font-semibold py-3 rounded-xl shadow-md transition-all active:scale-[0.99]"
        >
          Daftar
        </button>
      </form>
    </div>
  )
}

export default cardGlass