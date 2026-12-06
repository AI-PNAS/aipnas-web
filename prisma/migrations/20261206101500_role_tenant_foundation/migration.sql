ALTER TABLE "Child"
  ADD COLUMN IF NOT EXISTS "organizationId" TEXT,
  ADD COLUMN IF NOT EXISTS "facilityId" TEXT,
  ADD COLUMN IF NOT EXISTS "caregiverId" TEXT;

ALTER TABLE "User"
  ADD COLUMN IF NOT EXISTS "accountStatus" TEXT NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS "organizationId" TEXT,
  ADD COLUMN IF NOT EXISTS "primaryFacilityId" TEXT;

CREATE TABLE IF NOT EXISTS "Organization" (
  "id" TEXT NOT NULL,
  "publicId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "organizationType" TEXT NOT NULL,
  "country" TEXT NOT NULL,
  "countryCode" TEXT,
  "registrationNumber" TEXT,
  "headquartersAddress" TEXT,
  "contactName" TEXT,
  "contactEmail" TEXT,
  "contactPhone" TEXT,
  "reason" TEXT,
  "verificationStatus" TEXT NOT NULL DEFAULT 'pending',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Organization_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Organization_publicId_key" ON "Organization"("publicId");
CREATE INDEX IF NOT EXISTS "Organization_verificationStatus_idx" ON "Organization"("verificationStatus");
CREATE INDEX IF NOT EXISTS "Organization_country_idx" ON "Organization"("country");

CREATE TABLE IF NOT EXISTS "OrganizationRegistration" (
  "id" TEXT NOT NULL,
  "organizationId" TEXT,
  "organizationName" TEXT NOT NOT NULL,
  "organizationType" TEXT NOT NOT NULL,
  "country" TEXT NOT NULL,
  "registrationNumber" TEXT,
  "headquartersAddress" TEXT NOT NULL,
  "contactName" TEXT NOT NULL,
  "contactEmail" TEXT NOT NULL,
  "contactPhone" TEXT,
  "reason" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "reviewNotes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "OrganizationRegistration_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "OrganizationRegistration_status_idx" ON "OrganizationRegistration"("status");
CREATE INDEX IF NOT EXISTS "OrganizationRegistration_createdAt_idx" ON "OrganizationRegistration"("createdAt");

CREATE TABLE IF NOT EXISTS "Facility" (
  "id" TEXT NOT NULL,
  "publicId" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "facilityType" TEXT,
  "country" TEXT,
  "region" TEXT,
  "zone" TEXT,
  "woreda" TEXT,
  "kebele" TEXT,
  "address" TEXT,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Facility_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Facility_publicId_key" ON "Facility"("publicId");
CREATE INDEX IF NOT EXISTS "Facility_organizationId_idx" ON "Facility"("organizationId");
CREATE INDEX IF NOT EXISTS "Facility_active_idx" ON "Facility"("active");

CREATE TABLE IF NOT EXISTS "OrganizationMembership" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "OrganizationMembership_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "OrganizationMembership_userId_organizationId_key" ON "OrganizationMembership"("userId", "organizationId");
CREATE INDEX IF NOT EXISTS "OrganizationMembership_organizationId_idx" ON "OrganizationMembership"("organizationId");
CREATE INDEX IF NOT EXISTS "OrganizationMembership_role_idx" ON "OrganizationMembership"("role");

CREATE TABLE IF NOT EXISTS "FacilityAssignment" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "facilityId" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "FacilityAssignment_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "FacilityAssignment_userId_facilityId_key" ON "FacilityAssignment"("userId", "facilityId");
CREATE INDEX IF NOT EXISTS "FacilityAssignment_facilityId_idx" ON "FacilityAssignment"("facilityId");
CREATE INDEX IF NOT EXISTS "FacilityAssignment_role_idx" ON "FacilityAssignment"("role");

CREATE TABLE IF NOT EXISTS "AuditLog" (
  "id" TEXT NOT NULL,
  "actorId" TEXT,
  "action" TEXT NOT NULL,
  "targetType" TEXT,
  "targetId" TEXT,
  "organizationId" TEXT,
  "facilityId" TEXT,
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "details" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "AuditLog_actorId_idx" ON "AuditLog"("actorId");
CREATE INDEX IF NOT EXISTS "AuditLog_action_idx" ON "AuditLog"("action");
CREATE INDEX IF NOT EXISTS "AuditLog_organizationId_idx" ON "AuditLog"("organizationId");
CREATE INDEX IF NOT EXISTS "AuditLog_facilityId_idx" ON "AuditLog"("facilityId");
CREATE INDEX IF NOT EXISTS "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

CREATE INDEX IF NOT EXISTS "Child_organizationId_idx" ON "Child"("organizationId");
CREATE INDEX IF NOT EXISTS "Child_facilityId_idx" ON "Child"("facilityId");
CREATE INDEX IF NOT EXISTS "Child_caregiverId_idx" ON "Child"("caregiverId");
CREATE INDEX IF NOT EXISTS "User_organizationId_idx" ON "User"("organizationId");
CREATE INDEX IF NOT EXISTS "User_primaryFacilityId_idx" ON "User"("primaryFacilityId");
