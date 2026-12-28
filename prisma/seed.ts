import 'dotenv/config'
import * as bcrypt from 'bcryptjs'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import {
  AthletePermission,
  AthleteRelationType,
  AthleteStatus,
  BookType,
  DocStatus,
  DocType,
  Gender,
  HeatStatus,
  NotifType,
  PaymentStatus,
  PrismaClient,
  RegistrationStatus,
  Role,
} from './generated'
import {
  assertDevelopmentDatabase,
  createRng,
  daysFromNow,
  deterministicUuid,
  formatSwimTime,
  getBaselineCentiseconds,
  getCenterOutLaneOrder,
} from './seed/utils'
import { buildCategorySpecs, FEMALE_FIRST_NAMES, INSTITUTIONS, LAST_NAMES, MALE_FIRST_NAMES } from './seed/data'
import { formatMasterEventName } from '../lib/eventStatus'
import { assignOfficialHeatsAndLanes } from '../lib/heatSeeding'
import { getCategoryNumber } from '../lib/sortRundown'

const connectionString = process.env.DATABASE_URL
assertDevelopmentDatabase(connectionString)

const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

const SHOULD_CLEAN = process.argv.includes('--clean')

async function cleanDatabase() {
  console.log('🧹 Membersihkan data development lama...')
  await prisma.$transaction(async (tx) => {
    await tx.raceResult.deleteMany({})
    await tx.raceHeat.deleteMany({})
    await tx.eventBook.deleteMany({})
    await tx.payment.deleteMany({})
    await tx.registration.deleteMany({})
    await tx.athleteDocument.deleteMany({})
    await tx.athleteRelationship.deleteMany({})
    await tx.athlete.deleteMany({})
    await tx.swimmingCategory.deleteMany({})
    await tx.refereeLog.deleteMany({})
    await tx.notification.deleteMany({})
    await tx.verificationToken.deleteMany({})
    await tx.eventConfig.deleteMany({})
    await tx.user.deleteMany({})
  }, { timeout: 30000 })
}

