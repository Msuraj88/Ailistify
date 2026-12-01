import { notFound } from "next/navigation";
import { ClaimLanding } from "@/components/claim/claim-landing";
import { FounderDraftStatus } from "@/generated/prisma/client";
import { auth } from "@/lib/auth";
import { parseDraftData } from "@/lib/founder-claim/draft-data";
import { createSeoMetadata } from "@/lib/metadata";
import {
  findDraftByClaimToken,
  isInvitationActive,
} from "@/services/founder-draft";

type PageProps = {
  params: Promise<{ token: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { token } = await params;
  const draft = await findDraftByClaimToken(token);
  return createSeoMetadata({
    title: draft ? `Claim ${draft.toolName}` : "Claim listing",
    description: "Private founder claim page for an AIListify draft listing.",
    path: `/claim/${token}`,
    noIndex: true,
  });
}

export default async function ClaimTokenPage({ params }: PageProps) {
  const { token } = await params;
  const draft = await findDraftByClaimToken(token);

  if (!draft || !isInvitationActive(draft)) {
    notFound();
  }

  const session = await auth();
  const data = parseDraftData(draft.draftData);
  const alreadyClaimedByCurrentUser = Boolean(
    session?.user?.id && draft.claimedByUserId === session.user.id,
  );
  const submitted =
    draft.status === FounderDraftStatus.SUBMITTED ||
    draft.status === FounderDraftStatus.PUBLISHED ||
    Boolean(draft.toolId);

  return (
    <ClaimLanding
      token={token}
      toolName={draft.toolName}
      websiteUrl={draft.websiteUrl}
      logo={data.logo || null}
      description={data.shortDescription || data.tagline || null}
      founderEmail={draft.founderEmail}
      isAuthenticated={Boolean(session?.user)}
      authenticatedEmail={session?.user?.email}
      alreadyClaimedByCurrentUser={alreadyClaimedByCurrentUser}
      submitted={submitted}
    />
  );
}
