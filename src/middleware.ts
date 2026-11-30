/**
 * Guards /api against two browser-borne attacks:
 * - DNS rebinding: only loopback hosts (plus KODA_ALLOWED_HOSTS) may reach the API at all.
 * - CSRF: cross-origin writes are refused, including /api/mcp (MCP clients send no Origin header).
 */
import { NextResponse, type NextRequest } from "next/server";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);

function hostname(host: string): string {
  return host.startsWith("[") ? host.slice(0, host.indexOf("]") + 1) : host.split(":")[0];
}

function isAllowedHost(host: string): boolean {
  // Hosted demo: Vercel injects its own deployment hosts; anything else must be listed explicitly.
  const vercel = [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL];
  const extra = [...(process.env.KODA_ALLOWED_HOSTS ?? "").split(","), ...vercel].map((h) => (h ?? "").trim().toLowerCase()).filter(Boolean);
  const name = hostname(host.toLowerCase());
  return LOOPBACK.has(name) || name.endsWith(".localhost") || extra.includes(name);
}

function isSameHost(origin: string, host: string): boolean {
  try {
    return new URL(origin).host === host;
  } catch {
    return false; // "null" (sandboxed iframe, file://) or garbage
  }
}

export function middleware(req: NextRequest): NextResponse {
  const host = req.headers.get("host") ?? new URL(req.url).host;
  if (!isAllowedHost(host)) return NextResponse.json({ error: "host not allowed" }, { status: 403 });
  // MCP's streamable-HTTP discovery is a GET; everything else stays read-only to cross-origin pages.
  if (SAFE_METHODS.has(req.method)) return NextResponse.next();
  // No Origin = curl, MCP clients, scripts; browsers always send one on cross-origin writes.
  // Compare with the Host header, not req.url: Next dev rewrites req.url to "localhost", which would block 127.0.0.1 users.
  const origin = req.headers.get("origin");
  if (origin && !isSameHost(origin, host)) {
    return NextResponse.json({ error: "cross-origin write blocked" }, { status: 403 });
  }
  return NextResponse.next();
}

export const config = { matcher: "/api/:path*" };
