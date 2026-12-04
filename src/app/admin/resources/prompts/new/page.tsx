import Link from "next/link";
import { PromptForm } from "@/components/admin/prompts/prompt-form";
import { Button } from "@/components/ui/button";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Add Prompt",
  description: "Create a new prompt for the AIListify prompts library.",
});

export default function NewPromptPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Add New Prompt
          </h1>
          <p className="mt-1 text-muted-foreground">
            Create a draft or publish a prompt to the public library.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/resources/prompts">Back to prompts</Link>
        </Button>
      </div>
      <PromptForm mode="create" />
    </div>
  );
}
