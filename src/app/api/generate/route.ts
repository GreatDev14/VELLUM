import { NextRequest, NextResponse } from "next/server";
import { generateLetterFromPrompt } from "@/lib/ai-parser";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { prompt?: unknown };
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";

    if (!prompt || prompt.length < 3) {
      return NextResponse.json(
        { error: "Please share a short prompt describing who and what you are celebrating." },
        { status: 400 }
      );
    }

    if (prompt.length > 500) {
      return NextResponse.json(
        { error: "Prompt is too long. Please keep it under 500 characters." },
        { status: 400 }
      );
    }

    const { card, source } = await generateLetterFromPrompt(prompt);

    return NextResponse.json({
      card,
      source,
      prompt,
      generatedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to parse your prompt right now. Please try again." },
      { status: 500 }
    );
  }
}
