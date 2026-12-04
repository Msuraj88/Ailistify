"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { PublicPromptCard } from "@/types/prompts";

type PromptDetailDialogProps = {
  prompt: PublicPromptCard | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function PromptDetailDialog({
  prompt,
  open,
  onOpenChange,
}: PromptDetailDialogProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setCopied(false);
      setCopyError(null);
    }
  }, [open, prompt?.id]);

  async function handleCopy() {
    if (!prompt) {
      return;
    }

    setCopyError(null);

    try {
      await navigator.clipboard.writeText(prompt.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError("Couldn’t copy. Select the prompt text and copy manually.");
    }
  }

  const guide = prompt?.guide?.trim() ?? "";
  const supportingText = prompt?.supportingText?.trim() ?? "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-2xl flex-col gap-0 overflow-hidden p-0 sm:rounded-xl">
        <div className="overflow-y-auto px-6 pb-6 pt-6">
          <DialogHeader className="space-y-3 text-left">
            <DialogTitle className="pr-8 text-2xl font-bold tracking-tight">
              {prompt?.title ?? "Prompt"}
            </DialogTitle>
            {supportingText ? (
              <DialogDescription className="whitespace-pre-wrap text-base text-muted-foreground">
                {supportingText}
              </DialogDescription>
            ) : (
              <DialogDescription className="sr-only">
                Prompt details and copyable content
              </DialogDescription>
            )}
          </DialogHeader>

          {guide ? (
            <section className="mt-6 rounded-lg border border-dashed bg-muted/30 p-4">
              <h3 className="text-sm font-semibold tracking-tight">
                How to Use This Prompt
              </h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {guide}
              </p>
            </section>
          ) : null}

          <section className="mt-6">
            <div className="max-h-[min(40vh,320px)] overflow-y-auto rounded-lg border bg-muted/40 p-4">
              <pre className="whitespace-pre-wrap break-words font-mono text-sm leading-relaxed text-foreground">
                {prompt?.content ?? ""}
              </pre>
            </div>
          </section>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center">
            <Button
              type="button"
              size="lg"
              className="w-full sm:w-auto"
              onClick={handleCopy}
              disabled={!prompt}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Prompt
                </>
              )}
            </Button>
            {copyError ? (
              <p className="text-sm text-destructive">{copyError}</p>
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
