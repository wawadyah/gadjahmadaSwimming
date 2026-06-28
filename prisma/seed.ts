import 'dotenv/config'
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"
// 🛠️ Menggunakan import dari folder generated sesuai referensi proyek Anda
import { PrismaClient, Gender } from "./generated" 

// ─────────────────────────────────────────────────────────────────────────────
// 🛠️ INISIALISASI DATABASE (Sesuai dengan referensi seed Anda)
// ─────────────────────────────────────────────────────────────────────────────
const connectionString = `${process.env.DATABASE_URL}`
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)

// Menggunakan casting 'any' agar Prisma tidak protes masalah argument bertipe ESM adapter saat runtime ts-node
const prisma = new (PrismaClient as any)({ adapter })

// ───────────────────────── Daftar target kategori dari Figma ─────────────────────────
const TARGET_CATEGORIES: {
  label: string
  stroke: string
  distance_meters: number
  gender: Gender
  jenjang: 'SMA' | 'PERGURUAN TINGGI'
}[] = [
  { label: 'Gaya Bebas 200m Putra (PERGURUAN TINGGI)',          stroke: 'Gaya Bebas',                    distance_meters: 200, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Ganti Perorangan 200m Putra (PERGURUAN TINGGI)', stroke: 'Gaya Ganti',                  distance_meters: 200, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: '4 x 50 M Gaya Bebas Estafet Mix (PERGURUAN TINGGI)', stroke: '4 x 50 M Gaya Bebas Estafet',  distance_meters: 50,  gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Dada 50m Putra (SMA)',                          stroke: 'Gaya Dada',                    distance_meters: 50,  gender: 'MALE',   jenjang: 'SMA' },
  { label: 'Gaya Punggung 200m Putra (PERGURUAN TINGGI)',        stroke: 'Gaya Punggung',                distance_meters: 200, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Punggung 50m Putra (SMA)',                      stroke: 'Gaya Punggung',                distance_meters: 50,  gender: 'MALE',   jenjang: 'SMA' },
  { label: '4 x 50 M Gaya Bebas Estafet Mix (SMA)',              stroke: '4 x 50 M Gaya Bebas Estafet',  distance_meters: 50,  gender: 'MALE',   jenjang: 'SMA' },
  { label: '4 x 50 M Gaya Ganti Estafet Mix (PERGURUAN TINGGI)', stroke: '4 x 50 M Gaya Ganti Estafet',  distance_meters: 50,  gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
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

async function findAndShowMatchingCategories() {
  console.log(`🔍 Memulai pencarian ${TARGET_CATEGORIES.length} kategori target di database...\n`)
  
  let matchCount = 0
  let notFoundCount = 0

  for (const target of TARGET_CATEGORIES) {
    const candidates = await prisma.swimmingCategory.findMany({
      where: {
        stroke: target.stroke,
        distance_meters: target.distance_meters,
        gender: target.gender,
      } as any,
    })

    let foundCategory: any = null

    if (candidates.length === 1) {
      foundCategory = candidates[0]
    } else if (candidates.length > 1) {
      const jenjangMatches = candidates.filter((c: any) => 
        c.name.toUpperCase().includes(target.jenjang)
      )
      if (jenjangMatches.length >= 1) {
        foundCategory = jenjangMatches[0]
      }
    }

    if (foundCategory) {
      matchCount++
      console.log(`✅ MATCH [${matchCount}]: "${target.label}" ➔ ID: ${foundCategory.id}`)
    } else {
      notFoundCount++
      console.log(`❌ NOT FOUND: Kategori untuk "${target.label}" tidak ditemukan.`)
    }
  }

  console.log('\n--- RINGKASAN PROSES ---')
  console.log(`🎉 Total Kategori Berhasil Dicocokkan : ${matchCount}`)
  console.log(`⚠️  Total Kategori Tidak Ditemukan      : ${notFoundCount}`)
}

async function main() {
  await findAndShowMatchingCategories()
}

main()
  .catch((e) => {
    console.error('❌ Terjadi error saat menjalankan skrip:', e)
    process.exit(1)
  })
  .finally(async () => {
    // Putus koneksi prisma dan pool adapter
    await prisma.$disconnect()
    await pool.end()
  })