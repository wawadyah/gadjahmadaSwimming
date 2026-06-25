import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'

const SECRET = (process.env.JWT_SECRET as string)
export function signToken(payload: { id: string; role: string }) {
  return jwt.sign(payload, SECRET, { expiresIn: '7d' })
}

export function verifyToken(token: string) {
  return jwt.verify(token, SECRET) as { id: string; role: string }
}

export async function getAuthUser(req: Request) {
  try {
    // 1. Coba ambil token dari Header Authorization (Bearer Token)
    const authHeader = req.headers.get('authorization')
    let token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : null

    // 2. Jika tidak ada di header, ambil dari Cookies bawaan browser
    if (!token) {
      const cookieStore = await cookies()
      token = cookieStore.get('token')?.value || null // Ganti 'token' dengan nama key cookie Anda saat login
    }

    if (!token) return null

    // 3. Verifikasi token menggunakan fungsi bawaan Anda
    const decoded = verifyToken(token)
    return decoded // Mengembalikan object { id: string, role: string }
  } catch (error) {
    console.error('getAuthUser Error:', error)
    return null
  }
}