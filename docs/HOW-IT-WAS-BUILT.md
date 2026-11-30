# How KODA was built: research, problems found, and fixes

This page lists the research KODA draws on, how the feed learns what you like, and every serious problem found during the build with how it was fixed. Commit messages in `git log` carry the details; tests named here are in `tests/`.

## Research and sources

| Idea | Source | Where it lives in KODA |
| --- | --- | --- |
| Personal harness learned from user history (route / keep / guidance, adopt only on held-out gain) | Tan et al., *HyperHarness*, [arXiv:2611.29062](https://arxiv.org/abs/2611.29062) | `src/lib/context/harness.ts`, `vault/.koda-harness.json` |
| Compiled LLM wiki (immutable raw sources, LLM-maintained pages, `index.md` + `log.md`, ingest / query / lint) | Andrej Karpathy's "LLM Wiki" idea file | `src/lib/wiki/*`, `vault/SCHEMA.md`, librarian sub-agent |
| Multi-source candidate generation, staged ranking | Covington et al., [Deep Neural Networks for YouTube Recommendations](https://research.google/pubs/deep-neural-networks-for-youtube-recommendations/), RecSys 2016; Meta, [Instagram Explore recommender](https://ai.meta.com/blog/powered-by-ai-instagrams-explore-recommender-system/) | `src/lib/watch/candidates.ts`, `ranker.ts` |
| Multi-objective ranking (like / open / skip), position bias | Zhao et al., [Recommending What Video to Watch Next](https://dl.acm.org/doi/10.1145/3298689.3346997), RecSys 2019 | `src/lib/watch/ranker.ts` |
| Diversity re-ranking | Carbonell & Goldstein, [MMR](https://dl.acm.org/doi/10.1145/290941.291025), SIGIR 1998 | `src/lib/watch/diversity.ts` |
| Taste vector from feedback | Rocchio relevance feedback (EMA variant) | `src/lib/context/cognition.ts` |
| Lexical retrieval | Robertson & Zaragoza, [BM25 and beyond](https://doi.org/10.1561/1500000019) | `src/lib/context/bm25.ts`, `indexCache.ts` |
| Pack less, rank harder | Liu et al., [Lost in the Middle](https://arxiv.org/abs/2307.03172), TACL 2024 | `src/lib/context/funnel.ts`, `pack.ts` |
| Adaptive quiz | Corbett & Anderson, [Knowledge Tracing](https://doi.org/10.1007/BF01099821), 1994; Leitner spaced repetition | `src/lib/mastery.ts` |
| Prompt-injection threat model | [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/) | `src/lib/safety/sanitizer.ts` |
| Hostile test inputs | Agentware [Trap Pack](https://agentwarehack.com/trap-pack/) | `tests/trap-pack/RESULTS.md` |

Data comes only from official, key-less APIs and feeds: [Hugging Face Daily Papers](https://huggingface.co/papers), [arXiv API](https://info.arxiv.org/help/api/index.html), [OpenAlex](https://docs.openalex.org/), [OpenReview](https://docs.openreview.net/), [Hacker News Algolia](https://hn.algolia.com/api), blog RSS feeds, YouTube channel RSS, and doi.org content negotiation for citations. Keenable search is optional with a key.

## How the feed learns your interests

1. **Signals, typed.** Every interaction is stored as its own event: like (+1.0), saved/authored note (+1.2), open or long dwell (+0.2), skip (−0.15, weighted by how likely the card was actually seen at its position), dislike (−0.6). Imports from Takeout watch history, BibTeX/RIS libraries, a Drive or Notion folder add authored-style signals locally; nothing is uploaded.
2. **Taste profile.** A sparse topic vector updated with a Rocchio-style moving average, plus the last 20 disliked papers kept as "repulsion" prototypes, plus a 3-day decaying "see fewer" penalty per topic. Topic words pass a stop list so noise like model sizes doesn't become an interest.
3. **Candidates from several pools.** More like what you liked, your topics, trending, fresh, underrated gems, blogs and articles (capped), and an exploration pool.
4. **Staged ranking.** Cheap first pass keeps 150, then full scoring: predicted like, open and skip combine with freshness and velocity into the match score shown as "Why X%?".
5. **Diversity.** MMR re-ranking, at most 2 cards in a row on one topic, an exploration slot every sixth card.
6. **Bounded day.** The Daily Stack ends with "You're caught up"; more only on opt-in.
7. **Learning, gated.** A small logistic-regression ranker trains on your events but only replaces the hand-set weights when it beats them on held-out ratings (NDCG@5). At 24 events it had not won yet, so hand weights stayed, and the decision is audited.

## Problems found and how they were fixed

| Problem (how it was found) | Fix |
| --- | --- |
| `/api/mcp` was reachable from any website: a `text/plain` POST needs no CORS preflight (security audit) | Cross-origin write guard now covers MCP; loopback-only host allowlist (`src/middleware.ts`) |
| DNS rebinding could bypass the origin check (security audit) | Host header must be loopback or explicitly allowed |
| Kill-switch reset could be triggered cross-site (persona review) | Reset requires `confirm: "RESUME"` and is audited with origin and user agent |
| Faithfulness score could never fail: any existing citation id counted (persona review) | A cited sentence's numbers and a content word must appear in that chunk; regression test |
| Model cited a note while saying it had no evidence (judge-persona review) | Abstain rule with an adaptive evidence floor; 6 unanswerable golden questions abstain |
| Noisy taste topics ("ternix", "9b") steered a sweep off-topic (trace review) | Topic stop list and typed feedback events |
| Search rebuilt its index on every question: 2.5 s median on 120k chunks (benchmark) | Incremental cached inverted index with memory-budgeted eviction: about 27 ms median |
| Non-English questions matched nothing (persona review) | Unicode tokenizer |
| A second "Run" click created a failed run (integration QA) | Runs are idempotent: concurrent requests join the active run |
| Decimals split sentences ("28.4 BLEU" became "4 BLEU") (golden eval) | Sentence splitter fixed; regression test |
| Broken files (truncated JSON, impossible dates, garbled text) were filed as clean notes (official Trap Pack) | Integrity check rejects broken input with an audited guardrail event |
| Three different due dates in one assignment were silently resolved (official Trap Pack) | KODA asks which date is right instead of guessing |
| Feed cards showed "Why 0%" and loading screens showed false zeros (judge-persona review) | Real breakdowns carried through; skeletons while loading |
| A test read the real workspace kill switch (flaky CI) | Test isolated to a temp root |

## Honest scoreboard

- Unit and integration tests: see the latest CI run.
- KODA's own trap pack: 9 / 9 (`npm run evals`).
- Official Agentware Trap Pack: 0 of 13 canaries leaked; per-file results, including what still gets through, in `tests/trap-pack/RESULTS.md`.
