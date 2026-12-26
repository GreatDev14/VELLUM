"use client";

import type { AnalyticsEventType } from "./analytics";

export interface TrackPayload {
  type: AnalyticsEventType;
  path?: string;
  sceneTheme?: string;
  occasion?: string;
  tone?: string;
  paperStock?: string;
  revealMode?: string;
  particleEffect?: string;
  detail?: string;
}

/**
 * Lightweight fire-and-forget analytics tracker.
 * Silently swallows network errors so it can never disrupt the app.
 */
export function trackEvent(payload: TrackPayload): void {
  if (typeof window === "undefined") return;
  try {
    const body = JSON.stringify({
      ...payload,
      path: payload.path || window.location.pathname,
    });

    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      const sent = navigator.sendBeacon("/api/track", blob);
      if (sent) return;
    }

    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {
      // never throw on tracking
    });
  } catch {
    // never throw on tracking
  }
}
