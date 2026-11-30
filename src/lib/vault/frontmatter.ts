/** Minimal YAML frontmatter for VaultNote fields: scalars and flow/block string lists. */

export type FmValue = string | number | boolean | null | string[];
export type Frontmatter = Record<string, FmValue>;

function parseScalar(raw: string): FmValue {
  const v = raw.trim();
  if (v === "" || v === "null" || v === "~") return null;
  if (v === "true" || v === "false") return v === "true";
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  if (v.startsWith("[") || v.startsWith('"')) {
    try {
      return JSON.parse(v) as FmValue;
    } catch {
      // fall through: hand-edited YAML like [a, b]
    }
  }
  if (v.startsWith("[") && v.endsWith("]")) {
    return v.slice(1, -1).split(",").map((s) => s.trim().replace(/^['"]|['"]$/g, "")).filter(Boolean);
  }
  return v.replace(/^'(.*)'$/, "$1");
}

export function parseFrontmatter(text: string): { data: Frontmatter; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!m) return { data: {}, body: text };
  const data: Frontmatter = {};
  let listKey: string | null = null;
  for (const line of m[1].split(/\r?\n/)) {
    const item = /^\s+-\s+(.*)$/.exec(line);
    if (item && listKey) {
      (data[listKey] as string[]).push(String(parseScalar(item[1]) ?? ""));
      continue;
    }
    const kv = /^([A-Za-z_][\w-]*):\s?(.*)$/.exec(line);
    if (!kv) continue;
    if (kv[2].trim() === "") {
      data[kv[1]] = [];
      listKey = kv[1];
    } else {
      data[kv[1]] = parseScalar(kv[2]);
      listKey = null;
    }
  }
  return { data, body: text.slice(m[0].length) };
}

/** JSON strings and arrays are valid YAML flow scalars, so Obsidian reads these natively. */
export function serializeFrontmatter(data: Frontmatter): string {
  const lines = Object.entries(data)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}: ${v === null ? "null" : typeof v === "string" ? JSON.stringify(v) : Array.isArray(v) ? JSON.stringify(v) : String(v)}`);
  return `---\n${lines.join("\n")}\n---\n`;
}
