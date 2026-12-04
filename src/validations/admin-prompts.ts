import { z } from "zod";

export const PROMPT_STATUSES = ["DRAFT", "PUBLISHED"] as const;

export const promptFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters")
    .max(160, "Title must be less than 160 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(180, "Description must be less than 180 characters"),
  category: z
    .string()
    .trim()
    .max(80, "Category must be less than 80 characters")
    .optional()
    .or(z.literal("")),
  thumbnailUrl: z.url("Please upload a thumbnail image"),
  supportingText: z
    .string()
    .trim()
    .max(5000, "Supporting text is too long")
    .optional()
    .or(z.literal("")),
  guide: z
    .string()
    .trim()
    .max(10000, "Usage guide is too long")
    .optional()
    .or(z.literal("")),
  content: z
    .string()
    .min(10, "Prompt content must be at least 10 characters")
    .max(50000, "Prompt content is too long")
    .refine((value) => value.trim().length >= 10, {
      message: "Prompt content must be at least 10 characters",
    }),
  status: z.enum(PROMPT_STATUSES),
});

export type PromptFormInput = z.input<typeof promptFormSchema>;
export type PromptFormData = z.output<typeof promptFormSchema>;

export const promptListFiltersSchema = z.object({
  q: z.string().optional().default(""),
  status: z
    .enum(["ALL", ...PROMPT_STATUSES])
    .optional()
    .default("ALL"),
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export type PromptListFilters = z.infer<typeof promptListFiltersSchema>;

export const deletePromptSchema = z.object({
  id: z.string().min(1),
});

export type DeletePromptInput = z.infer<typeof deletePromptSchema>;
