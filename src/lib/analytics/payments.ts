"use client";

import { trackEvent } from "@/lib/analytics/gtag";

type GaEventName =
  | "begin_checkout"
  | "purchase"
  | "payment_failed"
  | "payment_cancelled"
  | "payment_retry";

type GaEventParams = Record<string, string | number | boolean | undefined>;

export function trackPaymentEvent(
  eventName: GaEventName,
  params: GaEventParams = {},
) {
  trackEvent(eventName, params);
}
