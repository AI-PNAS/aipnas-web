ALTER TABLE "OrganizationRegistration"
  ADD COLUMN IF NOT EXISTS "requestedRole" TEXT NOT NULL DEFAULT 'organization_admin',
  ADD COLUMN IF NOT EXISTS "applicantName" TEXT,
  ADD COLUMN IF NOT EXISTS "requestedUsername" TEXT,
  ADD COLUMN IF NOT EXISTS "applicantPasswordHash" TEXT,
  ADD COLUMN IF NOT EXISTS "applicantEmail" TEXT,
  ADD COLUMN IF NOT EXISTS "applicantPhone" TEXT,
  ADD COLUMN IF NOT EXISTS "facilityName" TEXT,
  ADD COLUMN IF NOT EXISTS "facilityType" TEXT,
  ADD COLUMN IF NOT EXISTS "facilityId" TEXT,
  ADD COLUMN IF NOT EXISTS "professionalCategory" TEXT,
  ADD COLUMN IF NOT EXISTS "professionalRegistration" TEXT,
  ADD COLUMN IF NOT EXISTS "institution" TEXT,
  ADD COLUMN IF NOT EXISTS "researchPurpose" TEXT,
  ADD COLUMN IF NOT EXISTS "requestedDataAccess" TEXT,
  ADD COLUMN IF NOT EXISTS "communityName" TEXT,
  ADD COLUMN IF NOT EXISTS "region" TEXT,
  ADD COLUMN IF NOT EXISTS "zone" TEXT,
  ADD COLUMN IF NOT EXISTS "woreda" TEXT;

ALTER TABLE "OrganizationRegistration"
  ALTER COLUMN "organizationName" DROP NOT NULL,
  ALTER COLUMN "organizationType" DROP NOT NULL,
  ALTER COLUMN "country" DROP NOT NULL,
  ALTER COLUMN "headquartersAddress" DROP NOT NULL,
  ALTER COLUMN "contactName" DROP NOT NULL,
  ALTER COLUMN "contactEmail" DROP NOT NULL,
  ALTER COLUMN "reason" DROP NOT NULL;

ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "phone" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "OrganizationRegistration_requestedUsername_key"
  ON "OrganizationRegistration"("requestedUsername");
