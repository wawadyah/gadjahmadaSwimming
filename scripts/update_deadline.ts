import { PrismaClient } from '../prisma/generated/index.js'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

const connectionString = process.env.DATABASE_URL!
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  // 23 Agustus 2026 pukul 23:59 WIB = 16:59:00 UTC
  const newDeadline = new Date('2026-08-23T16:59:00.000Z')
  
  const result = await prisma.eventConfig.updateMany({
    data: { registration_close: newDeadline }
  })
  
  console.log('✅ Updated rows:', result.count)
  
  const config = await prisma.eventConfig.findFirst()
  console.log('📅 New deadline in DB (UTC):', config?.registration_close)
  console.log('📅 WIB:', config?.registration_close?.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }))
}

main()
  .catch(e => { console.error('❌ Error:', e.message); process.exit(1) })
  .finally(async () => { await pool.end(); prisma.$disconnect() })
