'use client'

import React from 'react'

export default function RahasiaCarousel() {
  const cards = [
    { text: "Gaya Dada\n100m Putra", yOffset: "-40px" },
    { text: "Gaya Kupu-Kupu\n100m Putra", yOffset: "-120px" },
    { text: "Gaya Bebas\n100m Putra", yOffset: "30px" },
    { text: "Gaya Kupu-Kupu\n100m Putri", yOffset: "-20px" },
    { text: "Gaya Dada\n50m Putra", yOffset: "100px" },
    { text: "Gaya Bebas\n50m Putra", yOffset: "70px" },
    { text: "Gaya Dada\n50m Putri", yOffset: "10px" },
  ]

  // Duplicate for infinite scrolling
  const carouselItems = [...cards, ...cards, ...cards]

  return (
    <div className="relative w-full h-[400px] overflow-hidden z-50 flex items-center bg-transparent">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scrollRandom {
          0% { transform: translateX(0); }
          100% { transform: translateX(calc(-250px * ${cards.length} - 2rem * ${cards.length})); }
        }
        .infinite-scroll-random {
          display: flex;
          align-items: center;
          animation: scrollRandom 30s linear infinite;
          width: max-content;
          gap: 2rem;
          padding-left: 100vw; /* Start off-screen */
        }
        .infinite-scroll-random:hover {
          animation-play-state: paused;
        }
      `}} />
      <div className="infinite-scroll-random">
        {carouselItems.map((item, idx) => (
          <div 
            key={idx} 
            className="flex flex-col items-center justify-center text-[#124747] shrink-0 p-4 transition-transform hover:scale-105"
            style={{
              width: '200px',
              height: '90px',
              borderRadius: '26px',
              background: 'linear-gradient(200deg, rgba(203, 244, 244, 0.25) 26.89%, rgba(132, 214, 215, 0.25) 45.95%, rgba(191, 255, 255, 0.25) 86.85%)',
              boxShadow: '0 1px 69.5px -14px rgba(0, 0, 0, 0.25)',
              transform: `translateY(${item.yOffset})`,
              backdropFilter: 'blur(4px)'
            }}
          >
            {item.text.split('\n').map((line, i) => (
              <span key={i} className="font-semibold text-[15px] leading-tight text-center">
                {line}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
