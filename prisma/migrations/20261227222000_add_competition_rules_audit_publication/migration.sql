-- Phase: Dynamic Competition Rules, ResultAuditLog & Publication Snapshot Versioning
-- Additive, backward-compatible migration preserving all existing operational tables.

-- 1. Extend event_config with SUPER_ADMIN competition rules
ALTER TABLE "event_config"
  ADD COLUMN IF NOT EXISTS "quorum_enabled" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "quorum_min_participants" INTEGER NOT NULL DEFAULT 4,
  ADD COLUMN IF NOT EXISTS "include_dq_in_quorum" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "rules_updated_by" UUID,
  ADD COLUMN IF NOT EXISTS "rules_updated_at" TIMESTAMP(3);

-- 2. Enums for Publication Lifecycle
DO $$ BEGIN
  CREATE TYPE "PublicationStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'PUBLISHED', 'SUPERSEDED', 'ARCHIVED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "ApprovalAction" AS ENUM ('SUBMIT_REVIEW', 'REQUEST_CHANGES', 'APPROVE_PUBLISH', 'SUPERSEDE');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "ArtifactFormat" AS ENUM ('PDF', 'EXCEL');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 3. Append-only ResultAuditLog
CREATE TABLE IF NOT EXISTS "ResultAuditLog" (
  "id" UUID NOT NULL,
  "race_result_id" UUID,
  "category_id" UUID,
  "actor_id" UUID NOT NULL,
  "actor_role" VARCHAR(32) NOT NULL,
  "action_type" VARCHAR(64) NOT NULL,
  "old_value_json" JSONB,
  "new_value_json" JSONB,
  "reason" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ResultAuditLog_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ResultAuditLog_category_id_created_at_idx" ON "ResultAuditLog"("category_id", "created_at");
CREATE INDEX IF NOT EXISTS "ResultAuditLog_race_result_id_created_at_idx" ON "ResultAuditLog"("race_result_id", "created_at");
CREATE INDEX IF NOT EXISTS "ResultAuditLog_action_type_created_at_idx" ON "ResultAuditLog"("action_type", "created_at");

-- 4. Publication, Version, Snapshot, Approval & Artifact
CREATE TABLE IF NOT EXISTS "Publication" (
  "id" UUID NOT NULL,
  "public_slug" VARCHAR(120) NOT NULL,
  "title" VARCHAR(200) NOT NULL,
  "created_by" UUID NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Publication_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Publication_public_slug_key" ON "Publication"("public_slug");

CREATE TABLE IF NOT EXISTS "PublicationVersion" (
  "id" UUID NOT NULL,
  "publication_id" UUID NOT NULL,
  "version_number" INTEGER NOT NULL,
  "publication_code" VARCHAR(64) NOT NULL,
  "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
  "release_notes" TEXT,
  "created_by" UUID NOT NULL,
  "published_by" UUID,
  "published_at" TIMESTAMP(3),
  "superseded_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PublicationVersion_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "PublicationVersion_publication_id_fkey"
    FOREIGN KEY ("publication_id") REFERENCES "Publication"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "PublicationVersion_publication_code_key" ON "PublicationVersion"("publication_code");
CREATE UNIQUE INDEX IF NOT EXISTS "PublicationVersion_publication_id_version_number_key" ON "PublicationVersion"("publication_id", "version_number");
CREATE INDEX IF NOT EXISTS "PublicationVersion_publication_id_status_idx" ON "PublicationVersion"("publication_id", "status");

-- Enforce invariant: at most ONE PUBLISHED version per publication at any time
CREATE UNIQUE INDEX IF NOT EXISTS "uq_one_published_per_publication"
  ON "PublicationVersion"("publication_id")
  WHERE "status" = 'PUBLISHED';

CREATE TABLE IF NOT EXISTS "PublicationSnapshot" (
  "id" UUID NOT NULL,
  "publication_version_id" UUID NOT NULL,
  "schema_version" INTEGER NOT NULL DEFAULT 1,
  "rules_snapshot_json" JSONB NOT NULL,
  "payload_json" JSONB NOT NULL,
  "payload_sha256" CHAR(64) NOT NULL,
  "source_fingerprint" CHAR(64) NOT NULL,
  "generated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PublicationSnapshot_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "PublicationSnapshot_publication_version_id_fkey"
    FOREIGN KEY ("publication_version_id") REFERENCES "PublicationVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "PublicationSnapshot_publication_version_id_key" ON "PublicationSnapshot"("publication_version_id");

CREATE TABLE IF NOT EXISTS "PublicationApproval" (
  "id" UUID NOT NULL,
  "publication_version_id" UUID NOT NULL,
  "actor_id" UUID NOT NULL,
  "action" "ApprovalAction" NOT NULL,
  "notes" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PublicationApproval_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "PublicationApproval_publication_version_id_fkey"
    FOREIGN KEY ("publication_version_id") REFERENCES "PublicationVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "PublicationApproval_publication_version_id_created_at_idx" ON "PublicationApproval"("publication_version_id", "created_at");

CREATE TABLE IF NOT EXISTS "PublicationArtifact" (
  "id" UUID NOT NULL,
  "publication_version_id" UUID NOT NULL,
  "format" "ArtifactFormat" NOT NULL,
  "storage_path" VARCHAR(500) NOT NULL,
  "file_size_bytes" INTEGER NOT NULL,
  "file_sha256" CHAR(64) NOT NULL,
  "generated_by" UUID NOT NULL,
  "generated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PublicationArtifact_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "PublicationArtifact_publication_version_id_fkey"
    FOREIGN KEY ("publication_version_id") REFERENCES "PublicationVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "PublicationArtifact_publication_version_id_format_key" ON "PublicationArtifact"("publication_version_id", "format");
