"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createAdminPrompt, updateAdminPrompt } from "@/actions/admin/prompts";
import { PromptThumbnailUpload } from "@/components/admin/prompts/prompt-thumbnail-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { AdminPromptDetail } from "@/types/admin-prompts";
import type { PromptFormInput } from "@/validations/admin-prompts";

type PromptFormProps = {
  mode: "create" | "edit";
  initial?: AdminPromptDetail;
};

export function PromptForm({ mode, initial }: PromptFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [thumbnailUrl, setThumbnailUrl] = useState(initial?.thumbnailUrl ?? "");
  const [supportingText, setSupportingText] = useState(
    initial?.supportingText ?? "",
  );
  const [guide, setGuide] = useState(initial?.guide ?? "");
  const [content, setContent] = useState(initial?.content ?? "");

  function buildPayload(status: "DRAFT" | "PUBLISHED"): PromptFormInput {
    return {
      title,
      description,
      category,
      thumbnailUrl,
      supportingText,
      guide,
      content,
      status,
    };
  }

  function submit(status: "DRAFT" | "PUBLISHED") {
    startTransition(async () => {
      const payload = buildPayload(status);
      const result =
        mode === "edit" && initial
          ? await updateAdminPrompt(initial.id, payload)
          : await createAdminPrompt(payload);

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success(
        status === "PUBLISHED"
          ? mode === "edit"
            ? "Prompt updated and published"
            : "Prompt published"
          : mode === "edit"
            ? "Draft saved"
            : "Draft created",
      );
      router.push("/admin/resources/prompts");
      router.refresh();
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="space-y-4 rounded-xl border bg-background p-5">
        <div>
          <h2 className="text-lg font-semibold">Basic Information</h2>
          <p className="text-sm text-muted-foreground">
            Card details shown on the public Prompts listing.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="title">Prompt Title *</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Product Launch Announcement"
            disabled={pending}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Short Description *</Label>
          <Input
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={180}
            placeholder="One-line description for the prompt card"
            disabled={pending}
          />
          <p className="text-xs text-muted-foreground">
            {description.length}/180
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Input
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Marketing, Design, Coding"
            disabled={pending}
          />
        </div>

        <div className="space-y-2">
          <Label>Thumbnail *</Label>
          <PromptThumbnailUpload
            value={thumbnailUrl}
            onChange={setThumbnailUrl}
            disabled={pending}
          />
        </div>
      </section>

      <section className="space-y-4 rounded-xl border bg-background p-5">
        <div>
          <h2 className="text-lg font-semibold">Supporting Text</h2>
          <p className="text-sm text-muted-foreground">
            Shown below the title in the public prompt dialog.
          </p>
        </div>
        <Textarea
          value={supportingText}
          onChange={(e) => setSupportingText(e.target.value)}
          rows={5}
          placeholder="Briefly explain what this prompt does and what users can create with it..."
          disabled={pending}
        />
      </section>

      <section className="space-y-4 rounded-xl border bg-background p-5">
        <div>
          <h2 className="text-lg font-semibold">Usage Guide</h2>
          <p className="text-sm text-muted-foreground">
            Optional. Appears as “How to Use This Prompt” in the public dialog.
            Leave blank to hide the section.
          </p>
        </div>
        <Textarea
          value={guide}
          onChange={(e) => setGuide(e.target.value)}
          rows={8}
          placeholder="Explain how to use this prompt, recommended AI tools, steps to follow, settings, or any important tips..."
          disabled={pending}
        />
      </section>

      <section className="space-y-4 rounded-xl border bg-background p-5">
        <div>
          <h2 className="text-lg font-semibold">Prompt Content</h2>
          <p className="text-sm text-muted-foreground">
            This is the only text copied by the public “Copy Prompt” button.
          </p>
        </div>
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={12}
          className="font-mono text-sm"
          placeholder="Paste or write the full prompt here..."
          disabled={pending}
        />
      </section>

      <section className="space-y-4 rounded-xl border bg-background p-5">
        <div>
          <h2 className="text-lg font-semibold">Publishing Settings</h2>
          {mode === "edit" && initial ? (
            <p className="text-sm text-muted-foreground">
              Public slug stays{" "}
              <span className="font-mono text-foreground">/{initial.slug}</span>{" "}
              so existing links do not change.
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              A unique slug is generated from the title when you save.
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => submit("DRAFT")}
          >
            {pending ? "Saving…" : "Save as Draft"}
          </Button>
          <Button
            type="button"
            disabled={pending}
            onClick={() => submit("PUBLISHED")}
          >
            {pending
              ? "Saving…"
              : mode === "edit"
                ? "Update Prompt"
                : "Publish Prompt"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={pending}
            onClick={() => router.push("/admin/resources/prompts")}
          >
            Cancel
          </Button>
        </div>
      </section>
    </div>
  );
}
