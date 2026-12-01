type Stats = {
  totalDrafts: number;
  invitationsSent: number;
  emailsOpened: number | null;
  claimLinkClicks: number;
  draftsClaimed: number;
  listingsSubmitted: number;
  listingsPublished: number;
  invitationsExpired: number;
};

export function FounderOutreachStatsCards({ stats }: { stats: Stats }) {
  const items = [
    { label: "Total drafts", value: stats.totalDrafts },
    { label: "Invitations sent", value: stats.invitationsSent },
    {
      label: "Emails opened",
      value: stats.emailsOpened === null ? "—" : String(stats.emailsOpened),
      hint: "Tracked in your external email platform",
    },
    { label: "Claim link clicks", value: stats.claimLinkClicks },
    { label: "Drafts claimed", value: stats.draftsClaimed },
    { label: "Listings submitted", value: stats.listingsSubmitted },
    { label: "Listings published", value: stats.listingsPublished },
    { label: "Invitations expired", value: stats.invitationsExpired },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border bg-background p-4 shadow-sm"
        >
          <p className="text-sm text-muted-foreground">{item.label}</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight">
            {item.value}
          </p>
          {"hint" in item && item.hint ? (
            <p className="mt-1 text-xs text-muted-foreground">{item.hint}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}
