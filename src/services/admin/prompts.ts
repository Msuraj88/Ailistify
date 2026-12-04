import { PromptStatus, type Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  AdminPromptDetail,
  AdminPromptListItem,
} from "@/types/admin-prompts";
import type { PromptListFilters } from "@/validations/admin-prompts";

export async function getAdminPrompts(filters: PromptListFilters): Promise<{
  prompts: AdminPromptListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const where: Prisma.PromptWhereInput = {};

  if (filters.status !== "ALL") {
    where.status = filters.status as PromptStatus;
  }

  const q = filters.q.trim();
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { category: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
    ];
  }

  const skip = (filters.page - 1) * filters.pageSize;

  const [total, prompts] = await Promise.all([
    prisma.prompt.count({ where }),
    prisma.prompt.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: filters.pageSize,
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        thumbnailUrl: true,
        category: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
  ]);

  return {
    prompts,
    total,
    page: filters.page,
    pageSize: filters.pageSize,
    totalPages: Math.max(1, Math.ceil(total / filters.pageSize)),
  };
}

export async function getAdminPromptById(
  id: string,
): Promise<AdminPromptDetail | null> {
  return prisma.prompt.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      supportingText: true,
      guide: true,
      content: true,
      thumbnailUrl: true,
      category: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}
