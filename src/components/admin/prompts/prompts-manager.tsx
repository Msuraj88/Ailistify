"use client";

import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { AdminSearchBar } from "@/components/admin/admin-search-bar";
import { PromptsPagination } from "@/components/admin/prompts/prompts-pagination";
import { PromptsTable } from "@/components/admin/prompts/prompts-table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { AdminPromptListItem } from "@/types/admin-prompts";
import type { PromptListFilters } from "@/validations/admin-prompts";

type PromptsManagerProps = {
  prompts: AdminPromptListItem[];
  total: number;
  totalPages: number;
  filters: PromptListFilters;
};

function SearchSkeleton() {
  return <Skeleton className="h-10 w-full" />;
}

export function PromptsManager({
  prompts,
  total,
  totalPages,
  filters,
}: PromptsManagerProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Prompts
          </h1>
          <p className="mt-1 text-muted-foreground">
            Manage the public AI Prompts Library.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/resources/prompts/new">
            <Plus className="h-4 w-4" />
            Add New Prompt
          </Link>
        </Button>
      </div>

      <Suspense fallback={<SearchSkeleton />}>
        <AdminSearchBar
          basePath="/admin/resources/prompts"
          placeholder="Search prompts by title..."
        />
      </Suspense>

      <PromptsTable prompts={prompts} />

      <PromptsPagination
        filters={filters}
        total={total}
        totalPages={totalPages}
      />
    </div>
  );
}
