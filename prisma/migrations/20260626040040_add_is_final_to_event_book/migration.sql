/*
  Warnings:

  - A unique constraint covering the columns `[category_id,type]` on the table `EventBook` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "EventBook" ADD COLUMN     "is_final" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE UNIQUE INDEX "EventBook_category_id_type_key" ON "EventBook"("category_id", "type");
