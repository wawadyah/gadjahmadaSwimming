-- CreateEnum
CREATE TYPE "AthleteRelationType" AS ENUM ('SELF', 'MANAGER', 'COACH', 'PARENT');

-- CreateEnum
CREATE TYPE "AthletePermission" AS ENUM ('OWNER', 'MANAGE', 'VIEW');

-- CreateTable
CREATE TABLE "AthleteRelationship" (
    "id" UUID NOT NULL,
    "athlete_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "relationship_type" "AthleteRelationType" NOT NULL,
    "permission" "AthletePermission" NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AthleteRelationship_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AthleteRelationship_user_id_is_active_idx" ON "AthleteRelationship"("user_id", "is_active");

-- CreateIndex
CREATE INDEX "AthleteRelationship_athlete_id_is_active_idx" ON "AthleteRelationship"("athlete_id", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "AthleteRelationship_athlete_id_user_id_key" ON "AthleteRelationship"("athlete_id", "user_id");

-- AddForeignKey
ALTER TABLE "AthleteRelationship" ADD CONSTRAINT "AthleteRelationship_athlete_id_fkey" FOREIGN KEY ("athlete_id") REFERENCES "Athlete"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AthleteRelationship" ADD CONSTRAINT "AthleteRelationship_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
