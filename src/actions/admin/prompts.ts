"use server";

import { revalidatePath } from "next/cache";
import { PromptStatus } from "@/generated/prisma/client";
import { requireAdminAction } from "@/lib/auth/require-admin-action";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import type { ActionResult } from "@/types";
import {
  deletePromptSchema,
  promptFormSchema,
  type DeletePromptInput,
  type PromptFormInput,
} from "@/validations/admin-prompts";

const ADMIN_PATH = "/admin/resources/prompts";
const PUBLIC_PATH = "/prompts";

function normalizeOptionalText(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

async function resolveUniqueSlug(baseTitle: string, excludeId?: string) {
  const baseSlug = slugify(baseTitle) || "prompt";
  let slug = baseSlug;
  let suffix = 1;

  while (true) {
    const existing = await prisma.prompt.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!existing || existing.id === excludeId) {
      return slug;
    }

    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
}

function revalidatePromptPaths(slug?: string) {
  revalidatePath(ADMIN_PATH);
  revalidatePath(PUBLIC_PATH);
  if (slug) {
    revalidatePath(`${ADMIN_PATH}/${slug}`);
  }
}

export async function createAdminPrompt(
  input: PromptFormInput,
): Promise<ActionResult<{ id: string; slug: string }>> {
  const authResult = await requireAdminAction();
  if (!authResult.success) {
    return authResult;
  }

  const parsed = promptFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const data = parsed.data;

  try {
    const slug = await resolveUniqueSlug(data.title);

    const prompt = await prisma.prompt.create({
      data: {
        title: data.title.trim(),
        slug,
        description: data.description.trim(),
        supportingText: normalizeOptionalText(data.supportingText),
        guide: normalizeOptionalText(data.guide),
        content: data.content.replace(/^\uFEFF/, ""),
        thumbnailUrl: data.thumbnailUrl.trim(),
        category: normalizeOptionalText(data.category),
        status: data.status as PromptStatus,
      },
      select: { id: true, slug: true },
    });

    revalidatePromptPaths();
    return { success: true, data: prompt };
  } catch {
    return {
      success: false,
      error: "Failed to create prompt. Please try again later.",
    };
  }
}

export async function updateAdminPrompt(
  id: string,
  input: PromptFormInput,
): Promise<ActionResult<{ id: string; slug: string }>> {
  const authResult = await requireAdminAction();
  if (!authResult.success) {
    return authResult;
  }

  const parsed = promptFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const data = parsed.data;

  try {
    const existing = await prisma.prompt.findUnique({
      where: { id },
      select: { id: true, slug: true, title: true },
    });

    if (!existing) {
      return { success: false, error: "Prompt not found." };
    }

    // Keep existing slug when title changes only if slug is already unique;
    // never rewrite the public URL unexpectedly — only regenerate if empty.
    const slug = existing.slug;

    const prompt = await prisma.prompt.update({
      where: { id },
      data: {
        title: data.title.trim(),
        slug,
        description: data.description.trim(),
        supportingText: normalizeOptionalText(data.supportingText),
        guide: normalizeOptionalText(data.guide),
        content: data.content.replace(/^\uFEFF/, ""),
        thumbnailUrl: data.thumbnailUrl.trim(),
        category: normalizeOptionalText(data.category),
        status: data.status as PromptStatus,
      },
      select: { id: true, slug: true },
    });

    revalidatePromptPaths(prompt.slug);
    return { success: true, data: prompt };
  } catch {
    return {
      success: false,
      error: "Failed to update prompt. Please try again later.",
    };
  }
}

export async function deleteAdminPrompt(
  input: DeletePromptInput,
): Promise<ActionResult<{ id: string }>> {
  const authResult = await requireAdminAction();
  if (!authResult.success) {
    return authResult;
  }

  const parsed = deletePromptSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input" };
  }

  try {
    const existing = await prisma.prompt.findUnique({
      where: { id: parsed.data.id },
      select: { id: true, slug: true },
    });

    if (!existing) {
      return { success: false, error: "Prompt not found." };
    }

    await prisma.prompt.delete({ where: { id: existing.id } });
    revalidatePromptPaths(existing.slug);
    return { success: true, data: { id: existing.id } };
  } catch {
    return {
      success: false,
      error: "Failed to delete prompt. Please try again later.",
    };
  }
}
