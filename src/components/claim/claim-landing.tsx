"use client";

import Link from "next/link";
import { useEffect, useTransition } from "react";
import { toast } from "sonner";
import {
  claimFounderDraft,
  trackClaimLinkAccess,
} from "@/actions/founder-claim";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

type ClaimLandingProps = {
  token: string;
  toolName: string;
  websiteUrl: string;
  logo?: string | null;
  description?: string | null;
  founderEmail: string;
  isAuthenticated: boolean;
  authenticatedEmail?: string | null;
  alreadyClaimedByCurrentUser: boolean;
  submitted: boolean;
};

export function ClaimLanding({
  token,
  toolName,
  websiteUrl,
  logo,
  description,
  founderEmail,
  isAuthenticated,
  authenticatedEmail,
  alreadyClaimedByCurrentUser,
  submitted,
}: ClaimLandingProps) {
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    void trackClaimLinkAccess(token);
  }, [token]);

  function handleClaim() {
    startTransition(async () => {
      const result = await claimFounderDraft({ token });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      window.location.href = result.data.editPath;
    });
  }

  const callbackUrl = `/claim/${token}`;
  const emailMatches =
    authenticatedEmail?.trim().toLowerCase() ===
    founderEmail.trim().toLowerCase();

  return (
    <div className="min-h-screen bg-[radial-gradient(120%_80%_at_50%_-10%,rgba(99,102,241,0.18),transparent_55%),linear-gradient(180deg,#fafafa_0%,#ffffff_45%)]">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-8 sm:px-6">
        <Logo />

        <div className="my-auto space-y-8 py-10">
          <div className="rounded-3xl border bg-white/90 p-6 shadow-sm sm:p-10">
            <p className="text-sm font-medium text-violet-700">
              Your listing is ready — private until you submit it.
            </p>

            <div className="mt-6 flex items-start gap-4">
              {logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logo}
                  alt=""
                  className="h-14 w-14 rounded-xl border object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border bg-muted text-lg font-semibold">
                  {toolName.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <h1 className="text-3xl font-bold tracking-tight">
                  {toolName}
                </h1>
                <a
                  href={websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block truncate text-sm text-muted-foreground hover:underline"
                >
                  {websiteUrl}
                </a>
              </div>
            </div>

            {description ? (
              <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                {description}
              </p>
            ) : null}

            <div className="mt-8 space-y-3">
              {submitted ? (
                <Button asChild className="h-12 w-full rounded-full text-base">
                  <Link href={`/claim/${token}/confirmation`}>
                    View submission status
                  </Link>
                </Button>
              ) : alreadyClaimedByCurrentUser ? (
                <Button asChild className="h-12 w-full rounded-full text-base">
                  <Link href={`/claim/${token}/edit`}>Continue editing</Link>
                </Button>
              ) : !isAuthenticated ? (
                <>
                  <Button
                    asChild
                    className="h-12 w-full rounded-full text-base"
                  >
                    <Link
                      href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
                    >
                      Claim Your Listing
                    </Link>
                  </Button>
                  <p className="text-center text-sm text-muted-foreground">
                    Continue with Google or email on the next screen. Use{" "}
                    <span className="font-medium text-foreground">
                      {founderEmail}
                    </span>
                    .
                  </p>
                </>
              ) : !emailMatches ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                  You are signed in as {authenticatedEmail}. This invitation was
                  sent to {founderEmail}. Sign in with the invited email to
                  claim.
                  <div className="mt-3">
                    <Button asChild variant="outline">
                      <Link
                        href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
                      >
                        Switch account
                      </Link>
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  type="button"
                  className="h-12 w-full rounded-full text-base"
                  disabled={pending}
                  onClick={handleClaim}
                >
                  {pending ? "Claiming…" : "Claim Your Listing"}
                </Button>
              )}
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground">
            AIListify prepared this private draft from publicly available
            information. Nothing is published until you claim and submit it.
          </p>
        </div>
      </div>
    </div>
  );
}
