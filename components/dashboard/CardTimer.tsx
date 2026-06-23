'use client'
import React from 'react'

function CardTimer() {
  // Anda bisa mengintegrasikan state countdown real-time di sini jika diperlukan
  const timeData = [
    { label: 'Hari', value: ['1', '7'] },
    { label: 'Jam', value: ['1', '9'] },
    { label: 'Menit', value: ['5', '2'] },
    { label: 'Detik', value: ['3', '1'] },
  ]

  return (
    <div className="w-full bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col items-center justify-center min-h-[130px]">
      <h3 className="text-md font-bold text-[#198182] mb-4 text-center">Pendaftaran Ditutup Dalam</h3>
      
      {/* Container Penghitung Waktu */}
      <div className="flex items-center gap-x-3">
        {timeData.map((item, index) => (
          <div key={item.label} className="flex items-center gap-x-3">
            {/* Blok Unit Waktu */}
            <div className="flex flex-col items-center gap-y-1">
              <div className="flex gap-x-0.5">
                {item.value.map((digit, i) => (
                  <div 
                    key={i} 
                    className="w-8 h-10 bg-[#198182] rounded-md flex items-center justify-center text-white font-bold text-xl relative"
                  >
                    {/* Garis Potong Horizontal Khas Flip-Clock */}
                    <div className="absolute left-0 right-0 h-[1px] bg-white/20 top-1/2 -translate-y-1/2" />
                    <span className="relative z-10">{digit}</span>
                  </div>
                ))}
              </div>
              <span className="text-[10px] font-semibold text-gray-400 mt-1">{item.label}</span>
            </div>

            {/* Simbol Titik Dua Pembatas (:), tidak ditampilkan di akhir unit */}
            {index < timeData.length - 1 && (
              <div className="flex flex-col gap-y-1 mb-4 text-[#198182] font-bold text-lg select-none">
                •<br />•
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default CardTimer