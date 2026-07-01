const bcrypt = require('bcryptjs');
const fs = require('fs');

async function generateSQL() {
  const saltRounds = 10;
  
  // Hash passwords
  const hashSuperadmin = await bcrypt.hash('superadmin123', saltRounds);
  const hashAdmin = await bcrypt.hash('admin123', saltRounds);
  const hashManager = await bcrypt.hash('manager123', saltRounds);
  const hashReferee = await bcrypt.hash('wasit123', saltRounds);

  const sql = `
-- Hapus data lama (Opsional, hapus jika tidak perlu)
-- DELETE FROM "User";

INSERT INTO "User" (id, name, username, email, password_hash, role, is_active, created_at, updated_at)
VALUES 
  (gen_random_uuid(), 'Super Admin', 'superadmin', 'superadmin@gsc.com', '${hashSuperadmin}', 'SUPERADMIN', true, NOW(), NOW()),
  (gen_random_uuid(), 'Admin Utama', 'admin', 'admin@gsc.com', '${hashAdmin}', 'ADMIN', true, NOW(), NOW()),
  (gen_random_uuid(), 'Manager Tim A', 'manager', 'manager@gsc.com', '${hashManager}', 'MANAGER', true, NOW(), NOW()),
  (gen_random_uuid(), 'Wasit Utama', 'wasit', 'wasit@gsc.com', '${hashReferee}', 'REFEREE', true, NOW(), NOW());
`;

  fs.writeFileSync('seed_users.sql', sql.trim());
  console.log('File seed_users.sql berhasil dibuat!');
}

generateSQL();
