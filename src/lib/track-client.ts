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
 * Lightweight fire-and-forget analytics tracker using keepalive fetch.
 * Silently swallows errors so it can never disrupt the user experience.
 */
export function trackEvent(payload: TrackPayload): void {
  if (typeof window === "undefined") return;
  try {
    const body = JSON.stringify({
      ...payload,
      path: payload.path || window.location.pathname,
    });

    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
      credentials: "same-origin",
      cache: "no-store",
    }).catch(() => {
      // never throw on tracking
    });
  } catch {
    // never throw on tracking
  }
}
