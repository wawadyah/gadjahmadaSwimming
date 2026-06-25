/*
  Warnings:

  - You are about to drop the column `birth_date` on the `Athlete` table. All the data in the column will be lost.

*/
-- AlterEnum
ALTER TYPE "DocType" ADD VALUE 'CERTIFICATE';

-- AlterEnum
ALTER TYPE "Gender" ADD VALUE 'MIXED';

-- AlterTable
ALTER TABLE "Athlete" DROP COLUMN "birth_date",
ADD COLUMN     "age" INTEGER NOT NULL DEFAULT 0;
