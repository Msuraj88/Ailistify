import Link from "next/link";
import { notFound } from "next/navigation";
import { PromptForm } from "@/components/admin/prompts/prompt-form";
import { Button } from "@/components/ui/button";
import { createMetadata } from "@/lib/metadata";
import { getAdminPromptById } from "@/services/admin/prompts";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const prompt = await getAdminPromptById(id);
  return createMetadata({
    title: prompt ? `Edit ${prompt.title}` : "Edit Prompt",
    description: "Edit an AIListify prompt.",
  });
}

export default async function EditPromptPage({ params }: PageProps) {
  const { id } = await params;
  const prompt = await getAdminPromptById(id);

  if (!prompt) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Edit Prompt
          </h1>
          <p className="mt-1 text-muted-foreground">{prompt.title}</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/resources/prompts">Back to prompts</Link>
        </Button>
      </div>
      <PromptForm mode="edit" initial={prompt} />
    </div>
  );
}
