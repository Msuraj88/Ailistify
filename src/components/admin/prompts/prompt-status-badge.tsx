import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { PromptStatus } from "@/generated/prisma/client";

const styles: Record<PromptStatus, string> = {
  DRAFT: "border-slate-300 bg-slate-50 text-slate-700",
  PUBLISHED: "border-emerald-300 bg-emerald-50 text-emerald-800",
};

export function PromptStatusBadge({
  status,
  className,
}: {
  status: PromptStatus;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn(styles[status], className)}>
      {status === "PUBLISHED" ? "Published" : "Draft"}
    </Badge>
  );
}
