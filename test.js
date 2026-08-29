require('dotenv').config();
const { Client } = require('pg');
const client = new Client({ connectionString: process.env.DATABASE_URL });
client.connect();
client.query("SELECT full_name, institution, institution_type FROM \"Athlete\" LIMIT 20", (err, res) => {
  if (err) throw err;
  console.table(res.rows);
  client.end();
});
