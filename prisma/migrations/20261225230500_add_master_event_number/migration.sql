-- CreateTable
CREATE TABLE "EventNumber" (
    "id" UUID NOT NULL,
    "event_number" INTEGER NOT NULL,
    "name" VARCHAR NOT NULL,
    "stroke" VARCHAR NOT NULL,
    "distance_meters" INTEGER NOT NULL,
    "gender" "Gender" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EventNumber_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "EventNumber_event_number_key" ON "EventNumber"("event_number");

-- AlterTable
ALTER TABLE "SwimmingCategory" ADD COLUMN "event_number_id" UUID;

-- AddForeignKey
ALTER TABLE "SwimmingCategory" ADD CONSTRAINT "SwimmingCategory_event_number_id_fkey" FOREIGN KEY ("event_number_id") REFERENCES "EventNumber"("id") ON DELETE SET NULL ON UPDATE CASCADE;
