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
      name: 'Azwa Superadmin',
      username: 'superadmin',
      email: 'azwanarindra@gmail.com',
      password_hash: await bcrypt.hash('azwatambahtingg1', 10),
      role: 'SUPER_ADMIN' as const,
      is_active: true,
    },
    {
      name: 'Admin',
      username: 'Admin',
      email: 'gadjahmadasc@gmail.com',
      password_hash: await bcrypt.hash('gsc1000nomer', 10),
      role: 'ADMIN' as const,
      is_active: true,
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