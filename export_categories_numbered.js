const { Client } = require('pg');
const fs = require('fs');

async function main() {
  const client = new Client('postgresql://postgres:postgres123@localhost:5432/gsc?schema=public');
  await client.connect();

  try {
    const res = await client.query('SELECT * FROM "SwimmingCategory" ORDER BY created_at ASC');
    const categories = res.rows;

    if (categories.length === 0) {
      console.log("Tidak ada data di tabel SwimmingCategory lokal.");
      return;
    }

    let sql = 'INSERT INTO "SwimmingCategory" (id, name, stroke, distance_meters, gender, registration_fee, max_participants, result_visible, created_at)\nVALUES \n';

    const values = categories.map((cat, index) => {
      // Pilihan 1: Tambahkan nomor lomba di depan nama
      let baseName = cat.name.replace(/'/g, "''");
      const nomorLomba = index + 1;
      const newName = `Lomba ${nomorLomba} - ${baseName}`;

      const maxP = cat.max_participants === null ? 'NULL' : cat.max_participants;
      const createdAt = cat.created_at.toISOString();
      return `  ('${cat.id}', '${newName}', '${cat.stroke}', ${cat.distance_meters}, '${cat.gender}', ${cat.registration_fee}, ${maxP}, ${cat.result_visible}, '${createdAt}')`;
    });

    sql += values.join(',\n') + ';\n';

    fs.writeFileSync('seed_categories_numbered.sql', sql);
    console.log("Berhasil mengekstrak " + categories.length + " data lomba dengan penomoran ke file seed_categories_numbered.sql!");
  } finally {
    await client.end();
  }
}

main().catch(console.error);
