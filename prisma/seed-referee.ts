// prisma/seed-referee.ts
// ─────────────────────────────────────────────────────────────────────────────
// Seed KHUSUS data dummy wasit.
// Jalankan SETELAH seed utama (seed.ts) sudah berjalan,
// karena seed ini menggunakan data yang sudah ada:
//   - referee  (id: d4e5f6a7-b8c9-0d1e-2f3a-4b5c6d7e8f9a)
//   - admin    (id: b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e)
//   - manager  (id: c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f)
//
// Cara jalankan:
//   npx ts-node --compiler-options '{"module":"CommonJS"}' prisma/seed-referee.ts
// ─────────────────────────────────────────────────────────────────────────────

import {
  PrismaClient,
  Gender,
  AthleteStatus,
  RegistrationStatus,
  HeatStatus,
} from './generated'
import bcrypt from 'bcryptjs'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import 'dotenv/config'

const crypto = require('crypto')

const pool    = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma  = new PrismaClient({ adapter })

// ─── ID Referensi dari seed utama ────────────────────────────────────────────
const REFEREE_ID = 'd4e5f6a7-b8c9-0d1e-2f3a-4b5c6d7e8f9a'
const ADMIN_ID   = 'b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e'
const MANAGER_ID = 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f'

// ─── Helper ───────────────────────────────────────────────────────────────────
const uid = () => crypto.randomUUID() as string

