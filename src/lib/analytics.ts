export type AnalyticsEvent =
  "appointment_submit" | "call_click" | "whatsapp_click" | "directions_click";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/** Does nothing without NEXT_PUBLIC_GA_ID. Never pass personal data. */
export function track(
  event: AnalyticsEvent,
  params?: Record<string, string | undefined>,
) {
  window.gtag?.("event", event, params);
}

/** The event for clicking a link, if it's one we count. */
export function linkEvent(href: string): AnalyticsEvent | null {
  if (href.startsWith("tel:")) return "call_click";
  if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) {
    return "whatsapp_click";
  }
  if (
    /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\.|(www\.)?google\.[a-z.]+\/maps)/.test(
      href,
    )
  ) {
    return "directions_click";
  }
  return null;
}
