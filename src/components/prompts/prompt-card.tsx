"use client";

import Image from "next/image";
import { buildImageKitUrl } from "@/lib/imagekit/client";
import type { PublicPromptCard } from "@/types/prompts";

type PromptCardProps = {
  prompt: PublicPromptCard;
  onOpen: (prompt: PublicPromptCard) => void;
};

export function PromptCard({ prompt, onOpen }: PromptCardProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen(prompt)}
      className="group flex w-full flex-col overflow-hidden rounded-xl border bg-card text-left transition-all hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="aspect-[16/9] overflow-hidden bg-muted">
        <Image
          src={buildImageKitUrl(prompt.thumbnailUrl, "card")}
          alt=""
          width={640}
          height={360}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        {prompt.category ? (
          <span className="inline-flex w-fit rounded-md border bg-muted/50 px-2 py-0.5 text-xs font-medium text-muted-foreground">
            {prompt.category}
          </span>
        ) : null}
        <h2 className="text-lg font-semibold tracking-tight group-hover:text-primary">
          {prompt.title}
        </h2>
        <p className="line-clamp-1 text-sm text-muted-foreground">
          {prompt.description}
        </p>
      </div>
    </button>
  );
}
