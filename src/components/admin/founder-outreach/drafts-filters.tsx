"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Input } from "@/components/ui/input";
import { FOUNDER_DRAFT_STATUSES } from "@/validations/founder-draft";

const STATUS_OPTIONS = ["ALL", ...FOUNDER_DRAFT_STATUSES] as const;

export function FounderDraftsFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "ALL") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("page");
    startTransition(() => {
      router.push(`?${params.toString()}`);
    });
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-background p-4 sm:flex-row sm:items-center">
      <Input
        defaultValue={searchParams.get("q") ?? ""}
        placeholder="Search tool, email, or URL"
        className="sm:max-w-sm"
        disabled={pending}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            update("q", (event.target as HTMLInputElement).value);
          }
        }}
      />
      <select
        className="flex h-10 rounded-md border border-input bg-background px-3 text-sm"
        defaultValue={searchParams.get("status") ?? "ALL"}
        disabled={pending}
        onChange={(event) => update("status", event.target.value)}
      >
        {STATUS_OPTIONS.map((status) => (
          <option key={status} value={status}>
            {status === "ALL"
              ? "All statuses"
              : status === "DRAFT"
                ? "Pending invite"
                : status === "INVITED"
                  ? "Invitation sent"
                  : status}
          </option>
        ))}
      </select>
    </div>
  );
}
