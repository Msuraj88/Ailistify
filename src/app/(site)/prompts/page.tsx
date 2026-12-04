import { PromptsLibrary } from "@/components/prompts/prompts-library";
import { createSeoMetadata } from "@/lib/metadata";
import { getPublishedPrompts } from "@/services/prompts";

export const metadata = createSeoMetadata({
  title: "AI Prompts Library",
  description:
    "Discover ready-to-use AI prompts to create, design, automate, and work smarter with AIListify.",
  path: "/prompts",
});

export default async function PromptsPage() {
  const prompts = await getPublishedPrompts();

  return (
    <div className="container mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <div className="mb-10 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          AI Prompts Library
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Discover ready-to-use AI prompts to create, design, automate, and work
          smarter.
        </p>
      </div>

      <PromptsLibrary prompts={prompts} />
    </div>
  );
}
