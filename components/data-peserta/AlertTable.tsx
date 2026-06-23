'use client'
import React from 'react'
import Image from 'next/image'

function AlertTable() {
  return (
    <div className="w-full bg-[#FFF8E6] border
     border-[#FFEAA7]/40 rounded-xl p-4 flex 
     items-start gap-x-4 shadow-[0_2px_12px_rgba(234,161,30,0.02)]">
      {/* Ikon Peringatan Segitiga Kuning */}
      <div className=" flex-shrink-0 relative mt-0.5">
        <Image 
          src="/images/data-peserta/alert_yellow.png" 
          alt="Warning Icon"  
          width={40}
          height={40}
        />
      </div>
      
      {/* Detail Teks Perhatian */}
      <div className="flex flex-col gap-y-0.5">
        <h4 className="text-sm font-bold text-gray-900">Perhatian!</h4>
        <p className="text-xs font-medium text-black leading-relaxed">
          4 atlet belum melakukan perbaikan dokumen yang direvisi, lakukan revisi sebelum deadline!
        </p>
      </div>
    </div>
  )
}

export default AlertTable