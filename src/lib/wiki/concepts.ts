/** Concept extraction and cheap claim-tension detection for the compiled wiki. */
import type { VaultNote } from "../types";
import { tokenize } from "../context/bm25";
import { slugify } from "../vault/obsidian";
import { bulletLines, sectionsOf } from "./store";

/** Shared vocabulary first, so papers with different tag styles still land on the same concept page. */
const VOCAB: { slug: string; title: string; re: RegExp }[] = [
  { slug: "rag", title: "Retrieval-augmented generation", re: /\b(retrieval[- ]augmented|rag)\b/i },
  { slug: "long-context", title: "Long context", re: /\blong[- ]context|context window|lost in the middle\b/i },
  { slug: "agents", title: "LLM agents", re: /\bagent(s|ic)?\b/i },
  { slug: "transformers", title: "Transformers and attention", re: /\b(transformers?|self-attention|attention)\b/i },
  { slug: "memory", title: "Memory", re: /\bmemory\b/i },
  { slug: "prompt-compression", title: "Prompt compression", re: /\b(prompt|context) compression\b/i },
  { slug: "speculative-decoding", title: "Speculative decoding", re: /\bspeculative (decoding|action)|draft(ing|er)\b/i },
  { slug: "reinforcement-learning", title: "Reinforcement learning", re: /\breinforcement learning|\brl\b/i },
  { slug: "evaluation", title: "Evaluation and benchmarks", re: /\b(benchmark|evaluation|entrance exam)\b/i },
  { slug: "latent-variable-models", title: "Latent variable models", re: /\blatent (variable|class|mixture)\b/i },
  { slug: "code-generation", title: "Code generation", re: /\bcode[- ]?(generat\w*|edit\w*|bench)|codebench\b/i },
  { slug: "speech-and-audio", title: "Speech and audio", re: /\b(speech|audio|sound)\b/i },
];

const CATEGORY_CODE = /^[a-z-]+\.[a-z-]+$|^[a-z]+-[a-z]{2}$/i; // arXiv codes like cs.cl or hep-th carry no concept
/** Short tags only top up a thin vocabulary match, so one-off tags don't spawn a page per paper. */
const TAG_FILL = 2;
const TAG_WORDS = 2;
/** Bookkeeping tags (how a note arrived), not topics. */
const META_TAGS = new Set(["preloaded", "seed", "upload", "brief", "concept"]);

export interface Concept { slug: string; title: string }

const titleCase = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** Top concepts for a source: vocabulary hits on title/tags/summary, then short descriptive tags. */
export function extractConcepts(note: Pick<VaultNote, "title" | "tags" | "summary">, max = 3): Concept[] {
  const text = `${note.title} ${note.tags.join(" ")} ${note.summary}`;
  const out: Concept[] = VOCAB.filter((v) => v.re.test(text)).map(({ slug, title }) => ({ slug, title }));
  for (const tag of note.tags) {
    if (out.length >= TAG_FILL) break;
    if (META_TAGS.has(tag.toLowerCase()) || CATEGORY_CODE.test(tag) || tag.split(/[\s-]+/).length > TAG_WORDS) continue;
    const slug = slugify(tag);
    // A tag the vocabulary already matched is covered by that concept (tags are part of `text`).
    if (slug && !out.some((c) => c.slug === slug) && !VOCAB.some((v) => v.re.test(tag))) out.push({ slug, title: titleCase(tag.replace(/-/g, " ")) });
  }
  return out.slice(0, max);
}

/** Key-claim bullets from a source-summary note, falling back to its TL;DR. */
export function claimsOf(note: Pick<VaultNote, "body" | "summary">): string[] {
  const s = sectionsOf(note.body);
  const claims = bulletLines(s.get("Key claims"));
  return claims.length ? claims : [note.summary].filter(Boolean);
}

