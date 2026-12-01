"use server";

import { revalidatePath } from "next/cache";
import {
  FounderDraftStatus,
  ListingPlan,
  PaymentStatus,
  Prisma,
  ToolStatus,
} from "@/generated/prisma/client";
import { auth } from "@/lib/auth";
import { sendSubmissionReceivedEmail } from "@/lib/email/tool-submission";
import { isImageKitConfigured } from "@/lib/imagekit/config";
import { validateSubmitMedia } from "@/lib/imagekit/validate-media";
import { emptyDraftData, parseDraftData } from "@/lib/founder-claim/draft-data";
import { checkRateLimit } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { generateSubmissionId } from "@/lib/submission/id";
import { findToolByWebsiteHost } from "@/lib/tools/website";
import { slugify } from "@/lib/utils";
import {
  findDraftByClaimToken,
  isInvitationActive,
  recordFounderDraftEvent,
} from "@/services/founder-draft";
import type { ActionResult } from "@/types";
import {
  claimFounderDraftSchema,
  saveClaimDraftSchema,
  submitClaimListingSchema,
} from "@/validations/founder-draft";

function normalizeOptionalUrl(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function normalizeOptionalText(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

async function validateTags(tagIds: string[]) {
  if (tagIds.length === 0) {
    return true;
  }
  const count = await prisma.tag.count({ where: { id: { in: tagIds } } });
  return count === tagIds.length;
}

async function resolveUniqueSlug(baseName: string) {
  const baseSlug = slugify(baseName);
  let slug = baseSlug;
  let suffix = 1;
  while (await prisma.tool.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

export async function trackClaimLinkAccess(
  token: string,
): Promise<ActionResult<{ ok: true }>> {
  if (!checkRateLimit(`claim:access:${token.slice(0, 16)}`, 30, 60_000)) {
    return {
      success: false,
      error: "Too many requests. Please try again later.",
    };
  }

  const draft = await findDraftByClaimToken(token);
  if (!draft || !isInvitationActive(draft)) {
    return { success: false, error: "This claim link is invalid or expired." };
  }

  await prisma.founderDraft.update({
    where: { id: draft.id },
    data: {
      claimAccessCount: { increment: 1 },
      claimLinkAccessedAt: new Date(),
    },
  });

  await recordFounderDraftEvent({
    draftId: draft.id,
    type: "CLAIM_LINK_ACCESSED",
    message: "Claim link opened",
  });

  return { success: true, data: { ok: true } };
}

export async function claimFounderDraft(
  input: unknown,
): Promise<ActionResult<{ draftId: string; editPath: string }>> {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return {
      success: false,
      error: "You must be signed in to claim this listing.",
    };
  }

  if (!checkRateLimit(`claim:claim:${session.user.id}`, 10, 60_000)) {
    return {
      success: false,
      error: "Too many attempts. Please try again later.",
    };
  }

  const parsed = claimFounderDraftSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid claim token." };
  }

  const draft = await findDraftByClaimToken(parsed.data.token);
  if (!draft || !isInvitationActive(draft)) {
    return { success: false, error: "This claim link is invalid or expired." };
  }

  if (
    draft.status === FounderDraftStatus.SUBMITTED ||
    draft.status === FounderDraftStatus.PUBLISHED
  ) {
    return {
      success: false,
      error: "This listing has already been submitted.",
    };
  }

  const sessionEmail = session.user.email.trim().toLowerCase();
  const invitedEmail = draft.founderEmail.trim().toLowerCase();

  if (sessionEmail !== invitedEmail) {
    return {
      success: false,
      error: `Sign in with ${invitedEmail} to claim this listing. Your current account (${sessionEmail}) does not match the invited founder email.`,
    };
  }

  if (draft.claimedByUserId && draft.claimedByUserId !== session.user.id) {
    return {
      success: false,
      error: "This draft has already been claimed by another account.",
    };
  }

  const updated = await prisma.$transaction(async (tx) => {
    const locked = await tx.founderDraft.findUnique({
      where: { id: draft.id },
    });

    if (!locked) {
      throw new Error("Draft missing");
    }

    if (locked.claimedByUserId && locked.claimedByUserId !== session.user.id) {
      throw new Error("Already claimed");
    }

    return tx.founderDraft.update({
      where: { id: draft.id },
      data: {
        claimedByUserId: session.user.id,
        claimedAt: locked.claimedAt ?? new Date(),
        status: FounderDraftStatus.CLAIMED,
      },
    });
  });

  await recordFounderDraftEvent({
    draftId: updated.id,
    type: "DRAFT_CLAIMED",
    message: "Founder claimed the draft",
    actorId: session.user.id,
  });

  revalidatePath(`/claim/${parsed.data.token}`);
  revalidatePath(`/claim/${parsed.data.token}/edit`);
  revalidatePath("/admin/founder-outreach");

  return {
    success: true,
    data: {
      draftId: updated.id,
      editPath: `/claim/${parsed.data.token}/edit`,
    },
  };
}

export async function saveClaimedFounderDraft(
  input: unknown,
): Promise<ActionResult<{ savedAt: string }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "You must be signed in." };
  }

  const parsed = saveClaimDraftSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const draft = await findDraftByClaimToken(parsed.data.token);
  if (!draft || draft.claimedByUserId !== session.user.id) {
    return { success: false, error: "You do not have access to this draft." };
  }

  if (
    draft.status === FounderDraftStatus.SUBMITTED ||
    draft.status === FounderDraftStatus.PUBLISHED ||
    draft.status === FounderDraftStatus.REVOKED ||
    draft.status === FounderDraftStatus.ARCHIVED
  ) {
    return { success: false, error: "This draft can no longer be edited." };
  }

  const current = parseDraftData(draft.draftData);
  const next = {
    ...current,
    ...parseDraftData({ ...emptyDraftData(), ...parsed.data.draftData }),
  };

  await prisma.founderDraft.update({
    where: { id: draft.id },
    data: {
      toolName: parsed.data.toolName?.trim() ?? draft.toolName,
      websiteUrl: parsed.data.websiteUrl?.trim() ?? draft.websiteUrl,
      founderName:
        parsed.data.founderName === undefined
          ? draft.founderName
          : parsed.data.founderName.trim() || null,
      draftData: next as Prisma.InputJsonValue,
      status: FounderDraftStatus.EDITING,
    },
  });

  await recordFounderDraftEvent({
    draftId: draft.id,
    type: "LISTING_EDITED",
    message: "Founder saved draft changes",
    actorId: session.user.id,
  });

  return { success: true, data: { savedAt: new Date().toISOString() } };
}

