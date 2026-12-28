-- CreateTable
CREATE TABLE "RelayPayment" (
    "id" UUID NOT NULL,
    "relay_team_id" UUID NOT NULL,
    "payer_user_id" UUID NOT NULL,
    "invoice_number" VARCHAR NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "screenshot_path" VARCHAR NOT NULL,
    "status" "RelayPaymentStatus" NOT NULL DEFAULT 'PENDING_VERIFICATION',
    "rejection_reason" VARCHAR,
    "verified_by" UUID,
    "verified_at" TIMESTAMP(3),
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RelayPayment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RelayPayment_relay_team_id_key" ON "RelayPayment"("relay_team_id");

-- CreateIndex
CREATE UNIQUE INDEX "RelayPayment_invoice_number_key" ON "RelayPayment"("invoice_number");

-- CreateIndex
CREATE INDEX "RelayPayment_payer_user_id_idx" ON "RelayPayment"("payer_user_id");

-- CreateIndex
CREATE INDEX "RelayPayment_status_idx" ON "RelayPayment"("status");

-- AddForeignKey
ALTER TABLE "RelayPayment" ADD CONSTRAINT "RelayPayment_relay_team_id_fkey" FOREIGN KEY ("relay_team_id") REFERENCES "RelayTeam"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelayPayment" ADD CONSTRAINT "RelayPayment_payer_user_id_fkey" FOREIGN KEY ("payer_user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelayPayment" ADD CONSTRAINT "RelayPayment_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
