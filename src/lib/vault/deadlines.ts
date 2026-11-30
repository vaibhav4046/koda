/** Deadlines live in vault/deadlines.md as `- [ ] YYYY-MM-DD | title | kind | [[links]]`. */
import type { Deadline } from "../types";
import { paths, readText } from "../fsio";
import { parseWikilinks } from "./obsidian";

const KINDS = new Set<Deadline["kind"]>(["assignment", "reading", "submission"]);

export function parseDeadlines(text: string): Deadline[] {
  const out: Deadline[] = [];
  for (const line of text.split(/\r?\n/)) {
    const m = /^- \[( |x)\] (\d{4}-\d{2}-\d{2}) \| ([^|]+)\| ([^|]+?)\s*(?:\|(.*))?$/.exec(line.trim());
    if (!m || m[1] === "x") continue;
    const kind = m[4].trim() as Deadline["kind"];
    out.push({
      id: `${m[2]}-${out.length}`,
      title: m[3].trim(),
      due: m[2],
      kind: KINDS.has(kind) ? kind : "assignment",
      linked: parseWikilinks(m[5] ?? ""),
    });
  }
  return out.sort((a, b) => a.due.localeCompare(b.due));
}

export function listDeadlines(): Deadline[] {
  return parseDeadlines(readText(paths.deadlines()) ?? "");
}
