const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const count = await prisma.swimmingCategory.count();
  console.log('Total categories in local DB:', count);
  const cats = await prisma.swimmingCategory.findMany();
  console.log('TRUNCATE "SwimmingCategory" CASCADE;');
  cats.forEach(c => {
    const f = (val) => val === null ? 'NULL' : typeof val === 'string' ? "'" + val.replace(/'/g, "''") + "'" : typeof val === 'boolean' ? val.toString() : val instanceof Date ? "'" + val.toISOString() + "'" : val;
    console.log(`INSERT INTO "SwimmingCategory" (id, name, stroke, distance_meters, gender, education_level, registration_fee, max_participants, result_visible, created_at) VALUES (${f(c.id)}, ${f(c.name)}, ${f(c.stroke)}, ${f(c.distance_meters)}, ${f(c.gender)}, ${f(c.education_level)}, ${f(c.registration_fee)}, ${f(c.max_participants)}, ${f(c.result_visible)}, ${f(c.created_at)});`);
  });
}
main().finally(() => prisma.$disconnect());