async function main() {
  console.log('🏊 [seed-referee] Memulai seed data dummy wasit...\n')

  // ── 0. Ambil beberapa kategori yang sudah ada di DB ──────────────────────
  const [katGayaBebas50Putra, katGayaDada100Putra, katGayaKupu50Putri, katGayaPunggung100Putri] =
    await Promise.all([
      prisma.swimmingCategory.findFirst({ where: { stroke: 'Gaya Bebas',      distance_meters: 50,  gender: Gender.MALE   } }),
      prisma.swimmingCategory.findFirst({ where: { stroke: 'Gaya Dada',       distance_meters: 100, gender: Gender.MALE   } }),
      prisma.swimmingCategory.findFirst({ where: { stroke: 'Gaya Kupu-Kupu', distance_meters: 50,  gender: Gender.FEMALE } }),
      prisma.swimmingCategory.findFirst({ where: { stroke: 'Gaya Punggung',   distance_meters: 100, gender: Gender.FEMALE } }),
    ])

  if (!katGayaBebas50Putra || !katGayaDada100Putra || !katGayaKupu50Putri || !katGayaPunggung100Putri) {
    throw new Error('❌ Kategori tidak ditemukan. Pastikan seed utama sudah dijalankan terlebih dahulu.')
  }

  console.log('✅ Kategori lomba ditemukan.')

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. ATLET DUMMY (8 putra + 8 putri = 16 atlet)
  //    Semua VERIFIED dan di-manage oleh manager yang sama
  // ═══════════════════════════════════════════════════════════════════════════
  console.log('👤 Membuat 16 atlet dummy...')

  const atletPutra = await Promise.all([
    prisma.athlete.create({ data: { id: uid(), manager_id: MANAGER_ID, full_name: 'Budi Santoso',     gender: Gender.MALE,   age: 17, student_id: 'NISN-1001', institution: 'SMA Negeri 1 Yogyakarta', institution_address: 'Jl. HOS Cokroaminoto 10', city: 'Yogyakarta', province: 'DI Yogyakarta', postal_code: '55252', status: AthleteStatus.VERIFIED, verified_by: ADMIN_ID, verified_at: new Date() } }),
    prisma.athlete.create({ data: { id: uid(), manager_id: MANAGER_ID, full_name: 'Dimas Arya',        gender: Gender.MALE,   age: 16, student_id: 'NISN-1002', institution: 'SMA Negeri 2 Yogyakarta', institution_address: 'Jl. Bener 30',           city: 'Yogyakarta', province: 'DI Yogyakarta', postal_code: '55243', status: AthleteStatus.VERIFIED, verified_by: ADMIN_ID, verified_at: new Date() } }),
    prisma.athlete.create({ data: { id: uid(), manager_id: MANAGER_ID, full_name: 'Fajar Nugroho',     gender: Gender.MALE,   age: 18, student_id: 'NISN-1003', institution: 'SMA Negeri 3 Yogyakarta', institution_address: 'Jl. Yos Sudarso 7',       city: 'Yogyakarta', province: 'DI Yogyakarta', postal_code: '55224', status: AthleteStatus.VERIFIED, verified_by: ADMIN_ID, verified_at: new Date() } }),
    prisma.athlete.create({ data: { id: uid(), manager_id: MANAGER_ID, full_name: 'Gilang Pratama',    gender: Gender.MALE,   age: 17, student_id: 'NISN-1004', institution: 'SMA Muhammadiyah 1 Yogyakarta', institution_address: 'Jl. Gotongroyong 37',  city: 'Yogyakarta', province: 'DI Yogyakarta', postal_code: '55262', status: AthleteStatus.VERIFIED, verified_by: ADMIN_ID, verified_at: new Date() } }),
    prisma.athlete.create({ data: { id: uid(), manager_id: MANAGER_ID, full_name: 'Hendra Wijaya',     gender: Gender.MALE,   age: 16, student_id: 'NISN-1005', institution: 'SMA Negeri 4 Yogyakarta', institution_address: 'Jl. Magelang Km 1.5',    city: 'Yogyakarta', province: 'DI Yogyakarta', postal_code: '55241', status: AthleteStatus.VERIFIED, verified_by: ADMIN_ID, verified_at: new Date() } }),
    prisma.athlete.create({ data: { id: uid(), manager_id: MANAGER_ID, full_name: 'Ivan Kurniawan',    gender: Gender.MALE,   age: 17, student_id: 'NISN-1006', institution: 'SMA Negeri 5 Yogyakarta', institution_address: 'Jl. Nyi Pembayun 39',    city: 'Kotagede', province: 'DI Yogyakarta', postal_code: '55172', status: AthleteStatus.VERIFIED, verified_by: ADMIN_ID, verified_at: new Date() } }),
    prisma.athlete.create({ data: { id: uid(), manager_id: MANAGER_ID, full_name: 'Joko Prasetyo',     gender: Gender.MALE,   age: 18, student_id: 'NISN-1007', institution: 'SMA Negeri 6 Yogyakarta', institution_address: 'Jl. C. Simanjuntak 2',   city: 'Yogyakarta', province: 'DI Yogyakarta', postal_code: '55223', status: AthleteStatus.VERIFIED, verified_by: ADMIN_ID, verified_at: new Date() } }),
    prisma.athlete.create({ data: { id: uid(), manager_id: MANAGER_ID, full_name: 'Kevin Setiawan',    gender: Gender.MALE,   age: 16, student_id: 'NISN-1008', institution: 'SMA Negeri 7 Yogyakarta', institution_address: 'Jl. MT. Haryono 47',     city: 'Yogyakarta', province: 'DI Yogyakarta', postal_code: '55141', status: AthleteStatus.VERIFIED, verified_by: ADMIN_ID, verified_at: new Date() } }),
  ])

  const atletPutri = await Promise.all([
    prisma.athlete.create({ data: { id: uid(), manager_id: MANAGER_ID, full_name: 'Anisa Rahmawati',   gender: Gender.FEMALE, age: 17, student_id: 'NISN-2001', institution: 'SMA Negeri 1 Sleman',    institution_address: 'Jl. Magelang Km 13',    city: 'Sleman',     province: 'DI Yogyakarta', postal_code: '55515', status: AthleteStatus.VERIFIED, verified_by: ADMIN_ID, verified_at: new Date() } }),
    prisma.athlete.create({ data: { id: uid(), manager_id: MANAGER_ID, full_name: 'Bella Kusuma',       gender: Gender.FEMALE, age: 16, student_id: 'NISN-2002', institution: 'SMA Negeri 2 Sleman',    institution_address: 'Jl. Brayut Pandowoharjo', city: 'Sleman',   province: 'DI Yogyakarta', postal_code: '55512', status: AthleteStatus.VERIFIED, verified_by: ADMIN_ID, verified_at: new Date() } }),
    prisma.athlete.create({ data: { id: uid(), manager_id: MANAGER_ID, full_name: 'Citra Dewi',         gender: Gender.FEMALE, age: 18, student_id: 'NISN-2003', institution: 'SMA Negeri 1 Bantul',    institution_address: 'Jl. Ra. Kartini Trirenggo', city: 'Bantul',  province: 'DI Yogyakarta', postal_code: '55714', status: AthleteStatus.VERIFIED, verified_by: ADMIN_ID, verified_at: new Date() } }),
    prisma.athlete.create({ data: { id: uid(), manager_id: MANAGER_ID, full_name: 'Dewi Sartika',       gender: Gender.FEMALE, age: 17, student_id: 'NISN-2004', institution: 'SMA Negeri 2 Bantul',    institution_address: 'Jl. RA Kartini 1',      city: 'Bantul',     province: 'DI Yogyakarta', postal_code: '55714', status: AthleteStatus.VERIFIED, verified_by: ADMIN_ID, verified_at: new Date() } }),
    prisma.athlete.create({ data: { id: uid(), manager_id: MANAGER_ID, full_name: 'Erika Susanti',      gender: Gender.FEMALE, age: 16, student_id: 'NISN-2005', institution: 'SMA Negeri 1 Wonosari',  institution_address: 'Jl. Veteran 8 Wonosari', city: 'Gunungkidul', province: 'DI Yogyakarta', postal_code: '55813', status: AthleteStatus.VERIFIED, verified_by: ADMIN_ID, verified_at: new Date() } }),
    prisma.athlete.create({ data: { id: uid(), manager_id: MANAGER_ID, full_name: 'Fitri Handayani',    gender: Gender.FEMALE, age: 17, student_id: 'NISN-2006', institution: 'SMA Negeri 2 Wonosari',  institution_address: 'Jl. Ki Ageng Giring 3', city: 'Gunungkidul', province: 'DI Yogyakarta', postal_code: '55812', status: AthleteStatus.VERIFIED, verified_by: ADMIN_ID, verified_at: new Date() } }),
    prisma.athlete.create({ data: { id: uid(), manager_id: MANAGER_ID, full_name: 'Gita Permatasari',   gender: Gender.FEMALE, age: 18, student_id: 'NISN-2007', institution: 'SMA Negeri 1 Wates',     institution_address: 'Jl. Terbahsari No.1',   city: 'Kulon Progo', province: 'DI Yogyakarta', postal_code: '55611', status: AthleteStatus.VERIFIED, verified_by: ADMIN_ID, verified_at: new Date() } }),
    prisma.athlete.create({ data: { id: uid(), manager_id: MANAGER_ID, full_name: 'Hana Maharani',      gender: Gender.FEMALE, age: 16, student_id: 'NISN-2008', institution: 'SMA Negeri 2 Wates',     institution_address: 'Jl. Bendungan Wates',   city: 'Kulon Progo', province: 'DI Yogyakarta', postal_code: '55651', status: AthleteStatus.VERIFIED, verified_by: ADMIN_ID, verified_at: new Date() } }),
  ])

  console.log(`✅ ${atletPutra.length + atletPutri.length} atlet dummy berhasil dibuat.`)

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. REGISTRASI — tiap atlet daftar ke 1 kategori
  // ═══════════════════════════════════════════════════════════════════════════
  console.log('📋 Membuat registrasi atlet...')

  const regPutra = await Promise.all(
    atletPutra.map((atlet, i) =>
      prisma.registration.create({
        data: {
          id: uid(),
          athlete_id:  atlet.id,
          category_id: katGayaBebas50Putra.id,
          manager_id:  MANAGER_ID,
          bib_number:  `BIB-${200 + i}`,
          status:      RegistrationStatus.APPROVED,
          fee_amount:  100000.00,
          seed_time:   `00:${(27 + i).toString().padStart(2, '0')}.${(10 + i * 7).toString().padStart(2, '0')}`,
        },
      })
    )
  )

  const regPutraDada = await Promise.all(
    atletPutra.slice(0, 4).map((atlet, i) =>
      prisma.registration.create({
        data: {
          id: uid(),
          athlete_id:  atlet.id,
          category_id: katGayaDada100Putra.id,
          manager_id:  MANAGER_ID,
          bib_number:  `BIB-${300 + i}`,
          status:      RegistrationStatus.APPROVED,
          fee_amount:  100000.00,
          seed_time:   `01:${(12 + i).toString().padStart(2, '0')}.${(20 + i * 5).toString().padStart(2, '0')}`,
        },
      })
    )
  )

  const regPutri = await Promise.all(
    atletPutri.map((atlet, i) =>
      prisma.registration.create({
        data: {
          id: uid(),
          athlete_id:  atlet.id,
          category_id: katGayaKupu50Putri.id,
          manager_id:  MANAGER_ID,
          bib_number:  `BIB-${400 + i}`,
          status:      RegistrationStatus.APPROVED,
          fee_amount:  100000.00,
          seed_time:   `00:${(30 + i).toString().padStart(2, '0')}.${(15 + i * 6).toString().padStart(2, '0')}`,
        },
      })
    )
  )

  const regPutriPunggung = await Promise.all(
    atletPutri.slice(0, 4).map((atlet, i) =>
      prisma.registration.create({
        data: {
          id: uid(),
          athlete_id:  atlet.id,
          category_id: katGayaPunggung100Putri.id,
          manager_id:  MANAGER_ID,
          bib_number:  `BIB-${500 + i}`,
          status:      RegistrationStatus.APPROVED,
          fee_amount:  100000.00,
          seed_time:   `01:${(15 + i).toString().padStart(2, '0')}.${(30 + i * 4).toString().padStart(2, '0')}`,
        },
      })
    )
  )

  console.log(`✅ ${regPutra.length + regPutraDada.length + regPutri.length + regPutriPunggung.length} registrasi berhasil dibuat.`)

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. RACE HEAT — 7 heat total, campuran status
  //
  //  Kategori               | Heat | Status     | Keterangan
  //  ─────────────────────────────────────────────────────────
  //  Gaya Bebas 50m Putra   |  1   | FINISHED   | Ada hasil waktu
  //  Gaya Bebas 50m Putra   |  2   | FINISHED   | Ada hasil waktu
  //  Gaya Bebas 50m Putra   |  3   | ON_GOING   | Input wasit aktif
  //  Gaya Dada 100m Putra   |  1   | SCHEDULED  | Belum mulai
  //  Gaya Kupu-Kupu 50m Putri| 1   | FINISHED   | Ada hasil waktu
  //  Gaya Kupu-Kupu 50m Putri| 2   | ON_GOING   | Input wasit aktif
  //  Gaya Punggung 100m Putri| 1   | SCHEDULED  | Belum mulai
  // ═══════════════════════════════════════════════════════════════════════════
  console.log('🔥 Membuat race heat...')

  // ── Gaya Bebas 50m Putra — Heat 1 (FINISHED) ────────────────────────────
  const heatGB50P_1 = await prisma.raceHeat.create({
    data: {
      id: uid(),
      category_id:         katGayaBebas50Putra.id,
      heat_number:         1,
      assigned_referee_id: REFEREE_ID,
      status:              HeatStatus.FINISHED,
      scheduled_at:        new Date('2026-07-10T08:00:00Z'),
      started_at:          new Date('2026-07-10T08:02:00Z'),
      finished_at:         new Date('2026-07-10T08:05:00Z'),
    },
  })

  // ── Gaya Bebas 50m Putra — Heat 2 (FINISHED) ────────────────────────────
  const heatGB50P_2 = await prisma.raceHeat.create({
    data: {
      id: uid(),
      category_id:         katGayaBebas50Putra.id,
      heat_number:         2,
      assigned_referee_id: REFEREE_ID,
      status:              HeatStatus.FINISHED,
      scheduled_at:        new Date('2026-07-10T08:15:00Z'),
      started_at:          new Date('2026-07-10T08:16:30Z'),
      finished_at:         new Date('2026-07-10T08:19:00Z'),
    },
  })

  // ── Gaya Bebas 50m Putra — Heat 3 (ON_GOING) ────────────────────────────
  const heatGB50P_3 = await prisma.raceHeat.create({
    data: {
      id: uid(),
      category_id:         katGayaBebas50Putra.id,
      heat_number:         3,
      assigned_referee_id: REFEREE_ID,
      status:              HeatStatus.ON_GOING,
      scheduled_at:        new Date('2026-07-10T08:30:00Z'),
      started_at:          new Date('2026-07-10T08:31:00Z'),
    },
  })

  // ── Gaya Dada 100m Putra — Heat 1 (SCHEDULED) ───────────────────────────
  const heatGD100P_1 = await prisma.raceHeat.create({
    data: {
      id: uid(),
      category_id:         katGayaDada100Putra.id,
      heat_number:         1,
      assigned_referee_id: REFEREE_ID,
      status:              HeatStatus.SCHEDULED,
      scheduled_at:        new Date('2026-07-10T09:00:00Z'),
    },
  })

  // ── Gaya Kupu-Kupu 50m Putri — Heat 1 (FINISHED) ────────────────────────
  const heatGK50Ri_1 = await prisma.raceHeat.create({
    data: {
      id: uid(),
      category_id:         katGayaKupu50Putri.id,
      heat_number:         1,
      assigned_referee_id: REFEREE_ID,
      status:              HeatStatus.FINISHED,
      scheduled_at:        new Date('2026-07-10T10:00:00Z'),
      started_at:          new Date('2026-07-10T10:01:00Z'),
      finished_at:         new Date('2026-07-10T10:04:30Z'),
    },
  })

  // ── Gaya Kupu-Kupu 50m Putri — Heat 2 (ON_GOING) ────────────────────────
  const heatGK50Ri_2 = await prisma.raceHeat.create({
    data: {
      id: uid(),
      category_id:         katGayaKupu50Putri.id,
      heat_number:         2,
      assigned_referee_id: REFEREE_ID,
      status:              HeatStatus.ON_GOING,
      scheduled_at:        new Date('2026-07-10T10:15:00Z'),
      started_at:          new Date('2026-07-10T10:16:00Z'),
    },
  })

  // ── Gaya Punggung 100m Putri — Heat 1 (SCHEDULED) ───────────────────────
  const heatGPg100Ri_1 = await prisma.raceHeat.create({
    data: {
      id: uid(),
      category_id:         katGayaPunggung100Putri.id,
      heat_number:         1,
      assigned_referee_id: REFEREE_ID,
      status:              HeatStatus.SCHEDULED,
      scheduled_at:        new Date('2026-07-10T11:00:00Z'),
    },
  })

  console.log('✅ 7 race heat berhasil dibuat.')

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. RACE RESULT — isi lanes per heat
  //
  //  Format waktu: mm:ss.cc  (sesuai UI wasit)
  //  FINISHED → semua lane sudah ada waktu
  //  ON_GOING → semua lane ada entry tapi finish_time masih null (kosong)
  //  SCHEDULED → tidak ada RaceResult sama sekali (belum masuk heat)
  // ═══════════════════════════════════════════════════════════════════════════
  console.log('⏱️  Membuat race result per lane...')

  // Waktu fiktif realistis 50m gaya bebas SMA (sekitar 26–32 detik)
  const waktuGB50 = [
    '00:26.84', '00:27.15', '00:27.43', '00:27.89',
    '00:28.12', '00:28.67', '00:29.04', '00:29.51',
  ]

  // ── Heat 1 FINISHED — lane 1-4 (4 atlet pertama) ────────────────────────
  await Promise.all(
    regPutra.slice(0, 4).map((reg, i) =>
      prisma.raceResult.create({
        data: {
          id:              uid(),
          heat_id:         heatGB50P_1.id,
          registration_id: reg.id,
          lane_number:     i + 1,
          finish_position: i + 1,
          finish_time:     waktuGB50[i],
          is_disqualified: false,
          recorded_by:     REFEREE_ID,
          recorded_at:     new Date('2026-07-10T08:05:00Z'),
        },
      })
    )
  )

  // ── Heat 2 FINISHED — lane 1-4 (atlet ke 5-8) ───────────────────────────
  await Promise.all(
    regPutra.slice(4, 8).map((reg, i) =>
      prisma.raceResult.create({
        data: {
          id:              uid(),
          heat_id:         heatGB50P_2.id,
          registration_id: reg.id,
          lane_number:     i + 1,
          finish_position: i + 1,
          finish_time:     waktuGB50[4 + i],
          is_disqualified: i === 3, // lane 4 DQ sebagai contoh kasus
          disqualification_reason: i === 3 ? 'Start lebih awal (false start)' : null,
          recorded_by:     REFEREE_ID,
          recorded_at:     new Date('2026-07-10T08:19:00Z'),
        },
      })
    )
  )

  // ── Heat 3 ON_GOING — lane 1-4, finish_time NULL (wasit belum input) ────
  await Promise.all(
    regPutra.slice(0, 4).map((reg, i) =>
      prisma.raceResult.create({
        data: {
          id:              uid(),
          heat_id:         heatGB50P_3.id,
          registration_id: reg.id,
          lane_number:     i + 1,
          finish_position: null,
          finish_time:     null,   // ← kosong, menunggu input wasit
          is_disqualified: false,
          recorded_by:     null,
        },
      })
    )
  )

  // ── Heat 4 SCHEDULED — tidak ada RaceResult (atlet belum masuk kolam) ───
  // (intentionally left empty)

  // Waktu fiktif realistis 50m gaya kupu-kupu putri (sekitar 31–37 detik)
  const waktuGK50 = [
    '00:31.22', '00:31.78', '00:32.14', '00:32.89',
    '00:33.21', '00:33.67', '00:34.10', '00:34.88',
  ]

  // ── Heat 5 (Kupu-Kupu) FINISHED — lane 1-8 ──────────────────────────────
  await Promise.all(
    regPutri.map((reg, i) =>
      prisma.raceResult.create({
        data: {
          id:              uid(),
          heat_id:         heatGK50Ri_1.id,
          registration_id: reg.id,
          lane_number:     i + 1,
          finish_position: i + 1,
          finish_time:     waktuGK50[i],
          is_disqualified: false,
          recorded_by:     REFEREE_ID,
          recorded_at:     new Date('2026-07-10T10:04:30Z'),
        },
      })
    )
  )

  // ── Heat 6 (Kupu-Kupu) ON_GOING — lane 1-8, finish_time NULL ───────────
  await Promise.all(
    regPutri.map((reg, i) =>
      prisma.raceResult.create({
        data: {
          id:              uid(),
          heat_id:         heatGK50Ri_2.id,
          registration_id: reg.id,
          lane_number:     i + 1,
          finish_position: null,
          finish_time:     null,  // ← kosong, menunggu input wasit
          is_disqualified: false,
          recorded_by:     null,
        },
      })
    )
  )

  // ── Heat 7 SCHEDULED — tidak ada RaceResult ─────────────────────────────
  // (intentionally left empty)

  console.log('✅ Race result per lane berhasil dibuat.')

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. REFEREE LOG — simulasi log aksi wasit sebelumnya
  // ═══════════════════════════════════════════════════════════════════════════
  console.log('📝 Membuat referee log...')

  await prisma.refereeLog.createMany({
    data: [
      {
        id:          uid(),
        referee_id:  REFEREE_ID,
        action_text: 'Wasit joko_referee telah menginputkan hasil untuk Heat 1 — Gaya Bebas 50m Putra',
        created_at:  new Date('2026-07-10T08:05:30Z'),
      },
      {
        id:          uid(),
        referee_id:  REFEREE_ID,
        action_text: 'Wasit joko_referee telah menginputkan hasil untuk Heat 2 — Gaya Bebas 50m Putra',
        created_at:  new Date('2026-07-10T08:19:30Z'),
      },
      {
        id:          uid(),
        referee_id:  REFEREE_ID,
        action_text: 'Wasit joko_referee telah menginputkan hasil untuk Heat 1 — Gaya Kupu-Kupu 50m Putri',
        created_at:  new Date('2026-07-10T10:04:45Z'),
      },
    ],
  })

  console.log('✅ Referee log berhasil dibuat.')

  // ── Summary ───────────────────────────────────────────────────────────────
  console.log(`
╔══════════════════════════════════════════════════════════╗
║        ✅  SEED WASIT SELESAI — RINGKASAN DATA           ║
╠══════════════════════════════════════════════════════════╣
║  Atlet baru         : 16 (8 putra + 8 putri)            ║
║  Registrasi baru    : 24 (tiap atlet 1-2 nomor)         ║
║  Heat total         : 7                                  ║
║    - FINISHED       : 3 (GB50P H1, GB50P H2, GK50Ri H1) ║
║    - ON_GOING       : 2 (GB50P H3, GK50Ri H2) ← aktif  ║
║    - SCHEDULED      : 2 (GD100P H1, GPg100Ri H1)        ║
║  Race result        : 20 row (4+4+4+8 lane terisi)      ║
║    - Sudah ada waktu: 16 lane                            ║
║    - Menunggu input : 12 lane (ON_GOING)                 ║
║    - Belum ada entry: lane SCHEDULED (0 row)             ║
║  Referee log        : 3 entri                            ║
╚══════════════════════════════════════════════════════════╝

  Login wasit untuk testing:
    username : joko_referee
    password : password123
  `)
}

main()
  .catch((e) => { console.error('❌ Seed error:', e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect(); await pool.end() })
