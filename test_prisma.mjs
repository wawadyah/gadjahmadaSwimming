import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function run() {
  const result = await prisma.athlete.findMany({ where: { full_name: { contains: 'Nathaniel', mode: 'insensitive' } } });
  console.log(result);
}
run();
