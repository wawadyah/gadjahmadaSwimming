import 'dotenv/config'
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "./generated" 

const connectionString = `${process.env.DATABASE_URL}`
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new (PrismaClient as any)({ adapter })

async function main() {
  console.log("Mulai membersihkan database (Kecuali User dan Config)...");

  // Hapus data dengan urutan yang benar sesuai foreign key
  console.log("- Menghapus RaceResult...");
  await prisma.raceResult.deleteMany({});
  
  console.log("- Menghapus RaceHeat...");
  await prisma.raceHeat.deleteMany({});
  
  console.log("- Menghapus Payment...");
  await prisma.payment.deleteMany({});
  
  console.log("- Menghapus Registration...");
  await prisma.registration.deleteMany({});
  
  console.log("- Menghapus AthleteDocument...");
  await prisma.athleteDocument.deleteMany({});
  
  console.log("- Menghapus Athlete...");
  await prisma.athlete.deleteMany({});
  
  console.log("- Menghapus EventBook...");
  await prisma.eventBook.deleteMany({});
  
  console.log("- Menghapus SwimmingCategory...");
  await prisma.swimmingCategory.deleteMany({});
  
  console.log("✅ Database berhasil dibersihkan dari atlet dan pendaftaran.");
}

main()
  .catch((e) => {
    console.error('❌ Terjadi error saat membersihkan database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })
