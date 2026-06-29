import { PrismaClient } from "./generated"
import bcrypt from 'bcryptjs'
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"
import 'dotenv/config'

const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new (PrismaClient as any)({ adapter });

const REFEREE_ID = 'd4e5f6a7-b8c9-0d1e-2f3a-4b5c6d7e8f9a'
const ADMIN_ID   = 'b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e'
const MANAGER_ID = 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f'
const SUPER_ADMIN_ID = 'a1b2c3d4-e5f6-a7b8-9c0d-1e2f3a4b5c6d'

async function main() {
  const hash = await bcrypt.hash('password123', 10)

  // Superadmin
  await prisma.user.upsert({
    where: { email: 'superadmin@gsc.com' },
    update: {},
    create: {   
      id: SUPER_ADMIN_ID,
      name: 'Farrel Raditya',
      username: 'farrelraditya',
      email: 'superadmin@gsc.com',
      password_hash: hash,
      role: 'SUPER_ADMIN',
      is_active: true,
    },
  })

  // Admin
  await prisma.user.upsert({
    where: { email: 'admin@gsc.com' },
    update: {},
    create: {   
      id: ADMIN_ID,
      name: 'Admin Pertama',
      username: 'admingsc001',
      email: 'admin@gsc.com',
      password_hash: hash,
      role: 'ADMIN',
      is_active: true,
    },
  })

  // Manager
  await prisma.user.upsert({
    where: { email: 'manager@gsc.com' },
    update: {},
    create: {   
      id: MANAGER_ID,
      name: 'Manager Tim',
      username: 'managergsc',
      email: 'manager@gsc.com',
      password_hash: hash,
      role: 'MANAGER',
      is_active: true,
      institution: 'SMA Negeri 1 Jakarta'
    },
  })

  // Wasit
  await prisma.user.upsert({
    where: { email: 'wasit@gsc.com' },
    update: {},
    create: {   
      id: REFEREE_ID,
      name: 'Wasit Satu',
      username: 'wasitgsc001',
      email: 'wasit@gsc.com',
      password_hash: hash,
      role: 'REFEREE',
      is_active: true,
    },
  })

  console.log('Seed berhasil ditambahkan untuk semua role users!')
}

main().catch(console.error).finally(async () => {
  await prisma.$disconnect()
  await pool.end()
})
