// lib/fetchWithAuth.ts

export async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null

  // Deteksi FormData — jika body adalah FormData, JANGAN set Content-Type
  // sama sekali agar browser bisa set boundary multipart/form-data sendiri
  const isFormData = options.body instanceof FormData

  // Bangun headers: mulai dari kosong, tambah Authorization, tambah
  // Content-Type hanya jika bukan FormData, lalu merge options.headers
  // (options.headers paling akhir agar bisa override jika perlu)
  const headers: Record<string, string> = {}

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  if (!isFormData) {
    headers['Content-Type'] = 'application/json'
  }

  // Merge headers dari caller — tapi jangan sampai caller tidak sengaja
  // set Content-Type untuk FormData (override yang salah)
  if (options.headers) {
    const callerHeaders = options.headers as Record<string, string>
    for (const [key, value] of Object.entries(callerHeaders)) {
      // Skip jika caller set Content-Type untuk FormData — biarkan browser yang set
      if (isFormData && key.toLowerCase() === 'content-type') continue
      headers[key] = value
    }
  }

  return fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  })
}