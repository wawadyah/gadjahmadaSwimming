const { Client } = require('pg');
const client = new Client({ connectionString: 'postgresql://gsc_admin:rahasia123@72.62.245.146:5432/gsc_database?schema=public' });
async function run() {
  await client.connect();
  const res = await client.query(`SELECT id, full_name, institution, age FROM "Athlete" WHERE full_name ILIKE '%septian nur syabana%'`);
  console.table(res.rows);
  await client.end();
}
run().catch(console.error);
