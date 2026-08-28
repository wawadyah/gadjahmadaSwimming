const { Client } = require('pg');
const client = new Client({ connectionString: 'postgresql://gsc_admin:rahasia123@72.62.245.146:5432/gsc_database?schema=public' });
async function run() {
  await client.connect();
  const res = await client.query(`
    SELECT a.full_name, r.seed_time, r.registered_at
    FROM "Registration" r
    JOIN "Athlete" a ON r.athlete_id = a.id
    JOIN "SwimmingCategory" c ON r.category_id = c.id
    WHERE c.name = '4x50m Gaya Ganti Estafet Mix (PERGURUAN TINGGI)'
      AND a.institution ILIKE '%gadjah mada%'
    ORDER BY r.registered_at ASC
  `);
  console.table(res.rows);
  const regs = res.rows;
  for (let i = 0; i < regs.length; i += 4) {
    const team = regs.slice(i, i + 4);
    console.log(`Team ${i/4 + 1}:`);
    team.forEach(m => console.log(`  - ${m.full_name} (${m.seed_time})`));
  }
  await client.end();
}
run().catch(console.error);
