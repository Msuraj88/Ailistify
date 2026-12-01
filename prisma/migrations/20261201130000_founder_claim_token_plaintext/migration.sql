-- AlterTable
ALTER TABLE "FounderDraft" ADD COLUMN "claimToken" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "FounderDraft_claimToken_key" ON "FounderDraft"("claimToken");
