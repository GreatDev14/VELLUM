import { NextRequest, NextResponse } from "next/server";
import { generateLetterFromPrompt } from "@/lib/ai-parser";
import { recordAnalyticsEvent } from "@/lib/analytics";

export async function POST(request: NextRequest) {
  const startedAt = Date.now();
  const ua = request.headers.get("user-agent") || "";
  const device: "mobile" | "desktop" = /mobile|android|iphone|ipad|ipod/i.test(ua)
    ? "mobile"
    : "desktop";

  try {
    const body = (await request.json()) as { prompt?: unknown };
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";

    if (!prompt || prompt.length < 3) {
      return NextResponse.json(
        { error: "Please write a short note describing who and what you are celebrating." },
        { status: 400 }
      );
    }

    if (prompt.length > 500) {
      return NextResponse.json(
        { error: "Note is too long. Please keep it under 500 characters." },
        { status: 400 }
      );
    }

    const { card, source } = await generateLetterFromPrompt(prompt);
    const latencyMs = Date.now() - startedAt;

    // Await so Vercel serverless doesn't freeze before persistence finishes
    try {
      await recordAnalyticsEvent({
        type: "letter_composed",
        path: "/api/generate",
        sceneTheme: card.sceneTheme || card.occasion,
        occasion: card.occasion,
        tone: card.tone,
        paperStock: card.paperStock,
        revealMode: card.suggestedReveal,
        particleEffect: card.particleEffect,
        source,
        latencyMs,
        device,
      });
    } catch {
      // never fail letter generation if analytics fails
    }

    return NextResponse.json({
      card,
      source,
      prompt,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    try {
      await recordAnalyticsEvent({
        type: "error",
        path: "/api/generate",
        device,
        detail: err instanceof Error ? err.message.slice(0, 100) : "Compose failed",
      });
    } catch {
      // ignore
    }
    return NextResponse.json(
      { error: "Unable to compose your letter right now. Please try again." },
      { status: 500 }
    );
  }
}
