'use client'
import React from 'react'

const AlertFooter = () => {
  return (
   <div className="w-full bg-[#E0FFFF]/40 border border-[#198182]/30 rounded-xl p-3.5 flex items-center gap-x-3 shadow-[0_2px_12px_rgba(25,129,130,0.02)] mt-6">
      
      {/* LINGKARAN IKON INFORMASI ( ! ) */}
      <div className="w-5 h-5 rounded-full bg-[#198182] flex items-center justify-center flex-shrink-0 select-none">
        <span className="text-white text-xs font-black font-serif">!</span>
      </div>

      {/* TEKS PERINGATAN */}
      <p className="text-xs font-semibold text-[#124747] tracking-wide leading-none">
        Pastikan semua data sudah lengkap dan pembayaran telah diverifikasi sebelum batas waktu pendaftaran.
      </p>

    </div>
  )
}

export default AlertFooter