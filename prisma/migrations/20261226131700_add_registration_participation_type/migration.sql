-- CreateEnum
CREATE TYPE "ParticipationType" AS ENUM ('OFFICIAL', 'SPARING');

-- AlterTable
ALTER TABLE "Registration" ADD COLUMN "participation_type" "ParticipationType" NOT NULL DEFAULT 'OFFICIAL';

-- Backfill legacy Sparing registrations from existing RaceResult.is_sparing = true
UPDATE "Registration" r
SET "participation_type" = 'SPARING'
WHERE EXISTS (
  SELECT 1
  FROM "RaceResult" rr
  WHERE rr."registration_id" = r."id"
    AND rr."is_sparing" = true
);

-- CreateIndex
CREATE UNIQUE INDEX "Registration_athlete_id_category_id_key" ON "Registration"("athlete_id", "category_id");
