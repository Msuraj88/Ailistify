import { PromptsManager } from "@/components/admin/prompts/prompts-manager";
import { createMetadata } from "@/lib/metadata";
import { getAdminPrompts } from "@/services/admin/prompts";
import { promptListFiltersSchema } from "@/validations/admin-prompts";

export const metadata = createMetadata({
  title: "Prompts",
  description: "Manage AI prompts in the AIListify admin.",
});

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminPromptsPage({ searchParams }: PageProps) {
  const rawParams = await searchParams;
  const normalizedParams = Object.fromEntries(
    Object.entries(rawParams).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[0] : value,
    ]),
  );

  const filters = promptListFiltersSchema.parse(normalizedParams);
  const result = await getAdminPrompts(filters);

  return (
    <PromptsManager
      prompts={result.prompts}
      total={result.total}
      totalPages={result.totalPages}
      filters={filters}
    />
  );
}
