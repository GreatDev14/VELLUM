import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, isHttpsRequest } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: 0,
  });
  return res;
}
