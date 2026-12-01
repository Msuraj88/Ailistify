import Link from "next/link";
import { Suspense } from "react";
import { FounderDraftsFilters } from "@/components/admin/founder-outreach/drafts-filters";
import { FounderDraftsTable } from "@/components/admin/founder-outreach/drafts-table";
import { Button } from "@/components/ui/button";
import { createMetadata } from "@/lib/metadata";
import { listFounderDrafts } from "@/services/founder-draft";
import { founderDraftListFiltersSchema } from "@/validations/founder-draft";

export const metadata = createMetadata({
  title: "Draft Listings",
  description: "Browse and manage founder draft listings.",
});

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function FounderDraftsPage({ searchParams }: PageProps) {
  const rawParams = await searchParams;
  const normalizedParams = Object.fromEntries(
    Object.entries(rawParams).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[0] : value,
    ]),
  );
  const filters = founderDraftListFiltersSchema.parse(normalizedParams);
  const result = await listFounderDrafts(filters);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Draft Listings
          </h1>
          <p className="mt-1 text-muted-foreground">
            Private founder drafts. Nothing is public until the founder
            submits and you approve.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/founder-outreach/drafts/new">
            Create Founder Draft
          </Link>
        </Button>
      </div>

      <Suspense fallback={null}>
        <FounderDraftsFilters />
      </Suspense>

      <FounderDraftsTable drafts={result.drafts} />

      <p className="text-sm text-muted-foreground">
        Showing page {result.page} of {result.totalPages} ({result.total}{" "}
        total)
      </p>
    </div>
  );
}
