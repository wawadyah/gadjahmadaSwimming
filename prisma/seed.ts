import 'dotenv/config'
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient, Gender } from "./generated" 
import bcrypt from 'bcryptjs'

const connectionString = `${process.env.DATABASE_URL}`
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new (PrismaClient as any)({ adapter })



async function main() {
  console.log('Menghapus data lama...')
  // Optional: If running `prisma db push --force-reset`, DB is empty already.
  // Tapi kita tambahkan clear untuk jaga-jaga kalau cuma di jalankan `ts-node seed.ts`
  // await prisma.user.deleteMany()
  
  const hash = await bcrypt.hash('password123', 10)

  console.log('Menyemai data Users...')
  const usersToSeed = [
    {
      name: 'Super Admin',
      username: 'superadmin',
      email: 'superadmin@gsc.com',
      password_hash: hash,
      role: 'SUPER_ADMIN' as const,
      is_active: true,
    },
    {
      name: 'Admin',
      username: 'admingsc001',
      email: 'admin@gsc.com',
      password_hash: hash,
      role: 'ADMIN' as const,
      is_active: true,
    },
    {
      name: 'Manager Tim',
      username: 'managergsc',
      email: 'manager@gsc.com',
      password_hash: await bcrypt.hash('azwaTinggi10*', 10),
      role: 'MANAGER' as const,
      is_active: true,
      phone: '081234567890'
    },
    {
      name: 'Wasit Satu',
      username: 'wasitgsc001',
      email: 'wasit@gsc.com',
      password_hash: hash,
      role: 'REFEREE' as const,
      is_active: true,
    }
  ]

  for (const u of usersToSeed) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: u,
      create: u,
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