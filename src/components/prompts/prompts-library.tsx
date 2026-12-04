"use client";

import { useState } from "react";
import { PromptCard } from "@/components/prompts/prompt-card";
import { PromptDetailDialog } from "@/components/prompts/prompt-detail-dialog";
import type { PublicPromptCard } from "@/types/prompts";

export function PromptsLibrary({ prompts }: { prompts: PublicPromptCard[] }) {
  const [selected, setSelected] = useState<PublicPromptCard | null>(null);
  const [open, setOpen] = useState(false);

  function handleOpen(prompt: PublicPromptCard) {
    setSelected(prompt);
    setOpen(true);
  }

  if (prompts.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
        No prompts published yet. Check back soon for ready-to-use AI prompts.
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {prompts.map((prompt) => (
          <PromptCard key={prompt.id} prompt={prompt} onOpen={handleOpen} />
        ))}
      </div>

      <PromptDetailDialog
        prompt={selected}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) {
            setSelected(null);
          }
        }}
      />
    </>
  );
}
