import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// ───────────────────────── Daftar target dari Figma ─────────────────────────
// gender: 'MALE' = Putra, 'FEMALE' = Putri, 'MIXED' = Mix (estafet campuran)
// jenjang dipakai sebagai TIE-BREAKER saja, jika stroke+distance+gender ternyata
// cocok dengan LEBIH DARI SATU SwimmingCategory (kasus SMA vs Perguruan Tinggi
// yang kebetulan punya stroke/jarak/gender identik).
const TARGET_CATEGORIES: {
  label: string
  stroke: string
  distance_meters: number
  gender: 'MALE' | 'FEMALE' | 'MIXED'
  jenjang: 'SMA' | 'PERGURUAN TINGGI'
}[] = [
  { label: 'Gaya Bebas 200m Putra (PERGURUAN TINGGI)',          stroke: 'Gaya Bebas',                    distance_meters: 200, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Ganti Perorangan 200m Putra (PERGURUAN TINGGI)', stroke: 'Gaya Ganti',                  distance_meters: 200, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: '4 x 50 M Gaya Bebas Estafet Mix (PERGURUAN TINGGI)', stroke: '4 x 50 M Gaya Bebas Estafet',  distance_meters: 50,  gender: 'MIXED',  jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Dada 50m Putra (SMA)',                          stroke: 'Gaya Dada',                    distance_meters: 50,  gender: 'MALE',   jenjang: 'SMA' },
  { label: 'Gaya Punggung 200m Putra (PERGURUAN TINGGI)',        stroke: 'Gaya Punggung',                distance_meters: 200, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Punggung 50m Putra (SMA)',                      stroke: 'Gaya Punggung',                distance_meters: 50,  gender: 'MALE',   jenjang: 'SMA' },
  { label: '4 x 50 M Gaya Bebas Estafet Mix (SMA)',              stroke: '4 x 50 M Gaya Bebas Estafet',  distance_meters: 50,  gender: 'MIXED',  jenjang: 'SMA' },
  { label: '4 x 50 M Gaya Ganti Estafet Mix (PERGURUAN TINGGI)', stroke: '4 x 50 M Gaya Ganti Estafet',  distance_meters: 50,  gender: 'MIXED',  jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Bebas 50m Putra (SMA)',                         stroke: 'Gaya Bebas',                    distance_meters: 50,  gender: 'MALE',   jenjang: 'SMA' },
  { label: 'Gaya Kupu-Kupu 50m Putra (SMA)',                     stroke: 'Gaya Kupu-Kupu',               distance_meters: 50,  gender: 'MALE',   jenjang: 'SMA' },
  { label: 'Gaya Dada 200m Putri (SMA)',                         stroke: 'Gaya Dada',                    distance_meters: 200, gender: 'FEMALE', jenjang: 'SMA' },
  { label: 'Gaya Bebas 100m Putra (PERGURUAN TINGGI)',           stroke: 'Gaya Bebas',                    distance_meters: 100, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Kupu-Kupu 50m Putri (PERGURUAN TINGGI)',        stroke: 'Gaya Kupu-Kupu',               distance_meters: 50,  gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Ganti Perorangan 200m Putri (PERGURUAN TINGGI)', stroke: 'Gaya Ganti',                  distance_meters: 200, gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Bebas 200m Putri (PERGURUAN TINGGI)',           stroke: 'Gaya Bebas',                    distance_meters: 200, gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Bebas 100m Putri (PERGURUAN TINGGI)',           stroke: 'Gaya Bebas',                    distance_meters: 100, gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Punggung 50m Putra (PERGURUAN TINGGI)',         stroke: 'Gaya Punggung',                distance_meters: 50,  gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Punggung 100m Putri (PERGURUAN TINGGI)',        stroke: 'Gaya Punggung',                distance_meters: 100, gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Punggung 100m Putra (PERGURUAN TINGGI)',        stroke: 'Gaya Punggung',                distance_meters: 100, gender: 'MALE',   jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Dada 50m Putri (PERGURUAN TINGGI)',             stroke: 'Gaya Dada',                    distance_meters: 50,  gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
  { label: 'Gaya Dada 200m Putra (SMA)',                         stroke: 'Gaya Dada',                    distance_meters: 200, gender: 'MALE',   jenjang: 'SMA' },
  { label: 'Gaya Punggung 50m Putri (PERGURUAN TINGGI)',         stroke: 'Gaya Punggung',                distance_meters: 50,  gender: 'FEMALE', jenjang: 'PERGURUAN TINGGI' },
]

const ATHLETE_NAMES = [
  'Budi Santoso', 'Andi Wijaya', 'Citra Lestari', 'Dewi Putri',
  'Eka Pratama', 'Fajar Nugroho', 'Gita Permata', 'Hadi Saputra',
]
const INSTITUTIONS = [
  'SMA Negeri 1 Yogyakarta', 'SMA Negeri 7 Yogyakarta',
  'Universitas Gadjah Mada', 'Institut Teknologi Bandung', 'Universitas Indonesia',
]

function randomFinishTime(baseSeconds: number): string {
  const variance = Math.random() * 5
  const total = baseSeconds + variance
  const minutes = Math.floor(total / 60)
  const seconds = Math.floor(total % 60)
  const centi = Math.floor((total % 1) * 100)
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(centi).padStart(2, '0')}`
}

async function ensureManager(): Promise<{ id: string; name: string }> {
  const existing = await prisma.user.findFirst({ where: { role: 'MANAGER' } })
  if (existing) return existing

  console.log('⚠️  Tidak ada User MANAGER, membuat manager dummy baru...')
  const created = await prisma.user.create({
    data: {
      name: 'Manager Dummy Seed',
      username: 'manager_seed_dummy',
      email: 'manager.seed.dummy@example.com',
      password_hash: '$2a$10$invalidhashforseedonlyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
      role: 'MANAGER',
      institution: 'Manager Seed Institution',
    },
  })
  console.log(`✅ Manager dummy dibuat: ${created.name} (${created.id})`)
  return created
}

async function findMatchingCategories() {
  const matched: { id: string; label: string; stroke: string; distance_meters: number; gender: string }[] = []
  const notFound: string[] = []
  const ambiguous: string[] = []

  for (const target of TARGET_CATEGORIES) {
    const candidates = await prisma.swimmingCategory.findMany({
      where: {
        stroke: target.stroke,
        distance_meters: target.distance_meters,
        gender: target.gender,
      },
    })

    let found = null

    if (candidates.length === 0) {
      notFound.push(target.label)
    } else if (candidates.length === 1) {
      found = candidates[0]
    } else {
      // Lebih dari satu kandidat dengan stroke+distance+gender sama —
      // gunakan `name` sebagai tie-breaker, cari yang mengandung kata jenjangnya.
      const jenjangMatches = candidates.filter((c) =>
        c.name.toUpperCase().includes(target.jenjang)
      )
      if (jenjangMatches.length === 1) {
        found = jenjangMatches[0]
      } else if (jenjangMatches.length > 1) {
        // Masih ambigu walau sudah difilter nama jenjang — ambil yang pertama,
        // tapi catat sebagai peringatan supaya bisa dicek manual.
        found = jenjangMatches[0]
        ambiguous.push(`${target.label} (${jenjangMatches.length} kandidat sama-sama mengandung "${target.jenjang}" di name)`)
      } else {
        // Tidak ada satu pun kandidat yang name-nya mengandung kata jenjang
        ambiguous.push(`${target.label} (${candidates.length} kandidat ditemukan, tapi tidak ada yang name-nya mengandung "${target.jenjang}")`)
      }
    }

    if (found) {
      matched.push({ id: found.id, label: target.label, stroke: found.stroke, distance_meters: found.distance_meters, gender: found.gender })
    }
  }

  console.log(`📋 Ditemukan ${matched.length} dari ${TARGET_CATEGORIES.length} kategori target.`)
  if (notFound.length > 0) {
    console.log(`⚠️  ${notFound.length} kategori TIDAK ditemukan sama sekali (cek stroke/distance/gender-nya):`)
    notFound.forEach((l) => console.log(`     - ${l}`))
  }
  if (ambiguous.length > 0) {
    console.log(`⚠️  ${ambiguous.length} kategori AMBIGU (perlu dicek manual, hasil tie-breaker mungkin tidak akurat):`)
    ambiguous.forEach((l) => console.log(`     - ${l}`))
  }

  return matched
}

async function ensureHeatsAndResults(
  managerId: string,
  matchedCategories: { id: string; label: string; distance_meters: number }[]
) {
  // Hanya proses kategori yang BELUM punya RaceHeat sama sekali,
  // supaya tidak menimpa heat yang sudah pernah dibuat manual/lewat Buku Acara.
  const categoryIds = matchedCategories.map((c) => c.id)
  const existingHeatCategoryIds = new Set(
    (await prisma.raceHeat.findMany({
      where: { category_id: { in: categoryIds } },
      select: { category_id: true },
      distinct: ['category_id'],
    })).map((h) => h.category_id)
  )

  const needsHeat = matchedCategories.filter((c) => !existingHeatCategoryIds.has(c.id))

  if (needsHeat.length === 0) {
    console.log('📋 Semua kategori yang cocok sudah punya RaceHeat, tidak ada yang dibuat baru.')
    return
  }

  console.log(`📋 Membuat heat + atlet dummy untuk ${needsHeat.length} kategori...`)

  for (const category of needsHeat) {
    const fullCategory = await prisma.swimmingCategory.findUnique({ where: { id: category.id } })
    if (!fullCategory) continue

    const heat = await prisma.raceHeat.create({
      data: {
        category_id: category.id,
        heat_number: 1,
        status: 'FINISHED',
        scheduled_at: new Date(),
        started_at: new Date(),
        finished_at: new Date(),
      },
    })

    // Base waktu finish disesuaikan jarak (estafet 4x50m dianggap setara ~150-200m total)
    const isRelay = fullCategory.stroke.toLowerCase().includes('estafet')
    const baseSeconds = isRelay
      ? (fullCategory.distance_meters * 4) / 2.2 // total leg lebih lama
      : fullCategory.distance_meters / 2

    for (let i = 0; i < 4; i++) {
      const athleteGender =
        fullCategory.gender === 'MIXED'
          ? (i % 2 === 0 ? 'MALE' : 'FEMALE') // tim mix: variasi gender atlet dummy
          : fullCategory.gender === 'FEMALE' ? 'FEMALE' : 'MALE'

      const athlete = await prisma.athlete.create({
        data: {
          manager_id: managerId,
          full_name: ATHLETE_NAMES[i % ATHLETE_NAMES.length],
          gender: athleteGender,
          age: 16 + Math.floor(Math.random() * 6),
          student_id: `STU-${category.id.slice(0, 4)}-${i}`,
          institution: INSTITUTIONS[i % INSTITUTIONS.length],
          institution_address: 'Jl. Contoh No. 1',
          city: 'Yogyakarta',
          province: 'DI Yogyakarta',
          postal_code: '55281',
          institution_type: INSTITUTIONS[i % INSTITUTIONS.length].toLowerCase().includes('universitas') ||
                             INSTITUTIONS[i % INSTITUTIONS.length].toLowerCase().includes('institut')
            ? 'PERGURUAN TINGGI' : 'SMA',
          status: 'VERIFIED',
        },
      })

      const registration = await prisma.registration.create({
        data: {
          athlete_id: athlete.id,
          category_id: category.id,
          manager_id: managerId,
          bib_number: `B${String(i + 1).padStart(3, '0')}`,
          status: 'APPROVED',
          fee_amount: fullCategory.registration_fee,
          seed_time: randomFinishTime(baseSeconds),
        },
      })

      await prisma.raceResult.create({
        data: {
          heat_id: heat.id,
          registration_id: registration.id,
          lane_number: i + 1,
          finish_time: randomFinishTime(baseSeconds),
          finish_position: null,
          is_disqualified: false,
          recorded_at: new Date(),
        },
      })
    }

    console.log(`   ✓ [${isRelay ? 'Estafet' : 'Individu'}] ${category.label}: 1 heat, 4 ${isRelay ? 'tim (1 atlet/tim)' : 'atlet'}`)
  }
}

async function distributeEventBooks(matchedCategoryIds: string[]) {
  const categories = await prisma.swimmingCategory.findMany({
    where: { id: { in: matchedCategoryIds } },
    include: {
      race_heats: { select: { status: true } },
      event_books: { where: { type: 'RESULT_BOOK' } },
    },
    orderBy: [{ gender: 'asc' }, { distance_meters: 'asc' }],
  })

  const eligible = categories.filter((cat) => {
    const allFinished = cat.race_heats.length > 0 && cat.race_heats.every((h) => h.status === 'FINISHED')
    const noEventBookYet = cat.event_books.length === 0
    return allFinished && noEventBookYet
  })

  if (eligible.length === 0) {
    console.log('📋 Tidak ada kategori yang perlu distribusi EventBook baru (sudah punya, atau belum FINISHED).')
    return
  }

  const admin = await prisma.user.findFirst({ where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } } })

  const third = Math.ceil(eligible.length / 3)
  const groupMenunggu = eligible.slice(0, third)
  const groupSementara = eligible.slice(third, third * 2)
  const groupFinal = eligible.slice(third * 2)

  for (const cat of groupSementara) {
    await prisma.eventBook.create({
      data: {
        category_id: cat.id,
        type: 'RESULT_BOOK',
        is_curated: true,
        is_final: false,
        curated_by: admin?.id ?? null,
        curated_at: new Date(),
      },
    })
  }
  for (const cat of groupFinal) {
    await prisma.eventBook.create({
      data: {
        category_id: cat.id,
        type: 'RESULT_BOOK',
        is_curated: true,
        is_final: true,
        is_visible_to_manager: true,
        curated_by: admin?.id ?? null,
        curated_at: new Date(),
      },
    })
  }

  console.log(`📋 Distribusi EventBook: ${groupMenunggu.length} Menunggu Kurasi, ${groupSementara.length} Sementara, ${groupFinal.length} Final.`)
}

async function main() {
  console.log('🌱 Mulai seeding Hasil Acara (berdasarkan kategori existing dari Figma)...\n')

  const manager = await ensureManager()
  const matched = await findMatchingCategories()

  if (matched.length === 0) {
    console.log('\n❌ Tidak ada kategori yang cocok ditemukan. Pastikan stroke/distance_meters/gender di database sesuai daftar target.')
    return
  }

  await ensureHeatsAndResults(manager.id, matched)
  await distributeEventBooks(matched.map((m) => m.id))

  console.log('\n✅ Seeding selesai. Refresh halaman Hasil Acara untuk melihat hasilnya.')
}

main()
  .catch((e) => {
    console.error('❌ Seed gagal:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
