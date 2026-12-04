-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'CLOSED');

-- CreateEnum
CREATE TYPE "CreatorProfileStatus" AS ENUM ('ACTIVE', 'PAUSED', 'REVOKED');

-- CreateEnum
CREATE TYPE "Capability" AS ENUM ('CREATOR_MANAGE_OWN_LISTING', 'CREATOR_RESPOND_TO_ROUTED_INQUIRY', 'REVIEWER_REVIEW_ASSIGNED_SUBMISSION', 'OPERATIONS_ASSIGN_LISTING_REVIEWER', 'PUBLISHER_PUBLISH_APPROVED_REVISION', 'SUPPORT_HANDLE_ASSIGNED_CASE', 'SUPPORT_REASSIGN_CASE', 'OPERATIONS_SUSPEND_OR_RESTORE_LISTING', 'ACCESS_GRANT_OR_REVOKE_CAPABILITY', 'ADMIN_EMERGENCY_ACCESS');

-- CreateEnum
CREATE TYPE "CapabilityScopeType" AS ENUM ('PLATFORM', 'CREATOR_PROFILE', 'LISTING', 'INQUIRY');

-- CreateEnum
CREATE TYPE "ListingStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'APPROVED', 'PUBLISHED', 'SUSPENDED', 'UNPUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ListingRevisionStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'IN_REVIEW', 'CHANGES_REQUESTED', 'APPROVED', 'REJECTED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "SubmissionStatus" AS ENUM ('SUBMITTED', 'IN_REVIEW', 'CHANGES_REQUESTED', 'APPROVED', 'REJECTED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "ReviewOutcome" AS ENUM ('REQUEST_CHANGES', 'REJECT', 'APPROVE');

-- CreateEnum
CREATE TYPE "InquiryStatus" AS ENUM ('SUBMITTED', 'AWAITING_CREATOR', 'AWAITING_BUYER', 'NEEDS_OPERATOR_REVIEW', 'CLOSED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "InquiryActorType" AS ENUM ('BUYER', 'CREATOR', 'SUPPORT', 'SYSTEM');

-- CreateEnum
CREATE TYPE "InquiryAction" AS ENUM ('ROUTE_TO_CREATOR', 'ROUTE_TO_OPERATOR', 'CREATOR_REPLY', 'CREATOR_REQUEST_CLARIFICATION', 'CREATOR_DECLINE', 'BUYER_REPLY', 'BUYER_CLOSE', 'BUYER_WITHDRAW', 'SUPPORT_ROUTE_TO_CREATOR', 'SUPPORT_ROUTE_TO_BUYER', 'SUPPORT_CLOSE', 'SUPPORT_REOPEN');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "displayName" TEXT,
    "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExternalIdentity" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "issuer" VARCHAR(500) NOT NULL,
    "subject" VARCHAR(500) NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExternalIdentity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CapabilityGrant" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "capability" "Capability" NOT NULL,
    "scopeType" "CapabilityScopeType" NOT NULL DEFAULT 'PLATFORM',
    "scopeId" UUID,
    "grantedById" UUID NOT NULL,
    "revokedById" UUID,
    "reason" VARCHAR(1000) NOT NULL,
    "grantedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMPTZ(6),
    "revokedAt" TIMESTAMPTZ(6),

    CONSTRAINT "CapabilityGrant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CreatorProfile" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "publicName" VARCHAR(120) NOT NULL,
    "biography" VARCHAR(2000),
    "publicLinks" JSONB,
    "status" "CreatorProfileStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "CreatorProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "slug" VARCHAR(140) NOT NULL,
    "description" VARCHAR(1000),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" UUID NOT NULL,
    "creatorProfileId" UUID NOT NULL,
    "name" VARCHAR(180) NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductVersion" (
    "id" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "versionLabel" VARCHAR(80) NOT NULL,
    "releaseNotes" VARCHAR(4000),
    "technicalMetadata" JSONB,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProductVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Listing" (
    "id" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "categoryId" UUID NOT NULL,
    "slug" VARCHAR(180) NOT NULL,
    "status" "ListingStatus" NOT NULL DEFAULT 'DRAFT',
    "acceptsInquiries" BOOLEAN NOT NULL DEFAULT false,
    "currentPublishedRevisionId" UUID,
    "suspendedAt" TIMESTAMPTZ(6),
    "suspensionReason" VARCHAR(1000),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "Listing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ListingRevision" (
    "id" UUID NOT NULL,
    "listingId" UUID NOT NULL,
    "productVersionId" UUID,
    "revisionNumber" INTEGER NOT NULL,
    "status" "ListingRevisionStatus" NOT NULL DEFAULT 'DRAFT',
    "content" JSONB NOT NULL,
    "createdByUserId" UUID NOT NULL,
    "submittedAt" TIMESTAMPTZ(6),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "ListingRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RightsDeclaration" (
    "id" UUID NOT NULL,
    "revisionId" UUID NOT NULL,
    "declaredByUserId" UUID NOT NULL,
    "declarationVersion" VARCHAR(40) NOT NULL,
    "declarationText" VARCHAR(4000) NOT NULL,
    "context" JSONB,
    "acceptedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RightsDeclaration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RightsEvidence" (
    "id" UUID NOT NULL,
    "revisionId" UUID NOT NULL,
    "submittedByUserId" UUID NOT NULL,
    "label" VARCHAR(180) NOT NULL,
    "referenceUrl" VARCHAR(2000) NOT NULL,
    "description" VARCHAR(2000),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RightsEvidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ListingSubmission" (
    "id" UUID NOT NULL,
    "listingId" UUID NOT NULL,
    "revisionId" UUID NOT NULL,
    "submittedByUserId" UUID NOT NULL,
    "assignedReviewerUserId" UUID,
    "status" "SubmissionStatus" NOT NULL DEFAULT 'SUBMITTED',
    "submittedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "assignedAt" TIMESTAMPTZ(6),

    CONSTRAINT "ListingSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReviewDecision" (
    "id" UUID NOT NULL,
    "submissionId" UUID NOT NULL,
    "reviewerUserId" UUID NOT NULL,
    "outcome" "ReviewOutcome" NOT NULL,
    "reasonCode" VARCHAR(80),
    "explanation" VARCHAR(4000) NOT NULL,
    "checklist" JSONB,
    "policyVersion" VARCHAR(40) NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReviewDecision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ListingPublication" (
    "id" UUID NOT NULL,
    "listingId" UUID NOT NULL,
    "revisionId" UUID NOT NULL,
    "publisherUserId" UUID NOT NULL,
    "publishedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "unpublishedAt" TIMESTAMPTZ(6),
    "reason" VARCHAR(1000),

    CONSTRAINT "ListingPublication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ListingConflict" (
    "id" UUID NOT NULL,
    "listingId" UUID NOT NULL,
    "conflictedUserId" UUID NOT NULL,
    "recordedByUserId" UUID NOT NULL,
    "reason" VARCHAR(1000) NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMPTZ(6),

    CONSTRAINT "ListingConflict_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Inquiry" (
    "id" UUID NOT NULL,
    "buyerId" UUID NOT NULL,
    "listingId" UUID NOT NULL,
    "listingRevisionId" UUID NOT NULL,
    "routedCreatorUserId" UUID NOT NULL,
    "assignedSupportUserId" UUID,
    "status" "InquiryStatus" NOT NULL DEFAULT 'SUBMITTED',
    "buyerDisplayNameSnapshot" VARCHAR(120) NOT NULL,
    "productNameSnapshot" VARCHAR(180) NOT NULL,
    "productVersionSnapshot" VARCHAR(80),
    "intendedUse" VARCHAR(1000),
    "stackVersion" VARCHAR(300),
    "timeline" VARCHAR(100),
    "idempotencyKey" VARCHAR(128),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,
    "closedAt" TIMESTAMPTZ(6),
    "withdrawnAt" TIMESTAMPTZ(6),

    CONSTRAINT "Inquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InquiryMessage" (
    "id" UUID NOT NULL,
    "inquiryId" UUID NOT NULL,
    "authorUserId" UUID,
    "authorType" "InquiryActorType" NOT NULL,
    "body" VARCHAR(10000) NOT NULL,
    "idempotencyKey" VARCHAR(128),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InquiryMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InquiryTransition" (
    "id" UUID NOT NULL,
    "inquiryId" UUID NOT NULL,
    "fromStatus" "InquiryStatus",
    "toStatus" "InquiryStatus" NOT NULL,
    "action" "InquiryAction" NOT NULL,
    "actorUserId" UUID,
    "actorType" "InquiryActorType" NOT NULL,
    "reason" VARCHAR(1000),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InquiryTransition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupportAssignment" (
    "id" UUID NOT NULL,
    "inquiryId" UUID NOT NULL,
    "assigneeUserId" UUID NOT NULL,
    "assignedByUserId" UUID NOT NULL,
    "reason" VARCHAR(1000) NOT NULL,
    "assignedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMPTZ(6),

    CONSTRAINT "SupportAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditEvent" (
    "id" UUID NOT NULL,
    "actorUserId" UUID,
    "action" VARCHAR(120) NOT NULL,
    "resourceType" VARCHAR(80) NOT NULL,
    "resourceId" VARCHAR(180) NOT NULL,
    "reason" VARCHAR(1000),
    "metadata" JSONB,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "User_status_idx" ON "User"("status");

-- CreateIndex
CREATE INDEX "ExternalIdentity_userId_idx" ON "ExternalIdentity"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "ExternalIdentity_issuer_subject_key" ON "ExternalIdentity"("issuer", "subject");

-- CreateIndex
CREATE INDEX "CapabilityGrant_userId_capability_revokedAt_idx" ON "CapabilityGrant"("userId", "capability", "revokedAt");

-- CreateIndex
CREATE INDEX "CapabilityGrant_scopeType_scopeId_idx" ON "CapabilityGrant"("scopeType", "scopeId");

-- CreateIndex
CREATE INDEX "CapabilityGrant_expiresAt_idx" ON "CapabilityGrant"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "CreatorProfile_userId_key" ON "CreatorProfile"("userId");

-- CreateIndex
CREATE INDEX "CreatorProfile_status_idx" ON "CreatorProfile"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE INDEX "Category_isActive_name_idx" ON "Category"("isActive", "name");

-- CreateIndex
CREATE INDEX "Product_creatorProfileId_idx" ON "Product"("creatorProfileId");

-- CreateIndex
CREATE INDEX "ProductVersion_productId_createdAt_idx" ON "ProductVersion"("productId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVersion_productId_versionLabel_key" ON "ProductVersion"("productId", "versionLabel");

-- CreateIndex
CREATE UNIQUE INDEX "Listing_productId_key" ON "Listing"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "Listing_slug_key" ON "Listing"("slug");

-- CreateIndex
CREATE INDEX "Listing_status_categoryId_idx" ON "Listing"("status", "categoryId");

-- CreateIndex
CREATE INDEX "Listing_acceptsInquiries_status_idx" ON "Listing"("acceptsInquiries", "status");

-- CreateIndex
CREATE INDEX "ListingRevision_listingId_status_createdAt_idx" ON "ListingRevision"("listingId", "status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ListingRevision_listingId_revisionNumber_key" ON "ListingRevision"("listingId", "revisionNumber");

-- CreateIndex
CREATE UNIQUE INDEX "RightsDeclaration_revisionId_key" ON "RightsDeclaration"("revisionId");

-- CreateIndex
CREATE INDEX "RightsDeclaration_declaredByUserId_acceptedAt_idx" ON "RightsDeclaration"("declaredByUserId", "acceptedAt");

-- CreateIndex
CREATE INDEX "RightsEvidence_revisionId_createdAt_idx" ON "RightsEvidence"("revisionId", "createdAt");

-- CreateIndex
CREATE INDEX "RightsEvidence_submittedByUserId_createdAt_idx" ON "RightsEvidence"("submittedByUserId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ListingSubmission_revisionId_key" ON "ListingSubmission"("revisionId");

-- CreateIndex
CREATE INDEX "ListingSubmission_status_submittedAt_idx" ON "ListingSubmission"("status", "submittedAt");

-- CreateIndex
CREATE INDEX "ListingSubmission_assignedReviewerUserId_status_idx" ON "ListingSubmission"("assignedReviewerUserId", "status");

-- CreateIndex
CREATE INDEX "ReviewDecision_submissionId_createdAt_idx" ON "ReviewDecision"("submissionId", "createdAt");

-- CreateIndex
CREATE INDEX "ReviewDecision_reviewerUserId_createdAt_idx" ON "ReviewDecision"("reviewerUserId", "createdAt");

-- CreateIndex
CREATE INDEX "ListingPublication_listingId_publishedAt_idx" ON "ListingPublication"("listingId", "publishedAt");

-- CreateIndex
CREATE INDEX "ListingPublication_revisionId_idx" ON "ListingPublication"("revisionId");

-- CreateIndex
CREATE INDEX "ListingConflict_listingId_conflictedUserId_resolvedAt_idx" ON "ListingConflict"("listingId", "conflictedUserId", "resolvedAt");

-- CreateIndex
CREATE INDEX "Inquiry_buyerId_status_createdAt_idx" ON "Inquiry"("buyerId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "Inquiry_routedCreatorUserId_status_createdAt_idx" ON "Inquiry"("routedCreatorUserId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "Inquiry_assignedSupportUserId_status_createdAt_idx" ON "Inquiry"("assignedSupportUserId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "Inquiry_listingId_createdAt_idx" ON "Inquiry"("listingId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Inquiry_buyerId_idempotencyKey_key" ON "Inquiry"("buyerId", "idempotencyKey");

-- CreateIndex
CREATE INDEX "InquiryMessage_inquiryId_createdAt_idx" ON "InquiryMessage"("inquiryId", "createdAt");

-- CreateIndex
CREATE INDEX "InquiryMessage_authorUserId_createdAt_idx" ON "InquiryMessage"("authorUserId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "InquiryMessage_inquiryId_idempotencyKey_key" ON "InquiryMessage"("inquiryId", "idempotencyKey");

-- CreateIndex
CREATE INDEX "InquiryTransition_inquiryId_createdAt_idx" ON "InquiryTransition"("inquiryId", "createdAt");

-- CreateIndex
CREATE INDEX "InquiryTransition_actorUserId_createdAt_idx" ON "InquiryTransition"("actorUserId", "createdAt");

-- CreateIndex
CREATE INDEX "SupportAssignment_inquiryId_endedAt_idx" ON "SupportAssignment"("inquiryId", "endedAt");

-- CreateIndex
CREATE INDEX "SupportAssignment_assigneeUserId_endedAt_idx" ON "SupportAssignment"("assigneeUserId", "endedAt");

-- CreateIndex
CREATE INDEX "AuditEvent_resourceType_resourceId_createdAt_idx" ON "AuditEvent"("resourceType", "resourceId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditEvent_actorUserId_createdAt_idx" ON "AuditEvent"("actorUserId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditEvent_action_createdAt_idx" ON "AuditEvent"("action", "createdAt");

-- AddForeignKey
ALTER TABLE "ExternalIdentity" ADD CONSTRAINT "ExternalIdentity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CapabilityGrant" ADD CONSTRAINT "CapabilityGrant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CapabilityGrant" ADD CONSTRAINT "CapabilityGrant_grantedById_fkey" FOREIGN KEY ("grantedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CapabilityGrant" ADD CONSTRAINT "CapabilityGrant_revokedById_fkey" FOREIGN KEY ("revokedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreatorProfile" ADD CONSTRAINT "CreatorProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_creatorProfileId_fkey" FOREIGN KEY ("creatorProfileId") REFERENCES "CreatorProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductVersion" ADD CONSTRAINT "ProductVersion_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Listing" ADD CONSTRAINT "Listing_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Listing" ADD CONSTRAINT "Listing_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Listing" ADD CONSTRAINT "Listing_currentPublishedRevisionId_fkey" FOREIGN KEY ("currentPublishedRevisionId") REFERENCES "ListingRevision"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingRevision" ADD CONSTRAINT "ListingRevision_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingRevision" ADD CONSTRAINT "ListingRevision_productVersionId_fkey" FOREIGN KEY ("productVersionId") REFERENCES "ProductVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingRevision" ADD CONSTRAINT "ListingRevision_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RightsDeclaration" ADD CONSTRAINT "RightsDeclaration_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "ListingRevision"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RightsDeclaration" ADD CONSTRAINT "RightsDeclaration_declaredByUserId_fkey" FOREIGN KEY ("declaredByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RightsEvidence" ADD CONSTRAINT "RightsEvidence_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "ListingRevision"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RightsEvidence" ADD CONSTRAINT "RightsEvidence_submittedByUserId_fkey" FOREIGN KEY ("submittedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingSubmission" ADD CONSTRAINT "ListingSubmission_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingSubmission" ADD CONSTRAINT "ListingSubmission_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "ListingRevision"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingSubmission" ADD CONSTRAINT "ListingSubmission_submittedByUserId_fkey" FOREIGN KEY ("submittedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingSubmission" ADD CONSTRAINT "ListingSubmission_assignedReviewerUserId_fkey" FOREIGN KEY ("assignedReviewerUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewDecision" ADD CONSTRAINT "ReviewDecision_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "ListingSubmission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewDecision" ADD CONSTRAINT "ReviewDecision_reviewerUserId_fkey" FOREIGN KEY ("reviewerUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingPublication" ADD CONSTRAINT "ListingPublication_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingPublication" ADD CONSTRAINT "ListingPublication_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "ListingRevision"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingPublication" ADD CONSTRAINT "ListingPublication_publisherUserId_fkey" FOREIGN KEY ("publisherUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingConflict" ADD CONSTRAINT "ListingConflict_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingConflict" ADD CONSTRAINT "ListingConflict_conflictedUserId_fkey" FOREIGN KEY ("conflictedUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingConflict" ADD CONSTRAINT "ListingConflict_recordedByUserId_fkey" FOREIGN KEY ("recordedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_listingRevisionId_fkey" FOREIGN KEY ("listingRevisionId") REFERENCES "ListingRevision"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_routedCreatorUserId_fkey" FOREIGN KEY ("routedCreatorUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_assignedSupportUserId_fkey" FOREIGN KEY ("assignedSupportUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InquiryMessage" ADD CONSTRAINT "InquiryMessage_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "Inquiry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InquiryMessage" ADD CONSTRAINT "InquiryMessage_authorUserId_fkey" FOREIGN KEY ("authorUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InquiryTransition" ADD CONSTRAINT "InquiryTransition_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "Inquiry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InquiryTransition" ADD CONSTRAINT "InquiryTransition_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupportAssignment" ADD CONSTRAINT "SupportAssignment_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "Inquiry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupportAssignment" ADD CONSTRAINT "SupportAssignment_assigneeUserId_fkey" FOREIGN KEY ("assigneeUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupportAssignment" ADD CONSTRAINT "SupportAssignment_assignedByUserId_fkey" FOREIGN KEY ("assignedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditEvent" ADD CONSTRAINT "AuditEvent_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
