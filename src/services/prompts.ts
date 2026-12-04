import { PromptStatus, type Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { PublicPromptCard } from "@/types/prompts";

const publicSelect = {
  id: true,
  title: true,
  slug: true,
  description: true,
  thumbnailUrl: true,
  category: true,
  supportingText: true,
  guide: true,
  content: true,
} satisfies Prisma.PromptSelect;

export async function getPublishedPrompts(): Promise<PublicPromptCard[]> {
  return prisma.prompt.findMany({
    where: { status: PromptStatus.PUBLISHED },
    orderBy: { createdAt: "desc" },
    select: publicSelect,
  });
}

export async function getPublishedPromptBySlug(
  slug: string,
): Promise<PublicPromptCard | null> {
  return prisma.prompt.findFirst({
    where: { slug, status: PromptStatus.PUBLISHED },
    select: publicSelect,
  });
}
