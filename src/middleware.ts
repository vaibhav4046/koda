/** Blocks cross-origin writes to /api (CSRF from any page the user has open). /api/mcp has its own token check. */
import { NextResponse, type NextRequest } from "next/server";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function isSameHost(origin: string, host: string): boolean {
  try {
    return new URL(origin).host === host;
  } catch {
    return false; // "null" (sandboxed iframe, file://) or garbage
  }
}

export function middleware(req: NextRequest): NextResponse {
  if (SAFE_METHODS.has(req.method) || req.nextUrl.pathname.startsWith("/api/mcp")) return NextResponse.next();
  // No Origin = curl, scripts, server-side calls; browsers always send one on cross-origin writes.
  // Compare with the Host header, not req.url: Next dev rewrites req.url to "localhost", which would block 127.0.0.1 users.
  const origin = req.headers.get("origin");
  if (origin && !isSameHost(origin, req.headers.get("host") ?? new URL(req.url).host)) {
    return NextResponse.json({ error: "cross-origin write blocked" }, { status: 403 });
  }
  return NextResponse.next();
}

export const config = { matcher: "/api/:path*" };
