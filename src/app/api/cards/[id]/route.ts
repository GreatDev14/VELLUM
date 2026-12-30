import { NextRequest, NextResponse } from "next/server";
import { loadSharedCard } from "@/lib/card-store";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const card = await loadSharedCard(id);
    if (!card) {
      return NextResponse.json({ error: "Letter not found." }, { status: 404 });
    }
    return NextResponse.json({ card });
  } catch {
    return NextResponse.json(
      { error: "Unable to load letter right now." },
      { status: 500 }
    );
  }
}
