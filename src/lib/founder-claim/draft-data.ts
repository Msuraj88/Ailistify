import { z } from "zod";
import { ADMIN_TOOL_PRICING_MODELS } from "@/lib/constants/tools";

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || z.url().safeParse(val).success,
    "Please enter a valid URL",
  );

const draftImageSchema = z.object({
  imageUrl: z.string().url(),
  altText: z.string().max(200).optional().or(z.literal("")),
  caption: z.string().max(300).optional().or(z.literal("")),
  sortOrder: z.number().int().min(0).default(0),
});

export const founderDraftDataSchema = z.object({
  tagline: z.string().max(300).optional().or(z.literal("")),
  shortDescription: z.string().max(300).optional().or(z.literal("")),
  fullDescription: z.string().max(10000).optional().or(z.literal("")),
  logo: optionalUrl.optional().or(z.literal("")),
  images: z.array(draftImageSchema).default([]),
  categoryId: z.string().optional().or(z.literal("")),
  tagIds: z.array(z.string()).default([]),
  pricingModel: z.enum(ADMIN_TOOL_PRICING_MODELS).optional(),
  pricingUrl: optionalUrl.optional().or(z.literal("")),
  twitterUrl: optionalUrl.optional().or(z.literal("")),
  linkedinUrl: optionalUrl.optional().or(z.literal("")),
  youtubeUrl: optionalUrl.optional().or(z.literal("")),
  discordUrl: optionalUrl.optional().or(z.literal("")),
  companyName: z.string().max(120).optional().or(z.literal("")),
  demoVideoUrl: optionalUrl.optional().or(z.literal("")),
  keyFeatures: z.array(z.string().max(200)).default([]),
  integrations: z.array(z.string().max(120)).default([]),
  platforms: z.array(z.string().max(80)).default([]),
  launchAnnouncement: z.string().max(2000).optional().or(z.literal("")),
  metaTitle: z.string().max(70).optional().or(z.literal("")),
  metaDescription: z.string().max(160).optional().or(z.literal("")),
});

export type FounderDraftData = z.infer<typeof founderDraftDataSchema>;

export function parseDraftData(value: unknown): FounderDraftData {
  const parsed = founderDraftDataSchema.safeParse(value ?? {});
  if (!parsed.success) {
    return founderDraftDataSchema.parse({});
  }
  return parsed.data;
}

export function emptyDraftData(): FounderDraftData {
  return founderDraftDataSchema.parse({});
}
