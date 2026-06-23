/*
  Warnings:

  - A unique constraint covering the columns `[username]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `city` to the `Athlete` table without a default value. This is not possible if the table is not empty.
  - Added the required column `institution_address` to the `Athlete` table without a default value. This is not possible if the table is not empty.
  - Added the required column `postal_code` to the `Athlete` table without a default value. This is not possible if the table is not empty.
  - Added the required column `province` to the `Athlete` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Athlete" ADD COLUMN     "city" VARCHAR NOT NULL,
ADD COLUMN     "institution_address" TEXT NOT NULL,
ADD COLUMN     "institution_type" VARCHAR(50) NOT NULL DEFAULT 'SMA',
ADD COLUMN     "postal_code" VARCHAR NOT NULL,
ADD COLUMN     "province" VARCHAR NOT NULL;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "username" VARCHAR;

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
