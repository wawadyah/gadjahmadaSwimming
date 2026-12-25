-- CreateEnum
CREATE TYPE "EducationLevel" AS ENUM ('SMA', 'PERGURUAN_TINGGI');

-- AlterTable
ALTER TABLE "RaceHeat" ADD COLUMN     "is_curated" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "RaceResult" ADD COLUMN     "is_dns" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "is_sparing" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "original_time" VARCHAR;

-- AlterTable
ALTER TABLE "SwimmingCategory" ADD COLUMN     "education_level" "EducationLevel" NOT NULL DEFAULT 'SMA';

-- AlterTable
ALTER TABLE "User" DROP COLUMN "institution",
ADD COLUMN     "phone" VARCHAR;

-- CreateTable
CREATE TABLE "VerificationToken" (
    "id" UUID NOT NULL,
    "email" VARCHAR NOT NULL,
    "token" VARCHAR NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VerificationToken_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VerificationToken_email_idx" ON "VerificationToken"("email");
