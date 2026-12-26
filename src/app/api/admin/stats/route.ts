import { NextRequest, NextResponse } from "next/server";
import { getVerifiedAdminSession } from "@/lib/admin-auth";
import { clearAllAnalyticsEvents, getAnalyticsSummary } from "@/lib/analytics";

export async function GET(request: NextRequest) {
  const session = await getVerifiedAdminSession(request);
  if (!session.configured) {
    return NextResponse.json(
      {
        error:
          "Admin access is not configured yet. Add ADMIN_EMAIL and ADMIN_PASSWORD in Vercel Environment Variables and redeploy.",
        configured: false,
      },
      { status: 503 }
    );
  }
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized", configured: true }, { status: 401 });
  }

  try {
    const summary = await getAnalyticsSummary();
    return NextResponse.json({
      adminEmail: session.email,
      summary,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Failed to load analytics: ${err.message}`
            : "Failed to load analytics.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getVerifiedAdminSession(request);
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const backend = await clearAllAnalyticsEvents();
  return NextResponse.json({ ok: true, storageBackend: backend });
}
