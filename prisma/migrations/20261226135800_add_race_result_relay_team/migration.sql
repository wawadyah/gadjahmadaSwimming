-- AlterTable
ALTER TABLE "RaceResult" ALTER COLUMN "registration_id" DROP NOT NULL;
ALTER TABLE "RaceResult" ADD COLUMN "relay_team_id" UUID;

-- CreateIndex
CREATE INDEX "RaceResult_relay_team_id_idx" ON "RaceResult"("relay_team_id");

-- AddForeignKey
ALTER TABLE "RaceResult" ADD CONSTRAINT "RaceResult_relay_team_id_fkey" FOREIGN KEY ("relay_team_id") REFERENCES "RelayTeam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Enforce exactly one participant source (individual Registration OR new RelayTeam)
ALTER TABLE "RaceResult" ADD CONSTRAINT "RaceResult_single_participant_source_check"
CHECK (
  ("registration_id" IS NOT NULL AND "relay_team_id" IS NULL)
  OR
  ("registration_id" IS NULL AND "relay_team_id" IS NOT NULL)
);
