import { NextResponse } from "next/server";
import { getVerifiedAdminSession } from "@/lib/admin-auth";
import { clearAllAnalyticsEvents, getAnalyticsSummary } from "@/lib/analytics";

export async function GET() {
  const session = await getVerifiedAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const summary = await getAnalyticsSummary();
  return NextResponse.json({
    adminEmail: session.email,
    summary,
  });
}

export async function DELETE() {
  const session = await getVerifiedAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const backend = await clearAllAnalyticsEvents();
  return NextResponse.json({ ok: true, storageBackend: backend });
}
