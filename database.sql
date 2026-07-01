-- CreateEnum
CREATE TYPE "Role" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'REFEREE');
-- CreateEnum
CREATE TYPE "AthleteStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');
-- CreateEnum
CREATE TYPE "RegistrationStatus" AS ENUM ('PENDING', 'PAID', 'VERIFIED', 'REJECTED', 'CANCELED');
-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');
-- CreateEnum
CREATE TYPE "HeatStatus" AS ENUM ('SCHEDULED', 'ON_GOING', 'FINISHED');
-- CreateEnum
CREATE TYPE "NotifType" AS ENUM ('REGISTRATION', 'PAYMENT', 'DOCUMENT', 'RACE', 'SYSTEM');
-- CreateEnum
CREATE TYPE "BookType" AS ENUM ('PROGRAM_BOOK', 'RESULT_BOOK');
-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "password_hash" VARCHAR NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'MANAGER',
    "created_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
-- CreateTable
CREATE TABLE "RefereeLog" (
    "id" UUID NOT NULL,
    "referee_id" UUID NOT NULL,
    "action" VARCHAR NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RefereeLog_pkey" PRIMARY KEY ("id")
);
-- CreateTable
CREATE TABLE "AthleteDocument" (
    "id" UUID NOT NULL,
    "athlete_id" UUID NOT NULL,
    "type" VARCHAR NOT NULL,
    "file_path" VARCHAR NOT NULL,
    "uploaded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "AthleteStatus" NOT NULL DEFAULT 'PENDING',
    "rejection_reason" VARCHAR,
    "verified_by" UUID,
    "verified_at" TIMESTAMP(3),
    CONSTRAINT "AthleteDocument_pkey" PRIMARY KEY ("id")
);
-- CreateTable
CREATE TABLE "SwimmingCategory" (
    "id" UUID NOT NULL,
    "name" VARCHAR NOT NULL,
    "stroke" VARCHAR NOT NULL,
    "distance_meters" INTEGER NOT NULL,
    "gender" VARCHAR NOT NULL,
    "min_age" INTEGER,
    "max_age" INTEGER,
    CONSTRAINT "SwimmingCategory_pkey" PRIMARY KEY ("id")
);
-- CreateTable
CREATE TABLE "Athlete" (
    "id" UUID NOT NULL,
    "manager_id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "nisn" VARCHAR(20) NOT NULL,
    "gender" VARCHAR(10) NOT NULL,
    "birth_date" TIMESTAMP(3) NOT NULL,
    "institution" VARCHAR(100) NOT NULL,
    "institution_type" VARCHAR(50) NOT NULL DEFAULT 'SMA',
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
    "seed_time" VARCHAR(20) NOT NULL DEFAULT '00:00:00:00',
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
    "invoice_number" VARCHAR,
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
    "is_curated" BOOLEAN NOT NULL DEFAULT false,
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
    "original_time" VARCHAR,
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
CREATE TABLE "event_config" (
    "id" UUID NOT NULL,
    "event_name" VARCHAR NOT NULL,
    "registration_open" TIMESTAMP(3) NOT NULL,
    "registration_close" TIMESTAMP(3) NOT NULL,
    "event_date" TIMESTAMP(3) NOT NULL,
    "location" VARCHAR NOT NULL,
    "is_registration_open" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "event_config_pkey" PRIMARY KEY ("id")
);
-- CreateTable
CREATE TABLE "EventBook" (
    "id" UUID NOT NULL,
    "type" "BookType" NOT NULL,
    "category_id" UUID NOT NULL,
    "is_visible_to_manager" BOOLEAN NOT NULL DEFAULT false,
    "is_curated" BOOLEAN NOT NULL DEFAULT false,
    "is_final" BOOLEAN NOT NULL DEFAULT false,
    "exported_pdf_path" VARCHAR,
    "curated_by" UUID,
    "curated_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "EventBook_pkey" PRIMARY KEY ("id")
);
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
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
-- CreateIndex
CREATE UNIQUE INDEX "Payment_registration_id_key" ON "Payment"("registration_id");
-- CreateIndex
CREATE UNIQUE INDEX "EventBook_category_id_type_key" ON "EventBook"("category_id", "type");
-- CreateIndex
CREATE INDEX "VerificationToken_email_idx" ON "VerificationToken"("email");
-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE "RefereeLog" ADD CONSTRAINT "RefereeLog_referee_id_fkey" FOREIGN KEY ("referee_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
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