import { NextRequest, NextResponse } from "next/server";
import { saveSharedCard } from "@/lib/card-store";
import { decodeCardPayload, encodeCardPayload, LetterCard } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { card?: unknown };
    if (!body?.card || typeof body.card !== "object") {
      return NextResponse.json({ error: "Invalid card payload." }, { status: 400 });
    }

    // Re-validate and sanitize via our canonical codec
    const encoded = encodeCardPayload(body.card as LetterCard);
    const cleanCard = decodeCardPayload(encoded);
    if (!cleanCard) {
      return NextResponse.json(
        { error: "Please add a headline and message before sharing." },
        { status: 400 }
      );
    }

    const saved = await saveSharedCard(cleanCard);
    return NextResponse.json({
      id: saved.id,
      path: `/open/${saved.id}`,
      persistent: saved.persistent,
      backend: saved.backend,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to create share link right now." },
      { status: 500 }
    );
  }
}
