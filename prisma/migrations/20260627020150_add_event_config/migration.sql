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
