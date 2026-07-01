import { NextResponse } from 'next/server'

export async function POST() {
  const response = NextResponse.json({ message: 'Logout berhasil' })
  
  // Hapus cookie auth_token yang sifatnya HttpOnly
  response.cookies.set('auth_token', '', {
    httpOnly: true,
    secure: false, // Samakan dengan login (false sementara untuk IP HTTP)
    sameSite: 'lax',
    path: '/',
    maxAge: 0 // Set ke 0 agar langsung terhapus
  })
  
  // Hapus cookie role juga
  response.cookies.set('role', '', {
    httpOnly: false,
    secure: false, // Samakan dengan login
    sameSite: 'lax',
    path: '/',
    maxAge: 0
  })

  return response
}
