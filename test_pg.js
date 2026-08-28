const { Client } = require('pg');
const client = new Client({ connectionString: 'postgresql://gsc_admin:rahasia123@72.62.245.146:5432/gsc_database?schema=public' });
async function run() {
  await client.connect();
  await client.query(`UPDATE "Athlete" SET institution = 'SMA NEGERI 1 GAMPING' WHERE full_name ILIKE '%nathaniel%'`);
  const res = await client.query(`SELECT id, full_name, institution, gender, age FROM "Athlete" WHERE full_name ILIKE '%nathaniel%' OR full_name ILIKE '%septian%'`);
  console.log(res.rows);
  await client.end();
}
run().catch(console.error);
