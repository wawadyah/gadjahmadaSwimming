const { Client } = require('pg');
const client = new Client({ connectionString: 'postgresql://gsc_admin:rahasia123@72.62.245.146:5432/gsc_database?schema=public' });
async function run() {
  await client.connect();
  const targetDate = new Date('2026-08-28T23:59:59+07:00');
  await client.query('UPDATE "event_config" SET registration_close = $1', [targetDate]);
  console.log("Updated to:", targetDate);
  await client.end();
}
run().catch(console.error);
