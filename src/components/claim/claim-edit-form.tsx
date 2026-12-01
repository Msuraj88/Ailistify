"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  saveClaimedFounderDraft,
  submitClaimedFounderListing,
} from "@/actions/founder-claim";
import { startToolCheckout } from "@/actions/payments";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FREE_QUEUE_STATS, SUBMIT_PLAN_PRICES } from "@/lib/constants/tools";
import type { FounderDraftData } from "@/lib/founder-claim/draft-data";

type CategoryOption = { id: string; name: string };
type TagOption = { id: string; name: string };

type ClaimEditFormProps = {
  token: string;
  toolName: string;
  websiteUrl: string;
  founderEmail: string;
  founderName: string | null;
  draftData: FounderDraftData;
  categories: CategoryOption[];
  tags: TagOption[];
};

const STEPS = ["Basics", "Details", "Launch"] as const;

export function ClaimEditForm({
  token,
  toolName: initialName,
  websiteUrl: initialUrl,
  founderEmail,
  founderName: initialFounderName,
  draftData,
  categories,
  tags,
}: ClaimEditFormProps) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [pending, startTransition] = useTransition();
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">(
    "idle",
  );

  const [toolName, setToolName] = useState(initialName);
  const [websiteUrl, setWebsiteUrl] = useState(initialUrl);
  const [founderName, setFounderName] = useState(initialFounderName ?? "");
  const [shortDescription, setShortDescription] = useState(
    draftData.shortDescription || draftData.tagline || "",
  );
  const [fullDescription, setFullDescription] = useState(
    draftData.fullDescription || "",
  );
  const [logo, setLogo] = useState(draftData.logo || "");
  const [categoryId, setCategoryId] = useState(draftData.categoryId || "");
  const [tagIds, setTagIds] = useState<string[]>(draftData.tagIds || []);
  const [pricingModel, setPricingModel] = useState<
    "FREE" | "FREEMIUM" | "PAID"
  >((draftData.pricingModel as "FREE" | "FREEMIUM" | "PAID") || "FREEMIUM");
  const [twitterUrl, setTwitterUrl] = useState(draftData.twitterUrl || "");
  const [linkedinUrl, setLinkedinUrl] = useState(draftData.linkedinUrl || "");
  const [youtubeUrl, setYoutubeUrl] = useState(draftData.youtubeUrl || "");
  const [pricingUrl, setPricingUrl] = useState(draftData.pricingUrl || "");
  const [listingPlan, setListingPlan] = useState<
    "FREE" | "PRIORITY" | "FEATURED"
  >("FREE");

  const payload = useMemo(
    () => ({
      token,
      toolName,
      websiteUrl,
      founderName,
      draftData: {
        shortDescription,
        tagline: shortDescription,
        fullDescription,
        logo,
        categoryId,
        tagIds,
        pricingModel,
        twitterUrl,
        linkedinUrl,
        youtubeUrl,
        pricingUrl,
      },
    }),
    [
      token,
      toolName,
      websiteUrl,
      founderName,
      shortDescription,
      fullDescription,
      logo,
      categoryId,
      tagIds,
      pricingModel,
      twitterUrl,
      linkedinUrl,
      youtubeUrl,
      pricingUrl,
    ],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setSaveState("saving");
      void saveClaimedFounderDraft(payload).then((result) => {
        if (result.success) {
          setSaveState("saved");
        } else {
          setSaveState("idle");
        }
      });
    }, 900);
    return () => clearTimeout(timer);
  }, [payload]);

  function toggleTag(id: string) {
    setTagIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  function handleSubmit() {
    startTransition(async () => {
      const result = await submitClaimedFounderListing({
        token,
        listingPlan,
        toolName,
        websiteUrl,
        submitterEmail: founderEmail,
        categoryId,
        pricingModel,
        shortDescription,
        fullDescription,
        tagIds,
        logo,
        images: [],
        twitterUrl,
        linkedinUrl,
        youtubeUrl,
        pricingUrl,
      });

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      if (listingPlan !== "FREE") {
        const checkout = await startToolCheckout(
          result.data.toolId,
          listingPlan,
        );
        if (!checkout.success) {
          toast.error(checkout.error);
          router.push(`/claim/${token}/confirmation`);
          return;
        }
        window.location.href = checkout.data.approvalUrl;
        return;
      }

      router.push(`/claim/${token}/confirmation`);
    });
  }

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="border-b bg-background">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Logo />
          <p className="text-xs text-muted-foreground">
            {saveState === "saving"
              ? "Saving…"
              : saveState === "saved"
                ? "Draft saved"
                : "Autosave ready"}
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 lg:grid-cols-[1fr_280px] sm:px-6">
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Review your listing
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Prefill is editable. Nothing publishes until you submit.
            </p>
          </div>

          <div className="flex gap-2">
            {STEPS.map((label, index) => (
              <button
                key={label}
                type="button"
                onClick={() => setStep(index)}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  step === index
                    ? "bg-neutral-950 text-white"
                    : "bg-white text-muted-foreground"
                }`}
              >
                {index + 1}. {label}
              </button>
            ))}
          </div>

          {step === 0 ? (
            <div className="space-y-4 rounded-2xl border bg-background p-5">
              <div className="space-y-2">
                <Label>Tool name *</Label>
                <Input
                  value={toolName}
                  onChange={(e) => setToolName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Website URL *</Label>
                <Input
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Logo URL</Label>
                <Input value={logo} onChange={(e) => setLogo(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Short description *</Label>
                <Textarea
                  rows={3}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Full description *</Label>
                <Textarea
                  rows={8}
                  value={fullDescription}
                  onChange={(e) => setFullDescription(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Pricing model *</Label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={pricingModel}
                  onChange={(e) =>
                    setPricingModel(
                      e.target.value as "FREE" | "FREEMIUM" | "PAID",
                    )
                  }
                >
                  <option value="FREE">Free</option>
                  <option value="FREEMIUM">Freemium</option>
                  <option value="PAID">Paid</option>
                </select>
              </div>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="space-y-4 rounded-2xl border bg-background p-5">
              <div className="space-y-2">
                <Label>Primary category *</Label>
                <select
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
              <div className="space-y-2">
                <Label>Tags</Label>
                <div className="flex flex-wrap gap-2">
                  {tags.slice(0, 40).map((tag) => {
                    const selected = tagIds.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleTag(tag.id)}
                        className={`rounded-full border px-3 py-1 text-xs ${
                          selected
                            ? "border-neutral-950 bg-neutral-950 text-white"
                            : "bg-white"
                        }`}
                      >
                        {tag.name}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Founder name</Label>
                  <Input
                    value={founderName}
                    onChange={(e) => setFounderName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Contact email</Label>
                  <Input value={founderEmail} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Twitter / X</Label>
                  <Input
                    value={twitterUrl}
                    onChange={(e) => setTwitterUrl(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>LinkedIn</Label>
                  <Input
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>YouTube</Label>
                  <Input
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Pricing page</Label>
                  <Input
                    value={pricingUrl}
                    onChange={(e) => setPricingUrl(e.target.value)}
                  />
                </div>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              {(
                [
                  {
                    id: "FREE" as const,
                    title: "Free Listing",
                    price: "$0",
                    description: `Standard review queue (${FREE_QUEUE_STATS.reviewDaysMin}–${FREE_QUEUE_STATS.reviewDaysMax} days).`,
                  },
                  {
                    id: "PRIORITY" as const,
                    title: "Priority Listing",
                    price: `$${SUBMIT_PLAN_PRICES.PRIORITY}`,
                    description:
                      "Faster review placement in the priority queue.",
                  },
                  {
                    id: "FEATURED" as const,
                    title: "Listing + Featured",
                    price: `$${SUBMIT_PLAN_PRICES.FEATURED}`,
                    description:
                      "Priority review plus featured placement after approval.",
                  },
                ] as const
              ).map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setListingPlan(plan.id)}
                  className={`w-full rounded-2xl border p-5 text-left ${
                    listingPlan === plan.id
                      ? "border-neutral-950 bg-white shadow-sm"
                      : "bg-background"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold">{plan.title}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {plan.description}
                      </p>
                    </div>
                    <p className="text-lg font-bold">{plan.price}</p>
                  </div>
                </button>
              ))}
              <p className="text-xs text-muted-foreground">
                Homepage Sponsor remains available later via Promote. Paid plans
                use the existing Dodo Payments checkout.
              </p>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-3">
            {step > 0 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep((s) => s - 1)}
              >
                Back
              </Button>
            ) : null}
            {step < STEPS.length - 1 ? (
              <Button type="button" onClick={() => setStep((s) => s + 1)}>
                Continue
              </Button>
            ) : (
              <Button type="button" disabled={pending} onClick={handleSubmit}>
                {pending
                  ? "Submitting…"
                  : listingPlan === "FREE"
                    ? "Submit listing"
                    : "Submit & pay"}
              </Button>
            )}
          </div>
        </div>

        <aside className="h-fit rounded-2xl border bg-background p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Live preview
          </p>
          <div className="mt-4 flex items-center gap-3">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logo}
                alt=""
                className="h-12 w-12 rounded-xl border object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border bg-muted font-semibold">
                {toolName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-semibold">{toolName || "Tool name"}</p>
              <p className="truncate text-xs text-muted-foreground">
                {websiteUrl}
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            {shortDescription || "Short description appears here."}
          </p>
        </aside>
      </div>
    </div>
  );
}
