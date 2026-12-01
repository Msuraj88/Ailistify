import { z } from "zod";
import { LISTING_PLANS } from "@/lib/constants/tools";
import { founderDraftDataSchema } from "@/lib/founder-claim/draft-data";

export const FOUNDER_DRAFT_STATUSES = [
  "DRAFT",
  "INVITED",
  "CLAIMED",
  "EDITING",
  "SUBMITTED",
  "PUBLISHED",
  "EXPIRED",
  "REVOKED",
  "ARCHIVED",
] as const;

export const createFounderDraftSchema = z.object({
  toolName: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be less than 100 characters"),
  websiteUrl: z.url("Please enter a valid website URL"),
  founderEmail: z.email("Please enter a valid founder email"),
  founderName: z.string().max(120).optional().or(z.literal("")),
  draftData: founderDraftDataSchema.partial().optional(),
  generateClaimToken: z.boolean().default(true),
});

export type CreateFounderDraftInput = z.input<typeof createFounderDraftSchema>;

export const updateFounderDraftSchema = z.object({
  id: z.string().min(1),
  toolName: z.string().min(2).max(100).optional(),
  websiteUrl: z.url().optional(),
  founderEmail: z.email().optional(),
  founderName: z.string().max(120).optional().or(z.literal("")),
  draftData: founderDraftDataSchema.partial().optional(),
});

export type UpdateFounderDraftInput = z.input<typeof updateFounderDraftSchema>;

export const founderDraftListFiltersSchema = z.object({
  q: z.string().optional().default(""),
  status: z
    .enum(["ALL", ...FOUNDER_DRAFT_STATUSES])
    .optional()
    .default("ALL"),
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export type FounderDraftListFilters = z.infer<
  typeof founderDraftListFiltersSchema
>;

export const markInvitationStatusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["DRAFT", "INVITED"]),
});

export type MarkInvitationStatusInput = z.infer<
  typeof markInvitationStatusSchema
>;

export const rotateClaimTokenSchema = z.object({
  id: z.string().min(1),
});

export type RotateClaimTokenInput = z.infer<typeof rotateClaimTokenSchema>;

export const revokeFounderDraftSchema = z.object({
  id: z.string().min(1),
});

export const archiveFounderDraftSchema = z.object({
  id: z.string().min(1),
});

export const claimFounderDraftSchema = z.object({
  token: z.string().min(20),
});

export const saveClaimDraftSchema = z.object({
  token: z.string().min(20),
  toolName: z.string().min(2).max(100).optional(),
  websiteUrl: z.url().optional(),
  founderName: z.string().max(120).optional().or(z.literal("")),
  draftData: founderDraftDataSchema.partial(),
});

export type SaveClaimDraftInput = z.input<typeof saveClaimDraftSchema>;

export const submitClaimListingSchema = z.object({
  token: z.string().min(20),
  listingPlan: z.enum(LISTING_PLANS),
  toolName: z.string().min(2).max(100),
  websiteUrl: z.url(),
  submitterEmail: z.email(),
  categoryId: z.string().min(1),
  pricingModel: z.enum(["FREE", "FREEMIUM", "PAID"]),
  shortDescription: z.string().min(20).max(300),
  fullDescription: z.string().min(20).max(10000),
  tagIds: z.array(z.string()).default([]),
  logo: z.string().optional().or(z.literal("")),
  images: z
    .array(
      z.object({
        imageUrl: z.string().url(),
        altText: z.string().max(200).optional().or(z.literal("")),
        caption: z.string().max(300).optional().or(z.literal("")),
        sortOrder: z.number().int().min(0),
      }),
    )
    .default([]),
  twitterUrl: z.string().optional().or(z.literal("")),
  linkedinUrl: z.string().optional().or(z.literal("")),
  youtubeUrl: z.string().optional().or(z.literal("")),
  discordUrl: z.string().optional().or(z.literal("")),
  pricingUrl: z.string().optional().or(z.literal("")),
  metaTitle: z.string().max(70).optional().or(z.literal("")),
  metaDescription: z.string().max(160).optional().or(z.literal("")),
});

export type SubmitClaimListingInput = z.input<typeof submitClaimListingSchema>;
