// Script to update registration deadline
// Run from: c:\Users\user\Documents\Praktikum\gsc
// Command: node scripts/update_deadline.js

const { PrismaClient } = require('../prisma/generated/index.js')
const prisma = new PrismaClient()

async function main() {
  // 23 Agustus 2026 pukul 23:59 WIB = 16:59:00 UTC
  const newDeadline = new Date('2026-08-23T16:59:00.000Z')
  
  const result = await prisma.eventConfig.updateMany({
    data: { registration_close: newDeadline }
  })
  
  console.log('✅ Updated rows:', result.count)
  console.log('📅 New deadline (WIB):', newDeadline.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }))

  // Verify
  const config = await prisma.eventConfig.findFirst()
  console.log('🔍 Verified in DB:', config?.registration_close)
}

main()
  .catch(e => { console.error('❌ Error:', e); process.exit(1) })
  .finally(() => prisma.$disconnect())
