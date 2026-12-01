"use server";

import { revalidatePath } from "next/cache";
import { FounderDraftStatus, Prisma } from "@/generated/prisma/client";
import { requireAdminAction } from "@/lib/auth/require-admin-action";
import { emptyDraftData, parseDraftData } from "@/lib/founder-claim/draft-data";
import { prisma } from "@/lib/prisma";
import {
  createFounderDraft,
  getFounderDraftById,
  recordFounderDraftEvent,
  rotateFounderDraftToken,
} from "@/services/founder-draft";
import type { ActionResult } from "@/types";
import {
  archiveFounderDraftSchema,
  createFounderDraftSchema,
  markInvitationStatusSchema,
  revokeFounderDraftSchema,
  rotateClaimTokenSchema,
  updateFounderDraftSchema,
} from "@/validations/founder-draft";

function revalidateFounderPaths(id?: string) {
  revalidatePath("/admin/founder-outreach");
  revalidatePath("/admin/founder-outreach/drafts");
  revalidatePath("/admin/founder-outreach/invitations");
  revalidatePath("/admin/founder-outreach/claimed");
  if (id) {
    revalidatePath(`/admin/founder-outreach/drafts/${id}`);
  }
}

export async function adminCreateFounderDraft(input: unknown): Promise<
  ActionResult<{
    id: string;
    claimUrl: string | null;
    claimToken: string | null;
  }>
> {
  const admin = await requireAdminAction();
  if (!admin.success) {
    return admin;
  }

  const parsed = createFounderDraftSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const data = parsed.data;
  const result = await createFounderDraft({
    toolName: data.toolName,
    websiteUrl: data.websiteUrl,
    founderEmail: data.founderEmail,
    founderName: data.founderName,
    draftData: data.draftData,
    createdByAdminId: admin.data.userId,
    generateClaimToken: data.generateClaimToken,
  });

  revalidateFounderPaths(result.draft.id);

  return {
    success: true,
    data: {
      id: result.draft.id,
      claimUrl: result.claimUrl,
      claimToken: result.claimToken,
    },
  };
}

export async function adminUpdateFounderDraft(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const admin = await requireAdminAction();
  if (!admin.success) {
    return admin;
  }

  const parsed = updateFounderDraftSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const existing = await getFounderDraftById(parsed.data.id);
  if (!existing) {
    return { success: false, error: "Draft not found." };
  }

  if (
    existing.status === FounderDraftStatus.SUBMITTED ||
    existing.status === FounderDraftStatus.PUBLISHED
  ) {
    return {
      success: false,
      error:
        "Submitted drafts cannot be edited here. Use the tools moderation flow.",
    };
  }

  const currentData = parseDraftData(existing.draftData);
  const nextData = parsed.data.draftData
    ? {
        ...currentData,
        ...parseDraftData({ ...emptyDraftData(), ...parsed.data.draftData }),
      }
    : currentData;

  await prisma.founderDraft.update({
    where: { id: existing.id },
    data: {
      toolName: parsed.data.toolName?.trim() ?? existing.toolName,
      websiteUrl: parsed.data.websiteUrl?.trim() ?? existing.websiteUrl,
      founderEmail:
        parsed.data.founderEmail?.trim().toLowerCase() ?? existing.founderEmail,
      founderName:
        parsed.data.founderName === undefined
          ? existing.founderName
          : parsed.data.founderName.trim() || null,
      draftData: nextData as Prisma.InputJsonValue,
    },
  });

  await recordFounderDraftEvent({
    draftId: existing.id,
    type: "DRAFT_UPDATED",
    message: "Draft details updated by admin",
    actorId: admin.data.userId,
  });

  revalidateFounderPaths(existing.id);
  return { success: true, data: { id: existing.id } };
}

