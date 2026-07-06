import 'dotenv/config'
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient, Gender } from "./generated" 
import bcrypt from 'bcryptjs'

const connectionString = `${process.env.DATABASE_URL}`
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new (PrismaClient as any)({ adapter })

const TARGET_CATEGORIES = [
  { label: 'Gaya Bebas 200m Putra (PERGURUAN TINGGI)',          stroke: 'Gaya Bebas',                    distance_meters: 200, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Ganti Perorangan 200m Putra (PERGURUAN TINGGI)', stroke: 'Gaya Ganti',                  distance_meters: 200, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: '4 x 50 M Gaya Bebas Estafet Mix (PERGURUAN TINGGI)', stroke: '4 x 50 M Gaya Bebas Estafet',  distance_meters: 50,  gender: 'MIXED',  jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Dada 50m Putra (SMA)',                          stroke: 'Gaya Dada',                    distance_meters: 50,  gender: 'MALE',   jenjang: 'SMA' },
  { label: 'Gaya Punggung 200m Putra (PERGURUAN TINGGI)',        stroke: 'Gaya Punggung',                distance_meters: 200, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Punggung 50m Putra (SMA)',                      stroke: 'Gaya Punggung',                distance_meters: 50,  gender: 'MALE',   jenjang: 'SMA' },
  { label: '4 x 50 M Gaya Bebas Estafet Mix (SMA)',              stroke: '4 x 50 M Gaya Bebas Estafet',  distance_meters: 50,  gender: 'MIXED',  jenjang: 'SMA' },
  { label: '4 x 50 M Gaya Ganti Estafet Mix (PERGURUAN TINGGI)', stroke: '4 x 50 M Gaya Ganti Estafet',  distance_meters: 50,  gender: 'MIXED',  jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Bebas 50m Putra (SMA)',                         stroke: 'Gaya Bebas',                    distance_meters: 50,  gender: 'MALE',   jenjang: 'SMA' },
  { label: 'Gaya Kupu-Kupu 50m Putra (SMA)',                     stroke: 'Gaya Kupu-Kupu',               distance_meters: 50,  gender: 'MALE',   jenjang: 'SMA' },
  { label: 'Gaya Dada 200m Putri (SMA)',                         stroke: 'Gaya Dada',                    distance_meters: 200, gender: 'FEMALE', jenjang: 'SMA' },
  { label: 'Gaya Bebas 100m Putra (PERGURUAN TINGGI)',           stroke: 'Gaya Bebas',                    distance_meters: 100, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Kupu-Kupu 50m Putri (PERGURUAN TINGGI)',        stroke: 'Gaya Kupu-Kupu',               distance_meters: 50,  gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Ganti Perorangan 200m Putri (PERGURUAN TINGGI)',     stroke: 'Gaya Ganti',                  distance_meters: 200, gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Bebas 200m Putri (PERGURUAN TINGGI)',           stroke: 'Gaya Bebas',                    distance_meters: 200, gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Bebas 100m Putri (PERGURUAN TINGGI)',           stroke: 'Gaya Bebas',                    distance_meters: 100, gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Punggung 50m Putra (PERGURUAN TINGGI)',         stroke: 'Gaya Punggung',                distance_meters: 50,  gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Punggung 100m Putri (PERGURUAN TINGGI)',        stroke: 'Gaya Punggung',                distance_meters: 100, gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Punggung 100m Putra (PERGURUAN TINGGI)',        stroke: 'Gaya Punggung',                distance_meters: 100, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Dada 50m Putri (PERGURUAN TINGGI)',             stroke: 'Gaya Dada',                    distance_meters: 50,  gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Dada 200m Putra (SMA)',                         stroke: 'Gaya Dada',                    distance_meters: 200, gender: 'MALE',   jenjang: 'SMA' },
  { label: 'Gaya Punggung 50m Putri (PERGURUAN TINGGI)',         stroke: 'Gaya Punggung',                distance_meters: 50,  gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
]

async function main() {
  console.log('Menghapus data lama...')
  // Optional: If running `prisma db push --force-reset`, DB is empty already.
  // Tapi kita tambahkan clear untuk jaga-jaga kalau cuma di jalankan `ts-node seed.ts`
  await prisma.user.deleteMany()
  await prisma.swimmingCategory.deleteMany()
  
  const hash = await bcrypt.hash('password123', 10)

  console.log('Menyemai data Users...')
  await prisma.user.createMany({
    data: [
      {
        name: 'Farrel Raditya',
        username: 'farrelraditya',
        email: 'superadmin@gsc.com',
        password_hash: hash,
        role: 'SUPER_ADMIN',
        is_active: true,
      },
      {
        name: 'Admin Pertama',
        username: 'admingsc001',
        email: 'admin@gsc.com',
        password_hash: hash,
        role: 'ADMIN',
        is_active: true,
      },
      {
        name: 'Manager Tim',
        username: 'managergsc',
        email: 'manager@gsc.com',
        password_hash: hash,
        role: 'MANAGER',
        is_active: true,
        phone: '081234567890'
      },
      {
        name: 'Wasit Satu',
        username: 'wasitgsc001',
        email: 'wasit@gsc.com',
        password_hash: hash,
        role: 'REFEREE',
        is_active: true,
      }
    ]
  })

  console.log('Menyemai data Kategori Lomba...')
  for (const cat of TARGET_CATEGORIES) {
    await prisma.swimmingCategory.create({
      data: {
        name: cat.label, // Label sudah bersih dari 'Lomba X - '
        stroke: cat.stroke,
        distance_meters: cat.distance_meters,
        gender: cat.gender,
        registration_fee: 200000.00, // Biaya default
        education_level: cat.jenjang === 'SMA' ? 'SMA' : 'PERGURUAN_TINGGI', // Sesuai enum di schema
        max_participants: 24,
        result_visible: false,
      }
    })
  }

  console.log('🎉 Seed selesai! Data berhasil diisi.')
}

main()
  .catch((e) => {
    console.error('❌ Terjadi error saat menjalankan skrip:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })