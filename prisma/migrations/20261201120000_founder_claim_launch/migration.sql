-- CreateEnum
CREATE TYPE "FounderDraftStatus" AS ENUM ('DRAFT', 'INVITED', 'CLAIMED', 'EDITING', 'SUBMITTED', 'PUBLISHED', 'EXPIRED', 'REVOKED', 'ARCHIVED');

-- CreateTable
CREATE TABLE "FounderDraft" (
    "id" TEXT NOT NULL,
    "toolName" VARCHAR(100) NOT NULL,
    "websiteUrl" VARCHAR(500) NOT NULL,
    "founderEmail" VARCHAR(255) NOT NULL,
    "founderName" VARCHAR(120),
    "draftData" JSONB,
    "status" "FounderDraftStatus" NOT NULL DEFAULT 'DRAFT',
    "claimTokenHash" TEXT,
    "invitationExpiresAt" TIMESTAMP(3),
    "invitationSentAt" TIMESTAMP(3),
    "claimedAt" TIMESTAMP(3),
    "submittedAt" TIMESTAMP(3),
    "claimLinkAccessedAt" TIMESTAMP(3),
    "claimAccessCount" INTEGER NOT NULL DEFAULT 0,
    "listingPlan" "ListingPlan",
    "toolId" TEXT,
    "claimedByUserId" TEXT,
    "createdByAdminId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FounderDraft_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FounderDraftEvent" (
    "id" TEXT NOT NULL,
    "draftId" TEXT NOT NULL,
    "type" VARCHAR(64) NOT NULL,
    "message" TEXT,
    "metadata" JSONB,
    "actorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FounderDraftEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OutreachSuppression" (
    "id" TEXT NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "reason" VARCHAR(255),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OutreachSuppression_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FounderDraft_claimTokenHash_key" ON "FounderDraft"("claimTokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "FounderDraft_toolId_key" ON "FounderDraft"("toolId");

-- CreateIndex
CREATE INDEX "FounderDraft_status_idx" ON "FounderDraft"("status");

-- CreateIndex
CREATE INDEX "FounderDraft_founderEmail_idx" ON "FounderDraft"("founderEmail");

-- CreateIndex
CREATE INDEX "FounderDraft_websiteUrl_idx" ON "FounderDraft"("websiteUrl");

-- CreateIndex
CREATE INDEX "FounderDraft_toolName_idx" ON "FounderDraft"("toolName");

-- CreateIndex
CREATE INDEX "FounderDraft_claimedByUserId_idx" ON "FounderDraft"("claimedByUserId");

-- CreateIndex
CREATE INDEX "FounderDraft_createdByAdminId_idx" ON "FounderDraft"("createdByAdminId");

-- CreateIndex
CREATE INDEX "FounderDraft_invitationExpiresAt_idx" ON "FounderDraft"("invitationExpiresAt");

-- CreateIndex
CREATE INDEX "FounderDraft_createdAt_idx" ON "FounderDraft"("createdAt" DESC);

-- CreateIndex
CREATE INDEX "FounderDraft_status_createdAt_idx" ON "FounderDraft"("status", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "FounderDraftEvent_draftId_createdAt_idx" ON "FounderDraftEvent"("draftId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "FounderDraftEvent_type_idx" ON "FounderDraftEvent"("type");

-- CreateIndex
CREATE UNIQUE INDEX "OutreachSuppression_email_key" ON "OutreachSuppression"("email");

-- CreateIndex
CREATE INDEX "OutreachSuppression_createdAt_idx" ON "OutreachSuppression"("createdAt" DESC);

-- AddForeignKey
ALTER TABLE "FounderDraft" ADD CONSTRAINT "FounderDraft_toolId_fkey" FOREIGN KEY ("toolId") REFERENCES "Tool"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FounderDraft" ADD CONSTRAINT "FounderDraft_claimedByUserId_fkey" FOREIGN KEY ("claimedByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FounderDraft" ADD CONSTRAINT "FounderDraft_createdByAdminId_fkey" FOREIGN KEY ("createdByAdminId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FounderDraftEvent" ADD CONSTRAINT "FounderDraftEvent_draftId_fkey" FOREIGN KEY ("draftId") REFERENCES "FounderDraft"("id") ON DELETE CASCADE ON UPDATE CASCADE;
