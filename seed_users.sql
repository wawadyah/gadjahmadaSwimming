-- Hapus data lama (Opsional, hapus jika tidak perlu)
-- DELETE FROM "User";

INSERT INTO "User" (id, name, username, email, password_hash, role, is_active, created_at, updated_at)
VALUES 
  (gen_random_uuid(), 'Super Admin', 'superadmin', 'superadmin@gsc.com', '$2b$10$hqHimFlEUkNTdlWCLICmyOaMRWYdU5ukTxv8MtmeNJqntojp9zQte', 'SUPERADMIN', true, NOW(), NOW()),
  (gen_random_uuid(), 'Admin Utama', 'admin', 'admin@gsc.com', '$2b$10$FyNviGzc8xAY.OfR9osgqOnEwL4t5jW2hrwenDu/SULQsCuvHqnUq', 'ADMIN', true, NOW(), NOW()),
  (gen_random_uuid(), 'Manager Tim A', 'manager', 'manager@gsc.com', '$2b$10$wSMwmRqldiSCVYdXBLfO0.yBJ.acajExBlTPS0Ps.UZwT/nZj1xRe', 'MANAGER', true, NOW(), NOW()),
  (gen_random_uuid(), 'Wasit Utama', 'wasit', 'wasit@gsc.com', '$2b$10$f8UdxEnIeAEiDXG2CKv19eAywTgIaGsZE43Bp1KLDH4rL66OLDTbK', 'REFEREE', true, NOW(), NOW());