export async function submitClaimedFounderListing(input: unknown): Promise<
  ActionResult<{
    toolId: string;
    submissionId: string;
    slug: string;
    listingPlan: ListingPlan;
    paymentStatus: PaymentStatus;
  }>
> {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return { success: false, error: "You must be signed in." };
  }

  if (!checkRateLimit(`claim:submit:${session.user.id}`, 5, 60_000)) {
    return { success: false, error: "Too many submissions. Please wait." };
  }

  const parsed = submitClaimListingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const data = parsed.data;
  const draft = await findDraftByClaimToken(data.token);

  if (!draft || draft.claimedByUserId !== session.user.id) {
    return { success: false, error: "You do not have access to this draft." };
  }

  if (draft.toolId) {
    return {
      success: false,
      error: "This draft has already been submitted.",
    };
  }

  const sessionEmail = session.user.email.trim().toLowerCase();
  if (sessionEmail !== draft.founderEmail.toLowerCase()) {
    return {
      success: false,
      error: "Authenticated email must match the invited founder email.",
    };
  }

  const normalizedLogo = normalizeOptionalUrl(data.logo);
  if (isImageKitConfigured()) {
    const mediaError = validateSubmitMedia(normalizedLogo, data.images);
    if (mediaError) {
      return { success: false, error: mediaError };
    }
  }

  const existingTool = await findToolByWebsiteHost(data.websiteUrl);
  if (existingTool) {
    return {
      success: false,
      error: `A listing for this website already exists (${existingTool.name}).`,
    };
  }

  try {
    const [category, tagsValid, slug, submissionId] = await Promise.all([
      prisma.category.findUnique({ where: { id: data.categoryId } }),
      validateTags(data.tagIds),
      resolveUniqueSlug(data.toolName),
      generateSubmissionId(),
    ]);

    if (!category) {
      return { success: false, error: "Selected category does not exist." };
    }
    if (!tagsValid) {
      return {
        success: false,
        error: "One or more selected tags are invalid.",
      };
    }

    const listingPlan = data.listingPlan as ListingPlan;
    const paymentStatus =
      listingPlan === ListingPlan.FREE
        ? PaymentStatus.NOT_REQUIRED
        : PaymentStatus.PENDING;

    const tool = await prisma.$transaction(async (tx) => {
      const created = await tx.tool.create({
        data: {
          name: data.toolName.trim(),
          slug,
          shortDescription: data.shortDescription.trim(),
          fullDescription: data.fullDescription.trim(),
          websiteUrl: data.websiteUrl.trim(),
          pricingUrl: normalizeOptionalUrl(data.pricingUrl),
          logo: normalizedLogo,
          twitterUrl: normalizeOptionalUrl(data.twitterUrl),
          linkedinUrl: normalizeOptionalUrl(data.linkedinUrl),
          youtubeUrl: normalizeOptionalUrl(data.youtubeUrl),
          discordUrl: normalizeOptionalUrl(data.discordUrl),
          metaTitle: normalizeOptionalText(data.metaTitle),
          metaDescription: normalizeOptionalText(data.metaDescription),
          pricingModel: data.pricingModel,
          categoryId: data.categoryId,
          submittedById: session.user.id,
          submitterEmail: data.submitterEmail.toLowerCase(),
          status: ToolStatus.PENDING,
          listingPlan,
          paymentStatus,
          submissionId,
          featured: false,
          verified: false,
        },
      });

      if (data.tagIds.length > 0) {
        await tx.toolTag.createMany({
          data: data.tagIds.map((tagId) => ({
            toolId: created.id,
            tagId,
          })),
        });
      }

      if (data.images.length > 0) {
        await tx.toolImage.createMany({
          data: data.images.map((image, index) => ({
            toolId: created.id,
            imageUrl: image.imageUrl,
            altText: normalizeOptionalText(image.altText),
            caption: normalizeOptionalText(image.caption),
            sortOrder: image.sortOrder ?? index,
            isPrimary: index === 0,
          })),
        });
      }

      await tx.founderDraft.update({
        where: { id: draft.id },
        data: {
          toolId: created.id,
          listingPlan,
          submittedAt: new Date(),
          status: FounderDraftStatus.SUBMITTED,
          draftData: {
            ...parseDraftData(draft.draftData),
            shortDescription: data.shortDescription,
            fullDescription: data.fullDescription,
            logo: data.logo ?? "",
            images: data.images,
            categoryId: data.categoryId,
            tagIds: data.tagIds,
            pricingModel: data.pricingModel,
            twitterUrl: data.twitterUrl ?? "",
            linkedinUrl: data.linkedinUrl ?? "",
            youtubeUrl: data.youtubeUrl ?? "",
            discordUrl: data.discordUrl ?? "",
            pricingUrl: data.pricingUrl ?? "",
            metaTitle: data.metaTitle ?? "",
            metaDescription: data.metaDescription ?? "",
          } as Prisma.InputJsonValue,
        },
      });

      return created;
    });

    await recordFounderDraftEvent({
      draftId: draft.id,
      type: "LISTING_SUBMITTED",
      message: `Listing submitted with ${listingPlan} plan`,
      actorId: session.user.id,
      metadata: {
        toolId: tool.id,
        submissionId: tool.submissionId,
        listingPlan,
      },
    });

    if (listingPlan === ListingPlan.FREE) {
      await sendSubmissionReceivedEmail({
        submitterEmail: data.submitterEmail.toLowerCase(),
        toolName: tool.name,
        submissionId: tool.submissionId!,
      });
    }

    revalidatePath("/my-tools");
    revalidatePath("/admin/tools");
    revalidatePath("/admin/founder-outreach");
    revalidatePath(`/claim/${data.token}`);
    revalidatePath(`/claim/${data.token}/edit`);
    revalidatePath(`/claim/${data.token}/confirmation`);

    return {
      success: true,
      data: {
        toolId: tool.id,
        submissionId: tool.submissionId!,
        slug: tool.slug,
        listingPlan: tool.listingPlan,
        paymentStatus: tool.paymentStatus,
      },
    };
  } catch (error) {
    console.error("[submitClaimedFounderListing]", error);
    return {
      success: false,
      error: "Failed to submit listing. Please try again later.",
    };
  }
}
