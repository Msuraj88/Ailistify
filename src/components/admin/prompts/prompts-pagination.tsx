import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PromptListFilters } from "@/validations/admin-prompts";

type PromptsPaginationProps = {
  filters: PromptListFilters;
  total: number;
  totalPages: number;
};

function buildPageHref(filters: PromptListFilters, page: number) {
  const params = new URLSearchParams();

  if (filters.q) {
    params.set("q", filters.q);
  }
  if (filters.status && filters.status !== "ALL") {
    params.set("status", filters.status);
  }
  if (page > 1) {
    params.set("page", String(page));
  }

  const query = params.toString();
  return query
    ? `/admin/resources/prompts?${query}`
    : "/admin/resources/prompts";
}

export function PromptsPagination({
  filters,
  total,
  totalPages,
}: PromptsPaginationProps) {
  const start = total === 0 ? 0 : (filters.page - 1) * filters.pageSize + 1;
  const end = Math.min(filters.page * filters.pageSize, total);
  const prevPage = filters.page > 1 ? filters.page - 1 : null;
  const nextPage = filters.page < totalPages ? filters.page + 1 : null;

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted-foreground">
        Showing {start}–{end} of {total.toLocaleString()} prompts
      </p>

      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" asChild disabled={!prevPage}>
          {prevPage ? (
            <Link href={buildPageHref(filters, prevPage)}>
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Link>
          ) : (
            <span>
              <ChevronLeft className="h-4 w-4" />
              Previous
            </span>
          )}
        </Button>

        <span className="text-sm text-muted-foreground">
          Page {filters.page} of {totalPages}
        </span>

        <Button variant="outline" size="sm" asChild disabled={!nextPage}>
          {nextPage ? (
            <Link href={buildPageHref(filters, nextPage)}>
              Next
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <span>
              Next
              <ChevronRight className="h-4 w-4" />
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}
