/**
 * The paper's headline figure, lifted verbatim from its own text ("28.4 BLEU", "4.2× faster",
 * "1M tokens", "−37% memory"). Never invents: no match means undefined, and the cover falls back to a monogram.
 */
export interface KeyNumber {
  value: string;
  label: string;
}

type Rule = (m: RegExpMatchArray) => KeyNumber;

const NUM = String.raw`(?<![\w.,])(\d+(?:\.\d+)?)`;
const MINUS = "−";
const FILLER = new Set(["usage", "footprint", "consumption", "overhead", "requirements", "cost", "costs", "the", "its"]);
const TAIL_STOP = new Set(["than", "the", "is", "are", "on", "in", "of", "and", "at", "for", "with", "to"]);
const SCALE: Record<string, string> = { thousand: "K", million: "M", billion: "B", k: "K", m: "M", b: "B" };

/** "KV cache memory usage" -> "memory": the last meaningful word of a short noun phrase. */
function noun(phrase: string): string {
  const words = phrase.toLowerCase().split(/\s+/).filter((w) => w && !FILLER.has(w));
  return words[words.length - 1] ?? phrase.toLowerCase();
}

function unit(word: string): string {
  const w = word.toLowerCase();
  if (w.startsWith("param")) return "params";
  if (w.startsWith("token")) return "tokens";
  return w;
}

const RULES: [RegExp, Rule][] = [
  // 4.2x faster / 3× less memory / 10x speedup
  [
    new RegExp(`${NUM}(?:x|\\s?×)\\s+(faster|speed-?ups?|fewer|less|smaller|cheaper|lower|higher|more|reduction|compression|throughput)(?:\\s+([a-z]+))?\\b`, "i"),
    (m) => {
      const word = m[2].toLowerCase().replace("-", "");
      const tail = /^(fewer|less|smaller|lower|higher|more)$/.test(word) && m[3] && !TAIL_STOP.has(m[3].toLowerCase()) ? ` ${unit(m[3])}` : "";
      return { value: `${m[1]}×`, label: `${word.startsWith("speedup") ? "speedup" : word}${tail}` };
    },
  ],
  // speedup of 3.1x
  [new RegExp(`speed-?up of (?:up to )?${NUM}\\s?[x×](?![\\w])`, "i"), (m) => ({ value: `${m[1]}×`, label: "speedup" })],
  // reduces (KV cache) memory (usage) by 37%
  [
    new RegExp(`\\b(?:reduc|cut|lower|decreas|sav|shrink)\\w*\\s+((?:[a-z-]+\\s+){0,3}?[a-z-]+)\\s+by\\s+(?:up to\\s+|over\\s+|about\\s+|nearly\\s+)?${NUM}\\s?%`, "i"),
    (m) => ({ value: `${MINUS}${m[2]}%`, label: noun(m[1]) }),
  ],
  // 37% less memory / 37% reduction in latency
  [
    new RegExp(`${NUM}\\s?%\\s+(?:less|lower|fewer|smaller|reduction (?:in|of))\\s+(?:the\\s+)?([a-z-]+)`, "i"),
    (m) => ({ value: `${MINUS}${m[1]}%`, label: unit(m[2]) }),
  ],
  // improves accuracy by 12.3%
  [
    new RegExp(`\\b(?:improv|boost|increas|rais)\\w*\\s+((?:[a-z-]+\\s+){0,2}?[a-z-]+)\\s+by\\s+(?:up to\\s+|over\\s+|about\\s+)?${NUM}\\s?%`, "i"),
    (m) => ({ value: `+${m[2]}%`, label: noun(m[1]) }),
  ],
  // 28.4 BLEU / 71.2 F1 (acronyms are case-sensitive so "10 em" never counts)
  [new RegExp(`${NUM}\\s+(BLEU|ROUGE-?[L12]?|F1|EM|mAP|FID|AUC|CIDEr|pass@\\d+)(?![\\w])`), (m) => ({ value: m[1], label: m[2] })],
  // BLEU score of 28.4
  [new RegExp(`\\b(BLEU|ROUGE-?[L12]?|F1|FID|mAP|pass@\\d+)\\s+(?:score\\s+)?(?:of\\s+)?${NUM}(?![\\d%])`), (m) => ({ value: m[2], label: m[1] })],
  // 1M tokens / 128k-token context / 7B parameters
  [
    new RegExp(`${NUM}\\s?([KMB])\\b[\\s-]*(tokens?|context|parameters?|params)\\b`, "i"),
    (m) => ({ value: `${m[1]}${SCALE[m[2].toLowerCase()]}`, label: unit(m[3]) }),
  ],
  // 1 million tokens
  [
    new RegExp(`${NUM}\\s+(thousand|million|billion)[\\s-]+(tokens?|parameters?)\\b`, "i"),
    (m) => ({ value: `${m[1]}${SCALE[m[2].toLowerCase()]}`, label: unit(m[3]) }),
  ],
  // 92.1% accuracy
  [
    new RegExp(`${NUM}\\s?%\\s+(accuracy|success rate|win rate|pass rate|recall|precision|top-1)`, "i"),
    (m) => ({ value: `${m[1]}%`, label: m[2].toLowerCase() }),
  ],
];

function firstIn(text: string): KeyNumber | undefined {
  for (const [re, build] of RULES) {
    const m = text.match(re);
    if (m) return build(m);
  }
  return undefined;
}

/** Title first (it is the headline), then summary, then abstract. */
export function extractKeyNumber(...texts: (string | undefined)[]): KeyNumber | undefined {
  for (const t of texts) {
    if (!t) continue;
    const hit = firstIn(t.replace(/\s+/g, " "));
    if (hit) return hit;
  }
  return undefined;
}

export const keyNumberText = (k: KeyNumber | undefined): string | undefined => (k ? `${k.value} ${k.label}` : undefined);
