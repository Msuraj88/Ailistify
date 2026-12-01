import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { FounderDraftStatus } from "@/generated/prisma/client";

const styles: Record<FounderDraftStatus, string> = {
  DRAFT: "border-slate-300 bg-slate-50 text-slate-700",
  INVITED: "border-sky-300 bg-sky-50 text-sky-800",
  CLAIMED: "border-violet-300 bg-violet-50 text-violet-800",
  EDITING: "border-amber-300 bg-amber-50 text-amber-800",
  SUBMITTED: "border-blue-300 bg-blue-50 text-blue-800",
  PUBLISHED: "border-emerald-300 bg-emerald-50 text-emerald-800",
  EXPIRED: "border-orange-300 bg-orange-50 text-orange-800",
  REVOKED: "border-rose-300 bg-rose-50 text-rose-800",
  ARCHIVED: "border-zinc-300 bg-zinc-50 text-zinc-600",
};

const labels: Record<FounderDraftStatus, string> = {
  DRAFT: "Pending invite",
  INVITED: "Invitation sent",
  CLAIMED: "Claimed",
  EDITING: "Editing",
  SUBMITTED: "Submitted",
  PUBLISHED: "Published",
  EXPIRED: "Expired",
  REVOKED: "Revoked",
  ARCHIVED: "Archived",
};

export function DraftStatusBadge({
  status,
  className,
}: {
  status: FounderDraftStatus;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn(styles[status], className)}>
      {labels[status]}
    </Badge>
  );
}
