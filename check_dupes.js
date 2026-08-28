const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const athletes = await prisma.athlete.findMany();
  const names = athletes.map(a => a.full_name);
  const duplicates = names.filter((item, index) => names.indexOf(item) !== index);
  console.log('Duplicates:', [...new Set(duplicates)]);
}

check().catch(console.error).finally(() => prisma.$disconnect());

