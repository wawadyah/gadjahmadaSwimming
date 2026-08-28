const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  const regs = await prisma.registration.findMany({ select: { seed_time: true }, take: 10 });
  console.log(regs);
}
run().catch(console.error).finally(() => prisma.$disconnect());
