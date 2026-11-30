/** Wiki health check. Read-only on pages: it reports, it never deletes (deletes would go through requestApproval). */
import type { VaultNote } from "../types";
import { readJson, readText, writeJson } from "../fsio";
import { listNotes, parseWikilinks } from "../vault/obsidian";
import { listConcepts } from "./compile";
import { extractConcepts } from "./concepts";
import { appendLog, listPages, wikiPaths, type WikiRun } from "./store";

export interface LintFindings {
  checkedAt: string;
  orphans: string[];
  missingConceptPages: { concept: string; mentionedBy: string[] }[];
  staleClaims: { concept: string; source: string; validUntil: string }[];
  contradictions: { concept: string; count: number; lines: string[] }[];
  brokenLinks: { page: string; target: string }[];
}

/** Pages outside the three wiki dirs that may be linked to. */
const BUILTIN = ["index", "log", "schema", "reading-brief", "deadlines"];

interface PageText { slug: string; body: string; isHub: boolean }

function allPages(notes: VaultNote[]): PageText[] {
  const index = readText(wikiPaths.index());
  return [
    ...notes.map((n) => ({ slug: n.slug, body: n.body, isHub: false })),
    ...listPages(wikiPaths.concepts()).map((p) => ({ slug: p.slug, body: p.body, isHub: false })),
    ...listPages(wikiPaths.answers()).map((p) => ({ slug: p.slug, body: p.body, isHub: false })),
    ...(index ? [{ slug: "index", body: index, isHub: true }] : []),
  ];
}

const MIN_MENTIONS = 2;

export function computeLint(notes: VaultNote[] = listNotes()): LintFindings {
  const pages = allPages(notes);
  const concepts = listConcepts();
  const known = new Set([...pages.map((p) => p.slug), ...BUILTIN]);
  const inbound = new Map<string, number>();
  const brokenLinks: LintFindings["brokenLinks"] = [];
  for (const page of pages) {
    for (const target of parseWikilinks(page.body)) {
      if (!known.has(target)) brokenLinks.push({ page: page.slug, target });
      // index.md lists everything, so it does not rescue a page from being an orphan.
      else if (!page.isHub && target !== page.slug) inbound.set(target, (inbound.get(target) ?? 0) + 1);
    }
  }
  const orphans = pages.filter((p) => !p.isHub && !inbound.has(p.slug)).map((p) => p.slug);

  const conceptSlugs = new Set(concepts.map((c) => c.slug));
  const mentions = new Map<string, string[]>();
  for (const n of notes) for (const c of extractConcepts(n)) if (!conceptSlugs.has(c.slug)) mentions.set(c.slug, [...(mentions.get(c.slug) ?? []), n.slug]);
  const missingConceptPages = [...mentions].filter(([, by]) => by.length >= MIN_MENTIONS).map(([concept, mentionedBy]) => ({ concept, mentionedBy }));

  const expired = new Map(notes.filter((n) => n.validUntil !== null).map((n) => [n.slug, n.validUntil as string]));
  const staleClaims = concepts.flatMap((c) =>
    parseWikilinks(c.synthesis).filter((s) => expired.has(s)).map((source) => ({ concept: c.slug, source, validUntil: expired.get(source) as string })));

  const contradictions = concepts.filter((c) => c.tensions.length).map((c) => ({ concept: c.slug, count: c.tensions.length, lines: c.tensions }));
  return { checkedAt: new Date().toISOString(), orphans, missingConceptPages, staleClaims, contradictions, brokenLinks };
}

export const findingCount = (f: LintFindings): number =>
  f.orphans.length + f.missingConceptPages.length + f.staleClaims.length + f.contradictions.length + f.brokenLinks.length;

export const lintSummary = (f: LintFindings): string =>
  `${f.orphans.length} orphans, ${f.brokenLinks.length} broken links, ${f.contradictions.reduce((s, c) => s + c.count, 0)} tensions, ${f.staleClaims.length} stale, ${f.missingConceptPages.length} missing concepts`;

/** Runs the lint, stores the findings for /api/wiki, and appends a `lint` log entry. */
export function lintWiki(run: WikiRun, notes?: VaultNote[]): LintFindings {
  const findings = computeLint(notes);
  writeJson(wikiPaths.lint(), findings);
  appendLog(run, "lint", `${findingCount(findings)} findings`, [lintSummary(findings)]);
  return findings;
}

export const lastLint = (): LintFindings | null => readJson<LintFindings | null>(wikiPaths.lint(), null);
