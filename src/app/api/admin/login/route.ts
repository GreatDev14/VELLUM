import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  cookieOptions,
  createSessionToken,
  verifyAdminCredentials,
} from "@/lib/admin-auth";

const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;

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
              "Admin access is not configured yet. Set ADMIN_EMAIL and ADMIN_PASSWORD in your environment variables.",
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { error: "Unauthorized email or password." },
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

    // Clear rate-limit count on success
    attempts.delete(ip);

    const response = NextResponse.json({ ok: true, email: email.trim().toLowerCase() });
    response.cookies.set(ADMIN_COOKIE_NAME, token, cookieOptions());
    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
