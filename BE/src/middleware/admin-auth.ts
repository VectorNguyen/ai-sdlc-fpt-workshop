import crypto from "node:crypto";
import type { IncomingMessage } from "node:http";

export const ADMIN_COOKIE_NAME = "team_admin_session";

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD ?? "TeamAdmin2026!";
}

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ??
    `team-website-session::${getAdminPassword()}`
  );
}

export function createSessionToken(): string {
  const payload = "admin:v1";
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const expected = createSessionToken();
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = getAdminPassword();
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function parseCookies(header: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!header) return result;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      result[key] = decodeURIComponent(val);
    }
  }
  return result;
}

export function isAdminRequest(req: IncomingMessage): boolean {
  const cookies = parseCookies(req.headers.cookie);
  return verifySessionToken(cookies[ADMIN_COOKIE_NAME]);
}

export function buildSessionCookie(token: string, maxAgeSeconds: number): string {
  const parts = [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/",
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE === "true") {
    parts.push("Secure");
  }
  return parts.join("; ");
}
