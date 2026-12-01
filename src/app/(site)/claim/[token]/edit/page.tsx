import { notFound, redirect } from "next/navigation";
import { ClaimEditForm } from "@/components/claim/claim-edit-form";
import { FounderDraftStatus } from "@/generated/prisma/client";
import { auth } from "@/lib/auth";
import { parseDraftData } from "@/lib/founder-claim/draft-data";
import { createSeoMetadata } from "@/lib/metadata";
import { getAdminToolFormOptions } from "@/services/admin/tools";
import {
  findDraftByClaimToken,
  isInvitationActive,
} from "@/services/founder-draft";

type PageProps = {
  params: Promise<{ token: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { token } = await params;
  return createSeoMetadata({
    title: "Edit claim listing",
    description: "Review and edit your private AIListify founder draft.",
    path: `/claim/${token}/edit`,
    noIndex: true,
  });
}

export default async function ClaimEditPage({ params }: PageProps) {
  const { token } = await params;
  const session = await auth();

  if (!session?.user?.id) {
    redirect(
      `/login?callbackUrl=${encodeURIComponent(`/claim/${token}/edit`)}`,
    );
  }

  const draft = await findDraftByClaimToken(token);
  if (!draft || !isInvitationActive(draft)) {
    notFound();
  }

  if (draft.claimedByUserId !== session.user.id) {
    redirect(`/claim/${token}`);
  }

  if (
    draft.status === FounderDraftStatus.SUBMITTED ||
    draft.status === FounderDraftStatus.PUBLISHED ||
    draft.toolId
  ) {
    redirect(`/claim/${token}/confirmation`);
  }

  const options = await getAdminToolFormOptions();
  const draftData = parseDraftData(draft.draftData);

  return (
    <ClaimEditForm
      token={token}
      toolName={draft.toolName}
      websiteUrl={draft.websiteUrl}
      founderEmail={draft.founderEmail}
      founderName={draft.founderName}
      draftData={draftData}
      categories={options.categories}
      tags={options.tags}
    />
  );
}
