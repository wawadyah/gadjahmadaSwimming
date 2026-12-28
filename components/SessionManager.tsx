'use client'
import { useEffect, useRef } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { notify } from '@/lib/toast'

export default function SessionManager() {
  const router = useRouter()
  const pathname = usePathname()
  const handledExpiryRef = useRef(false)

  useEffect(() => {
    // Abaikan rute publik
    if (pathname === '/login' || pathname === '/register' || pathname === '/reset-password') {
      handledExpiryRef.current = false
      return
    }

    const tokenExp = localStorage.getItem('tokenExp')
    if (tokenExp) {
      const expMs = parseInt(tokenExp, 10)
      if (!Number.isFinite(expMs)) return
      const now = new Date().getTime()

      const handleExpired = (showToast: boolean) => {
        if (handledExpiryRef.current) return
        handledExpiryRef.current = true
        localStorage.clear()
        if (showToast) {
          notify.warning('Sesi Anda telah habis (2 jam). Silakan login kembali.')
        }
        router.push('/login')
      }

      // Jika sudah expired saat buka halaman
      if (now > expMs) {
        handleExpired(false)
        return
      }

      // Hitung sisa waktu dan set timeout untuk auto-redirect
      const timeleft = expMs - now
      const timer = setTimeout(() => {
        handleExpired(true)
      }, timeleft)

      return () => clearTimeout(timer)
    }
  }, [pathname, router])

  return null
}
