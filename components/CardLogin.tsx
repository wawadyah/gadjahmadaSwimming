'use client' 

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function CardLogin() {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Login gagal')
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('role', data.user.role)
      localStorage.setItem('userId', data.user.id)
      localStorage.setItem('userName', data.user.name || '')
      localStorage.setItem('userUsername', data.user.username || '')

      const expiryTime = new Date().getTime() + (2 * 60 * 60 * 1000) // 2 jam dari sekarang dalam ms
      localStorage.setItem('tokenExp', expiryTime.toString())

      // Redirect berdasarkan role
      const role = data.user.role
      if (role === 'SUPER_ADMIN') {
        router.push('/superadmin/kelola-admin')
      } else if (role === 'ADMIN') {
        router.push('/admin/dashboard')
      } else if (role === 'REFEREE') {
        router.push('/wasit/input-data')
      } else if (role === 'MANAGER') {
        router.push('/dashboard') // Manager dashboard route
      } else {
        router.push('/')
      }
      
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="z-40 max-w-md w-full mx-auto p-8 rounded-[32px] relative overflow-hidden transform transition-all data-twe-ripple-init
      backdrop-blur-[4px] 
      bg-[linear-gradient(180deg,rgba(203,244,244,0.4)_13%,rgba(132,214,215,0.35)_41%,rgba(191,255,255,0.3)_100%)]
      border border-white/40
      shadow-[0_1px_4px_rgba(0,0,0,0.25)]"
    >
      {/* JUDUL */}
      <h2 className="text-3xl font-serif font-bold text-teal-950 mb-6">Masuk</h2>

      <form onSubmit={handleLogin} className="flex flex-col gap-4">
        {error && (
            <div className="bg-red-100 text-red-600 p-3 rounded-xl text-sm font-semibold text-center border border-red-200">
                {error}
            </div>
        )}

        {/* INPUT IDENTIFIER */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-teal-950">
            Username / E-mail<span className="text-red-500">*</span>
          </label>
          <input 
            type="text" 
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Ketik username atau email"
            required
            className="w-full px-4 py-3 bg-white/60 border border-teal-900/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/40 text-teal-950 placeholder-teal-900/40"
          />
        </div>

        {/* INPUT PASSWORD */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-teal-950">
            Password<span className="text-red-500">*</span>
          </label>
          <input 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password Anda"
            required
            className="w-full px-4 py-3 bg-white/60 border border-teal-900/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/40 text-teal-950 placeholder-teal-900/40"
          />
          <a href="/reset-password" className="text-xs font-semibold text-teal-900 hover:underline self-start">Lupa password?</a>
        </div>

        {/* FOOTER TEXT */}
        <p className="text-xs text-center text-teal-950 font-medium mt-2">
          Belum punya akun? <a href="/register" className="font-bold hover:underline">Daftar</a>
        </p>

        {/* BUTTON MASUK */}
        <button 
          type="submit"
          disabled={loading}
          className="w-full mt-2 bg-teal-950 hover:bg-teal-900 text-white font-semibold py-3 rounded-xl shadow-md transition-all active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? 'Memproses...' : 'Masuk'}
        </button>
      </form>
    </div>
  )
}
