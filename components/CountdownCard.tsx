'use client'

import React, { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import Link from 'next/link'

export default function CountdownCard({ deadline }: { deadline: string }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0 })
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const targetDate = new Date(deadline).getTime()
    
    const calculateTimeLeft = () => {
      const now = new Date().getTime()
      const distance = targetDate - now

      if (distance < 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0 })
        return false
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))
      })
      return true
    }

    calculateTimeLeft()
    const interval = setInterval(() => {
      const continueCounting = calculateTimeLeft()
      if (!continueCounting) clearInterval(interval)
    }, 1000)

    return () => clearInterval(interval)
  }, [deadline])

  if (!mounted) return null

  const dateObj = new Date(deadline)
  const formatter = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })
  const timeFormatter = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  })
  const dateStr = formatter.format(dateObj)
  const timeStr = timeFormatter.format(dateObj).replace(':', '.') + ' WIB'

  return (
    <div className="flex flex-col lg:flex-row items-center justify-between w-full h-full p-2 gap-6 lg:gap-4">
      {/* Left Info */}
      <div className="flex flex-col text-[#124747] gap-2 lg:ml-4">
        <h3 className="font-semibold text-sm md:text-base opacity-90">Registration Closes In</h3>
        <div className="flex items-center gap-3">
          <div className="bg-[#124747] p-2 rounded-full text-white">
            <Icon icon="mdi:clock" className="w-6 h-6" />
          </div>
          <div className="flex flex-col font-bold text-sm md:text-base">
            <span>{dateStr}</span>
            <span>{timeStr}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-row items-center gap-4 lg:gap-8">
        {/* Countdown Cards */}
        <div className="flex items-center gap-3">
          {/* Days */}
          <div className="flex flex-col items-center justify-center bg-white/40 border border-white/50 shadow-sm rounded-[24px] w-[80px] h-[80px] md:w-[90px] md:h-[90px] backdrop-blur-md">
            <span className="text-[32px] md:text-[38px] font-extrabold text-[#124747] leading-none">{timeLeft.days}</span>
            <span className="text-[12px] md:text-[14px] font-semibold text-[#124747] mt-1">Days</span>
          </div>
          {/* Hours */}
          <div className="flex flex-col items-center justify-center bg-white/40 border border-white/50 shadow-sm rounded-[24px] w-[80px] h-[80px] md:w-[90px] md:h-[90px] backdrop-blur-md">
            <span className="text-[32px] md:text-[38px] font-extrabold text-[#124747] leading-none">{timeLeft.hours}</span>
            <span className="text-[12px] md:text-[14px] font-semibold text-[#124747] mt-1">Hours</span>
          </div>
          {/* Minutes */}
          <div className="flex flex-col items-center justify-center bg-white/40 border border-white/50 shadow-sm rounded-[24px] w-[80px] h-[80px] md:w-[90px] md:h-[90px] backdrop-blur-md">
            <span className="text-[32px] md:text-[38px] font-extrabold text-[#124747] leading-none">{timeLeft.minutes}</span>
            <span className="text-[12px] md:text-[14px] font-semibold text-[#124747] mt-1">Minutes</span>
          </div>
        </div>

        {/* Separator */}
        <div className="hidden md:block w-px h-20 bg-[#124747]/40"></div>

        {/* CTA Card */}
        <Link href="/login" className="flex flex-col items-center justify-center bg-white/40 border border-white/50 shadow-sm rounded-[24px] w-[90px] h-[90px] md:w-[100px] md:h-[100px] backdrop-blur-md hover:bg-white/60 transition-colors lg:mr-4">
          <Icon icon="fa-solid:swimmer" className="w-10 h-10 text-[#124747] mb-1" />
          <span className="text-[12px] md:text-[14px] font-bold text-[#124747]">Regist Now!</span>
        </Link>
      </div>
    </div>
  )
}
