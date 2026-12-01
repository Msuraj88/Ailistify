import Link from "next/link";
import { FounderDraftsTable } from "@/components/admin/founder-outreach/drafts-table";
import { FounderOutreachStatsCards } from "@/components/admin/founder-outreach/stats-cards";
import { Button } from "@/components/ui/button";
import { createMetadata } from "@/lib/metadata";
import {
  getFounderOutreachStats,
  listFounderDrafts,
} from "@/services/founder-draft";

export const metadata = createMetadata({
  title: "Founder Outreach",
  description: "Manage founder draft invitations and claim status.",
});

export default async function FounderOutreachPage() {
  const [stats, recent] = await Promise.all([
    getFounderOutreachStats(),
    listFounderDrafts({ q: "", status: "ALL", page: 1, pageSize: 8 }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Founder Outreach
          </h1>
          <p className="mt-1 text-muted-foreground">
            Create private drafts, copy claim links for external email, and
            track founder claims.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/founder-outreach/drafts/new">
            Create Founder Draft
          </Link>
        </Button>
      </div>

      <FounderOutreachStatsCards stats={stats} />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent drafts</h2>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/founder-outreach/drafts">View all</Link>
          </Button>
        </div>
        <FounderDraftsTable drafts={recent.drafts} />
      </div>
    </div>
  );
}
