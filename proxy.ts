import { NextRequest, NextResponse } from 'next/server'

// Jika Anda memindahkan fungsi verifyToken ke sini atau menggunakan library yang support Edge runtime seperti `jose`.
// Namun karena kita menggunakan jsonwebtoken yang HANYA support Node.js Runtime, kita akan mengecek token HANYA berdasar
// apakah token ada di cookie. Validasi token (jwt.verify) akan dilakukan di dalam Route API masing-masing.

const PUBLIC_ROUTES = ['/api/auth/login']

export default function proxy(req: NextRequest) {
  if (PUBLIC_ROUTES.some(r => req.nextUrl.pathname.startsWith(r))) {
    return NextResponse.next()
  }

  // Next.js App Router API call dari browser mengirim kredensial lewat Cookie
  const authHeader = req.headers.get('authorization')
  const cookieToken = req.cookies.get('auth_token')

  if (!authHeader?.startsWith('Bearer ') && !cookieToken) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/api/:path*'],
}
