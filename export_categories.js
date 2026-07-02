const { Client } = require('pg');
const fs = require('fs');

async function main() {
  const client = new Client('postgresql://postgres:postgres123@localhost:5432/gsc?schema=public');
  await client.connect();

  try {
    const res = await client.query('SELECT * FROM "SwimmingCategory"');
    const categories = res.rows;

    if (categories.length === 0) {
      console.log("Tidak ada data di tabel SwimmingCategory lokal.");
      return;
    }

    let sql = 'INSERT INTO "SwimmingCategory" (id, name, stroke, distance_meters, gender, registration_fee, max_participants, result_visible, created_at)\nVALUES \n';

    const values = categories.map(cat => {
      const safeName = cat.name.replace(/'/g, "''");
      const maxP = cat.max_participants === null ? 'NULL' : cat.max_participants;
      const createdAt = cat.created_at.toISOString();
      return `  ('${cat.id}', '${safeName}', '${cat.stroke}', ${cat.distance_meters}, '${cat.gender}', ${cat.registration_fee}, ${maxP}, ${cat.result_visible}, '${createdAt}')`;
    });

    sql += values.join(',\n') + ';\n';

    fs.writeFileSync('seed_categories.sql', sql);
    console.log("Berhasil mengekstrak " + categories.length + " data lomba ke file seed_categories.sql!");
  } finally {
    await client.end();
  }
}

main().catch(console.error);
