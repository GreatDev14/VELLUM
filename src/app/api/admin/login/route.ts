import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  cookieOptions,
  createSessionToken,
  verifyAdminCredentials,
} from "@/lib/admin-auth";
import { getAnalyticsSummary } from "@/lib/analytics";

const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 12;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || now > entry.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait a few minutes." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as { email?: unknown; password?: unknown };
    const email = typeof body.email === "string" ? body.email : "";
    const password = typeof body.password === "string" ? body.password : "";

    const check = verifyAdminCredentials(email, password);
    if (!check.ok) {
      if (check.reason === "unconfigured") {
        return NextResponse.json(
          {
            error:
              "Admin access is not configured yet. Add ADMIN_EMAIL and ADMIN_PASSWORD in Vercel Environment Variables and redeploy.",
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { error: "Incorrect owner email or password." },
        { status: 401 }
      );
    }

    const token = createSessionToken(email);
    if (!token) {
      return NextResponse.json(
        { error: "Unable to create session." },
        { status: 500 }
      );
    }

    attempts.delete(ip);

    const summary = await getAnalyticsSummary();
    const response = NextResponse.json({
      ok: true,
      adminEmail: email.trim().toLowerCase(),
      summary,
    });
    response.cookies.set(ADMIN_COOKIE_NAME, token, cookieOptions(request));
    return response;
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Sign-in failed: ${err.message}`
            : "Invalid request.",
      },
      { status: 400 }
    );
  }
}
