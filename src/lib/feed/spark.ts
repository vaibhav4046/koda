/** Spark hook: one bold line (≤110 chars) picked deterministically from a summary/abstract, plus a read-cost badge. */

export const SPARK_MAX = 110;

const SIGNAL = [
  { re: /\d+(?:\.\d+)?\s?(?:%|×|x\b|times|fold|pp\b|points?)/i, w: 3 },
  { re: /\bwe (?:show|find|introduce|present|propose|demonstrate)\b/i, w: 2 },
  { re: /\b(?:outperform\w*|faster|better|cheaper|fewer|more than|less than|compared (?:to|with)|vs\.?|over (?:the )?(?:baseline|state))\b/i, w: 2 },
  { re: /\b(?:first|novel|new)\b/i, w: 1 },
];

/** Removes markdown emphasis, code ticks, headings, links ([t](u) -> t) and wikilinks ([[x]] -> x). */
export function stripMarkdown(text: string): string {
  return text
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a: string, b?: string) => b ?? a)
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__|\*|_|`)/g, "")
    .replace(/^\s*(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function sentences(text: string): string[] {
  // Lines are boundaries too, so a markdown heading never fuses with the sentence under it.
  return text
    .split(/\n+/)
    .flatMap((line) => stripMarkdown(line).split(/(?<=[.!?])\s+(?=[A-Z0-9])/))
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
}

const score = (s: string) => SIGNAL.reduce((n, { re, w }) => n + (re.test(s) ? w : 0), 0);

/** Drops an unmatched opening bracket/quote (and what follows it) so a cut never leaves "(e.g. the". */
function closeBrackets(s: string): string {
  const pairs: Record<string, string> = { "(": ")", "[": "]", "{": "}" };
  const stack: number[] = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] in pairs) stack.push(i);
    else if (Object.values(pairs).includes(s[i]) && stack.length) stack.pop();
  }
  const cut = stack.length ? s.slice(0, stack[0]) : s;
  return (cut.split('"').length % 2 === 0 ? cut.slice(0, cut.lastIndexOf('"')) : cut).trim();
}

/** Cuts at a clean word boundary so the result, with "…", is at most `max` chars. */
export function clip(s: string, max = SPARK_MAX): string {
  if (s.length <= max) return closeBrackets(s);
  const room = s.slice(0, max - 1);
  const atWord = room.slice(0, room.lastIndexOf(" ") > 40 ? room.lastIndexOf(" ") : room.length);
  return `${closeBrackets(atWord).replace(/[\s,;:–—-]+$/, "")}…`;
}

/** Highest-signal sentence (number, "we show/find/introduce", comparison); ties go to the earlier sentence. */
export function spark(text: string): string {
  const list = sentences(text);
  if (list.length === 0) return clip(stripMarkdown(text));
  const best = list.reduce((a, b) => (score(b) > score(a) ? b : a));
  return clip(best.replace(/\.$/, ""));
}

/** Pages: a real count when a source gives one, else ~6 + words/20 from the abstract (6–40), marked as estimate. */
export function pageEstimate(abstract: string, realPages?: number): { pages: number; isEstimate: boolean } {
  if (realPages && realPages > 0) return { pages: realPages, isEstimate: false };
  const words = abstract.split(/\s+/).filter(Boolean).length;
  return { pages: Math.round(Math.min(40, Math.max(6, 6 + words / 20))), isEstimate: true };
}

/** "20s read" for short items without an abstract-sized body, else "~12p distilled". */
export function readBadge(abstract: string, realPages?: number): string {
  if (!realPages && abstract.split(/\s+/).filter(Boolean).length < 60) return "20s read";
  const { pages, isEstimate } = pageEstimate(abstract, realPages);
  return `${isEstimate ? "~" : ""}${pages}p distilled`;
}
