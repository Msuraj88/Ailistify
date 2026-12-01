import { FounderDraftsTable } from "@/components/admin/founder-outreach/drafts-table";
import { createMetadata } from "@/lib/metadata";
import { prisma } from "@/lib/prisma";
import { FounderDraftStatus } from "@/generated/prisma/client";

export const metadata = createMetadata({
  title: "Claimed Listings",
  description: "Founder drafts that have been claimed or submitted.",
});

export default async function ClaimedListingsPage() {
  const drafts = await prisma.founderDraft.findMany({
    where: {
      status: {
        in: [
          FounderDraftStatus.CLAIMED,
          FounderDraftStatus.EDITING,
          FounderDraftStatus.SUBMITTED,
          FounderDraftStatus.PUBLISHED,
        ],
      },
    },
    orderBy: { claimedAt: "desc" },
    include: {
      createdByAdmin: {
        select: { id: true, name: true, email: true },
      },
      claimedByUser: {
        select: { id: true, name: true, email: true },
      },
      tool: {
        select: {
          id: true,
          slug: true,
          status: true,
          listingPlan: true,
          paymentStatus: true,
        },
      },
      _count: { select: { events: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Claimed Listings
        </h1>
        <p className="mt-1 text-muted-foreground">
          Drafts claimed by founders, including editing and submitted states.
        </p>
      </div>
      <FounderDraftsTable drafts={drafts} />
    </div>
  );
}
