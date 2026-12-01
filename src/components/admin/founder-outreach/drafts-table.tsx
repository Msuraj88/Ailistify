import Link from "next/link";
import { DraftStatusBadge } from "@/components/admin/founder-outreach/draft-status-badge";
import type { FounderDraftStatus } from "@/generated/prisma/client";

type DraftRow = {
  id: string;
  toolName: string;
  websiteUrl: string;
  founderEmail: string;
  founderName: string | null;
  status: FounderDraftStatus;
  invitationSentAt: Date | null;
  claimedAt: Date | null;
  createdAt: Date;
  createdByAdmin: { name: string | null; email: string };
};

export function FounderDraftsTable({ drafts }: { drafts: DraftRow[] }) {
  if (drafts.length === 0) {
    return (
      <div className="rounded-xl border bg-background p-8 text-center text-sm text-muted-foreground">
        No founder drafts found.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-background">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="border-b bg-muted/40 text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Tool</th>
              <th className="px-4 py-3 font-medium">Founder</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Invite</th>
              <th className="px-4 py-3 font-medium">Created</th>
            </tr>
          </thead>
          <tbody>
            {drafts.map((draft) => (
              <tr key={draft.id} className="border-b last:border-0">
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/founder-outreach/drafts/${draft.id}`}
                    className="font-medium text-foreground hover:underline"
                  >
                    {draft.toolName}
                  </Link>
                  <p className="mt-0.5 max-w-xs truncate text-xs text-muted-foreground">
                    {draft.websiteUrl}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <p>{draft.founderName || "—"}</p>
                  <p className="text-xs text-muted-foreground">
                    {draft.founderEmail}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <DraftStatusBadge status={draft.status} />
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {draft.invitationSentAt
                    ? `Sent ${draft.invitationSentAt.toLocaleDateString()}`
                    : "Pending"}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {draft.createdAt.toLocaleDateString()}
                  <p>
                    {draft.createdByAdmin.name || draft.createdByAdmin.email}
                  </p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
