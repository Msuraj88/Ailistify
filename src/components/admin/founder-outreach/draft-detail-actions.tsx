"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import {
  adminArchiveFounderDraft,
  adminMarkInvitationStatus,
  adminRevokeFounderDraft,
  adminRotateClaimToken,
} from "@/actions/admin/founder-drafts";
import { Button } from "@/components/ui/button";

export function DraftDetailActions({
  draftId,
  status,
  claimUrl,
}: {
  draftId: string;
  status: string;
  claimUrl: string | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<void>) {
    startTransition(async () => {
      await action();
      router.refresh();
    });
  }

  const canManageInvite =
    status === "DRAFT" || status === "INVITED" || status === "EXPIRED";

  return (
    <div className="space-y-4">
      {claimUrl ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="font-semibold">Founder claim link</p>
              <p className="mt-1 break-all font-mono text-xs">{claimUrl}</p>
              <p className="mt-2 text-xs text-emerald-800/80">
                Paste this URL into your external email to the founder.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              className="shrink-0 border-emerald-300 bg-white"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(claimUrl);
                  toast.success("Claim link copied");
                } catch {
                  toast.error(
                    "Could not copy. Select and copy the link manually.",
                  );
                }
              }}
            >
              Copy link
            </Button>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
          No claim link yet. Click <strong>Generate claim link</strong> below.
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {canManageInvite ? (
          <>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() =>
                run(async () => {
                  const result = await adminRotateClaimToken({ id: draftId });
                  if (!result.success) {
                    toast.error(result.error);
                    return;
                  }
                  try {
                    await navigator.clipboard.writeText(result.data.claimUrl);
                    toast.success(
                      claimUrl
                        ? "Claim link regenerated and copied"
                        : "Claim link generated and copied",
                    );
                  } catch {
                    toast.success(
                      claimUrl
                        ? "Claim link regenerated"
                        : "Claim link generated",
                    );
                  }
                })
              }
            >
              {claimUrl ? "Regenerate claim link" : "Generate claim link"}
            </Button>

            <Button
              type="button"
              disabled={pending || !claimUrl}
              onClick={() =>
                run(async () => {
                  const result = await adminMarkInvitationStatus({
                    id: draftId,
                    status: "INVITED",
                  });
                  if (!result.success) {
                    toast.error(result.error);
                    return;
                  }
                  toast.success("Marked as invitation sent");
                })
              }
            >
              Mark invitation sent
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() =>
                run(async () => {
                  const result = await adminMarkInvitationStatus({
                    id: draftId,
                    status: "DRAFT",
                  });
                  if (!result.success) {
                    toast.error(result.error);
                    return;
                  }
                  toast.success("Marked as pending");
                })
              }
            >
              Mark pending
            </Button>

            <Button
              type="button"
              variant="destructive"
              disabled={pending}
              onClick={() =>
                run(async () => {
                  const result = await adminRevokeFounderDraft({ id: draftId });
                  if (!result.success) {
                    toast.error(result.error);
                    return;
                  }
                  toast.success("Invitation revoked");
                })
              }
            >
              Revoke
            </Button>
          </>
        ) : null}

        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() =>
            run(async () => {
              const result = await adminArchiveFounderDraft({ id: draftId });
              if (!result.success) {
                toast.error(result.error);
                return;
              }
              toast.success("Draft archived");
            })
          }
        >
          Archive
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        Email is sent from your external outreach platform. Copy the claim link
        above into that email, then mark the invitation as sent.
      </p>
    </div>
  );
}