export async function adminMarkInvitationStatus(
  input: unknown,
): Promise<ActionResult<{ id: string; status: "DRAFT" | "INVITED" }>> {
  const admin = await requireAdminAction();
  if (!admin.success) {
    return admin;
  }

  const parsed = markInvitationStatusSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const existing = await getFounderDraftById(parsed.data.id);
  if (!existing) {
    return { success: false, error: "Draft not found." };
  }

  if (
    existing.status !== FounderDraftStatus.DRAFT &&
    existing.status !== FounderDraftStatus.INVITED &&
    existing.status !== FounderDraftStatus.EXPIRED
  ) {
    return {
      success: false,
      error:
        "Invitation status can only be changed before the draft is claimed.",
    };
  }

  if (
    parsed.data.status === "INVITED" &&
    !existing.claimToken &&
    !existing.claimTokenHash
  ) {
    return {
      success: false,
      error: "Generate a claim link before marking the invitation as sent.",
    };
  }

  const updated = await prisma.founderDraft.update({
    where: { id: existing.id },
    data:
      parsed.data.status === "INVITED"
        ? {
            status: FounderDraftStatus.INVITED,
            invitationSentAt: existing.invitationSentAt ?? new Date(),
          }
        : {
            status: FounderDraftStatus.DRAFT,
            invitationSentAt: null,
          },
  });

  await recordFounderDraftEvent({
    draftId: existing.id,
    type:
      parsed.data.status === "INVITED"
        ? "INVITATION_MARKED_SENT"
        : "INVITATION_MARKED_PENDING",
    message:
      parsed.data.status === "INVITED"
        ? "Invitation marked as sent (external email)"
        : "Invitation marked as pending",
    actorId: admin.data.userId,
  });

  revalidateFounderPaths(existing.id);
  return {
    success: true,
    data: { id: updated.id, status: parsed.data.status },
  };
}

export async function adminRotateClaimToken(
  input: unknown,
): Promise<ActionResult<{ id: string; claimUrl: string; claimToken: string }>> {
  const admin = await requireAdminAction();
  if (!admin.success) {
    return admin;
  }

  const parsed = rotateClaimTokenSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const existing = await getFounderDraftById(parsed.data.id);
  if (!existing) {
    return { success: false, error: "Draft not found." };
  }

  if (existing.claimedAt) {
    return {
      success: false,
      error: "Cannot rotate the claim token after the draft has been claimed.",
    };
  }

  const result = await rotateFounderDraftToken({
    draftId: existing.id,
    actorId: admin.data.userId,
  });

  revalidateFounderPaths(existing.id);
  return {
    success: true,
    data: {
      id: result.draft.id,
      claimUrl: result.claimUrl,
      claimToken: result.claimToken,
    },
  };
}

export async function adminRevokeFounderDraft(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const admin = await requireAdminAction();
  if (!admin.success) {
    return admin;
  }

  const parsed = revokeFounderDraftSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input" };
  }

  const existing = await getFounderDraftById(parsed.data.id);
  if (!existing) {
    return { success: false, error: "Draft not found." };
  }

  await prisma.founderDraft.update({
    where: { id: existing.id },
    data: {
      status: FounderDraftStatus.REVOKED,
      claimToken: null,
      claimTokenHash: null,
    },
  });

  await recordFounderDraftEvent({
    draftId: existing.id,
    type: "INVITATION_REVOKED",
    message: "Invitation revoked and claim token invalidated",
    actorId: admin.data.userId,
  });

  revalidateFounderPaths(existing.id);
  return { success: true, data: { id: existing.id } };
}

export async function adminArchiveFounderDraft(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const admin = await requireAdminAction();
  if (!admin.success) {
    return admin;
  }

  const parsed = archiveFounderDraftSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input" };
  }

  await prisma.founderDraft.update({
    where: { id: parsed.data.id },
    data: {
      status: FounderDraftStatus.ARCHIVED,
      claimToken: null,
      claimTokenHash: null,
    },
  });

  await recordFounderDraftEvent({
    draftId: parsed.data.id,
    type: "DRAFT_ARCHIVED",
    message: "Draft archived",
    actorId: admin.data.userId,
  });

  revalidateFounderPaths(parsed.data.id);
  return { success: true, data: { id: parsed.data.id } };
}
