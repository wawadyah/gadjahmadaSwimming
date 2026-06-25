-- CreateTable
CREATE TABLE "RefereeLog" (
    "id" UUID NOT NULL,
    "referee_id" UUID NOT NULL,
    "action_text" VARCHAR NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RefereeLog_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "RefereeLog" ADD CONSTRAINT "RefereeLog_referee_id_fkey" FOREIGN KEY ("referee_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
