const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  console.log('Deleting Payments...')
  await prisma.payment.deleteMany({})
  
  console.log('Deleting RaceResults...')
  await prisma.raceResult.deleteMany({})

  console.log('Deleting Registrations...')
  await prisma.registration.deleteMany({})

  console.log('Deleting AthleteDocuments...')
  await prisma.athleteDocument.deleteMany({})

  console.log('Deleting Athletes...')
  await prisma.athlete.deleteMany({})

  console.log('Successfully wiped all manager/athlete data!')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
