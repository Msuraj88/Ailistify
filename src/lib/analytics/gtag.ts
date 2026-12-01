export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? "";

export function isGoogleAnalyticsEnabled() {
  return Boolean(GA_MEASUREMENT_ID);
}

type GaEventParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackPageView(url: string) {
  if (typeof window === "undefined" || !isGoogleAnalyticsEnabled()) {
    return;
  }

  try {
    window.gtag?.("config", GA_MEASUREMENT_ID, {
      page_path: url,
    });
  } catch {
    // Analytics must never break the app.
  }
}

export function trackEvent(eventName: string, params: GaEventParams = {}) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params);
      return;
    }

    window.dataLayer = window.dataLayer ?? [];
    window.dataLayer.push({
      event: eventName,
      ...params,
    });
  } catch {
    // Analytics must never break the app.
  }
}

export function trackToolView(slug: string, toolName?: string) {
  trackEvent("tool_view", {
    tool_slug: slug,
    tool_name: toolName,
  });
}

export function trackToolClick(slug: string, toolName?: string, href?: string) {
  trackEvent("tool_click", {
    tool_slug: slug,
    tool_name: toolName,
    link_url: href,
  });
}
