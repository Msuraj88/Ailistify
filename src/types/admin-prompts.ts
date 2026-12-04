import type { PromptStatus } from "@/generated/prisma/client";

export type AdminPromptListItem = {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnailUrl: string;
  category: string | null;
  status: PromptStatus;
  createdAt: Date;
  updatedAt: Date;
};

export type AdminPromptDetail = AdminPromptListItem & {
  supportingText: string | null;
  guide: string | null;
  content: string;
};
