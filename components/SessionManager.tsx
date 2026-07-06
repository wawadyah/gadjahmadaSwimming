'use client'
import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'

export default function SessionManager() {
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    // Abaikan rute publik
    if (pathname === '/login' || pathname === '/register' || pathname === '/reset-password') return;

    const tokenExp = localStorage.getItem('tokenExp')
    if (tokenExp) {
      const now = new Date().getTime()
      
      // Jika sudah expired saat buka halaman
      if (now > parseInt(tokenExp)) {
        localStorage.clear()
        router.push('/login')
        return
      }
      
      // Hitung sisa waktu dan set timeout untuk auto-redirect
      const timeleft = parseInt(tokenExp) - now
      const timer = setTimeout(() => {
        alert('Sesi Anda telah habis (2 jam). Silakan login kembali.')
        localStorage.clear()
        router.push('/login')
      }, timeleft)

      return () => clearTimeout(timer)
    }
  }, [pathname, router])
  
  return null
}
