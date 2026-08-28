const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  const athlete = await prisma.athlete.findMany({
    where: { full_name: { contains: 'Nathaniel', mode: 'insensitive' } }
  });
  console.log(athlete);
}
run().catch(console.error).finally(() => prisma.$disconnect());
