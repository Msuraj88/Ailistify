"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { DeletePromptDialog } from "@/components/admin/prompts/delete-prompt-dialog";
import { PromptStatusBadge } from "@/components/admin/prompts/prompt-status-badge";
import { Button } from "@/components/ui/button";
import { buildImageKitUrl } from "@/lib/imagekit/client";
import type { AdminPromptListItem } from "@/types/admin-prompts";

function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export function PromptsTable({ prompts }: { prompts: AdminPromptListItem[] }) {
  const [deleteTarget, setDeleteTarget] = useState<AdminPromptListItem | null>(
    null,
  );

  if (prompts.length === 0) {
    return (
      <div className="rounded-xl border bg-background p-10 text-center text-sm text-muted-foreground">
        No prompts yet. Create your first prompt to get started.
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-xl border bg-background">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="border-b bg-muted/40 text-left text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Thumbnail</th>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {prompts.map((prompt) => (
                <tr key={prompt.id} className="border-b last:border-0">
                  <td className="px-4 py-3">
                    <div className="relative h-12 w-20 overflow-hidden rounded-md border bg-muted">
                      <Image
                        src={buildImageKitUrl(prompt.thumbnailUrl, "thumbnail")}
                        alt=""
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{prompt.title}</p>
                    <p className="mt-0.5 max-w-xs truncate text-xs text-muted-foreground">
                      {prompt.description}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {prompt.category || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <PromptStatusBadge status={prompt.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {formatDate(prompt.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Button asChild variant="ghost" size="icon">
                        <Link
                          href={`/admin/resources/prompts/${prompt.id}/edit`}
                          aria-label={`Edit ${prompt.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${prompt.title}`}
                        onClick={() => setDeleteTarget(prompt)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <DeletePromptDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
          }
        }}
        prompt={deleteTarget}
      />
    </>
  );
}
