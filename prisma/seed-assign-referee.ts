// prisma/seed-assign-referee.ts
//
// Seed CEPAT untuk testing: assign semua RaceHeat yang assigned_referee_id
// masih NULL ke wasit (User role REFEREE) yang sudah ada, dengan pola
// round-robin jika ada lebih dari 1 wasit (supaya beban tidak menumpuk ke
// satu wasit saja).
//
// Ini SOLUSI SEMENTARA untuk testing UI. Untuk produksi, gunakan endpoint
// PATCH /api/admin/heats/assign-referee yang sudah dibuat terpisah, supaya
// admin bisa assign wasit secara sengaja per heat dari UI.
//
// Cara jalankan:
//   npx ts-node prisma/seed-assign-referee.ts
//
// AMAN dijalankan berkali-kali: hanya menyentuh heat yang assigned_referee_id
// masih null; heat yang sudah punya assignment tidak akan diubah/ditimpa.

import { PrismaClient } from "@prisma/client"

 // sesuaikan path output generator Prisma kamu

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Mulai seeding assign wasit ke heat...\n')

  const referees = await prisma.user.findMany({
    where: { role: 'REFEREE' },
    select: { id: true, name: true, username: true },
    orderBy: { created_at: 'asc' },
  })

  if (referees.length === 0) {
    console.log('❌ Tidak ada User dengan role REFEREE di database. Buat minimal 1 wasit terlebih dahulu (lewat halaman Kelola Wasit) sebelum menjalankan seed ini.')
    return
  }

  console.log(`✅ Ditemukan ${referees.length} wasit:`)
  referees.forEach((r) => console.log(`   - ${r.name} (${r.username})`))

  const unassignedHeats = await prisma.raceHeat.findMany({
    where: { assigned_referee_id: null },
    select: { id: true, heat_number: true, category_id: true },
    orderBy: [{ category_id: 'asc' }, { heat_number: 'asc' }],
  })

  if (unassignedHeats.length === 0) {
    console.log('\n📋 Semua RaceHeat sudah punya assigned_referee_id. Tidak ada yang perlu di-seed.')
    return
  }

  console.log(`\n📋 Ditemukan ${unassignedHeats.length} heat tanpa wasit. Melakukan assign round-robin...`)

  let count = 0
  for (const heat of unassignedHeats) {
    const referee = referees[count % referees.length]
    await prisma.raceHeat.update({
      where: { id: heat.id },
      data: { assigned_referee_id: referee.id },
    })
    console.log(`   ✓ Heat ${heat.heat_number} (kategori ${heat.category_id.slice(0, 8)}...) -> ${referee.name}`)
    count++
  }

  console.log(`\n✅ Selesai. ${count} heat berhasil di-assign ke ${referees.length} wasit.`)
}

main()
  .catch((e) => {
    console.error('❌ Seed gagal:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
