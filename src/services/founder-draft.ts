import {
  FounderDraftStatus,
  type Prisma,
} from "@/generated/prisma/client";
import {
  emptyDraftData,
  parseDraftData,
  type FounderDraftData,
} from "@/lib/founder-claim/draft-data";
import { generateClaimToken, hashClaimToken } from "@/lib/founder-claim/token";
import { absoluteUrl } from "@/lib/app-url";
import { prisma } from "@/lib/prisma";
import type { FounderDraftListFilters } from "@/validations/founder-draft";

export async function recordFounderDraftEvent(input: {
  draftId: string;
  type: string;
  message?: string;
  metadata?: Prisma.InputJsonValue;
  actorId?: string | null;
}) {
  return prisma.founderDraftEvent.create({
    data: {
      draftId: input.draftId,
      type: input.type,
      message: input.message,
      metadata: input.metadata,
      actorId: input.actorId ?? undefined,
    },
  });
}

export async function getFounderOutreachStats() {
  const [
    totalDrafts,
    invitationsSent,
    draftsClaimed,
    listingsSubmitted,
    listingsPublished,
    invitationsExpired,
    claimLinkClicks,
  ] = await Promise.all([
    prisma.founderDraft.count(),
    prisma.founderDraft.count({
      where: { invitationSentAt: { not: null } },
    }),
    prisma.founderDraft.count({
      where: {
        status: {
          in: [
            FounderDraftStatus.CLAIMED,
            FounderDraftStatus.EDITING,
            FounderDraftStatus.SUBMITTED,
            FounderDraftStatus.PUBLISHED,
          ],
        },
      },
    }),
    prisma.founderDraft.count({
      where: {
        status: {
          in: [FounderDraftStatus.SUBMITTED, FounderDraftStatus.PUBLISHED],
        },
      },
    }),
    prisma.founderDraft.count({
      where: { status: FounderDraftStatus.PUBLISHED },
    }),
    prisma.founderDraft.count({
      where: { status: FounderDraftStatus.EXPIRED },
    }),
    prisma.founderDraft.aggregate({
      _sum: { claimAccessCount: true },
    }),
  ]);

  return {
    totalDrafts,
    invitationsSent,
    emailsOpened: null as number | null,
    claimLinkClicks: claimLinkClicks._sum.claimAccessCount ?? 0,
    draftsClaimed,
    listingsSubmitted,
    listingsPublished,
    invitationsExpired,
  };
}

export async function listFounderDrafts(filters: FounderDraftListFilters) {
  const where: Prisma.FounderDraftWhereInput = {};

  if (filters.status !== "ALL") {
    where.status = filters.status;
  }

  const q = filters.q.trim();
  if (q) {
    where.OR = [
      { toolName: { contains: q, mode: "insensitive" } },
      { founderEmail: { contains: q, mode: "insensitive" } },
      { websiteUrl: { contains: q, mode: "insensitive" } },
    ];
  }

  const skip = (filters.page - 1) * filters.pageSize;

  const [total, drafts] = await Promise.all([
    prisma.founderDraft.count({ where }),
    prisma.founderDraft.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: filters.pageSize,
      include: {
        createdByAdmin: {
          select: { id: true, name: true, email: true },
        },
        claimedByUser: {
          select: { id: true, name: true, email: true },
        },
        tool: {
          select: {
            id: true,
            slug: true,
            status: true,
            listingPlan: true,
            paymentStatus: true,
          },
        },
        _count: { select: { events: true } },
      },
    }),
  ]);

  return {
    drafts,
    total,
    page: filters.page,
    pageSize: filters.pageSize,
    totalPages: Math.max(1, Math.ceil(total / filters.pageSize)),
  };
}

export async function getFounderDraftById(id: string) {
  return prisma.founderDraft.findUnique({
    where: { id },
    include: {
      createdByAdmin: {
        select: { id: true, name: true, email: true },
      },
      claimedByUser: {
        select: { id: true, name: true, email: true },
      },
      tool: {
        select: {
          id: true,
          slug: true,
          status: true,
          listingPlan: true,
          paymentStatus: true,
          submissionId: true,
        },
      },
      events: {
        orderBy: { createdAt: "desc" },
        take: 100,
      },
    },
  });
}

