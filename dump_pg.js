const { Pool } = require('pg');
const pool = new Pool({
  connectionString: 'postgresql://postgres:postgres123@localhost:5432/gsc?schema=public'
});

async function main() {
  const res = await pool.query('SELECT * FROM "SwimmingCategory";');
  const cats = res.rows;
  console.log('Total in DB:', cats.length);
  console.log('TRUNCATE "SwimmingCategory" CASCADE;');
  cats.forEach(c => {
    const f = (val) => val === null ? 'NULL' : typeof val === 'string' ? "'" + val.replace(/'/g, "''") + "'" : typeof val === 'boolean' ? val.toString() : val instanceof Date ? "'" + val.toISOString() + "'" : val;
    console.log(`INSERT INTO "SwimmingCategory" (id, name, stroke, distance_meters, gender, education_level, registration_fee, max_participants, result_visible, created_at) VALUES (${f(c.id)}, ${f(c.name)}, ${f(c.stroke)}, ${f(c.distance_meters)}, ${f(c.gender)}, ${f(c.education_level)}, ${f(c.registration_fee)}, ${f(c.max_participants)}, ${f(c.result_visible)}, ${f(c.created_at)});`);
  });
}
main().finally(() => pool.end());
