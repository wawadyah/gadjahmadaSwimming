'use client'
import React, { useState, useEffect, useRef } from 'react'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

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
        const res = await fetchWithAuth('/api/event-config', { method: 'GET' })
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
      <div className="w-full bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col items-center justify-center min-h-[130px]">
        <div className="flex items-center gap-x-2 text-[#E63946]">
          <span className="text-2xl">🔒</span>
          <div>
            <p className="text-sm font-black">Pendaftaran Telah Ditutup</p>
            <p className="text-[10px] text-gray-400 mt-0.5">Batas waktu pendaftaran sudah berakhir</p>
          </div>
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
      <h3 className="text-sm font-bold text-[#198182] mb-4 text-center">
        Pendaftaran Ditutup Dalam
      </h3>

      {isLoading ? (
        <div className="flex items-center gap-x-2 text-gray-400">
          <div className="w-4 h-4 border-2 border-[#198182] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs">Memuat...</span>
        </div>
      ) : (
        <div className="flex items-center gap-x-3">
          {units.map((unit, index) => (
            <div key={unit.label} className="flex items-center gap-x-3">
              <div className="flex flex-col items-center gap-y-1">
                <div className="flex gap-x-0.5">
                  {unit.digits.map((digit, i) => (
                    <div
                      key={i}
                      className="w-8 h-10 bg-[#198182] rounded-md flex items-center justify-center text-white font-bold text-xl relative overflow-hidden"
                    >
                      {/* Garis tengah khas flip-clock */}
                      <div className="absolute left-0 right-0 h-[1px] bg-white/20 top-1/2 -translate-y-1/2" />
                      <span className="relative z-10">{digit}</span>
                    </div>
                  ))}
                </div>
                <span className="text-[10px] font-semibold text-gray-400 mt-1">
                  {unit.label}
                </span>
              </div>

              {/* Separator titik dua */}
              {index < units.length - 1 && (
                <div className="flex flex-col gap-y-1 mb-4 text-[#198182] font-bold text-base select-none leading-none">
                  •<br />•
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Deadline info */}
      {deadline && !isLoading && (
        <p className="text-[9px] text-gray-300 mt-3">
          Batas: {deadline.toLocaleDateString('id-ID', {
            day: 'numeric', month: 'long', year: 'numeric',
            hour: '2-digit', minute: '2-digit',
          })} WIB
        </p>
      )}
    </div>
  )
}

export default CardTimer
