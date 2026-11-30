/** Names the MCP client behind a request ("mcp:claude-code", "mcp:codex", …) for policy + audit, and checks the optional bearer token. */
import crypto from "node:crypto";

const MAX_SLUG = 40;

/** clientInfo.name (or a ?client= hint) → audit actor. Unknown/empty → plain "mcp". */
export function actorFor(clientName: unknown): string {
  if (typeof clientName !== "string") return "mcp";
  const slug = clientName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, MAX_SLUG);
  return slug ? `mcp:${slug}` : "mcp";
}

/** True when KODA_MCP_TOKEN is unset, or the Authorization header carries exactly that bearer token. */
export function tokenOk(authorization: string | null, token = process.env.KODA_MCP_TOKEN): boolean {
  if (!token) return true;
  const got = /^Bearer\s+(.+)$/i.exec(authorization ?? "")?.[1]?.trim() ?? "";
  const a = Buffer.from(got);
  const b = Buffer.from(token);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