const METRICS = ["accuracy", "f1", "bleu", "rouge", "recall", "precision", "perplexity", "latency", "speedup", "throughput", "error", "exact match", "em", "auc", "win rate", "success rate", "energy", "compression"];
const POSITIVE = /\b(improv\w*|outperform\w*|increas\w*|better|gains?|helps?|boosts?|robust)\b/i;
const NEGATIVE = /\b(degrad\w*|hurts?|worse|drops?|decreas\w*|fails?|no (?:gain|improvement|benefit)|does not|doesn't|not (?:help|improve)|underperform\w*)\b/i;
const POLARITY_WORDS = new Set(tokenize("improves outperforms increases better gains helps boosts robust degrades hurts worse drops decreases fails does not underperforms"));
const NUMERIC_GAP = 0.25;
/** Two claims must share this many subject terms (beyond metric words) before their numbers are compared. */
const MIN_SHARED_SUBJECT = 2;

const metricsIn = (claim: string): Map<string, number> => {
  const out = new Map<string, number>();
  const lower = claim.toLowerCase();
  for (const m of METRICS) {
    const re = new RegExp(`(\\d+(?:\\.\\d+)?)\\s*(?:%|x|×|points?)?\\s*(?:\\w+\\s){0,3}?${m}\\b|\\b${m}\\b(?:\\s\\w+){0,3}?\\s*(?:of|to|at|=|:)?\\s*(\\d+(?:\\.\\d+)?)`, "i");
    const hit = re.exec(lower);
    if (hit) out.set(m, Number(hit[1] ?? hit[2]));
  }
  return out;
};

const subjectTerms = (claim: string): Set<string> =>
  new Set(tokenize(claim).filter((t) => !/^\d/.test(t) && !POLARITY_WORDS.has(t) && !METRICS.includes(t)));

const shared = (a: Set<string>, b: Set<string>): number => [...a].filter((t) => b.has(t)).length;

export interface Tension { kind: "numeric" | "polarity"; detail: string }

/** Cheap conflict test between two claims: numbers disagree on a shared metric, or opposite polarity on a shared subject. */
export function claimTension(a: string, b: string): Tension | null {
  const subjA = subjectTerms(a);
  const subjB = subjectTerms(b);
  const overlap = shared(subjA, subjB);
  const ma = metricsIn(a);
  const mb = metricsIn(b);
  for (const [metric, va] of ma) {
    const vb = mb.get(metric);
    if (vb === undefined || overlap < MIN_SHARED_SUBJECT) continue;
    if (Math.abs(va - vb) / Math.max(Math.abs(va), Math.abs(vb), 1e-9) > NUMERIC_GAP) return { kind: "numeric", detail: `${metric} ${va} vs ${vb}` };
  }
  const opposite = (POSITIVE.test(a) && NEGATIVE.test(b)) || (NEGATIVE.test(a) && POSITIVE.test(b));
  if (opposite && overlap >= MIN_SHARED_SUBJECT) return { kind: "polarity", detail: "opposite direction on a shared subject" };
  return null;
}

export interface SourceClaims { slug: string; claims: string[] }
export interface FoundTension { a: string; b: string; claimA: string; claimB: string; tension: Tension }

/** Every claim of the new source against every claim of the existing sources (claims lists are short: ~3 each). */
export function findTensions(incoming: SourceClaims, existing: SourceClaims[]): FoundTension[] {
  const out: FoundTension[] = [];
  for (const other of existing) {
    if (other.slug === incoming.slug) continue;
    for (const ca of other.claims) {
      for (const cb of incoming.claims) {
        const tension = claimTension(ca, cb);
        if (tension) out.push({ a: other.slug, b: incoming.slug, claimA: ca, claimB: cb, tension });
      }
    }
  }
  return out;
}

export const tensionLine = (t: FoundTension): string =>
  `[[${t.a}]] reports "${t.claimA.replace(/"/g, "'")}"; [[${t.b}]] reports "${t.claimB.replace(/"/g, "'")}" (${t.tension.kind}: ${t.tension.detail})`;
