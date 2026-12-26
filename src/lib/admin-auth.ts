import crypto from "crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "vellum_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getAdminConfig(): {
  email: string;
  password: string;
  secret: string;
} | null {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = (process.env.ADMIN_PASSWORD || "").trim();
  if (!email || !password) return null;

  const sessionSecret = (process.env.SESSION_SECRET || "").trim();
  const secret =
    sessionSecret ||
    crypto
      .createHash("sha256")
      .update(`vellum:${email}:${password}`)
      .digest("hex");

  return { email, password, secret };
}

export function isAdminAuthConfigured(): boolean {
  return getAdminConfig() !== null;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminCredentials(
  emailInput: string,
  passwordInput: string
): { ok: boolean; reason?: "unconfigured" | "invalid" } {
  const cfg = getAdminConfig();
  if (!cfg) return { ok: false, reason: "unconfigured" };

  const normalizedEmail = emailInput.trim().toLowerCase();
  const normalizedPassword = passwordInput.trim();
  const emailMatch = safeEqual(normalizedEmail, cfg.email);
  const passwordMatch = safeEqual(normalizedPassword, cfg.password);

  if (emailMatch && passwordMatch) return { ok: true };
  return { ok: false, reason: "invalid" };
}

function signPayload(payloadB64: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(email: string): string | null {
  const cfg = getAdminConfig();
  if (!cfg) return null;
  const payload = JSON.stringify({
    email: email.trim().toLowerCase(),
    exp: Date.now() + SESSION_TTL_MS,
  });
  const payloadB64 = Buffer.from(payload, "utf8").toString("base64url");
  const sig = signPayload(payloadB64, cfg.secret);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): {
  valid: boolean;
  email?: string;
} {
  if (!token) return { valid: false };
  const cfg = getAdminConfig();
  if (!cfg) return { valid: false };

  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };
  const [payloadB64, sig] = parts;

  const expectedSig = signPayload(payloadB64, cfg.secret);
  if (!safeEqual(sig, expectedSig)) return { valid: false };

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as { email?: string; exp?: number };
    if (
      !parsed.email ||
      !parsed.exp ||
      Date.now() > parsed.exp ||
      !safeEqual(parsed.email, cfg.email)
    ) {
      return { valid: false };
    }
    return { valid: true, email: parsed.email };
  } catch {
    return { valid: false };
  }
}

export async function getVerifiedAdminSession(
  request?: NextRequest
): Promise<{
  authenticated: boolean;
  configured: boolean;
  email?: string;
}> {
  const configured = isAdminAuthConfigured();
  if (!configured) return { authenticated: false, configured: false };

  let token: string | undefined;
  if (request) {
    token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  }
  if (!token) {
    const jar = await cookies();
    token = jar.get(ADMIN_COOKIE_NAME)?.value;
  }

  const res = verifySessionToken(token);
  return {
    authenticated: res.valid,
    configured: true,
    email: res.email,
  };
}

export function isHttpsRequest(request?: NextRequest): boolean {
  if (!request) return process.env.NODE_ENV === "production";
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim() === "https";
  }
  return request.url.startsWith("https://");
}

export function cookieOptions(request?: NextRequest) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}
