import { Role, Gender, AthleteStatus, DocStatus, PaymentStatus, RegistrationStatus, DocType, EducationLevel } from '../prisma/generated/index.js'
import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma'

async function main() {
  console.log('Start seeding mock data...')
  
  // 1. Create or ensure we have an Admin
  let admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } })
  if (!admin) {
    admin = await prisma.user.create({
      data: {
        name: 'Mock Admin',
        email: 'admin_mock@example.com',
        password_hash: await bcrypt.hash('password123', 10),
        role: 'ADMIN',
      }
    })
  }

  // 2. Create Categories if not exists
  const categories = [
    { name: 'Gaya Bebas 50m Putra', stroke: 'Gaya Bebas', distance_meters: 50, gender: Gender.MALE, registration_fee: 100000, result_visible: false, education_level: EducationLevel.SMA },
    { name: 'Gaya Bebas 100m Putra', stroke: 'Gaya Bebas', distance_meters: 100, gender: Gender.MALE, registration_fee: 100000, result_visible: false, education_level: EducationLevel.SMA },
    { name: 'Gaya Dada 50m Putra', stroke: 'Gaya Dada', distance_meters: 50, gender: Gender.MALE, registration_fee: 100000, result_visible: false, education_level: EducationLevel.SMA },
  ]
  
  const createdCategories = []
  for (const c of categories) {
    let cat = await prisma.swimmingCategory.findFirst({ where: { name: c.name } })
    if (!cat) {
      cat = await prisma.swimmingCategory.create({ data: c })
    }
    createdCategories.push(cat)
  }

  // 3. Create 3 Managers
  const managers = []
  for (let i = 1; i <= 3; i++) {
    const email = `manager_mock_${i}@example.com`
    let m = await prisma.user.findFirst({ where: { email } })
    if (!m) {
      m = await prisma.user.create({
        data: {
          name: `Manajer Klub ${i}`,
          email,
          password_hash: await bcrypt.hash('password123', 10),
          role: 'MANAGER',
          phone: `08123456789${i}`,
          is_active: true
        }
      })
    }
    managers.push(m)
  }

  // 4. Create 30 Athletes (10 for each manager, 15 SMA, 15 Universitas)
  console.log('Creating 30 athletes...')
  for (let i = 1; i <= 30; i++) {
    const manager = managers[(i - 1) % 3]
    const isSma = i <= 15
    const instType = isSma ? 'SMA' : 'Perguruan Tinggi'
    const instName = isSma ? `SMA Negeri ${i} Kota` : `Universitas ${i} Nasional`
    
    // Check if athlete exists
    const studentId = `STD-MOCK-${i}`
    let athlete = await prisma.athlete.findFirst({ where: { student_id: studentId } })
    
    if (!athlete) {
      athlete = await prisma.athlete.create({
        data: {
          manager_id: manager.id,
          full_name: `Atlet Mock ${i}`,
          gender: Gender.MALE,
          age: isSma ? 16 : 20,
          student_id: studentId,
          institution: instName,
          institution_type: instType,
          institution_address: 'Jl. Mock No. 123',
          city: 'Kota Mock',
          province: 'Provinsi Mock',
          postal_code: '12345',
          status: 'VERIFIED',
          verified_by: admin.id,
          verified_at: new Date()
        }
      })
      
      // Create Document
      await prisma.athleteDocument.create({
        data: {
          athlete_id: athlete.id,
          doc_type: 'IDENTITY_CARD',
          file_path: '/mock/ktp.jpg',
          file_name: 'ktp.jpg',
          status: 'VERIFIED',
          verified_by: admin.id,
          verified_at: new Date()
        }
      })
    }

    // 5. Register athlete to a category
    const category = createdCategories[(i - 1) % createdCategories.length]
    let reg = await prisma.registration.findFirst({
      where: { athlete_id: athlete.id, category_id: category.id }
    })
    
    if (!reg) {
      reg = await prisma.registration.create({
        data: {
          athlete_id: athlete.id,
          category_id: category.id,
          manager_id: manager.id,
          status: 'APPROVED',
          fee_amount: category.registration_fee,
          seed_time: `00:0${Math.floor(Math.random() * 5) + 1}:1${i}:00`, // random seed time
        }
      })
      
      // Create Payment
      await prisma.payment.create({
        data: {
          registration_id: reg.id,
          manager_id: manager.id,
          amount: category.registration_fee,
          screenshot_path: '/mock/payment.jpg',
          status: 'SUCCESS',
          verified_by: admin.id,
          verified_at: new Date()
        }
      })
    }
  }

  console.log('Seeding completed successfully!')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