async function main() {
  const rng = createRng(20260817)
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rng() * arr.length)]

  if (SHOULD_CLEAN) {
    await cleanDatabase()
  }

  console.log('🏊 Memulai seeding database development Gadjah Mada Swimming...')

  const defaultHash = await bcrypt.hash('password123', 10)
  const superAdminHash = await bcrypt.hash('azwatambahtingg1', 10)
  const adminHash = await bcrypt.hash('gsc1000nomer', 10)

  // 1. EventConfig
  const eventConfigId = deterministicUuid('event-config:gsc-2026')
  await prisma.eventConfig.upsert({
    where: { id: eventConfigId },
    update: {
      event_name: 'Gadjah Mada Swimming Championship 2026',
      registration_open: daysFromNow(-21, 8, 0),
      registration_close: daysFromNow(14, 23, 59),
      event_date: daysFromNow(30, 7, 30),
      location: 'Kolam Renang FIKK UNY, Sleman, DI Yogyakarta',
      is_registration_open: true,
    },
    create: {
      id: eventConfigId,
      event_name: 'Gadjah Mada Swimming Championship 2026',
      registration_open: daysFromNow(-21, 8, 0),
      registration_close: daysFromNow(14, 23, 59),
      event_date: daysFromNow(30, 7, 30),
      location: 'Kolam Renang FIKK UNY, Sleman, DI Yogyakarta',
      is_registration_open: true,
    },
  })

  // 2. Users (1 SUPER_ADMIN, 2 ADMIN, 4 REFEREE, 9 MANAGER)
  const superAdminId = deterministicUuid('user:superadmin')
  const admin1Id = deterministicUuid('user:admin-1')
  const admin2Id = deterministicUuid('user:admin-2')

  const refereeSpecs = [
    { key: 'ref-1', name: 'Wasit Satu (Hadiwijaya)', username: 'wasitgsc001', email: 'wasit@gsc.com', phone: '081290001001', active: true },
    { key: 'ref-2', name: 'Wasit Dua (Kartiko)', username: 'wasitgsc002', email: 'wasit2@gsc-dev.local', phone: '081290001002', active: true },
    { key: 'ref-3', name: 'Wasit Tiga (Suryanto)', username: 'wasitgsc003', email: 'wasit3@gsc-dev.local', phone: '081290001003', active: true },
    { key: 'ref-4', name: 'Wasit Empat (Nonaktif)', username: 'wasitgsc004', email: 'wasit4@gsc-dev.local', phone: '081290001004', active: false },
  ]

  await prisma.$transaction(async (tx) => {
    await tx.user.upsert({
      where: { id: superAdminId },
      update: { name: 'Azwa Superadmin', username: 'superadmin', email: 'azwanarindra@gmail.com', role: Role.SUPER_ADMIN, is_active: true },
      create: {
        id: superAdminId,
        name: 'Azwa Superadmin',
        username: 'superadmin',
        email: 'azwanarindra@gmail.com',
        password_hash: superAdminHash,
        role: Role.SUPER_ADMIN,
        phone: '081100000001',
        is_active: true,
      },
    })

    await tx.user.upsert({
      where: { id: admin1Id },
      update: { name: 'Admin Utama GSC', username: 'Admin', email: 'gadjahmadasc@gmail.com', role: Role.ADMIN, is_active: true, created_by: superAdminId },
      create: {
        id: admin1Id,
        name: 'Admin Utama GSC',
        username: 'Admin',
        email: 'gadjahmadasc@gmail.com',
        password_hash: adminHash,
        role: Role.ADMIN,
        phone: '081100000002',
        is_active: true,
        created_by: superAdminId,
      },
    })

    await tx.user.upsert({
      where: { id: admin2Id },
      update: { name: 'Admin Verifikasi', username: 'admingsc002', email: 'admin2@gsc-dev.local', role: Role.ADMIN, is_active: true, created_by: superAdminId },
      create: {
        id: admin2Id,
        name: 'Admin Verifikasi',
        username: 'admingsc002',
        email: 'admin2@gsc-dev.local',
        password_hash: defaultHash,
        role: Role.ADMIN,
        phone: '081100000003',
        is_active: true,
        created_by: superAdminId,
      },
    })

    for (const ref of refereeSpecs) {
      const refId = deterministicUuid(`user:${ref.key}`)
      await tx.user.upsert({
        where: { id: refId },
        update: { name: ref.name, username: ref.username, email: ref.email, phone: ref.phone, is_active: ref.active, role: Role.REFEREE, created_by: admin1Id },
        create: {
          id: refId,
          name: ref.name,
          username: ref.username,
          email: ref.email,
          password_hash: defaultHash,
          role: Role.REFEREE,
          phone: ref.phone,
          is_active: ref.active,
          created_by: admin1Id,
        },
      })
    }

    for (const inst of INSTITUTIONS) {
      const mgrId = deterministicUuid(`user:manager:${inst.key}`)
      await tx.user.upsert({
        where: { id: mgrId },
        update: {
          name: inst.managerName,
          username: inst.managerUsername,
          email: inst.managerEmail,
          phone: inst.managerPhone,
          is_active: inst.isActive,
          role: Role.MANAGER,
        },
        create: {
          id: mgrId,
          name: inst.managerName,
          username: inst.managerUsername,
          email: inst.managerEmail,
          password_hash: defaultHash,
          role: Role.MANAGER,
          phone: inst.managerPhone,
          is_active: inst.isActive,
        },
      })
    }
  }, { timeout: 30000 })

  const activeRefereeIds = refereeSpecs.filter((r) => r.active).map((r) => deterministicUuid(`user:${r.key}`))

  // 3. Master EventNumber & SwimmingCategory (52 categories linked to master EventNumber)
  const categorySpecs = buildCategorySpecs()
  const categoryMap = new Map<string, { id: string; spec: (typeof categorySpecs)[number] }>()

  await prisma.$transaction(async (tx) => {
    const masterByNum = new Map<number, string>()
    for (const spec of categorySpecs) {
      const evNum = getCategoryNumber(spec.distance_meters, spec.stroke, spec.gender)
      if (!masterByNum.has(evNum)) {
        const masterId = deterministicUuid(`event-number:${evNum}`)
        const masterName = formatMasterEventName(spec.distance_meters, spec.stroke, spec.gender)
        await tx.eventNumber.upsert({
          where: { event_number: evNum },
          update: {
            name: masterName,
            stroke: spec.stroke,
            distance_meters: spec.distance_meters,
            gender: spec.gender,
          },
          create: {
            id: masterId,
            event_number: evNum,
            name: masterName,
            stroke: spec.stroke,
            distance_meters: spec.distance_meters,
            gender: spec.gender,
          },
        })
        const savedMaster = await tx.eventNumber.findUnique({ where: { event_number: evNum }, select: { id: true } })
        if (savedMaster) masterByNum.set(evNum, savedMaster.id)
      }
    }

    for (const spec of categorySpecs) {
      const id = deterministicUuid(`category:${spec.key}`)
      const evNum = getCategoryNumber(spec.distance_meters, spec.stroke, spec.gender)
      const eventNumberId = masterByNum.get(evNum) ?? null
      await tx.swimmingCategory.upsert({
        where: { id },
        update: {
          name: spec.name,
          stroke: spec.stroke,
          distance_meters: spec.distance_meters,
          gender: spec.gender,
          education_level: spec.education_level,
          registration_fee: spec.registration_fee,
          max_participants: spec.max_participants,
          event_number_id: eventNumberId,
        },
        create: {
          id,
          event_number_id: eventNumberId,
          name: spec.name,
          stroke: spec.stroke,
          distance_meters: spec.distance_meters,
          gender: spec.gender,
          education_level: spec.education_level,
          registration_fee: spec.registration_fee,
          max_participants: spec.max_participants,
          result_visible: false,
        },
      })
      categoryMap.set(spec.key, { id, spec })
    }
  }, { timeout: 30000 })

  // 4. Athletes (96 athletes across 9 institutions) & AthleteDocuments
  interface SeededAthlete {
    id: string
    managerId: string
    fullName: string
    gender: Gender
    institutionType: 'SMA' | 'PERGURUAN TINGGI'
    status: AthleteStatus
    createdAt: Date
  }

  const seededAthletes: SeededAthlete[] = []
  const usedNames = new Set<string>()
  const rejectionReasons = [
    'Foto Kartu Pelajar/KTM tidak terbaca, mohon unggah ulang dengan resolusi lebih jelas.',
    'Surat keterangan sehat sudah melewati masa berlaku 3 bulan.',
    'Nama pada dokumen identitas tidak sesuai dengan data pendaftaran.',
  ]

  await prisma.$transaction(async (tx) => {
    let idx = 0
    for (const inst of INSTITUTIONS) {
      const managerId = deterministicUuid(`user:manager:${inst.key}`)
      // 11 athletes for first 6 institutions, 10 for last 3 = 96 total
      const countForInst = INSTITUTIONS.indexOf(inst) < 6 ? 11 : 10

      for (let j = 0; j < countForInst; j++) {
        idx++
        const gender: Gender = idx % 2 === 0 ? Gender.FEMALE : Gender.MALE
        const firstPool = gender === Gender.MALE ? MALE_FIRST_NAMES : FEMALE_FIRST_NAMES

        let fullName = `${pick(firstPool)} ${pick(LAST_NAMES)}`
        while (usedNames.has(fullName)) {
          fullName = `${pick(firstPool)} ${pick(LAST_NAMES)} ${idx}`
        }
        usedNames.add(fullName)

        const isSma = inst.institutionType === 'SMA'
        const age = isSma ? 15 + (idx % 4) : 18 + (idx % 6)
        const studentId = isSma
          ? `NISN-2026${String(idx).padStart(4, '0')}`
          : `NIM-2026${String(idx).padStart(4, '0')}`

        // Distribution: 72 VERIFIED (75%), 14 PENDING (~14.5%), 10 REJECTED (~10.5%)
        let status: AthleteStatus = AthleteStatus.VERIFIED
        if (idx % 10 === 9) status = AthleteStatus.REJECTED
        else if (idx % 7 === 0) status = AthleteStatus.PENDING

        const verifierId = idx % 2 === 0 ? admin1Id : admin2Id
        const createdAt = daysFromNow(-20 + (idx % 18), 8 + (idx % 10), (idx * 7) % 60)
        const verifiedAt = status !== AthleteStatus.PENDING ? new Date(createdAt.getTime() + 6 * 3600 * 1000) : null
        const rejectionReason = status === AthleteStatus.REJECTED ? rejectionReasons[idx % rejectionReasons.length] : null

        const athleteId = deterministicUuid(`athlete:${idx}`)
        await tx.athlete.upsert({
          where: { id: athleteId },
          update: {
            manager_id: managerId,
            full_name: fullName,
            gender,
            age,
            student_id: studentId,
            institution: inst.institution,
            institution_address: inst.address,
            city: inst.city,
            province: inst.province,
            postal_code: inst.postalCode,
            institution_type: inst.institutionType,
            status,
            rejection_reason: rejectionReason,
            verified_by: status !== AthleteStatus.PENDING ? verifierId : null,
            verified_at: verifiedAt,
          },
          create: {
            id: athleteId,
            manager_id: managerId,
            full_name: fullName,
            gender,
            age,
            student_id: studentId,
            institution: inst.institution,
            institution_address: inst.address,
            city: inst.city,
            province: inst.province,
            postal_code: inst.postalCode,
            institution_type: inst.institutionType,
            status,
            rejection_reason: rejectionReason,
            verified_by: status !== AthleteStatus.PENDING ? verifierId : null,
            verified_at: verifiedAt,
            created_at: createdAt,
          },
        })

        await tx.athleteRelationship.upsert({
          where: {
            athlete_id_user_id: {
              athlete_id: athleteId,
              user_id: managerId,
            },
          },
          update: {
            relationship_type: AthleteRelationType.MANAGER,
            permission: AthletePermission.OWNER,
            is_active: true,
          },
          create: {
            athlete_id: athleteId,
            user_id: managerId,
            relationship_type: AthleteRelationType.MANAGER,
            permission: AthletePermission.OWNER,
            is_active: true,
          },
        })

        seededAthletes.push({
          id: athleteId,
          managerId,
          fullName,
          gender,
          institutionType: inst.institutionType,
          status,
          createdAt,
        })

        // Documents (2 to 3 per athlete)
        const docTypes: DocType[] = [
          DocType.IDENTITY_CARD,
          DocType.STUDENT_CARD,
          ...(idx % 3 === 0 ? [DocType.HEALTH_CERT] : idx % 3 === 1 ? [DocType.PHOTO] : [DocType.CERTIFICATE]),
        ]

        for (let d = 0; d < docTypes.length; d++) {
          const docType = docTypes[d]
          const docId = deterministicUuid(`doc:${idx}:${docType}`)
          const docStatus: DocStatus =
            status === AthleteStatus.VERIFIED
              ? DocStatus.VERIFIED
              : status === AthleteStatus.PENDING
                ? d === 0
                  ? DocStatus.VERIFIED
                  : DocStatus.PENDING
                : d === 0
                  ? DocStatus.REJECTED
                  : DocStatus.VERIFIED

          await tx.athleteDocument.upsert({
            where: { id: docId },
            update: {
              status: docStatus,
              rejection_reason: docStatus === DocStatus.REJECTED ? rejectionReason : null,
              verified_by: docStatus !== DocStatus.PENDING ? verifierId : null,
              verified_at: docStatus !== DocStatus.PENDING ? verifiedAt : null,
            },
            create: {
              id: docId,
              athlete_id: athleteId,
              doc_type: docType,
              file_path: '/logo_gsc.png',
              file_name: `${docType.toLowerCase()}_${idx}.png`,
              status: docStatus,
              rejection_reason: docStatus === DocStatus.REJECTED ? rejectionReason : null,
              verified_by: docStatus !== DocStatus.PENDING ? verifierId : null,
              verified_at: docStatus !== DocStatus.PENDING ? verifiedAt : null,
              uploaded_at: createdAt,
            },
          })
        }
      }
    }
  }, { timeout: 30000 })

  // 5. Registrations & Payments
  interface SeededReg {
    id: string
    athleteId: string
    categoryId: string
    categoryKey: string
    managerId: string
    status: RegistrationStatus
    seedTime: string
  }

  const seededRegs: SeededReg[] = []
  const regsByCategory = new Map<string, SeededReg[]>()

  const addRegistration = (
    athlete: SeededAthlete,
    catKey: string,
    regStatus: RegistrationStatus,
    regIndex: number
  ) => {
    const cat = categoryMap.get(catKey)
    if (!cat) return
    const regId = deterministicUuid(`reg:${athlete.id}:${catKey}`)
    const baseline = getBaselineCentiseconds(cat.spec.distance_meters, cat.spec.stroke)
    const variance = Math.floor((rng() - 0.35) * baseline * 0.18)
    // Edge case: every 19th registration has "00:00:00:00" (no seed time)
    const seedTime = regIndex % 19 === 0 ? '00:00:00:00' : formatSwimTime(baseline + variance)
    const bibNumber = regStatus === RegistrationStatus.APPROVED ? `GSC-${String(regIndex).padStart(4, '0')}` : null

    const item: SeededReg = {
      id: regId,
      athleteId: athlete.id,
      categoryId: cat.id,
      categoryKey: catKey,
      managerId: athlete.managerId,
      status: regStatus,
      seedTime,
    }
    seededRegs.push(item)
    if (!regsByCategory.has(catKey)) regsByCategory.set(catKey, [])
    regsByCategory.get(catKey)!.push(item)
    return { item, fee: cat.spec.registration_fee, bibNumber }
  }

  const regPayloads: Array<{
    item: SeededReg
    fee: number
    bibNumber: string | null
    registeredAt: Date
  }> = []

  let regCounter = 0
  for (const athlete of seededAthletes) {
    const levelKey = athlete.institutionType === 'SMA' ? 'SMA' : 'PERGURUAN_TINGGI'
    const genderKey = athlete.gender

    if (athlete.status === AthleteStatus.VERIFIED) {
      // Primary events so flagship categories get 10-18 athletes (multiple heats + medals)
      const primaryStrokes: Array<[string, number]> = [
        ['Gaya Bebas', 50],
        ['Gaya Dada', 50],
        ['Gaya Punggung', 50],
        ['Gaya Kupu-Kupu', 50],
        ['Gaya Bebas', 100],
        ['Gaya Dada', 100],
        ['Gaya Ganti', 200],
      ]
      const pickCount = 2 + (regCounter % 2)
      const chosen = new Set<string>()
      for (let k = 0; k < pickCount; k++) {
        const [stroke, dist] = primaryStrokes[(regCounter + k * 2) % primaryStrokes.length]
        const key = `${levelKey}:${genderKey}:${stroke}:${dist}`
        if (chosen.has(key)) continue
        chosen.add(key)
        regCounter++
        const status = regCounter % 15 === 0 ? RegistrationStatus.PENDING : regCounter % 29 === 0 ? RegistrationStatus.CANCELLED : RegistrationStatus.APPROVED
        const res = addRegistration(athlete, key, status, regCounter)
        if (res) {
          regPayloads.push({
            ...res,
            registeredAt: new Date(athlete.createdAt.getTime() + (k + 1) * 3600 * 1000),
          })
        }
      }

      // Cross-jenjang registrations: 1 nomor lomba diisi baik SMA maupun PERGURUAN TINGGI
      // agar Rank Heat (gabungan) vs Rank Jenjang (terpisah) bisa langsung diuji
      if (regCounter % 2 === 0) {
        const crossLevel = levelKey === 'SMA' ? 'PERGURUAN_TINGGI' : 'SMA'
        const crossEvents: Array<[string, number]> = [
          ['Gaya Bebas', 50],
          ['Gaya Dada', 50],
          ['Gaya Punggung', 50],
          ['Gaya Kupu-Kupu', 50],
          ['Gaya Bebas', 100],
        ]
        const [cStroke, cDist] = crossEvents[regCounter % crossEvents.length]
        const crossKey = `${crossLevel}:${genderKey}:${cStroke}:${cDist}`
        regCounter++
        const crossRes = addRegistration(athlete, crossKey, RegistrationStatus.APPROVED, regCounter)
        if (crossRes) {
          regPayloads.push({
            ...crossRes,
            registeredAt: new Date(athlete.createdAt.getTime() + 5 * 3600 * 1000),
          })
        }
      }
    } else if (athlete.status === AthleteStatus.PENDING) {
      regCounter++
      const key = `${levelKey}:${genderKey}:Gaya Bebas:50`
      const res = addRegistration(athlete, key, RegistrationStatus.PENDING, regCounter)
      if (res) {
        regPayloads.push({
          ...res,
          registeredAt: new Date(athlete.createdAt.getTime() + 1800 * 1000),
        })
      }
    } else {
      regCounter++
      const key = `${levelKey}:${genderKey}:Gaya Bebas:100`
      const res = addRegistration(athlete, key, RegistrationStatus.REJECTED, regCounter)
      if (res) {
        regPayloads.push({
          ...res,
          registeredAt: new Date(athlete.createdAt.getTime() + 1800 * 1000),
        })
      }
    }
  }

  // Register complete 4-person Mixed Relay teams (2 Putra + 2 Putri per institusi)
  for (const inst of INSTITUTIONS) {
    const mgrId = deterministicUuid(`user:manager:${inst.key}`)
    const verifiedMgr = seededAthletes.filter(
      (a) => a.managerId === mgrId && a.status === AthleteStatus.VERIFIED
    )
    const males = verifiedMgr.filter((a) => a.gender === Gender.MALE).slice(0, 2)
    const females = verifiedMgr.filter((a) => a.gender === Gender.FEMALE).slice(0, 2)
    if (males.length < 2 || females.length < 2) continue

    const levelKey = inst.institutionType === 'SMA' ? 'SMA' : 'PERGURUAN_TINGGI'
    const teamMembers = [...males, ...females]
    const teamSeedTime = formatSwimTime(10600 + Math.floor(rng() * 1200))

    for (const relayName of ['EstafetBebas', 'EstafetGanti']) {
      const relayKey = `${levelKey}:MIXED:${relayName}:50`
      for (const member of teamMembers) {
        regCounter++
        const res = addRegistration(member, relayKey, RegistrationStatus.APPROVED, regCounter)
        if (res) {
          res.item.seedTime = teamSeedTime
          regPayloads.push({
            ...res,
            registeredAt: new Date(member.createdAt.getTime() + 6 * 3600 * 1000),
          })
        }
      }
    }
  }

  // Upsert registrations + payments grouped by manager into realistic invoices
  await prisma.$transaction(async (tx) => {
    for (const p of regPayloads) {
      await tx.registration.upsert({
        where: { id: p.item.id },
        update: {
          bib_number: p.bibNumber,
          status: p.item.status,
          fee_amount: p.fee,
          seed_time: p.item.seedTime,
        },
        create: {
          id: p.item.id,
          athlete_id: p.item.athleteId,
          category_id: p.item.categoryId,
          manager_id: p.item.managerId,
          bib_number: p.bibNumber,
          status: p.item.status,
          fee_amount: p.fee,
          seed_time: p.item.seedTime,
          registered_at: p.registeredAt,
        },
      })
    }

    // Group payments by manager to create collective invoices (pure, MIXED, and legacy null)
    const regsByManager = new Map<string, typeof regPayloads>()
    for (const p of regPayloads) {
      if (p.item.status === RegistrationStatus.CANCELLED) continue
      if (!regsByManager.has(p.item.managerId)) regsByManager.set(p.item.managerId, [])
      regsByManager.get(p.item.managerId)!.push(p)
    }

    let invoiceSeq = 1
    for (const [managerId, list] of Array.from(regsByManager.entries())) {
      // Split manager's payments into chunks of ~6 to form multiple invoices per manager
      for (let start = 0; start < list.length; start += 6) {
        const chunk = list.slice(start, start + 6)
        const isLegacy = invoiceSeq === 2 // Edge case: 1 legacy batch with null invoice_number
        const invoiceNumber = isLegacy ? null : `INV-2026-${String(invoiceSeq).padStart(4, '0')}`
        const isMixedBatch = invoiceSeq % 4 === 0
        const batchTime = daysFromNow(-12 + (invoiceSeq % 10), 10, 15)

        for (let idx = 0; idx < chunk.length; idx++) {
          const entry = chunk[idx]
          let payStatus: PaymentStatus = PaymentStatus.SUCCESS
          let rejReason: string | null = null

          if (entry.item.status === RegistrationStatus.REJECTED) {
            payStatus = PaymentStatus.REJECTED
            rejReason = 'Bukti transfer tidak sesuai dengan nominal tagihan.'
          } else if (entry.item.status === RegistrationStatus.PENDING) {
            payStatus = PaymentStatus.PENDING
          } else if (isMixedBatch) {
            if (idx === chunk.length - 1) {
              payStatus = PaymentStatus.REJECTED
              rejReason = 'Nominal transfer kurang Rp25.000, mohon unggah bukti tambahan.'
            } else if (idx === chunk.length - 2) {
              payStatus = PaymentStatus.PENDING
            } else {
              payStatus = PaymentStatus.SUCCESS
            }
          } else if (invoiceSeq % 7 === 0) {
            payStatus = PaymentStatus.FAILED
            rejReason = 'Transaksi kedaluwarsa sebelum verifikasi.'
          }

          const payId = deterministicUuid(`payment:${entry.item.id}`)
          const verifierId = invoiceSeq % 2 === 0 ? admin1Id : admin2Id

          await tx.payment.upsert({
            where: { id: payId },
            update: {
              amount: entry.fee,
              status: payStatus,
              invoice_number: invoiceNumber,
              rejection_reason: rejReason,
              verified_by: payStatus !== PaymentStatus.PENDING ? verifierId : null,
              verified_at: payStatus !== PaymentStatus.PENDING ? new Date(batchTime.getTime() + 7200 * 1000) : null,
            },
            create: {
              id: payId,
              registration_id: entry.item.id,
              manager_id: managerId,
              amount: entry.fee,
              screenshot_path: '/logo_gsc.png',
              status: payStatus,
              invoice_number: invoiceNumber,
              rejection_reason: rejReason,
              verified_by: payStatus !== PaymentStatus.PENDING ? verifierId : null,
              verified_at: payStatus !== PaymentStatus.PENDING ? new Date(batchTime.getTime() + 7200 * 1000) : null,
              submitted_at: batchTime,
            },
          })
        }
        invoiceSeq++
      }
    }
  }, { timeout: 30000 })

  // 6. RaceHeats, RaceResults, and EventBooks across 3 lifecycle stages
  //    (1 primary category per event, merging SMA + PERGURUAN_TINGGI registrations
  //     into unified Heat 1, Heat 2, ... so there are never duplicate Heat 1s)
  const finishedFinalKeys = [
    'SMA:MALE:Gaya Bebas:50',
    'SMA:FEMALE:Gaya Bebas:50',
    'SMA:MALE:Gaya Dada:50',
    'SMA:FEMALE:Gaya Dada:50',
  ]
  const finishedProvisionalKeys = [
    'SMA:FEMALE:Gaya Punggung:50',
    'SMA:MALE:Gaya Punggung:50',
    'SMA:MALE:Gaya Kupu-Kupu:50',
  ]
  const ongoingOrScheduledKeys = [
    'SMA:FEMALE:Gaya Kupu-Kupu:50',
    'SMA:MALE:Gaya Bebas:100',
    'SMA:MIXED:EstafetBebas:50',
  ]

  const laneOrder = getCenterOutLaneOrder(8)
  const refereeLogPayloads: Array<{ id: string; refereeId: string; text: string; createdAt: Date }> = []

  await prisma.$transaction(async (tx) => {
    const processCategoryStage = async (
      catKey: string,
      stage: 'FINAL' | 'PROVISIONAL' | 'LIVE'
    ) => {
      const catEntry = categoryMap.get(catKey)
      const ptKey = catKey.replace(/^SMA:/, 'PERGURUAN_TINGGI:')
      const ptEntry = categoryMap.get(ptKey)

      // Bersihkan heat lama pada kategori saudara (PT) agar tidak ada Heat 1 ganda
      if (ptEntry && ptEntry.id !== catEntry?.id) {
        const oldPtHeats = await tx.raceHeat.findMany({
          where: { category_id: ptEntry.id },
          select: { id: true },
        })
        const oldPtHeatIds = oldPtHeats.map((h) => h.id)
        if (oldPtHeatIds.length > 0) {
          await tx.raceResult.deleteMany({ where: { heat_id: { in: oldPtHeatIds } } })
          await tx.raceHeat.deleteMany({ where: { id: { in: oldPtHeatIds } } })
        }
        await tx.eventBook.deleteMany({ where: { category_id: ptEntry.id } })
      }

      const regs = [
        ...(regsByCategory.get(catKey) ?? []),
        ...(ptKey !== catKey ? (regsByCategory.get(ptKey) ?? []) : []),
      ].filter((r) => r.status === RegistrationStatus.APPROVED)
      if (!catEntry || regs.length === 0) return

      const isEstafetCategory = catKey.includes('Estafet')
      let assignments: Array<{ heatNumber: number; lane: number; registration: SeededReg }> = []

      if (isEstafetCategory) {
        // Kelompokkan per managerId menjadi tim beranggotakan 4 atlet
        const byMgr = new Map<string, SeededReg[]>()
        for (const r of regs) {
          const list = byMgr.get(r.managerId) ?? []
          list.push(r)
          byMgr.set(r.managerId, list)
        }
        const teams: Array<{ seedTime: string; members: SeededReg[] }> = []
        for (const mgrRegs of Array.from(byMgr.values())) {
          for (let i = 0; i + 4 <= mgrRegs.length; i += 4) {
            const members = mgrRegs.slice(i, i + 4)
            teams.push({
              seedTime: members[0].seedTime,
              members,
            })
          }
        }
        const teamAssignments = assignOfficialHeatsAndLanes(teams, 8)
        for (const ta of teamAssignments) {
          for (const member of ta.registration.members) {
            assignments.push({
              heatNumber: ta.heatNumber,
              lane: ta.lane,
              registration: member,
            })
          }
        }
      } else {
        assignments = assignOfficialHeatsAndLanes(regs, 8)
      }

      if (assignments.length === 0) return
      const totalHeats = Math.max(...assignments.map((a) => a.heatNumber))

      // Bersihkan heat berlebih pada primary category jika jumlah heat menyusut
      const extraHeats = await tx.raceHeat.findMany({
        where: { category_id: catEntry.id, heat_number: { gt: totalHeats } },
        select: { id: true },
      })
      if (extraHeats.length > 0) {
        const extraIds = extraHeats.map((h) => h.id)
        await tx.raceResult.deleteMany({ where: { heat_id: { in: extraIds } } })
        await tx.raceHeat.deleteMany({ where: { id: { in: extraIds } } })
      }

      for (let h = 1; h <= totalHeats; h++) {
        const heatAssignments = assignments.filter((a) => a.heatNumber === h)
        const slice = heatAssignments.map((a) => a.registration)
        const heatId = deterministicUuid(`heat:${catKey}:${h}`)
        const refId = activeRefereeIds[(h + catKey.length) % activeRefereeIds.length]
        const scheduledAt = daysFromNow(stage === 'LIVE' ? 0 : -1, 8 + h, 0)

        const heatStatus: HeatStatus =
          stage === 'FINAL' || stage === 'PROVISIONAL'
            ? HeatStatus.FINISHED
            : h === 1
              ? HeatStatus.ON_GOING
              : HeatStatus.SCHEDULED

        await tx.raceHeat.upsert({
          where: { id: heatId },
          update: {
            assigned_referee_id: refId,
            status: heatStatus,
            is_curated: stage === 'FINAL' || stage === 'PROVISIONAL',
            scheduled_at: scheduledAt,
            started_at: heatStatus !== HeatStatus.SCHEDULED ? scheduledAt : null,
            finished_at: heatStatus === HeatStatus.FINISHED ? new Date(scheduledAt.getTime() + 600 * 1000) : null,
          },
          create: {
            id: heatId,
            category_id: catEntry.id,
            heat_number: h,
            assigned_referee_id: refId,
            status: heatStatus,
            is_curated: stage === 'FINAL' || stage === 'PROVISIONAL',
            scheduled_at: scheduledAt,
            started_at: heatStatus !== HeatStatus.SCHEDULED ? scheduledAt : null,
            finished_at: heatStatus === HeatStatus.FINISHED ? new Date(scheduledAt.getTime() + 600 * 1000) : null,
          },
        })

        // Hapus hasil lama di heat ini yang tidak lagi termasuk dalam slice saat ini
        // (mencegah duplikasi lane saat komposisi peserta berubah antar run)
        await tx.raceResult.deleteMany({
          where: {
            heat_id: heatId,
            registration_id: { notIn: slice.map((r) => r.id) },
          },
        })

        // Compute realistic finish times for FINISHED heats
        const baseline = getBaselineCentiseconds(catEntry.spec.distance_meters, catEntry.spec.stroke)
        const resultRows = heatAssignments.map((assign, idxInHeat) => {
          const reg = assign.registration
          const lane = assign.lane
          const isFinished = heatStatus === HeatStatus.FINISHED

          const isDq = isFinished && idxInHeat === slice.length - 1 && slice.length >= 6 && h === 1
          const isDns = isFinished && !isDq && idxInHeat === slice.length - 2 && slice.length >= 7 && stage === 'FINAL'
          const isSparing = isFinished && !isDq && !isDns && idxInHeat === 3 && h === 1 && stage === 'FINAL'

          const finishCs = baseline + Math.round(idxInHeat * 65 + rng() * 45)
          const finishTime = isFinished && !isDns ? formatSwimTime(finishCs) : null
          const originalTime =
            isFinished && !isDns && idxInHeat === 0 && stage === 'FINAL'
              ? formatSwimTime(finishCs + 12)
              : finishTime

          return {
            reg,
            lane,
            finishTime,
            originalTime,
            finishCs,
            isDq,
            isDns,
            isSparing,
          }
        })

        // Rank valid swimmers within heat
        const rankable = resultRows
          .filter((r) => r.finishTime && !r.isDq && !r.isDns)
          .sort((a, b) => a.finishCs - b.finishCs)

        for (const r of resultRows) {
          const pos = r.finishTime && !r.isDq && !r.isDns ? rankable.indexOf(r) + 1 : null
          const resId = deterministicUuid(`result:${heatId}:${r.reg.id}`)
          await tx.raceResult.upsert({
            where: { id: resId },
            update: {
              lane_number: r.lane,
              finish_position: pos,
              finish_time: r.finishTime,
              original_time: r.originalTime,
              is_disqualified: r.isDq,
              is_sparing: r.isSparing,
              is_dns: r.isDns,
              disqualification_reason: r.isDq ? 'False start sebelum aba-aba wasit' : null,
              recorded_by: heatStatus === HeatStatus.FINISHED ? refId : null,
            },
            create: {
              id: resId,
              heat_id: heatId,
              registration_id: r.reg.id,
              lane_number: r.lane,
              finish_position: pos,
              finish_time: r.finishTime,
              original_time: r.originalTime,
              is_disqualified: r.isDq,
              is_sparing: r.isSparing,
              is_dns: r.isDns,
              disqualification_reason: r.isDq ? 'False start sebelum aba-aba wasit' : null,
              recorded_by: heatStatus === HeatStatus.FINISHED ? refId : null,
              recorded_at: scheduledAt,
            },
          })
        }

        if (heatStatus === HeatStatus.FINISHED) {
          refereeLogPayloads.push({
            id: deterministicUuid(`reflog:${heatId}`),
            refereeId: refId,
            text: `Menyimpan & menyelesaikan hasil Heat ${h} - ${catEntry.spec.name}`,
            createdAt: new Date(scheduledAt.getTime() + 600 * 1000),
          })
        }
      }

      // EventBook PROGRAM_BOOK (always curated & visible for these categories)
      const progBookId = deterministicUuid(`book:PROGRAM:${catKey}`)
      await tx.eventBook.upsert({
        where: { id: progBookId },
        update: {
          is_visible_to_manager: true,
          is_curated: true,
          is_final: stage === 'FINAL',
          curated_by: admin1Id,
          curated_at: daysFromNow(-2, 14, 0),
        },
        create: {
          id: progBookId,
          type: BookType.PROGRAM_BOOK,
          category_id: catEntry.id,
          is_visible_to_manager: true,
          is_curated: true,
          is_final: stage === 'FINAL',
          curated_by: admin1Id,
          curated_at: daysFromNow(-2, 14, 0),
        },
      })

      if (stage === 'FINAL' || stage === 'PROVISIONAL') {
        const resBookId = deterministicUuid(`book:RESULT:${catKey}`)
        const resultCuratedAt =
          stage === 'PROVISIONAL'
            ? new Date(Date.now() - 10 * 60 * 1000)
            : daysFromNow(-1, 17, 0)
        await tx.eventBook.upsert({
          where: { id: resBookId },
          update: {
            is_visible_to_manager: true,
            is_curated: true,
            is_final: stage === 'FINAL',
            curated_by: admin1Id,
            curated_at: resultCuratedAt,
          },
          create: {
            id: resBookId,
            type: BookType.RESULT_BOOK,
            category_id: catEntry.id,
            is_visible_to_manager: true,
            is_curated: true,
            is_final: stage === 'FINAL',
            curated_by: admin1Id,
            curated_at: resultCuratedAt,
          },
        })

        await tx.swimmingCategory.update({
          where: { id: catEntry.id },
          data: { result_visible: true },
        })
      }
    }

    for (const k of finishedFinalKeys) await processCategoryStage(k, 'FINAL')
    for (const k of finishedProvisionalKeys) await processCategoryStage(k, 'PROVISIONAL')
    for (const k of ongoingOrScheduledKeys) await processCategoryStage(k, 'LIVE')

    for (const log of refereeLogPayloads) {
      await tx.refereeLog.upsert({
        where: { id: log.id },
        update: { action_text: log.text },
        create: {
          id: log.id,
          referee_id: log.refereeId,
          action_text: log.text,
          created_at: log.createdAt,
        },
      })
    }
  }, { timeout: 30000 })

  // 7. Notifications (for managers and referees)
  await prisma.$transaction(async (tx) => {
    for (let i = 0; i < INSTITUTIONS.length; i++) {
      const inst = INSTITUTIONS[i]
      const mgrId = deterministicUuid(`user:manager:${inst.key}`)

      const notifs = [
        {
          key: `notif:welcome:${inst.key}`,
          title: 'Selamat Datang di GSC 2026',
          message: `Akun manajer kontingen ${inst.institution} telah aktif. Silakan lengkapi data atlet dan dokumen pendukung.`,
          type: NotifType.INFO,
          isRead: true,
          sentAt: daysFromNow(-14, 9, 0),
        },
        {
          key: `notif:verif:${inst.key}`,
          title: 'Verifikasi Berkas Atlet',
          message: `Sebagian besar berkas atlet ${inst.institution} telah diverifikasi oleh tim admin.`,
          type: NotifType.SUCCESS,
          isRead: i % 2 === 0,
          sentAt: daysFromNow(-5, 11, 30),
        },
        {
          key: `notif:book:${inst.key}`,
          title: 'Buku Acara Resmi Tersedia',
          message: 'Buku Acara & jadwal seri perlombaan GSC 2026 sudah dapat dilihat dan diunduh pada menu Buku Acara.',
          type: NotifType.WARNING,
          isRead: false,
          sentAt: daysFromNow(-1, 15, 0),
        },
      ]

      for (const n of notifs) {
        const id = deterministicUuid(n.key)
        await tx.notification.upsert({
          where: { id },
          update: { title: n.title, message: n.message, type: n.type },
          create: {
            id,
            recipient_id: mgrId,
            sender_id: admin1Id,
            title: n.title,
            message: n.message,
            type: n.type,
            is_read: n.isRead,
            sent_at: n.sentAt,
          },
        })
      }
    }

    for (const refId of activeRefereeIds) {
      const id = deterministicUuid(`notif:ref:${refId}`)
      await tx.notification.upsert({
        where: { id },
        update: {},
        create: {
          id,
          recipient_id: refId,
          sender_id: admin1Id,
          title: 'Penugasan Seri Perlombaan',
          message: 'Anda telah ditugaskan pada beberapa seri perlombaan. Silakan periksa halaman Input Data Wasit.',
          type: NotifType.INFO,
          is_read: false,
          sent_at: daysFromNow(-1, 7, 30),
        },
      })
    }
  }, { timeout: 30000 })

  // Summary counts
  const counts = await Promise.all([
    prisma.eventConfig.count(),
    prisma.user.count(),
    prisma.swimmingCategory.count(),
    prisma.athlete.count(),
    prisma.athleteDocument.count(),
    prisma.registration.count(),
    prisma.payment.count(),
    prisma.raceHeat.count(),
    prisma.raceResult.count(),
    prisma.eventBook.count(),
    prisma.refereeLog.count(),
    prisma.notification.count(),
  ])

  console.log('\n✅ Seeding selesai! Ringkasan jumlah record di database:')
  console.log(`   - EventConfig      : ${counts[0]}`)
  console.log(`   - User             : ${counts[1]}`)
  console.log(`   - SwimmingCategory : ${counts[2]}`)
  console.log(`   - Athlete          : ${counts[3]}`)
  console.log(`   - AthleteDocument  : ${counts[4]}`)
  console.log(`   - Registration     : ${counts[5]}`)
  console.log(`   - Payment          : ${counts[6]}`)
  console.log(`   - RaceHeat         : ${counts[7]}`)
  console.log(`   - RaceResult       : ${counts[8]}`)
  console.log(`   - EventBook        : ${counts[9]}`)
  console.log(`   - RefereeLog       : ${counts[10]}`)
  console.log(`   - Notification     : ${counts[11]}`)
}

main()
  .catch((e) => {
    console.error('❌ Terjadi error saat seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })
