import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from './lib/jwt'

const PUBLIC_ROUTES = ['/api/auth/login']

export default function proxy(req: NextRequest) {
  if (PUBLIC_ROUTES.some(r => req.nextUrl.pathname.startsWith(r))) {
    return NextResponse.next()
  }

  const auth = req.headers.get('authorization')
  if (!auth?.startsWith('Bearer ')) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  try {
    const payload = verifyToken(auth.split(' ')[1])
    const headers = new Headers(req.headers)
    headers.set('x-user-id', payload.id)
    headers.set('x-user-role', payload.role)
    return NextResponse.next({ request: { headers } })
  } catch {
    return NextResponse.json({ message: 'Token invalid atau expired' }, { status: 401 })
  }
}

export const config = {
  matcher: ['/api/:path*'],
}
