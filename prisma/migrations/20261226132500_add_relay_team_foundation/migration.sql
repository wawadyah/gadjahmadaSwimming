-- CreateEnum
CREATE TYPE "RelayTeamStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'APPROVED_LOCKED', 'REJECTED', 'REPLACEMENT_REQUESTED');

-- CreateEnum
CREATE TYPE "RelayPaymentStatus" AS ENUM ('UNPAID', 'PENDING_VERIFICATION', 'PAID', 'REJECTED');

-- CreateEnum
CREATE TYPE "RelayMemberStatus" AS ENUM ('PENDING_CONFIRMATION', 'CONFIRMED', 'DECLINED', 'EXPIRED', 'REMOVED');

-- CreateTable
CREATE TABLE "RelayTeam" (
    "id" UUID NOT NULL,
    "event_number_id" UUID NOT NULL,
    "category_id" UUID,
    "coordinator_user_id" UUID NOT NULL,
    "team_name" VARCHAR NOT NULL,
    "invite_code" VARCHAR(16) NOT NULL,
    "participation_type" "ParticipationType" NOT NULL DEFAULT 'OFFICIAL',
    "team_status" "RelayTeamStatus" NOT NULL DEFAULT 'DRAFT',
    "payment_status" "RelayPaymentStatus" NOT NULL DEFAULT 'UNPAID',
    "seed_time" VARCHAR(20) NOT NULL DEFAULT '00:00:00:00',
    "rejection_reason" VARCHAR,
    "submitted_at" TIMESTAMP(3),
    "approved_at" TIMESTAMP(3),
    "locked_at" TIMESTAMP(3),
    "approved_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RelayTeam_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RelayTeamMember" (
    "id" UUID NOT NULL,
    "relay_team_id" UUID NOT NULL,
    "event_number_id" UUID NOT NULL,
    "athlete_id" UUID NOT NULL,
    "gender_snapshot" "Gender" NOT NULL,
    "requested_by_id" UUID NOT NULL,
    "confirmed_by_id" UUID,
    "membership_status" "RelayMemberStatus" NOT NULL DEFAULT 'PENDING_CONFIRMATION',
    "expires_at" TIMESTAMP(3),
    "confirmed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RelayTeamMember_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RelayTeam_invite_code_key" ON "RelayTeam"("invite_code");

-- CreateIndex
CREATE INDEX "RelayTeam_event_number_id_team_status_idx" ON "RelayTeam"("event_number_id", "team_status");

-- CreateIndex
CREATE INDEX "RelayTeam_coordinator_user_id_idx" ON "RelayTeam"("coordinator_user_id");

-- CreateIndex
CREATE INDEX "RelayTeamMember_relay_team_id_membership_status_idx" ON "RelayTeamMember"("relay_team_id", "membership_status");

-- CreateIndex
CREATE INDEX "RelayTeamMember_athlete_id_event_number_id_membership_status_idx" ON "RelayTeamMember"("athlete_id", "event_number_id", "membership_status");

-- CreateIndex
CREATE UNIQUE INDEX "RelayTeamMember_relay_team_id_athlete_id_key" ON "RelayTeamMember"("relay_team_id", "athlete_id");

-- Partial Unique Index: one active/pending claim per athlete per relay event_number
CREATE UNIQUE INDEX "RelayTeamMember_active_athlete_event_key"
ON "RelayTeamMember"("athlete_id", "event_number_id")
WHERE "membership_status" IN ('PENDING_CONFIRMATION', 'CONFIRMED');

-- AddForeignKey
ALTER TABLE "RelayTeam" ADD CONSTRAINT "RelayTeam_event_number_id_fkey" FOREIGN KEY ("event_number_id") REFERENCES "EventNumber"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelayTeam" ADD CONSTRAINT "RelayTeam_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "SwimmingCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelayTeam" ADD CONSTRAINT "RelayTeam_coordinator_user_id_fkey" FOREIGN KEY ("coordinator_user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelayTeam" ADD CONSTRAINT "RelayTeam_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelayTeamMember" ADD CONSTRAINT "RelayTeamMember_relay_team_id_fkey" FOREIGN KEY ("relay_team_id") REFERENCES "RelayTeam"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelayTeamMember" ADD CONSTRAINT "RelayTeamMember_event_number_id_fkey" FOREIGN KEY ("event_number_id") REFERENCES "EventNumber"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelayTeamMember" ADD CONSTRAINT "RelayTeamMember_athlete_id_fkey" FOREIGN KEY ("athlete_id") REFERENCES "Athlete"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelayTeamMember" ADD CONSTRAINT "RelayTeamMember_requested_by_id_fkey" FOREIGN KEY ("requested_by_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelayTeamMember" ADD CONSTRAINT "RelayTeamMember_confirmed_by_id_fkey" FOREIGN KEY ("confirmed_by_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
