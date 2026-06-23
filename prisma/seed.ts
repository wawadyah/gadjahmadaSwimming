import { PrismaClient, Role, Gender, AthleteStatus, DocStatus, RegistrationStatus, PaymentStatus, HeatStatus, NotifType, BookType, DocType } from "./generated"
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
  const superAdmin = await prisma.user.create({
    data: {
      id: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d',
      name: 'Super Admin PRSI',
      username: 'superadmin_prsi',
      email: 'superadmin@prsi.org',
      password_hash: '$2b$10$xyzPermanentHashedPasswordExample',
      role: Role.SUPER_ADMIN,
      institution: 'Pengurus Besar PRSI',
    },
  })

  // Admin
  const admin = await prisma.user.create({
    data: {
      id: 'b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e',
      name: 'Farrel Raditya',
      username: 'farrel_admin',
      email: 'farrel.admin@prsi.org',
      password_hash: '$2b$10$xyzPermanentHashedPasswordExample',
      role: Role.ADMIN,
      institution: 'Panitia Pelaksana Kualifikasi',
      created_by: superAdmin.id,
    },
  })

  // Manager
  const manager = await prisma.user.create({
    data: {
      id: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
      name: 'Budi Santoso',
      username: 'budi_manager',
      email: 'budi.manager@ugm.ac.id',
      password_hash: '$2b$10$xyzPermanentHashedPasswordExample',
      role: Role.MANAGER,
      institution: 'Universitas Gadjah Mada',
      created_by: admin.id,
    },
  })

  // Wasit
  const referee = await prisma.user.create({
    data: {
      id: 'd4e5f6a7-b8c9-0d1e-2f3a-4b5c6d7e8f9a',
      name: 'Joko Anwar',
      username: 'joko_referee',
      email: 'joko.referee@aquatic.org',
      password_hash: '$2b$10$xyzPermanentHashedPasswordExample',
      role: Role.REFEREE,
      institution: 'Dewan Wasit Akuatik Nasional',
      created_by: admin.id,
    },
  })

  // data seed: swimming category
  const kategoriGayaBebas = await prisma.swimmingCategory.create({
    data: {
      id: 'e5f6a7b8-c9d0-1e2f-3a4b-5c6d7e8f9a0b',
      name: '50m Gaya Bebas Universitas',
      stroke: 'Gaya Bebas',
      distance_meters: 50,
      gender: Gender.MALE,
      registration_fee: 200000.00,
      max_participants: 24,
      result_visible: true,
    },
  })

  const kategoriGayaDada = await prisma.swimmingCategory.create({
    data: {
      id: 'f6a7b8c9-d0e1-2f3a-4b5c-6d7e8f9a0b1c',
      name: '100m Gaya Dada Universitas',
      stroke: 'Gaya Dada',
      distance_meters: 100,
      gender: Gender.MALE,
      registration_fee: 250000.00,
      max_participants: 16,
      result_visible: false,
    },
  })

  // 3. DATA SEED: 
  const atlet1 = await prisma.athlete.create({
    data: {
      id: '1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d',
      manager_id: manager.id,
      full_name: 'Andi Wijaya',
      gender: Gender.MALE,
      birth_date: new Date('2004-05-14'),
      student_id: 'NIM-482931',
      status: AthleteStatus.VERIFIED,
      institution: 'Universitas Gadjah Mada',
      institution_type: 'SMA',
      institution_address: 'Jl. Cik Di Tiro No.1, Terban, Kec. Gondokusuman',
      city: 'Kota Yogyakarta',
      province: 'D.I. Yogyakarta',
      postal_code: '55223',
      verified_by: admin.id,
      verified_at: new Date(),
    },
  })

  const atlet2 = await prisma.athlete.create({
    data: {
      id: '2b3c4d5e-6f7a-8b9c-0d1e-2f3a4b5c6d7e',
      manager_id: manager.id,
      full_name: 'Rizki Billar',
      gender: Gender.MALE,
      birth_date: new Date('2005-08-22'),
      student_id: 'NIM-482975',
      institution: 'Universitas Gadjah Mada',
      institution_type: 'Universitas',
      institution_address: 'Jl. Cik Di Tiro No.1, Terban, Kec. Gondokusuman',
      city: 'Kota Yogyakarta',
      province: 'D.I. Yogyakarta',
      postal_code: '55223',
      status: AthleteStatus.PENDING,
    },
  })

  // 4. DATA SEED: ATHLETE DOCUMENT
  await prisma.athleteDocument.createMany({
    data: [
      {
        id: '9a1b2c3d-4e5f-6a7b-8c9d-0e1f2a3b4c5d',
        athlete_id: atlet1.id,
        doc_type: DocType.STUDENT_CARD,
        file_path: '/uploads/docs/ktm_andi_wijaya.pdf',
        file_name: 'KTM_Andi_Wijaya.pdf',
        status: DocStatus.VERIFIED,
        verified_by: admin.id,
        verified_at: new Date(),
      },
      {
        id: '8b2c3d4e-5f6a-7b8c-9d0e-1f2a3b4c5d6e',
        athlete_id: atlet1.id,
        doc_type: DocType.HEALTH_CERT,
        file_path: '/uploads/docs/sehat_andi_wijaya.pdf',
        file_name: 'Surat_Sehat_Andi.pdf',
        status: DocStatus.VERIFIED,
        verified_by: admin.id,
        verified_at: new Date(),
      },
      {
        id: '7c3d4e5f-6a7b-8c9d-0e1f-2a3b4c5d6e7f',
        athlete_id: atlet2.id,
        doc_type: DocType.STUDENT_CARD,
        file_path: '/uploads/docs/ktm_rizki_billar.pdf',
        file_name: 'KTM_Rizki_Billar.pdf',
        status: DocStatus.PENDING,
      }
    ]
  })
  
  // 5. DATA SEED: REGISTRATION
  const registrasi1 = await prisma.registration.create({
    data: {
      id: '3c4d5e6f-7a8b-9c0d-1e2f-3a4b5c6d7e8f',
      athlete_id: atlet1.id,
      category_id: kategoriGayaBebas.id,
      manager_id: manager.id,
      bib_number: 'BIB-101',
      status: RegistrationStatus.APPROVED,
      fee_amount: 200000.00,
    },
  })

  const registrasi2 = await prisma.registration.create({
    data: {
      id: '4d5e6f7a-8b9c-0d1e-2f3a-4b5c6d7e8f9a',
      athlete_id: atlet2.id,
      category_id: kategoriGayaBebas.id,
      manager_id: manager.id,
      bib_number: 'BIB-102',
      status: RegistrationStatus.PENDING,
      fee_amount: 200000.00,
    },
  })

  // 6. DATA SEED: PAYMENT (1 to 1 Relation with Registration)
  await prisma.payment.create({
    data: {
      id: '5e6f7a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b',
      registration_id: registrasi1.id,
      manager_id: manager.id,
      amount: 200000.00,
      screenshot_path: '/uploads/payments/proof_bib101.png',
      status: PaymentStatus.SUCCESS,
      verified_by: admin.id,
      verified_at: new Date(),
    },
  })

  // 7. DATA SEED: RACE HEAT
  const seriHeat1 = await prisma.raceHeat.create({
    data: {
      id: '6f7a8b9c-d0e1-2f3a-4b5c-6d7e8f9a0b1c',
      category_id: kategoriGayaBebas.id,
      heat_number: 1,
      assigned_referee_id: referee.id,
      status: HeatStatus.FINISHED,
      scheduled_at: new Date('2026-07-10T08:00:00Z'),
      started_at: new Date('2026-07-10T08:02:15Z'),
      finished_at: new Date('2026-07-10T08:05:30Z'),
    },
  })

  // 8. DATA SEED: RACE RESULT (Catatan Waktu oleh Wasit)
  await prisma.raceResult.create({
    data: {
      id: '7a8b9c0d-e1f2-3a4b-5c6d-7e8f9a0b1c2d',
      heat_id: seriHeat1.id,
      registration_id: registrasi1.id,
      lane_number: 4, // Lintasan Utama sesuai mockup Anda
      finish_position: 1,
      finish_time: '00:00:24.37', // Menggunakan standard String format
      is_disqualified: false,
      recorded_by: referee.id,
    },
  })

  // 9. DATA SEED: NOTIFICATION
  await prisma.notification.createMany({
    data: [
      {
        id: '8b9c0d1e-2f3a-4b5c-6d7e-8f9a0b1c2d3e',
        recipient_id: manager.id,
        sender_id: admin.id,
        title: 'Pembayaran Diverifikasi',
        message: 'Pembayaran untuk Atlet Andi Wijaya (#BIB-101) telah berhasil disetujui.',
        type: NotifType.SUCCESS,
        related_entity_id: registrasi1.id,
        is_read: false,
      },
      {
        id: '9c0d1e2f-3a4b-5c6d-7e8f-9a0b1c2d3e4f',
        recipient_id: admin.id,
        sender_id: superAdmin.id,
        title: 'Pemeliharaan Sistem',
        message: 'Sistem akan mengalami pemeliharaan rutin pada pukul 23:00 WIB.',
        type: NotifType.WARNING,
        is_read: true,
      }
    ]
  })

  await prisma.eventBook.create({
    data: {
      id: '0d1e2f3a-4b5c-6d7e-8f9a-0b1c2d3e4f5a',
      type: BookType.PROGRAM_BOOK,
      category_id: kategoriGayaBebas.id,
      is_visible_to_manager: true,
      is_curated: true,
      exported_pdf_path: '/exports/buku_acara_gaya_bebas_50m.pdf',
      curated_by: admin.id,
      curated_at: new Date(),
    },
  })

  console.log('Seed berhasil ditambahkan untuk semua role!')
}

main().catch(console.error).finally(() => prisma.$disconnect())