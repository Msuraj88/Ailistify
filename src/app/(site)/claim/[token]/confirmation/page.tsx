import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { FREE_QUEUE_STATS } from "@/lib/constants/tools";
import { auth } from "@/lib/auth";
import { createSeoMetadata } from "@/lib/metadata";
import { findDraftByClaimToken } from "@/services/founder-draft";

type PageProps = {
  params: Promise<{ token: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { token } = await params;
  return createSeoMetadata({
    title: "Submission received",
    description: "Your AIListify founder listing submission confirmation.",
    path: `/claim/${token}/confirmation`,
    noIndex: true,
  });
}

export default async function ClaimConfirmationPage({ params }: PageProps) {
  const { token } = await params;
  const session = await auth();
  if (!session?.user?.id) {
    redirect(
      `/login?callbackUrl=${encodeURIComponent(`/claim/${token}/confirmation`)}`,
    );
  }

  const draft = await findDraftByClaimToken(token);
  if (!draft || draft.claimedByUserId !== session.user.id) {
    notFound();
  }

  if (!draft.toolId || !draft.tool) {
    redirect(`/claim/${token}/edit`);
  }

  const reviewCopy =
    draft.tool.listingPlan === "FREE"
      ? `Expected review window: about ${FREE_QUEUE_STATS.reviewDaysMin}–${FREE_QUEUE_STATS.reviewDaysMax} days.`
      : "Paid plans are prioritized in review. We'll notify you when your listing is approved.";

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <Logo />
        <div className="mt-10 rounded-3xl border bg-background p-8 shadow-sm">
          <h1 className="text-3xl font-bold tracking-tight">
            Your AI tool has been submitted successfully!
          </h1>
          <p className="mt-3 text-muted-foreground">
            Your listing is now in our review queue. We&apos;ll notify you when
            it is approved.
          </p>

          <dl className="mt-8 space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b py-2">
              <dt className="text-muted-foreground">Tool</dt>
              <dd className="font-medium">{draft.toolName}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b py-2">
              <dt className="text-muted-foreground">Submission status</dt>
              <dd className="font-medium">{draft.tool.status}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b py-2">
              <dt className="text-muted-foreground">Launch option</dt>
              <dd className="font-medium">{draft.tool.listingPlan}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b py-2">
              <dt className="text-muted-foreground">Payment status</dt>
              <dd className="font-medium">{draft.tool.paymentStatus}</dd>
            </div>
          </dl>

          <p className="mt-6 text-sm text-muted-foreground">{reviewCopy}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/my-tools">Go to My Tools</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">Back to home</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
