import Link from "next/link";
import { notFound } from "next/navigation";
import { DraftDetailActions } from "@/components/admin/founder-outreach/draft-detail-actions";
import { DraftStatusBadge } from "@/components/admin/founder-outreach/draft-status-badge";
import { Button } from "@/components/ui/button";
import { parseDraftData } from "@/lib/founder-claim/draft-data";
import { createMetadata } from "@/lib/metadata";
import {
  buildClaimUrl,
  getFounderDraftById,
} from "@/services/founder-draft";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const draft = await getFounderDraftById(id);
  return createMetadata({
    title: draft ? draft.toolName : "Founder Draft",
    description: "Founder draft details and invitation controls.",
  });
}

export default async function FounderDraftDetailPage({ params }: PageProps) {
  const { id } = await params;
  const draft = await getFounderDraftById(id);
  if (!draft) {
    notFound();
  }

  const data = parseDraftData(draft.draftData);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {draft.toolName}
            </h1>
            <DraftStatusBadge status={draft.status} />
          </div>
          <p className="text-muted-foreground">
            <a
              href={draft.websiteUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:underline"
            >
              {draft.websiteUrl}
            </a>
          </p>
          <p className="text-sm text-muted-foreground">
            Founder: {draft.founderName || "—"} · {draft.founderEmail}
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/founder-outreach/drafts">Back to drafts</Link>
        </Button>
      </div>

      <div className="rounded-xl border bg-background p-5">
        <h2 className="text-lg font-semibold">Invitation controls</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Claim clicks: {draft.claimAccessCount}
          {draft.invitationSentAt
            ? ` · Sent ${draft.invitationSentAt.toLocaleString()}`
            : " · Not marked sent yet"}
        </p>
        <div className="mt-4">
          <DraftDetailActions
            draftId={draft.id}
            status={draft.status}
            claimUrl={draft.claimToken ? buildClaimUrl(draft.claimToken) : null}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border bg-background p-5">
          <h2 className="text-lg font-semibold">Draft preview</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-muted-foreground">Tagline</dt>
              <dd>{data.tagline || data.shortDescription || "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Description</dt>
              <dd className="whitespace-pre-wrap">
                {data.fullDescription || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Logo</dt>
              <dd className="break-all">{data.logo || "—"}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border bg-background p-5">
          <h2 className="text-lg font-semibold">Activity</h2>
          <ul className="mt-4 space-y-3">
            {draft.events.length === 0 ? (
              <li className="text-sm text-muted-foreground">No events yet.</li>
            ) : (
              draft.events.map((event) => (
                <li key={event.id} className="border-b pb-3 last:border-0">
                  <p className="text-sm font-medium">{event.type}</p>
                  <p className="text-sm text-muted-foreground">
                    {event.message || "—"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {event.createdAt.toLocaleString()}
                  </p>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      {draft.tool ? (
        <div className="rounded-xl border bg-background p-5 text-sm">
          <h2 className="text-lg font-semibold">Linked submission</h2>
          <p className="mt-2">
            Tool status: {draft.tool.status} · Plan: {draft.tool.listingPlan} ·
            Payment: {draft.tool.paymentStatus}
          </p>
          <Button asChild className="mt-3" variant="outline" size="sm">
            <Link href={`/admin/tools/${draft.tool.id}/edit`}>
              Open in Tools
            </Link>
          </Button>
        </div>
      ) : null}
    </div>
  );
}
