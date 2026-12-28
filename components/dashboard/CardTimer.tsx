'use client'
import React, { useState, useEffect, useRef } from 'react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { Skeleton } from '@/components/ui/loading'

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
  isExpired: boolean
}

function calculateTimeLeft(deadline: Date): TimeLeft {
  const now = new Date().getTime()
  const target = deadline.getTime()
  const diff = target - now

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true }
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000),
    isExpired: false,
  }
}

// Format angka jadi 2 digit string: 7 → ['0', '7']
function toDigits(num: number): [string, string] {
  const str = Math.min(num, 99).toString().padStart(2, '0')
  return [str[0], str[1]]
}

function CardTimer() {
  const [deadline, setDeadline] = useState<Date | null>(null)
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  // Fetch deadline dari API
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetchWithAuth(`/api/event-config?_t=${Date.now()}`, { method: 'GET', cache: 'no-store' })
        if (res.ok) {
          const result = await res.json()
          const dl = new Date(result.data.registration_close)
          setDeadline(dl)
          setTimeLeft(calculateTimeLeft(dl))
        }
      } catch (err) {
        console.error('Gagal fetch event config:', err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchConfig()
  }, [])

  // Countdown tick setiap detik
  useEffect(() => {
    if (!deadline) return

    intervalRef.current = setInterval(() => {
      const tl = calculateTimeLeft(deadline)
      setTimeLeft(tl)
      if (tl.isExpired && intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }, 1000)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [deadline])

  // Expired state
  if (!isLoading && timeLeft?.isExpired) {
    return (
      <div className="w-full gsc-card p-6 flex flex-col items-center justify-center min-h-[130px]">
        <div className="flex flex-col items-center text-[#E63946]">
          <p className="text-sm font-black text-center">Pendaftaran Telah Ditutup</p>
          <p className="text-[10px] text-gray-400 mt-0.5 text-center">Batas waktu pendaftaran sudah berakhir</p>
        </div>
      </div>
    )
  }

  const units = timeLeft
    ? [
        { label: 'Hari', digits: toDigits(timeLeft.days) },
        { label: 'Jam', digits: toDigits(timeLeft.hours) },
        { label: 'Menit', digits: toDigits(timeLeft.minutes) },
        { label: 'Detik', digits: toDigits(timeLeft.seconds) },
      ]
    : [
        { label: 'Hari', digits: ['0', '0'] as [string, string] },
        { label: 'Jam', digits: ['0', '0'] as [string, string] },
        { label: 'Menit', digits: ['0', '0'] as [string, string] },
        { label: 'Detik', digits: ['0', '0'] as [string, string] },
      ]

  return (
    <div className="w-full bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col items-center justify-center min-h-[130px]">
      <h3 className="text-[17px] font-bold text-[#198182] mb-5 text-center">
        Pendaftaran Ditutup Dalam
      </h3>

      {isLoading ? (
        <div className="flex items-center justify-center gap-x-2">
          <Skeleton className="w-12 sm:w-16 h-8 sm:h-12 rounded-lg" />
          <Skeleton className="w-12 sm:w-16 h-8 sm:h-12 rounded-lg" />
          <Skeleton className="w-12 sm:w-16 h-8 sm:h-12 rounded-lg" />
          <Skeleton className="w-12 sm:w-16 h-8 sm:h-12 rounded-lg" />
        </div>
      ) : (
        <div className="flex items-center gap-x-1 sm:gap-x-2">
          {units.map((unit, index) => (
            <React.Fragment key={unit.label}>
              <div className="flex flex-col items-center gap-y-2">
                <div className="flex gap-x-1">
                  {unit.digits.map((digit, i) => (
                    <div
                      key={i}
                      className="w-6 h-8 sm:w-8 sm:h-10 md:w-11 md:h-14 bg-gradient-to-b from-[#1E5D5C] to-[#259489] rounded-lg flex items-center justify-center text-white font-black text-base sm:text-xl md:text-[28px] relative overflow-hidden shadow-sm"
                      style={{ perspective: '200px' }}
                    >
                      {/* Garis pemisah tengah dengan cutouts ditaruh di belakang angka (z-0) */}
                      <div className="absolute left-0 right-0 h-[1px] md:h-[2px] bg-white/20 top-1/2 -translate-y-1/2 z-0 flex justify-between items-center">
                        <div className="w-1 h-2 md:w-1.5 md:h-3 bg-white rounded-r-full -ml-[1px]" />
                        <div className="w-1 h-2 md:w-1.5 md:h-3 bg-white rounded-l-full -mr-[1px]" />
                      </div>
                      
                      {/* Teks angka dengan animasi flip, z-10 agar di atas garis */}
                      <span 
                        key={digit} 
                        className="relative z-10 font-sans tracking-tight leading-none mt-1 animate-flip-down"
                      >
                        {digit}
                      </span>
                    </div>
                  ))}
                </div>
                <span className="text-[9px] sm:text-[10px] md:text-xs font-semibold text-[#198182]">
                  {unit.label}
                </span>
              </div>

              {/* Separator Titik Dua Kotak */}
              {index < units.length - 1 && (
                <div className="flex flex-col gap-y-1 sm:gap-y-1.5 mb-5 sm:mb-6 px-0.5 sm:px-1 items-center justify-center">
                  <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 bg-[#198182]" />
                  <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 bg-[#198182]" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Deadline info */}
      {deadline && !isLoading && (
        <p className="text-[9px] text-gray-300 mt-4">
          Batas: {deadline.toLocaleDateString('id-ID', {
            day: 'numeric', month: 'long', year: 'numeric',
            hour: '2-digit', minute: '2-digit',
          })} WIB
        </p>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes flipDown {
          0% { transform: rotateX(-90deg); opacity: 0.5; }
          100% { transform: rotateX(0deg); opacity: 1; }
        }
        .animate-flip-down {
          animation: flipDown 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
          transform-origin: top;
        }
      `}} />
    </div>
  )
}

export default CardTimer
