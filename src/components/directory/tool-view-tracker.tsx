"use client";

import { useEffect, useRef } from "react";
import { incrementToolViews } from "@/actions/directory";
import { trackToolView } from "@/lib/analytics/gtag";

type ToolViewTrackerProps = {
  slug: string;
  toolName?: string;
};

export function ToolViewTracker({ slug, toolName }: ToolViewTrackerProps) {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) {
      return;
    }

    tracked.current = true;
    trackToolView(slug, toolName);
    void incrementToolViews(slug);
  }, [slug, toolName]);

  return null;
}
