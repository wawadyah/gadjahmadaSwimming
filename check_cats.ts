import { prisma } from './lib/prisma';

async function main() {
  const cats = await prisma.swimmingCategory.findMany({ select: { distance_meters: true, stroke: true, gender: true }});
  const unique = Array.from(new Set(cats.map(c => c.distance_meters + 'm ' + c.stroke + ' ' + c.gender)));
  console.log(unique);
}
main().finally(() => prisma.$disconnect());
