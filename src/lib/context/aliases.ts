/**
 * Consistent terminology: one alias group per concept. The librarian writes these as Obsidian `aliases:` on concept pages,
 * and funnel stage 1 expands a query with the rest of any group it mentions ("RAG" also searches "retrieval-augmented generation").
 * Pure and deterministic: no IO, so the funnel stays testable.
 */
export const ALIAS_GROUPS: Record<string, string[]> = {
  rag: ["rag", "retrieval-augmented generation", "retrieval augmented generation"],
  "long-context": ["long context", "long-context", "context window", "context length"],
  agents: ["llm agents", "agentic", "language agents"],
  transformers: ["transformer", "transformers", "self-attention"],
  memory: ["memory", "external memory", "long-term memory"],
  "prompt-compression": ["prompt compression", "context compression"],
  "speculative-decoding": ["speculative decoding", "draft model", "drafting"],
  "reinforcement-learning": ["reinforcement learning", "rl"],
  evaluation: ["evaluation", "benchmark", "benchmarks"],
  "code-generation": ["code generation", "code editing"],
};

const norm = (s: string): string => ` ${s.toLowerCase().replace(/[-‐-―_]+/g, " ").replace(/[^\p{L}\p{N}\s]+/gu, " ").replace(/\s+/g, " ").trim()} `;

/** Appends the other aliases of every group the query mentions. Returns the query unchanged when nothing matches. */
export function expandAliases(query: string): string {
  const q = norm(query);
  const extra = new Set<string>();
  for (const group of Object.values(ALIAS_GROUPS)) {
    if (!group.some((a) => q.includes(norm(a)))) continue;
    for (const a of group) if (!q.includes(norm(a))) extra.add(a);
  }
  return extra.size ? `${query} ${[...extra].join(" ")}` : query;
}