export function buildClaimUrl(rawToken: string) {
  return absoluteUrl(`/claim/${rawToken}`);
}

export async function createFounderDraft(input: {
  toolName: string;
  websiteUrl: string;
  founderEmail: string;
  founderName?: string | null;
  draftData?: Partial<FounderDraftData>;
  createdByAdminId: string;
  generateClaimToken?: boolean;
}) {
  const draftData = {
    ...emptyDraftData(),
    ...parseDraftData(input.draftData ?? {}),
  };

  let claimToken: string | null = null;
  let claimTokenHash: string | null = null;

  if (input.generateClaimToken !== false) {
    claimToken = generateClaimToken();
    claimTokenHash = hashClaimToken(claimToken);
  }

  const draft = await prisma.founderDraft.create({
    data: {
      toolName: input.toolName.trim(),
      websiteUrl: input.websiteUrl.trim(),
      founderEmail: input.founderEmail.trim().toLowerCase(),
      founderName: input.founderName?.trim() || null,
      draftData,
      createdByAdminId: input.createdByAdminId,
      claimToken,
      claimTokenHash,
      invitationExpiresAt: null,
      status: FounderDraftStatus.DRAFT,
    },
  });

  await recordFounderDraftEvent({
    draftId: draft.id,
    type: "DRAFT_CREATED",
    message: "Founder draft created",
    actorId: input.createdByAdminId,
  });

  if (claimToken) {
    await recordFounderDraftEvent({
      draftId: draft.id,
      type: "CLAIM_TOKEN_GENERATED",
      message: "Claim token generated",
      actorId: input.createdByAdminId,
    });
  }

  return {
    draft,
    claimToken,
    claimUrl: claimToken ? buildClaimUrl(claimToken) : null,
  };
}

export async function rotateFounderDraftToken(input: {
  draftId: string;
  actorId: string;
}) {
  const claimToken = generateClaimToken();
  const claimTokenHash = hashClaimToken(claimToken);

  const updated = await prisma.founderDraft.update({
    where: { id: input.draftId },
    data: {
      claimToken,
      claimTokenHash,
      invitationExpiresAt: null,
      invitationSentAt: null,
      status: FounderDraftStatus.DRAFT,
    },
  });

  await recordFounderDraftEvent({
    draftId: updated.id,
    type: "CLAIM_TOKEN_ROTATED",
    message: "Claim token rotated; previous link invalidated",
    actorId: input.actorId,
  });

  return {
    draft: updated,
    claimToken,
    claimUrl: buildClaimUrl(claimToken),
  };
}

export async function findDraftByClaimToken(rawToken: string) {
  const claimTokenHash = hashClaimToken(rawToken);
  return prisma.founderDraft.findUnique({
    where: { claimTokenHash },
    include: {
      tool: {
        select: {
          id: true,
          slug: true,
          status: true,
          listingPlan: true,
          paymentStatus: true,
          submissionId: true,
        },
      },
    },
  });
}

export function isInvitationActive(draft: {
  status: FounderDraftStatus;
  claimedAt: Date | null;
  claimTokenHash: string | null;
  claimToken?: string | null;
}) {
  if (!draft.claimTokenHash && !draft.claimToken) {
    return false;
  }

  if (
    draft.status === FounderDraftStatus.REVOKED ||
    draft.status === FounderDraftStatus.ARCHIVED ||
    draft.status === FounderDraftStatus.EXPIRED
  ) {
    return false;
  }

  if (
    draft.claimedAt &&
    (draft.status === FounderDraftStatus.CLAIMED ||
      draft.status === FounderDraftStatus.EDITING ||
      draft.status === FounderDraftStatus.SUBMITTED ||
      draft.status === FounderDraftStatus.PUBLISHED)
  ) {
    return true;
  }

  return (
    draft.status === FounderDraftStatus.DRAFT ||
    draft.status === FounderDraftStatus.INVITED ||
    draft.status === FounderDraftStatus.CLAIMED ||
    draft.status === FounderDraftStatus.EDITING
  );
}
