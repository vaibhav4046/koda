/**
 * Turn a video transcript into a curated vault note: TL;DR, key claims with timestamps, terms, and a
 * "watch these 2 minutes" pointer. Transcripts come only from text the user pastes (YouTube's own transcript
 * panel) or a recording the user owns (Whisper). Extractive and deterministic: every line is the speaker's words.
 */
import { tokenize } from "./context/bm25";
import { gateWrite, type IngestResult } from "./ingest";
import { appendAudit } from "./safety/audit";
import { assertNotKilled } from "./safety/killswitch";
import { sanitizeUntrusted } from "./safety/sanitizer";
import { slugify, writeNote, type NewNote } from "./vault/obsidian";

export interface Segment { t?: number; text: string }

const STAMP = /^\[?(\d{1,2}(?::\d{2}){1,2})\]?\s*(.*)$/;
const FILLER = new Set("um uh yeah okay ok like gonna wanna kind sort really actually basically right just know think going get got thing things lot today build first finally now let let's".split(" "));
const WINDOW_S = 120;
const CLAIMS = 5;
const TERMS = 8;

export function videoIdOf(url: string): string | null {
  const m = /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/watch\?(?:[^#]*&)?v=|youtu\.be\/)([\w-]{11})/.exec(url.trim());
  return m?.[1] ?? null;
}

const toSeconds = (stamp: string): number => stamp.split(":").map(Number).reduce((acc, n) => acc * 60 + n, 0);

export function formatStamp(s: number): string {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60);
  const mm = h ? String(m).padStart(2, "0") : String(m);
  return `${h ? `${h}:` : ""}${mm}:${String(sec).padStart(2, "0")}`;
}

/** "0:12 text", "[00:12] text" or a bare timestamp line followed by text (YouTube panel copy). No stamps: sentences. */
export function parseTranscript(raw: string): Segment[] {
  const segs: Segment[] = [];
  for (const line of raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    const m = STAMP.exec(line);
    if (m) segs.push({ t: toSeconds(m[1]), text: m[2] });
    else if (segs.length && segs[segs.length - 1].t !== undefined) segs[segs.length - 1] = { ...segs[segs.length - 1], text: `${segs[segs.length - 1].text} ${line}`.trim() };
    else segs.push({ text: line });
  }
  const timed = segs.filter((s) => s.text);
  if (timed.some((s) => s.t !== undefined)) return timed;
  return raw.replace(/\s+/g, " ").split(/(?<=[.!?])\s+/).filter((s) => s.length > 20).map((text) => ({ text }));
}

const words = (text: string): string[] => tokenize(text).filter((w) => !FILLER.has(w) && !/^\d+$/.test(w));

export const stampLink = (url: string, t: number): string => `[${formatStamp(t)}](${url}${url.includes("?") ? "&" : "?"}t=${Math.floor(t)}s)`;

export interface Curated { tldr: string; claims: Segment[]; terms: string[]; window?: { start: number; end: number } }

export function curateTranscript(segs: Segment[]): Curated {
  const tf = new Map<string, number>();
  for (const s of segs) for (const w of words(s.text)) tf.set(w, (tf.get(w) ?? 0) + 1);
  const score = (s: Segment): number => {
    const ws = words(s.text);
    return ws.length ? ws.reduce((a, w) => a + (tf.get(w) ?? 0), 0) / Math.sqrt(ws.length) : 0;
  };
  const ranked = segs.map((s, i) => ({ s, i, v: score(s) })).filter((x) => x.s.text.length > 15).sort((a, b) => b.v - a.v);
  const claims = ranked.slice(0, CLAIMS).sort((a, b) => a.i - b.i).map((x) => x.s);
  const tldr = ranked.slice(0, 2).sort((a, b) => a.i - b.i).map((x) => x.s.text).join(" ");
  const terms = [...tf.entries()].filter(([w]) => w.length > 3).sort((a, b) => b[1] - a[1]).slice(0, TERMS).map(([w]) => w);
  const timed = segs.filter((s): s is Required<Segment> => s.t !== undefined);
  let window: Curated["window"];
  let best = 0;
  for (const start of timed) {
    const v = timed.filter((s) => s.t >= start.t && s.t < start.t + WINDOW_S).reduce((a, s) => a + score(s), 0);
    if (v > best) { best = v; window = { start: start.t, end: start.t + WINDOW_S }; }
  }
  return { tldr, claims, terms, window };
}

export interface TranscriptInput { title: string; url: string; channel?: string; transcript: string }

const SECTIONS = 5;
const CODEISH = /[=^∑√]|\b(def|class|import|return|torch|numpy|softmax|matmul|lambda)\b|\w+\(\w*\)/;

/** Timed segments split into up to five equal stretches, each headed by its strongest line. */
function sections(segs: Segment[], c: Curated): { t?: number; lines: string[] }[] {
  const size = Math.max(1, Math.ceil(segs.length / SECTIONS));
  const keep = new Set(c.claims.map((s) => s.text));
  return Array.from({ length: Math.ceil(segs.length / size) }, (_, i) => segs.slice(i * size, (i + 1) * size)).map((chunk) => ({
    t: chunk[0].t,
    lines: chunk.filter((s, j) => keep.has(s.text) || j === chunk.findIndex((x) => !keep.has(x.text))).slice(0, 2).map((s) => s.text),
  }));
}

/** Pure formatter: a paper-style study document (Abstract, Sections, Key ideas, Code/equations, Glossary). */
export function transcriptNoteBody(input: TranscriptInput, c: Curated, segs: Segment[] = []): string {
  const at = (t?: number) => (t !== undefined ? `${stampLink(input.url, t)} ` : "");
  const code = segs.filter((s) => CODEISH.test(s.text)).slice(0, 5);
  const gloss = c.terms.map((term) => ({ term, use: segs.find((s) => s.text.toLowerCase().includes(term)) }));
  return [
    `# ${input.title}`,
    "",
    `Video: ${input.url}${input.channel ? ` (${input.channel})` : ""}`,
    "",
    "## Abstract",
    c.tldr || "(transcript too short to summarize)",
    "",
    "## Sections",
    ...sections(segs, c).flatMap((sec, i) => [`### ${i + 1}. ${at(sec.t)}`.trimEnd(), ...sec.lines.map((l) => `- ${l}`)]),
    "",
    "## Key ideas",
    ...c.claims.map((s) => `- ${at(s.t)}${s.text}`),
    "",
    "## Code and equations mentioned",
    ...(code.length ? code.map((s) => `- ${at(s.t)}${s.text}`) : ["- (none spotted)"]),
    "",
    "## Glossary",
    ...gloss.map((g) => `- **${g.term}**${g.use ? `: "${g.use.text.slice(0, 160)}"` : ""}`),
    ...(c.window ? ["", "## Watch these 2 minutes", `- ${stampLink(input.url, c.window.start)} to ${formatStamp(c.window.end)}: the densest stretch of the talk`] : []),
    "",
  ].join("\n");
}

/** Sanitize, curate, policy-gate, write and audit. */
export function fileTranscript(input: TranscriptInput, actor: "operator" | "mcp" = "operator"): IngestResult {
  assertNotKilled();
  const clean = sanitizeUntrusted(`${input.title}\n${input.transcript}`, "youtube-transcript");
  const [title, ...rest] = clean.cleanText.split("\n");
  const safe = { ...input, title: title.trim() || "Video notes", transcript: rest.join("\n") };
  const segs = parseTranscript(safe.transcript);
  const curated = curateTranscript(segs);
  const now = new Date().toISOString();
  const note: NewNote = {
    slug: slugify(`${safe.title} video`), title: safe.title, authors: [input.channel ?? "YouTube"], publishedAt: now.slice(0, 10),
    source: "youtube", tags: ["video", ...curated.terms.slice(0, 4)], status: "unread", url: input.url,
    validFrom: now.slice(0, 10), validUntil: null, noveltyDelta: 1, filedAt: now, summary: curated.tldr.slice(0, 200),
    body: transcriptNoteBody(safe, curated, segs),
  };
  const blocked = gateWrite(note, actor === "mcp" ? "mcp" : "scribe", clean.riskScore);
  if (blocked) return blocked;
  writeNote(note);
  appendAudit({ actor, action: "write_note", target: note.slug, decision: "ALLOW", reason: "curated from a pasted or owned video transcript", input: note.body });
  return { status: "filed", slug: note.slug, provider: "extractive-transcript" };
}
