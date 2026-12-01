import { Suspense } from "react";
import { FounderDraftsFilters } from "@/components/admin/founder-outreach/drafts-filters";
import { FounderDraftsTable } from "@/components/admin/founder-outreach/drafts-table";
import { createMetadata } from "@/lib/metadata";
import { listFounderDrafts } from "@/services/founder-draft";
import { founderDraftListFiltersSchema } from "@/validations/founder-draft";

export const metadata = createMetadata({
  title: "Invitations",
  description: "Track founder invitation status.",
});

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function InvitationsPage({ searchParams }: PageProps) {
  const rawParams = await searchParams;
  const normalizedParams = Object.fromEntries(
    Object.entries(rawParams).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[0] : value,
    ]),
  );

  const filters = founderDraftListFiltersSchema.parse({
    ...normalizedParams,
    status:
      normalizedParams.status && normalizedParams.status !== "ALL"
        ? normalizedParams.status
        : "INVITED",
  });

  const result = await listFounderDrafts(filters);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Invitations
        </h1>
        <p className="mt-1 text-muted-foreground">
          Drafts marked as invitation sent. Update status manually after
          sending from your email platform.
        </p>
      </div>
      <Suspense fallback={null}>
        <FounderDraftsFilters />
      </Suspense>
      <FounderDraftsTable drafts={result.drafts} />
    </div>
  );
}
