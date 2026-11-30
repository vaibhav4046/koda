/** Topic families for cover art: each family owns one generative motif drawn from its idea. */
export type Family = "agents" | "retrieval" | "memory" | "inference" | "evaluation" | "reasoning" | "vision" | "other";

export const FAMILY_LABEL: Record<Family, string> = {
  agents: "Agents",
  retrieval: "Retrieval",
  memory: "Long context",
  inference: "Efficiency",
  evaluation: "Evaluation",
  reasoning: "Reasoning",
  vision: "Vision",
  other: "Field notes",
};

// Order doubles as the tie-break: the more specific idea wins over the generic one.
const RULES: [Family, RegExp][] = [
  ["agents", /\b(agents?|agentic|multi-agent|tool[- ]use|tool[- ]calling|function[- ]calling|web navigation|autonomous|computer[- ]use)\b/gi],
  ["retrieval", /\b(retriev\w*|rag|rerank\w*|dense passage|search engines?|vector (?:search|database)|embeddings?)\b/gi],
  ["memory", /\b(long[- ]context|context (?:window|length)|long[- ]range|memory|million[- ]tokens?|\d+[km][- ]tokens?|recurrent|state[- ]space|lifelong)\b/gi],
  ["inference", /\b(inference|quantiz\w*|distill\w*|prun\w*|sparsity|speculative decoding|kv[- ]cache|latency|throughput|efficien\w*|serving|flash[- ]?attention|low[- ]rank|lora|compression)\b/gi],
  ["evaluation", /\b(benchmark\w*|evaluat\w*|leaderboards?|llm[- ]as[- ]a[- ]judge|judges?|red[- ]teaming|metrics?)\b/gi],
  ["reasoning", /\b(reasoning|chain[- ]of[- ]thought|math\w*|theorems?|proofs?|logic\w*|step[- ]by[- ]step|planning|verifiers?)\b/gi],
  ["vision", /\b(vision|visual|images?|video|multimodal|vlms?|diffusion|pixels?|segmentation|object detection|3d|scenes?)\b/gi],
];

const count = (text: string, re: RegExp): number => text.match(re)?.length ?? 0;

export interface FamilyInput {
  title: string;
  abstract?: string;
  tags?: readonly string[];
  summary?: string;
}

/** Keyword vote: title hits weigh 3, tags 2, abstract/summary 1. No hits at all means "other". */
export function classifyFamily({ title, abstract = "", tags = [], summary = "" }: FamilyInput): Family {
  const tagText = tags.join(" ");
  const body = `${abstract} ${summary}`;
  let best: Family = "other";
  let bestScore = 0;
  for (const [family, re] of RULES) {
    const score = 3 * count(title, re) + 2 * count(tagText, re) + count(body, re);
    if (score > bestScore) {
      best = family;
      bestScore = score;
    }
  }
  return best;
}
