import 'dotenv/config'
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"
// 🛠️ FIX: Sesuaikan import dari ./generated agar skema & enum Gender terbaca sinkron
import { PrismaClient, Gender } from "./generated" 

const connectionString = `${process.env.DATABASE_URL}`
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new (PrismaClient as any)({ adapter })

// ... sisa data SWIMMING_CATEGORIES dan fungsi main() Anda sudah sempurna

// ─── Data kategori lomba ──────────────────────────────────────────────────────
const SWIMMING_CATEGORIES = [
  // ── SMA ───────────────────────────────────────────────────────────────────
  { name: 'Gaya Bebas 50m Putra (SMA)',        stroke: 'Gaya Bebas',                   distance_meters: 50,  gender: 'MALE'   as Gender, registration_fee: 75000, max_participants: 16 },
  { name: 'Gaya Bebas 50m Putri (SMA)',        stroke: 'Gaya Bebas',                   distance_meters: 50,  gender: 'FEMALE' as Gender, registration_fee: 75000, max_participants: 16 },
  { name: 'Gaya Dada 50m Putra (SMA)',         stroke: 'Gaya Dada',                    distance_meters: 50,  gender: 'MALE'   as Gender, registration_fee: 75000, max_participants: 16 },
  { name: 'Gaya Dada 200m Putra (SMA)',        stroke: 'Gaya Dada',                    distance_meters: 200, gender: 'MALE'   as Gender, registration_fee: 100000, max_participants: 12 },
  { name: 'Gaya Dada 200m Putri (SMA)',        stroke: 'Gaya Dada',                    distance_meters: 200, gender: 'FEMALE' as Gender, registration_fee: 100000, max_participants: 12 },
  { name: 'Gaya Punggung 50m Putra (SMA)',     stroke: 'Gaya Punggung',                distance_meters: 50,  gender: 'MALE'   as Gender, registration_fee: 75000, max_participants: 16 },
  { name: 'Gaya Kupu-Kupu 50m Putra (SMA)',    stroke: 'Gaya Kupu-Kupu',              distance_meters: 50,  gender: 'MALE'   as Gender, registration_fee: 75000, max_participants: 16 },
  { name: '4x50m Gaya Bebas Estafet Mix (SMA)', stroke: '4 x 50 M Gaya Bebas Estafet', distance_meters: 50,  gender: 'MIXED' as Gender, registration_fee: 150000, max_participants: 8 },
  { name: '4x50m Gaya Ganti Estafet Mix (SMA)', stroke: '4 x 50 M Gaya Ganti Estafet', distance_meters: 50,  gender: 'MIXED' as Gender, registration_fee: 150000, max_participants: 8 },

  // ── PERGURUAN TINGGI ───────────────────────────────────────────────────────
  { name: 'Gaya Bebas 100m Putra (PERGURUAN TINGGI)',         stroke: 'Gaya Bebas',                    distance_meters: 100, gender: 'MALE'   as Gender, registration_fee: 100000, max_participants: 16 },
  { name: 'Gaya Bebas 100m Putri (PERGURUAN TINGGI)',         stroke: 'Gaya Bebas',                    distance_meters: 100, gender: 'FEMALE' as Gender, registration_fee: 100000, max_participants: 16 },
  { name: 'Gaya Bebas 200m Putra (PERGURUAN TINGGI)',         stroke: 'Gaya Bebas',                    distance_meters: 200, gender: 'MALE'   as Gender, registration_fee: 125000, max_participants: 12 },
  { name: 'Gaya Bebas 200m Putri (PERGURUAN TINGGI)',         stroke: 'Gaya Bebas',                    distance_meters: 200, gender: 'FEMALE' as Gender, registration_fee: 125000, max_participants: 12 },
  { name: 'Gaya Dada 50m Putri (PERGURUAN TINGGI)',           stroke: 'Gaya Dada',                     distance_meters: 50,  gender: 'FEMALE' as Gender, registration_fee: 100000, max_participants: 16 },
  { name: 'Gaya Kupu-Kupu 50m Putri (PERGURUAN TINGGI)',      stroke: 'Gaya Kupu-Kupu',               distance_meters: 50,  gender: 'FEMALE' as Gender, registration_fee: 100000, max_participants: 16 },
  { name: 'Gaya Punggung 50m Putra (PERGURUAN TINGGI)',       stroke: 'Gaya Punggung',                 distance_meters: 50,  gender: 'MALE'   as Gender, registration_fee: 100000, max_participants: 16 },
  { name: 'Gaya Punggung 50m Putri (PERGURUAN TINGGI)',       stroke: 'Gaya Punggung',                 distance_meters: 50,  gender: 'FEMALE' as Gender, registration_fee: 100000, max_participants: 16 },
  { name: 'Gaya Punggung 100m Putra (PERGURUAN TINGGI)',      stroke: 'Gaya Punggung',                 distance_meters: 100, gender: 'MALE'   as Gender, registration_fee: 100000, max_participants: 16 },
  { name: 'Gaya Punggung 100m Putri (PERGURUAN TINGGI)',      stroke: 'Gaya Punggung',                 distance_meters: 100, gender: 'FEMALE' as Gender, registration_fee: 100000, max_participants: 16 },
  { name: 'Gaya Punggung 200m Putra (PERGURUAN TINGGI)',      stroke: 'Gaya Punggung',                 distance_meters: 200, gender: 'MALE'   as Gender, registration_fee: 125000, max_participants: 12 },
  { name: 'Gaya Ganti Perorangan 200m Putra (PERGURUAN TINGGI)', stroke: 'Gaya Ganti',                distance_meters: 200, gender: 'MALE'   as Gender, registration_fee: 125000, max_participants: 12 },
  { name: 'Gaya Ganti Perorangan 200m Putri (PERGURUAN TINGGI)', stroke: 'Gaya Ganti',                distance_meters: 200, gender: 'FEMALE' as Gender, registration_fee: 125000, max_participants: 12 },
  { name: '4x50m Gaya Bebas Estafet Mix (PERGURUAN TINGGI)',  stroke: '4 x 50 M Gaya Bebas Estafet',  distance_meters: 50,  gender: 'MALE'   as Gender, registration_fee: 250000, max_participants: 8 },
  { name: '4x50m Gaya Ganti Estafet Mix (PERGURUAN TINGGI)', stroke: '4 x 50 M Gaya Ganti Estafet',  distance_meters: 50,  gender: 'MALE'   as Gender, registration_fee: 250000, max_participants: 8 },
]

async function main() {
  console.log(`🏊 Seeding ${SWIMMING_CATEGORIES.length} kategori nomor lomba...\n`)

  // Hapus semua kategori lama dulu
  await prisma.swimmingCategory.deleteMany({})
  console.log('🗑️  Kategori lama dihapus\n')

  let created = 0
  for (const cat of SWIMMING_CATEGORIES) {
    await prisma.swimmingCategory.create({
      data: {
        name:             cat.name,
        stroke:           cat.stroke,
        distance_meters:  cat.distance_meters,
        gender:           cat.gender,
        registration_fee: cat.registration_fee,
        max_participants: cat.max_participants,
        result_visible:   false,
      },
    })
    console.log(`✅ [${++created}/${SWIMMING_CATEGORIES.length}] ${cat.name}`)
  }

  console.log(`\n🎉 Selesai! ${created} kategori berhasil dibuat.`)
}

main()
  .catch((e) => {
    console.error('❌ Error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })