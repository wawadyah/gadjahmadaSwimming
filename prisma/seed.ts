import { PrismaClient } from "./generated"
import bcrypt from 'bcryptjs'
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"
import 'dotenv/config'

const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const hash = await bcrypt.hash('password123', 10)

  // Superadmin
  await prisma.user.upsert({
    where: { email: 'superadmin@gsc.com' },
    update: {},
    create: {   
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
      name: 'Wasit Satu',
      username: 'wasitgsc001',
      email: 'wasit@gsc.com',
      password_hash: hash,
      role: 'REFEREE',
      is_active: true,
    },
  })

  console.log('Seed berhasil ditambahkan untuk semua role!')
}

main().catch(console.error).finally(() => prisma.$disconnect())