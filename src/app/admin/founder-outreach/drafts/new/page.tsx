import { CreateFounderDraftForm } from "@/components/admin/founder-outreach/create-draft-form";
import { createMetadata } from "@/lib/metadata";
import { getAdminToolCategories } from "@/services/admin/tools";

export const metadata = createMetadata({
  title: "Create Founder Draft",
  description: "Create a private founder draft listing.",
});

export default async function NewFounderDraftPage() {
  const categories = await getAdminToolCategories();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Create Founder Draft
        </h1>
        <p className="mt-1 text-muted-foreground">
          Prefill a private listing, generate a claim link, and send the invite
          from your email platform.
        </p>
      </div>
      <CreateFounderDraftForm categories={categories} />
    </div>
  );
}
