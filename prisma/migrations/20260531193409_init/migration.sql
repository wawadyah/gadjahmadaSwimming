-- CreateEnum
CREATE TYPE "Role" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'REFEREE');

-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE');

-- CreateEnum
CREATE TYPE "AthleteStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');

-- CreateEnum
CREATE TYPE "Status" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');

-- CreateEnum
CREATE TYPE "DocStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');

-- CreateEnum
CREATE TYPE "RegistrationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'SUCCESS', 'FAILED', 'REJECTED');

-- CreateEnum
CREATE TYPE "HeatStatus" AS ENUM ('SCHEDULED', 'ON_GOING', 'FINISHED');

-- CreateEnum
CREATE TYPE "NotifType" AS ENUM ('INFO', 'WARNING', 'SUCCESS', 'DANGER');

-- CreateEnum
CREATE TYPE "BookType" AS ENUM ('PROGRAM_BOOK', 'RESULT_BOOK');

-- CreateEnum
CREATE TYPE "DocType" AS ENUM ('IDENTITY_CARD', 'STUDENT_CARD', 'PHOTO', 'HEALTH_CERT', 'OTHER');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "name" VARCHAR NOT NULL,
    "email" VARCHAR NOT NULL,
    "password_hash" VARCHAR NOT NULL,
    "role" "Role" NOT NULL,
    "institution" VARCHAR,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AthleteDocument" (
    "id" UUID NOT NULL,
    "athlete_id" UUID NOT NULL,
    "doc_type" "DocType" NOT NULL,
    "file_path" VARCHAR NOT NULL,
    "file_name" VARCHAR NOT NULL,
    "status" "DocStatus" NOT NULL DEFAULT 'PENDING',
    "rejection_reason" VARCHAR,
    "verified_by" UUID,
    "verified_at" TIMESTAMP(3),
    "uploaded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AthleteDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SwimmingCategory" (
    "id" UUID NOT NULL,
    "name" VARCHAR NOT NULL,
    "stroke" VARCHAR NOT NULL,
    "distance_meters" INTEGER NOT NULL,
    "gender" "Gender" NOT NULL,
    "registration_fee" DECIMAL(10,2) NOT NULL,
    "max_participants" INTEGER,
    "result_visible" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SwimmingCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Athlete" (
    "id" UUID NOT NULL,
    "manager_id" UUID NOT NULL,
    "full_name" VARCHAR NOT NULL,
    "gender" "Gender" NOT NULL,
    "birth_date" DATE NOT NULL,
    "student_id" VARCHAR NOT NULL,
    "institution" VARCHAR NOT NULL,
    "status" "AthleteStatus" NOT NULL DEFAULT 'PENDING',
    "rejection_reason" VARCHAR,
    "verified_by" UUID,
    "verified_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Athlete_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Registration" (
    "id" UUID NOT NULL,
    "athlete_id" UUID NOT NULL,
    "category_id" UUID NOT NULL,
    "manager_id" UUID NOT NULL,
    "bib_number" VARCHAR,
    "status" "RegistrationStatus" NOT NULL DEFAULT 'PENDING',
    "fee_amount" DECIMAL(10,2) NOT NULL,
    "registered_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Registration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" UUID NOT NULL,
    "registration_id" UUID NOT NULL,
    "manager_id" UUID NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "screenshot_path" VARCHAR NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "rejection_reason" VARCHAR,
    "verified_by" UUID,
    "verified_at" TIMESTAMP(3),
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RaceHeat" (
    "id" UUID NOT NULL,
    "category_id" UUID NOT NULL,
    "heat_number" INTEGER NOT NULL,
    "assigned_referee_id" UUID,
    "status" "HeatStatus" NOT NULL DEFAULT 'SCHEDULED',
    "scheduled_at" TIMESTAMP(3),
    "started_at" TIMESTAMP(3),
    "finished_at" TIMESTAMP(3),

    CONSTRAINT "RaceHeat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RaceResult" (
    "id" UUID NOT NULL,
    "heat_id" UUID NOT NULL,
    "registration_id" UUID NOT NULL,
    "lane_number" INTEGER NOT NULL,
    "finish_position" INTEGER,
    "finish_time" VARCHAR,
    "is_disqualified" BOOLEAN NOT NULL DEFAULT false,
    "disqualification_reason" VARCHAR,
    "recorded_by" UUID,
    "recorded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RaceResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" UUID NOT NULL,
    "recipient_id" UUID NOT NULL,
    "sender_id" UUID,
    "title" VARCHAR NOT NULL,
    "message" TEXT NOT NULL,
    "type" "NotifType" NOT NULL,
    "related_entity_id" UUID,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "sent_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventBook" (
    "id" UUID NOT NULL,
    "type" "BookType" NOT NULL,
    "category_id" UUID NOT NULL,
    "is_visible_to_manager" BOOLEAN NOT NULL DEFAULT false,
    "is_curated" BOOLEAN NOT NULL DEFAULT false,
    "exported_pdf_path" VARCHAR,
    "curated_by" UUID,
    "curated_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EventBook_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_registration_id_key" ON "Payment"("registration_id");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AthleteDocument" ADD CONSTRAINT "AthleteDocument_athlete_id_fkey" FOREIGN KEY ("athlete_id") REFERENCES "Athlete"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AthleteDocument" ADD CONSTRAINT "AthleteDocument_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Athlete" ADD CONSTRAINT "Athlete_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Athlete" ADD CONSTRAINT "Athlete_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Registration" ADD CONSTRAINT "Registration_athlete_id_fkey" FOREIGN KEY ("athlete_id") REFERENCES "Athlete"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Registration" ADD CONSTRAINT "Registration_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "SwimmingCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Registration" ADD CONSTRAINT "Registration_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_registration_id_fkey" FOREIGN KEY ("registration_id") REFERENCES "Registration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RaceHeat" ADD CONSTRAINT "RaceHeat_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "SwimmingCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RaceHeat" ADD CONSTRAINT "RaceHeat_assigned_referee_id_fkey" FOREIGN KEY ("assigned_referee_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RaceResult" ADD CONSTRAINT "RaceResult_heat_id_fkey" FOREIGN KEY ("heat_id") REFERENCES "RaceHeat"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RaceResult" ADD CONSTRAINT "RaceResult_registration_id_fkey" FOREIGN KEY ("registration_id") REFERENCES "Registration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RaceResult" ADD CONSTRAINT "RaceResult_recorded_by_fkey" FOREIGN KEY ("recorded_by") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventBook" ADD CONSTRAINT "EventBook_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "SwimmingCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventBook" ADD CONSTRAINT "EventBook_curated_by_fkey" FOREIGN KEY ("curated_by") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
