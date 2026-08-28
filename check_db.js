const { Client } = require('pg');
const client = new Client({ connectionString: 'postgresql://gsc_admin:rahasia123@72.62.245.146:5432/gsc_database?schema=public' });
async function run() {
  await client.connect();
  const res = await client.query(`
    SELECT a.full_name, a.gender, a.institution
    FROM "Registration" r
    JOIN "Athlete" a ON r.athlete_id = a.id
    JOIN "SwimmingCategory" c ON r.category_id = c.id
    WHERE c.name = '4x50m Gaya Ganti Estafet Mix (PERGURUAN TINGGI)'
      AND a.institution ILIKE '%gadjah mada%'
  `);
  console.table(res.rows);
  await client.end();
}
run().catch(console.error);
