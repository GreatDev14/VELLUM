import { NextRequest, NextResponse } from "next/server";
import { AnalyticsEventType, recordAnalyticsEvent } from "@/lib/analytics";

const ALLOWED_TYPES: AnalyticsEventType[] = [
  "page_view",
  "letter_composed",
  "card_shared",
  "png_exported",
  "reveal_opened",
  "theme_selected",
  "error",
];

function cleanStr(val: unknown, max = 60): string | undefined {
  if (typeof val !== "string") return undefined;
  const trimmed = val.trim();
  return trimmed ? trimmed.slice(0, max) : undefined;
}

export async function POST(request: NextRequest) {
  try {
    const raw = (await request.json()) as Record<string, unknown>;
    const type = raw?.type;
    if (typeof type !== "string" || !ALLOWED_TYPES.includes(type as AnalyticsEventType)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const ua = request.headers.get("user-agent") || "";
    const device: "mobile" | "desktop" = /mobile|android|iphone|ipad|ipod/i.test(ua)
      ? "mobile"
      : "desktop";

    await recordAnalyticsEvent({
      type: type as AnalyticsEventType,
      path: cleanStr(raw.path, 80),
      sceneTheme: cleanStr(raw.sceneTheme, 32),
      occasion: cleanStr(raw.occasion, 32),
      tone: cleanStr(raw.tone, 24),
      paperStock: cleanStr(raw.paperStock, 24),
      revealMode: cleanStr(raw.revealMode, 24),
      particleEffect: cleanStr(raw.particleEffect, 24),
      detail: cleanStr(raw.detail, 120),
      device,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
