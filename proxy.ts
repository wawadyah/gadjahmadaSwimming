import { NextRequest, NextResponse } from 'next/server'

const PUBLIC_ROUTES = [
  '/rahasia',
  '/login',
  '/register',
  '/klasemen',
  '/api/public/publications',
  '/api/auth/login',
  '/api/auth/register',
  '/reset-password',
  '/api/auth/send-otp',
  '/api/auth/verify-otp',
  '/api/auth/reset-password',
  '/api/auth/forgot-password',
  '/api/auth/verify-reset-otp',
]

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Abaikan file statis, next.js internals, dll
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/images') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.match(/\.(png|jpg|jpeg|gif|svg)$/)
  ) {
    return NextResponse.next()
  }

  // Cek redirect jika sudah login di halaman root '/'
  if (pathname === '/') {
    const cookieToken = req.cookies.get('auth_token')
    const role = req.cookies.get('role')?.value
    // Jika sudah login, arahkan ke dashboard sesuai role
    if (cookieToken && role) {
      if (role === 'SUPER_ADMIN') return NextResponse.redirect(new URL('/superadmin/waktu-pertandingan', req.url))
      if (role === 'ADMIN') return NextResponse.redirect(new URL('/admin/dashboard', req.url))
      if (role === 'REFEREE') return NextResponse.redirect(new URL('/wasit/input-data', req.url))
      if (role === 'MANAGER') return NextResponse.redirect(new URL('/dashboard', req.url))
    }
    // Jika belum login, biarkan akses ke landing page
    return NextResponse.next()
  }

  // Allow public routes
  if (PUBLIC_ROUTES.some(r => pathname === r || pathname.startsWith(r + '/'))) {
    // Jika sudah login, jangan biarkan akses ke halaman login lagi
    const cookieToken = req.cookies.get('auth_token')
    const role = req.cookies.get('role')?.value
    if (cookieToken && role && pathname === '/login') {
      if (role === 'SUPER_ADMIN') return NextResponse.redirect(new URL('/superadmin/waktu-pertandingan', req.url))
      if (role === 'ADMIN') return NextResponse.redirect(new URL('/admin/dashboard', req.url))
      if (role === 'REFEREE') return NextResponse.redirect(new URL('/wasit/input-data', req.url))
      if (role === 'MANAGER') return NextResponse.redirect(new URL('/dashboard', req.url))
    }
    return NextResponse.next()
  }

  // Autentikasi
  const authHeader = req.headers.get('authorization')
  const cookieToken = req.cookies.get('auth_token')
  const role = req.cookies.get('role')?.value

  if (!authHeader?.startsWith('Bearer ') && !cookieToken) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    return NextResponse.redirect(new URL('/login', req.url))
  }

  // Otorisasi Role untuk halaman UI (tidak memperluas akses ADMIN, MANAGER, atau REFEREE)
  if (!pathname.startsWith('/api/')) {
    if (pathname.startsWith('/superadmin') && role !== 'SUPER_ADMIN') {
      return NextResponse.redirect(new URL('/login', req.url))
    }
    if (pathname.startsWith('/admin') && role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
      return NextResponse.redirect(new URL('/login', req.url))
    }
    if (pathname.startsWith('/wasit') && role !== 'REFEREE') {
      return NextResponse.redirect(new URL('/login', req.url))
    }
    if (pathname.startsWith('/dashboard') && role !== 'MANAGER') {
      return NextResponse.redirect(new URL('/login', req.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
