"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { analyzeToolFromUrl } from "@/actions/analyze-tool";
import { adminCreateFounderDraft } from "@/actions/admin/founder-drafts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type CategoryOption = { id: string; name: string };

export function CreateFounderDraftForm({
  categories,
}: {
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [analyzing, setAnalyzing] = useState(false);
  const [claimUrl, setClaimUrl] = useState<string | null>(null);

  const [toolName, setToolName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [founderEmail, setFounderEmail] = useState("");
  const [founderName, setFounderName] = useState("");
  const [tagline, setTagline] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [logo, setLogo] = useState("");
  const [categoryId, setCategoryId] = useState("");

  async function handleAnalyze() {
    if (!websiteUrl.trim()) {
      toast.error("Enter a website URL first.");
      return;
    }

    setAnalyzing(true);
    try {
      const result = await analyzeToolFromUrl({ url: websiteUrl.trim() });
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      setToolName(result.data.name || toolName);
      setTagline(result.data.shortDescription || tagline);
      setShortDescription(result.data.shortDescription || shortDescription);
      setFullDescription(result.data.fullDescription || fullDescription);
      setLogo(result.data.logo || logo);
      if (result.data.categoryId) {
        setCategoryId(result.data.categoryId);
      }
      toast.success("Website research applied. Review before creating.");
    } finally {
      setAnalyzing(false);
    }
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    startTransition(async () => {
      const result = await adminCreateFounderDraft({
        toolName,
        websiteUrl,
        founderEmail,
        founderName,
        generateClaimToken: true,
        draftData: {
          tagline,
          shortDescription,
          fullDescription,
          logo,
          categoryId,
        },
      });

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      setClaimUrl(result.data.claimUrl);
      toast.success("Founder draft created.");
      if (result.data.claimUrl) {
        try {
          await navigator.clipboard.writeText(result.data.claimUrl);
          toast.message("Claim link copied to clipboard");
        } catch {
          // ignore clipboard failures
        }
      }
      router.push(`/admin/founder-outreach/drafts/${result.data.id}`);
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-xl border bg-background p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="websiteUrl">Website URL *</Label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              id="websiteUrl"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://example.com"
              required
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleAnalyze()}
              disabled={analyzing || pending}
            >
              {analyzing ? "Researching…" : "Research website"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Research uses publicly available page metadata. Review all suggested
            fields before creating the draft.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="toolName">Tool name *</Label>
          <Input
            id="toolName"
            value={toolName}
            onChange={(e) => setToolName(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="founderEmail">Founder email *</Label>
          <Input
            id="founderEmail"
            type="email"
            value={founderEmail}
            onChange={(e) => setFounderEmail(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="founderName">Founder name</Label>
          <Input
            id="founderName"
            value={founderName}
            onChange={(e) => setFounderName(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="categoryId">Primary category</Label>
          <select
            id="categoryId"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="logo">Logo URL</Label>
          <Input
            id="logo"
            value={logo}
            onChange={(e) => setLogo(e.target.value)}
            placeholder="https://"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="tagline">Tagline / short description</Label>
          <Textarea
            id="tagline"
            value={shortDescription || tagline}
            onChange={(e) => {
              setTagline(e.target.value);
              setShortDescription(e.target.value);
            }}
            rows={3}
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="fullDescription">Description</Label>
          <Textarea
            id="fullDescription"
            value={fullDescription}
            onChange={(e) => setFullDescription(e.target.value)}
            rows={6}
          />
        </div>
      </div>

      {claimUrl ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
          Claim link: <span className="break-all font-mono">{claimUrl}</span>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending || analyzing}>
          {pending ? "Creating…" : "Create founder draft"}
        </Button>
      </div>
    </form>
  );
}
