// prisma/seed.ts
import { 
  PrismaClient, 
  Role, 
  Gender, 
  AthleteStatus, 
  DocStatus, 
  RegistrationStatus, 
  PaymentStatus, 
  HeatStatus, 
  NotifType, 
  BookType, 
  DocType 
} from "./generated"
import bcrypt from 'bcryptjs'
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"
import 'dotenv/config'

const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  // 💡 1. PEMBERSIHAN DATA LAMA (Mencegah Data Saling Bertabrakan)
  console.log('🧹 Membersihkan database sebelum re-seed...')
  await prisma.notification.deleteMany({})
  await prisma.raceResult.deleteMany({})
  await prisma.raceHeat.deleteMany({})
  await prisma.eventBook.deleteMany({})
  await prisma.payment.deleteMany({})
  await prisma.registration.deleteMany({})
  await prisma.athleteDocument.deleteMany({})
  await prisma.athlete.deleteMany({})
  await prisma.swimmingCategory.deleteMany({})
  await prisma.user.deleteMany({})

  console.log('🌱 Menjalankan proses seeding data baru...')
  
  // Hash tunggal untuk efisiensi performa seed
  const defaultPasswordHash = await bcrypt.hash('password123', 10)

  // =================================================================
  // 2. DATA SEED: USERS (Superadmin, Admin, Manager, Referee)
  // =================================================================
  const superAdmin = await prisma.user.create({
    data: {
      id: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d',
      name: 'Super Admin PRSI',
      username: 'superadmin_prsi',
      email: 'superadmin@prsi.org',
      password_hash: defaultPasswordHash,
      role: Role.SUPER_ADMIN,
      institution: 'Pengurus Besar PRSI',
    },
  })

 

  const admin = await prisma.user.create({
    data: {
      id: 'b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e',
      name: 'Farrel Raditya',
      username: 'farrel_admin',
      email: 'farrel.admin@prsi.org',
      password_hash: defaultPasswordHash,
      role: Role.ADMIN,
      institution: 'Panitia Pelaksana Kualifikasi',
      created_by: superAdmin.id,
    },
  })

  const manager = await prisma.user.create({
    data: {
      id: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
      name: 'Budi Santoso',
      username: 'budi_manager',
      email: 'budi.manager@ugm.ac.id',
      password_hash: defaultPasswordHash,
      role: Role.MANAGER,
      institution: 'Universitas Gadjah Mada',
      created_by: admin.id,
    },
  })

  const referee = await prisma.user.create({
    data: {
      id: 'd4e5f6a7-b8c9-0d1e-2f3a-4b5c6d7e8f9a',
      name: 'Joko Anwar',
      username: 'joko_referee',
      email: 'joko.referee@aquatic.org',
      password_hash: defaultPasswordHash,
      role: Role.REFEREE,
      institution: 'Dewan Wasit Akuatik Nasional',
      created_by: admin.id,
    },
  })

  // =================================================================
  // 3. DATA SEED: SWIMMING CATEGORY
  // =================================================================
    console.log('🏊 Menambahkan master data nomor lomba renang...');

  // Memanfaatkan modul internal Node.js untuk membuat UUID yang valid
  const crypto = require('crypto');

  // const daftarGayaIndividu = [
  //   { stroke: 'Gaya Bebas', distances: [50, 100, 200] },
  //   { stroke: 'Gaya Kupu-Kupu', distances: [50, 100] },
  //   { stroke: 'Gaya Punggung', distances: [50, 100, 200] },
  //   { stroke: 'Gaya Dada', distances: [50, 100, 200] },
  //   { stroke: 'Gaya Ganti Perorangan', distances: [205] },
  // ];

  // const daftarEstafet = [
  //   { stroke: '4 x 50 M Gaya Bebas Estafet', distance_meters: 200 },
  //   { stroke: '4 x 50 M Gaya Ganti Estafet', distance_meters: 200 },
  // ];

  // const kelompokTingkatan = ['SMA', 'PERGURUAN TINGGI'];
  // const jenisKelaminIndividu = [Gender.MALE, Gender.FEMALE];

  // // 💡 Loop 1: Nomor Lomba INDIVIDU
  // for (const item of daftarGayaIndividu) {
  //   for (const dist of item.distances) {
  //     const jarakTeks = dist === 205 ? 200 : dist;

  //     for (const tingkat of kelompokTingkatan) {
  //       for (const genderEnum of jenisKelaminIndividu) {
  //         const genderTeks = genderEnum === Gender.MALE ? 'Putra' : 'Putri';
  //         const hargaPendaftaran = tingkat === 'SMA' ? 100000.00 : 125000.00;

  //         await prisma.swimmingCategory.create({
  //           data: {
  //             id: crypto.randomUUID(), // 💡 PERBAIKAN: Menjamin format UUID v4 asli & valid secara native
  //             name: `${item.stroke} ${jarakTeks}m ${genderTeks} (${tingkat})`,
  //             stroke: item.stroke,
  //             distance_meters: jarakTeks,
  //             gender: genderEnum,
  //             registration_fee: hargaPendaftaran,
  //             max_participants: 24,
  //             result_visible: true,
  //           }
  //         });
  //       }
  //     }
  //   }
  // }

  // // 💡 Loop 2: Nomor Lomba ESTAFET
  // for (const item of daftarEstafet) {
  //   for (const tingkat of kelompokTingkatan) {
      
  //     await prisma.swimmingCategory.create({
  //       data: {
  //         id: crypto.randomUUID(), // 💡 PERBAIKAN: Menjamin format UUID v4 asli & valid secara native
  //         name: `${item.stroke} Mix (${tingkat})`,
  //         stroke: item.stroke,
  //         distance_meters: item.distance_meters,
  //         gender: Gender.MALE, 
  //         registration_fee: 250000.00,
  //         max_participants: 12,
  //         result_visible: true,
  //       }
  //     });
  //   }
  // }

  // console.log('✅ Berhasil membuat seluruh variasi nomor lomba dengan UUID valid.');


  // // =================================================================
  // // 4. DATA SEED: ATHLETES (Perbaikan Baris 127 & Penambahan Kasus)
  // // =================================================================
  // const atlet1 = await prisma.athlete.create({
  //   data: {
  //     id: '1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d',
  //     manager_id: manager.id,
  //     full_name: 'Andi Wijaya',
  //     gender: Gender.MALE,
  //     birth_date: new Date('2004-05-14'),
  //     student_id: 'NIM-482931',
  //     status: AthleteStatus.VERIFIED,
  //     institution_address: 'Bulaksumur',
  //     institution: "SMA",
  //     city: 'Sleman',
  //     province: 'Yogyakarta',
  //     postal_code: '55281',
  //     verified_by: admin.id,
  //     verified_at: new Date(),
  //   },
  // })

  // const atlet2 = await prisma.athlete.create({
  //   data: {
  //     id: '2b3c4d5e-6f7a-8b9c-0d1e-2f3a4b5c6d7e',
  //     manager_id: manager.id,
  //     full_name: 'Rizki Billar',
  //     gender: Gender.MALE,
  //     birth_date: new Date('2005-08-22'),
  //     student_id: 'NIM-482975',
  //     status: AthleteStatus.PENDING,
  //     institution: "SMA",
  //     institution_address: 'Bulaksumur',
  //     city: 'Sleman',
  //     province: 'Yogyakarta',
  //     postal_code: '55281',
  //   },
  // })

  // // 💡 KONDISI KHUSUS: Atlet VERIFIED tetapi BELUM memilih nomor pendaftaran
  // const atletBelumDaftar1 = await prisma.athlete.create({
  //   data: {
  //     id: '8c9d0e1f-2a3b-4c5d-6e7f-8a9b0c1d2e3f',
  //     manager_id: manager.id,
  //     full_name: 'Araya Eiswada',
  //     gender: Gender.FEMALE,
  //     birth_date: new Date('2008-04-12'),
  //     student_id: 'NISN-9981272',
  //     status: AthleteStatus.VERIFIED,
  //     institution: "SMA",
  //     institution_address: 'Mrican',
  //     city: 'Sleman',
  //     province: 'Yogyakarta',
  //     postal_code: '55281',
  //     verified_by: admin.id,
  //     verified_at: new Date(),
  //   },
  // })

  // const atletBelumDaftar2 = await prisma.athlete.create({
  //   data: {
  //     id: '9d0e1f2a-3b4c-5d6e-7f8a-9b0c1d2e3f4a',
  //     manager_id: manager.id,
  //     full_name: 'Andi Santoso',
  //     gender: Gender.MALE,
  //     birth_date: new Date('2007-09-18'),
  //     student_id: 'NISN-9981273',
  //     status: AthleteStatus.VERIFIED,
  //     institution: "SMA",
  //     institution_address: 'Kotabaru',
  //     city: 'Yogyakarta',
  //     province: 'Yogyakarta',
  //     postal_code: '55224',
  //     verified_by: admin.id,
  //     verified_at: new Date(),
  //   },
  // })

  // // =================================================================
  // // 5. DATA SEED: ATHLETE DOCUMENT (Pembenahan Baris 142)
  // // =================================================================
  // await prisma.athleteDocument.create({
  //   data: {
  //     id: '9a1b2c3d-4e5f-6a7b-8c9d-0e1f2a3b4c5d',
  //     athlete_id: atlet1.id,
  //     doc_type: DocType.STUDENT_CARD,
  //     file_path: '/uploads/docs/ktm_andi_wijaya.pdf',
  //     file_name: 'KTM_Andi_Wijaya.pdf',
  //     status: DocStatus.VERIFIED,
  //     verified_by: admin.id,
  //     verified_at: new Date(),
  //   }
  // })

  // await prisma.athleteDocument.create({
  //   data: {
  //     id: '8b2c3d4e-5f6a-7b8c-9d0e-1f2a3b4c5d6e',
  //     athlete_id: atlet1.id,
  //     doc_type: DocType.HEALTH_CERT,
  //     file_path: '/uploads/docs/sehat_andi_wijaya.pdf',
  //     file_name: 'Surat_Sehat_Andi.pdf',
  //     status: DocStatus.VERIFIED,
  //     verified_by: admin.id,
  //     verified_at: new Date(),
  //   }
  // })

  // await prisma.athleteDocument.create({
  //   data: {
  //     id: '7c3d4e5f-6a7b-8c9d-0e1f-2a3b4c5d6e7f',
  //     athlete_id: atlet2.id,
  //     doc_type: DocType.STUDENT_CARD,
  //     file_path: '/uploads/docs/ktm_rizki_billar.pdf',
  //     file_name: 'KTM_Rizki_Billar.pdf',
  //     status: DocStatus.PENDING,
  //   }
  // })

  // // =================================================================
  // // 6. DATA SEED: REGISTRATION (Biarkan Araya & Andi Santoso Kosong)
  // // =================================================================
  // const kategoriGayaBebas = await prisma.swimmingCategory.findFirst({
  //   where: {
  //     name: 'Gaya Bebas 50m Putra (SMA)' // Sesuaikan string nama dengan data loop seed sebelumnya
  //   }
  // });

  // if (!kategoriGayaBebas) {
  //   throw new Error("Kategori lomba 'Gaya Bebas 50m Putra (SMA)' tidak ditemukan di database!");
  // }

  
  // const registrasi1 = await prisma.registration.create({
  //   data: {
  //     id: '3c4d5e6f-7a8b-9c0d-1e2f-3a4b5c6d7e8f',
  //     athlete_id: atlet1.id,
  //     category_id: kategoriGayaBebas.id, // 💡 Sekarang .id sudah pasti aman dan valid!
  //     manager_id: manager.id,
  //     bib_number: 'BIB-101',
  //     status: RegistrationStatus.APPROVED,
  //     fee_amount: 100000.00, // Sesuaikan dengan ketentuan harga SMA (100k)
  //   },
  // });

  // const registrasi2 = await prisma.registration.create({
  //   data: {
  //     id: '4d5e6f7a-8b9c-0d1e-2f3a-4b5c6d7e8f9a',
  //     athlete_id: atlet2.id,
  //     category_id: kategoriGayaBebas.id,
  //     manager_id: manager.id,
  //     bib_number: 'BIB-102',
  //     status: RegistrationStatus.PENDING,
  //     fee_amount: 200000.00,
  //   },
  // })

  // // =================================================================
  // // 7. DATA SEED: PAYMENT (Relasi 1 to 1)
  // // =================================================================
  // await prisma.payment.create({
  //   data: {
  //     id: '5e6f7a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b',
  //     registration_id: registrasi1.id,
  //     manager_id: manager.id,
  //     amount: 200000.00,
  //     screenshot_path: '/uploads/payments/proof_bib101.png',
  //     status: PaymentStatus.SUCCESS,
  //     verified_by: admin.id,
  //     verified_at: new Date(),
  //   },
  // })

  // // =================================================================
  // // 8. DATA SEED: RACE HEAT
  // // =================================================================
  // const seriHeat1 = await prisma.raceHeat.create({
  //   data: {
  //     id: '6f7a8b9c-d0e1-2f3a-4b5c-6d7e8f9a0b1c',
  //     category_id: kategoriGayaBebas.id,
  //     heat_number: 1,
  //     assigned_referee_id: referee.id,
  //     status: HeatStatus.FINISHED,
  //     scheduled_at: new Date('2026-07-10T08:00:00Z'),
  //     started_at: new Date('2026-07-10T08:02:15Z'),
  //     finished_at: new Date('2026-07-10T08:05:30Z'),
  //   },
  // })

  // // =================================================================
  // // 9. DATA SEED: RACE RESULT (Catatan Waktu)
  // // =================================================================
  // await prisma.raceResult.create({
  //   data: {
  //     id: '7a8b9c0d-e1f2-3a4b-5c6d-7e8f9a0b1c2d',
  //     heat_id: seriHeat1.id,
  //     registration_id: registrasi1.id,
  //     lane_number: 4,
  //     finish_position: 1,
  //     finish_time: '00:00:24.37',
  //     is_disqualified: false,
  //     recorded_by: referee.id,
  //   },
  // })

  // // =================================================================
  // // 10. DATA SEED: NOTIFICATIONS
  // // =================================================================
  // await prisma.notification.createMany({
  //   data: [
  //     {
  //       id: '8b9c0d1e-2f3a-4b5c-6d7e-8f9a0b1c2d3e',
  //       recipient_id: manager.id,
  //       sender_id: admin.id,
  //       title: 'Pembayaran Diverifikasi',
  //       message: 'Pembayaran untuk Atlet Andi Wijaya (#BIB-101) telah berhasil disetujui.',
  //       type: NotifType.SUCCESS,
  //       related_entity_id: registrasi1.id,
  //       is_read: false,
  //     },
  //     {
  //       id: '9c0d1e2f-3a4b-5c6d-7e8f-9a0b1c2d3e4f',
  //       recipient_id: admin.id,
  //       sender_id: superAdmin.id,
  //       title: 'Pemeliharaan Sistem',
  //       message: 'Sistem akan mengalami pemeliharaan rutin pada pukul 23:00 WIB.',
  //       type: NotifType.WARNING,
  //       is_read: true,
  //     }
  //   ]
  // })

  // // =================================================================
  // // 11. DATA SEED: EVENT BOOK
  // // =================================================================
  // await prisma.eventBook.create({
  //   data: {
  //     id: '0d1e2f3a-4b5c-6d7e-8f9a-0b1c2d3e4f5a',
  //     type: BookType.PROGRAM_BOOK,
  //     category_id: kategoriGayaBebas.id,
  //     is_visible_to_manager: true,
  //     is_curated: true,
  //     exported_pdf_path: '/exports/buku_acara_gaya_bebas_50m.pdf',
  //     curated_by: admin.id,
  //     curated_at: new Date(),
  //   },
  // })

  console.log('✅ Seluruh data seed berhasil direfresh dan ditambahkan tanpa kendala!')
}

main()
  .catch(console.error)
  .finally(() => {
    prisma.$disconnect()
    pool.end() // 💡 Menjamin terminal langsung menutup session koneksi pg secara elegan
  })