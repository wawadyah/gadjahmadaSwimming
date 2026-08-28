const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const categories = await prisma.swimmingCategory.findMany({
    where: { name: '4x50m Gaya Ganti Estafet Mix (PERGURUAN TINGGI)' },
    include: {
      registrations: {
        where: { status: 'APPROVED' },
        orderBy: { registered_at: 'asc' },
        select: {
          id: true,
          seed_time: true,
          athlete: { select: { full_name: true, institution: true } }
        }
      }
    }
  });

  const cat = categories[0];
  const regs = cat.registrations.filter(r => r.athlete.institution.toLowerCase().includes('gadjah mada'));
  for (let i = 0; i < regs.length; i += 4) {
    const team = regs.slice(i, i + 4);
    console.log(`Team ${i/4 + 1}:`);
    team.forEach(m => console.log(`  - ${m.athlete.full_name} (${m.seed_time})`));
  }
}

run().catch(console.error).finally(() => prisma.$disconnect());
