-- Script untuk menambahkan kategori baru ke database production
-- Jalankan di server: docker compose exec app npx prisma db execute --file add_estafet_mix_sma.sql
-- Atau langsung via psql

-- Tambah kategori 4x50m Gaya Ganti Estafet Mix (SMA) jika belum ada
INSERT INTO "SwimmingCategory" (id, name, stroke, distance_meters, gender, registration_fee, max_participants, result_visible, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  '4x50m Gaya Ganti Estafet Mix (SMA)',
  '4 x 50 M Gaya Ganti Estafet',
  50,
  'MIXED',
  150000.00,
  8,
  false,
  NOW(),
  NOW()
)
ON CONFLICT DO NOTHING;

-- Update gender Gaya Bebas Estafet Mix (SMA) dari MALE ke MIXED jika masih salah
UPDATE "SwimmingCategory"
SET gender = 'MIXED', updated_at = NOW()
WHERE name = '4x50m Gaya Bebas Estafet Mix (SMA)' AND gender = 'MALE';

-- Verifikasi
SELECT id, name, stroke, gender, registration_fee FROM "SwimmingCategory" WHERE name LIKE '%SMA%' ORDER BY name;
