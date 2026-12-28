import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveRequestUser } from '@/lib/athleteAuth'
import * as XLSX from 'xlsx'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const user = resolveRequestUser(req)
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }
    // Ambil semua data registrasi yang sudah sukses bayar atau diverifikasi jika perlu
    // Saat ini ambil semua data pendaftaran
    const registrations = await prisma.registration.findMany({
      include: {
        athlete: true,
        category: true,
      },
      orderBy: {
        registered_at: 'asc'
      }
    })

    // ============================================
    // TAB 1: Berdasarkan Nomor Lomba
    // ============================================
    const byCategory: Record<string, any[]> = {}
    
    registrations.forEach((reg: any) => {
      const catName = reg.category?.name || 'Kategori Tidak Diketahui'
      if (!byCategory[catName]) byCategory[catName] = []
      
      byCategory[catName].push({
        'Nama Atlet': reg.athlete?.full_name || '-',
        'Jenis Kelamin': reg.athlete?.gender === 'MALE' ? 'Putra' : reg.athlete?.gender === 'FEMALE' ? 'Putri' : 'Campuran',
        'Institusi/Sekolah': reg.athlete?.institution || '-',
        'Status Pendaftaran': reg.status
      })
    })

    const tab1Data: any[] = []
    Object.keys(byCategory).forEach(cat => {
      // Header Section untuk Kategori Lomba
      tab1Data.push({ 
        'Kategori / Nama Atlet': `▶ ${cat}`, 
        'Jenis Kelamin': '', 
        'Institusi/Sekolah': '', 
        'Status Pendaftaran': '' 
      })
      
      // Data Atlet di bawah Kategori
      byCategory[cat].forEach(athlete => {
        tab1Data.push({
          'Kategori / Nama Atlet': `    ${athlete['Nama Atlet']}`,
          'Jenis Kelamin': athlete['Jenis Kelamin'],
          'Institusi/Sekolah': athlete['Institusi/Sekolah'],
          'Status Pendaftaran': athlete['Status Pendaftaran']
        })
      })
      
      // Baris kosong pemisah antar kategori
      tab1Data.push({}) 
    })

    // ============================================
    // TAB 2: Berdasarkan Nama Atlet
    // ============================================
    const byAthlete: Record<string, any[]> = {}

    registrations.forEach((reg: any) => {
      const athleteName = reg.athlete?.full_name || 'Atlet Tidak Diketahui'
      if (!byAthlete[athleteName]) byAthlete[athleteName] = []

      byAthlete[athleteName].push({
        'Nomor Lomba': reg.category?.name || '-',
        'Stroke / Gaya': reg.category?.stroke || '-',
        'Status Pendaftaran': reg.status
      })
    })

    const tab2Data: any[] = []
    Object.keys(byAthlete).forEach(athlete => {
      // Header Section untuk Nama Atlet
      const firstEntry = registrations.find((r: any) => r.athlete?.full_name === athlete)
      const institution = firstEntry?.athlete?.institution || ''

      tab2Data.push({ 
        'Nama Atlet / Nomor Lomba': `👤 ${athlete} (${institution})`, 
        'Stroke / Gaya': '', 
        'Status Pendaftaran': '' 
      })

      // Data Nomor Lomba di bawah Atlet
      byAthlete[athlete].forEach(cat => {
        tab2Data.push({
          'Nama Atlet / Nomor Lomba': `    ${cat['Nomor Lomba']}`,
          'Stroke / Gaya': cat['Stroke / Gaya'],
          'Status Pendaftaran': cat['Status Pendaftaran']
        })
      })
      
      // Baris kosong pemisah
      tab2Data.push({}) 
    })


    // ============================================
    // CREATE WORKBOOK & EXPORT
    // ============================================
    const workbook = XLSX.utils.book_new()
    
    // Buat Sheet 1
    const worksheet1 = XLSX.utils.json_to_sheet(tab1Data)
    // Atur lebar kolom Sheet 1
    worksheet1['!cols'] = [
      { wch: 45 }, // Kolom A (Nama/Kategori)
      { wch: 15 }, // Kolom B
      { wch: 30 }, // Kolom C
      { wch: 20 }, // Kolom D
    ]
    XLSX.utils.book_append_sheet(workbook, worksheet1, 'Per Nomor Lomba')
    
    // Buat Sheet 2
    const worksheet2 = XLSX.utils.json_to_sheet(tab2Data)
    // Atur lebar kolom Sheet 2
    worksheet2['!cols'] = [
      { wch: 45 }, // Kolom A (Nama/Kategori)
      { wch: 25 }, // Kolom B
      { wch: 20 }, // Kolom C
    ]
    XLSX.utils.book_append_sheet(workbook, worksheet2, 'Per Nama Atlet')

    // Tulis ke Buffer
    const buf = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })

    // Kembalikan Response download
    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Disposition': 'attachment; filename="Data_Pendaftaran_GSC.xlsx"',
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      }
    })

  } catch (error) {
    console.error("Export Excel Error:", error)
    return NextResponse.json({ error: 'Terjadi kesalahan saat membuat file excel' }, { status: 500 })
  }
}
