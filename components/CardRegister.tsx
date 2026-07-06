'use client' 

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Icon } from '@iconify/react'

export default function CardRegister() {
  // States untuk Step 1
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  
  // States untuk Step 2 (OTP)
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  
  // States untuk Step 3 (Data Diri)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')

  // UI States
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const router = useRouter()

  const handleOtpChange = (element: HTMLInputElement, index: number) => {
    if (isNaN(Number(element.value))) return false

    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))])

    // Focus next input
    if (element.value !== '') {
      const nextSibling = element.nextElementSibling as HTMLInputElement
      if (nextSibling) {
        nextSibling.focus()
      }
    }
  }

  const handleOtpKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && otp[index] === '') {
      const prevSibling = (e.target as HTMLInputElement).previousElementSibling as HTMLInputElement
      if (prevSibling) {
        prevSibling.focus()
      }
    }
  }

  const handleSendOtp = async (e: React.FormEvent | null) => {
    if (e) e.preventDefault()
    
    if (step === 1 && password !== confirmPassword) {
      setError('Kata sandi dan konfirmasi kata sandi tidak cocok!')
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Gagal mengirim OTP')
      }

      setSuccess('Kode OTP berhasil dikirim ke email Anda!')
      setStep(2) // Lanjut ke step 2
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault()
    const otpValue = otp.join('')
    if (otpValue.length !== 6) {
      setError('Harap masukkan 6 digit kode OTP lengkap.')
      return
    }
    // Lanjut ke step 3 (registrasi akhir akan memvalidasi OTP di backend)
    setStep(3)
    setError('')
    setSuccess('')
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, phone, otp: otp.join('') })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Registrasi gagal')
      }

      // Berhasil register & login otomatis
      localStorage.setItem('token', data.token)
      localStorage.setItem('role', data.user.role)
      localStorage.setItem('userId', data.user.id)
      localStorage.setItem('userName', data.user.name || '')
      localStorage.setItem('userUsername', data.user.username || '')

      const expiryTime = new Date().getTime() + (2 * 60 * 60 * 1000)
      localStorage.setItem('tokenExp', expiryTime.toString())

      setSuccess('Registrasi berhasil! Mengalihkan...')
      
      // Redirect ke dashboard manager
      setTimeout(() => {
        router.push('/dashboard')
      }, 1000)

    } catch (err: any) {
      // Jika terjadi error pada validasi OTP, kembalikan ke step 2
      if (err.message.includes('OTP')) {
        setStep(2)
      }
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
      <h2 className="text-3xl font-serif font-bold text-teal-950 mb-2">
        {step === 1 ? 'Daftar' : step === 2 ? 'Verifikasi Kode' : 'Konfirmasi Data Diri'}
      </h2>
      
      {step === 1 && (
        <p className="text-xs font-semibold text-teal-900 mb-6">
          Daftarkan akun sebagai Manajer untuk mengelola atlet!
        </p>
      )}

      {step === 2 && (
        <p className="text-xs font-semibold text-teal-900 mb-6">
          Masukkan kode OTP yang telah dikirimkan melalui email <span className="text-[#198182] font-bold">{email}</span>. Jangan sebarluaskan kode kepada siapapun.
        </p>
      )}

      {step === 3 && (
        <p className="text-xs md:text-sm font-semibold text-teal-900 mb-6 px-1 md:px-4 leading-relaxed">
          Masukkan nama lengkap dan nomor telepon Anda yang dapat dihubungi.
        </p>
      )}

      {error && (
          <div className="bg-[#FFD6D6] text-[#8B0000] p-3 md:p-4 rounded-[16px] text-xs md:text-sm font-bold text-center mb-4">
              {error}
          </div>
      )}

      {success && (
          <div className="bg-[#C6F1F1] text-[#124747] p-3 md:p-4 rounded-[16px] text-xs md:text-sm font-bold text-center mb-4">
              {success}
          </div>
      )}

      {step === 1 && (
        // ================= STEP 1: EMAIL & PASSWORD =================
        <form onSubmit={handleSendOtp} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-teal-950">
              E-mail<span className="text-red-500">*</span>
            </label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@gmail.com"
              required
              className="w-full px-4 py-2.5 bg-[#124747]/10 border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/40 text-teal-950 placeholder-teal-900/40 font-medium"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-teal-950">
              Kata Sandi<span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Harus memiliki minimal 6 karakter!"
                required
                minLength={6}
                className="w-full pl-4 pr-10 py-2.5 bg-[#124747]/10 border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/40 text-teal-950 placeholder-teal-900/40 font-medium"
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-teal-900/60 hover:text-teal-900"
              >
                <Icon icon={showPassword ? "mdi:eye-outline" : "mdi:eye-off-outline"} className="text-[18px]" />
              </button>
            </div>
            <a href="/reset-password" className="text-[10px] font-semibold text-teal-900 hover:underline self-start mt-0.5">Lupa kata sandi?</a>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-teal-950">
              Konfirmasi Kata Sandi<span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input 
                type={showConfirmPassword ? "text" : "password"} 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Harus memiliki minimal 6 karakter!"
                required
                minLength={6}
                className="w-full pl-4 pr-10 py-2.5 bg-[#124747]/10 border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/40 text-teal-950 placeholder-teal-900/40 font-medium"
              />
              <button 
                type="button" 
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-teal-900/60 hover:text-teal-900"
              >
                <Icon icon={showConfirmPassword ? "mdi:eye-outline" : "mdi:eye-off-outline"} className="text-[18px]" />
              </button>
            </div>
            <a href="/reset-password" className="text-[10px] font-semibold text-teal-900 hover:underline self-start mt-0.5">Lupa kata sandi?</a>
          </div>

          <p className="text-[11px] text-center text-teal-950 font-medium mt-1">
            Sudah punya akun? <a href="/login" className="font-extrabold hover:underline">Masuk</a>
          </p>

          <button 
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-[#124747] hover:bg-teal-900 text-white font-semibold py-3 rounded-xl shadow-md transition-all active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? 'Memproses...' : 'Daftar'}
          </button>
        </form>
      )}

      {step === 2 && (
        // ================= STEP 2: VERIFIKASI KODE (OTP) =================
        <form onSubmit={handleVerifyOtp} className="flex flex-col items-center gap-6">
          <div className="flex justify-center gap-2">
            {otp.map((data, index) => {
              return (
                <input
                  key={index}
                  type="text"
                  maxLength={1}
                  value={data}
                  onChange={e => handleOtpChange(e.target, index)}
                  onKeyDown={e => handleOtpKeyDown(e, index)}
                  onFocus={e => e.target.select()}
                  className={`w-12 h-14 bg-white/60 text-center text-xl font-bold rounded-lg focus:outline-none focus:ring-2 text-[#198182] shadow-sm transition-colors border ${error.includes('OTP') ? 'border-red-500 bg-red-50/50' : 'border-teal-900/20 focus:border-[#198182]'} `}
                />
              )
            })}
          </div>

          <p className="text-[10px] font-semibold text-teal-900">
            Kode akan kadaluwarsa dalam <span className="font-bold">15 Menit</span>
          </p>

          <button 
            type="button" 
            onClick={() => handleSendOtp(null)} 
            className="text-[11px] font-semibold text-teal-800 hover:underline"
          >
            Kirim Ulang Kode OTP
          </button>

          <button 
            type="submit"
            disabled={otp.join('').length !== 6 || loading}
            className="w-full bg-[#124747] text-white font-semibold py-3 rounded-xl shadow-md transition-all active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Kirimkan Kode OTP
          </button>
          
          <button 
            type="button"
            onClick={() => { setStep(1); setError(''); setSuccess('') }}
            disabled={loading}
            className="w-full -mt-2 text-teal-900 text-[10px] font-semibold hover:underline cursor-pointer"
          >
            Kembali
          </button>
        </form>
      )}

      {step === 3 && (
        // ================= STEP 3: NAMA LENGKAP & INSTITUSI =================
        <form onSubmit={handleRegister} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-teal-950">
              Nama Lengkap<span className="text-red-500">*</span>
            </label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Budi Santoso"
              required
              className="w-full px-4 py-2.5 bg-[#124747]/10 border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/40 text-teal-950 placeholder-teal-900/40 font-medium"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-teal-950">
              Nomor Telepon<span className="text-red-500">*</span>
            </label>
            <input 
              type="tel" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Contoh: 081234567890"
              required
              className="w-full px-4 py-2.5 bg-[#124747]/10 border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/40 text-teal-950 placeholder-teal-900/40 font-medium"
            />
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-[#124747] hover:bg-teal-900 text-white font-semibold py-3 rounded-xl shadow-md transition-all active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? 'Memverifikasi...' : 'Verifikasi Akun'}
          </button>
          
          <button 
            type="button"
            onClick={() => setStep(2)}
            disabled={loading}
            className="w-full text-teal-900 text-xs font-semibold hover:underline cursor-pointer"
          >
            Kembali
          </button>
        </form>
      )}
    </div>
  )
}
