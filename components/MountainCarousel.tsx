'use client'

import React, { useState, useRef } from 'react'

const CARDS = [
  { id: 1, name: "Swimmer 1" },
  { id: 2, name: "Swimmer 2" },
  { id: 3, name: "Swimmer 3" },
  { id: 4, name: "Swimmer 4" },
  { id: 5, name: "Swimmer 5" },
]

export default function MountainCarousel() {
  const [activeIndex, setActiveIndex] = useState(2)
  
  // State koordinat untuk mendeteksi swipe HP maupun drag mouse Desktop
  const startXRef = useRef<number | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  // ── 🎛️ LOGIK KENDALI GESER (HP & DESKTOP COMBINED) ──
  const startDrag = (clientX: number) => {
    startXRef.current = clientX
    setIsDragging(true)
  }

  const endDrag = (clientX: number) => {
    if (startXRef.current === null) return
    
    const diffX = startXRef.current - clientX
    const threshold = 50 // Sensitivitas geser dalam pixel

    if (diffX > threshold) {
      // Geser kiri (Next Card)
      setActiveIndex((prev) => Math.min(prev + 1, CARDS.length - 1))
    } else if (diffX < -threshold) {
      // Geser kanan (Prev Card)
      setActiveIndex((prev) => Math.max(prev - 1, 0))
    }

    startXRef.current = null
    setIsDragging(false)
  }

  return (
    /* Mengubah absolute induk menjadi relatif terkendali agar posisinya stabil di section 5 */
    <div className="relative w-full flex flex-col items-center justify-center pointer-events-auto mt-12 md:mt-24 select-none">
      <div
        className={`relative flex items-center justify-center w-full max-w-5xl h-[320px] sm:h-[420px] ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        // Event Handlers untuk Device HP / Touchscreen
        onTouchStart={(e) => startDrag(e.targetTouches[0].clientX)}
        onTouchEnd={(e) => endDrag(e.changedTouches[0].clientX)}
        // Event Handlers untuk Mouse Desktop
        onMouseDown={(e) => startDrag(e.clientX)}
        onMouseUp={(e) => endDrag(e.clientX)}
        onMouseLeave={() => { startXRef.current = null; setIsDragging(false); }}
        style={{ perspective: '1500px', transformStyle: 'preserve-3d' }}
      >
        {CARDS.map((card, i) => {
          const offset = i - activeIndex
          const absOffset = Math.abs(offset)
          
          let transform = `translateX(${offset * 40}%) translateZ(${-absOffset * 150}px) scale(${1 - absOffset * 0.12})`
          if (offset < 0) transform += ' rotateY(30deg)'
          if (offset > 0) transform += ' rotateY(-30deg)'
          
          const zIndex = 50 - absOffset
          
          return (
            <div
              key={card.id}
              onClick={() => {
                if (!isDragging) setActiveIndex(i)
              }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ease-out backdrop-blur-md"
              style={{
                width: '75%',
                maxWidth: '420px',
                aspectRatio: '16/10',
                transform,
                zIndex,
                opacity: absOffset > 2 ? 0 : 1,
                pointerEvents: absOffset > 2 ? 'none' : 'auto',
                borderRadius: '26px',
                padding: '16px',
                background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.4) 26.89%, rgba(132, 214, 215, 0.4) 45.95%, rgba(191, 255, 255, 0.4) 86.85%)',
                boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.3)',
                border: '1px solid rgba(255, 255, 255, 0.45)',
              }}
            >
              {/* Inner konten foto/media di dalam efek glass */}
              <div className="w-full h-full rounded-[18px] bg-[#124747]/20 overflow-hidden relative shadow-inner flex items-center justify-center">
                 <div className="text-[#124747] font-bold text-xl drop-shadow-sm">
                   {card.name}
                 </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Deskripsi Teks Bawah */}
      <div className="mt-6 px-6 max-w-2xl text-center z-50">
        <p className="text-[#124747] font-semibold text-base md:text-lg leading-relaxed">
          Relive the excitement of Gadjah Mada Swimming Competition through the blooming journey of myriad Indonesian swimmers!
        </p>
      </div>
    </div>
  )
}