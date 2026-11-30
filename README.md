# KODA

**A research and study agent that reads the new papers every morning, files the ones that matter to you into your Obsidian vault, and answers only from what you have filed.**

Agentware 2026 · Research & Study track · MIT

## The problem

An hour of scrolling paper feeds leaves you with nothing you can use tomorrow, while an hour of reading notes you wrote yourself keeps paying off. Most people never get to the second kind of hour, because finding, screening, summarising, linking and filing papers is slow clerical work. Tools like NotebookLM help once the sources are in, but you still pick every source by hand and ask every question yourself; nothing happens while you are away.

KODA does the filing on its own, on a schedule you agree to, and leaves the thinking to you.

## Run it in 5 minutes

You need Node 22 (the version CI uses) and nothing else. No account or key is required.

```bash
git clone https://github.com/vaibhav4046/koda && cd koda
npm install
cp .env.example .env     # optional, see the key table below
npm run dev              # http://localhost:3000
```

In a second terminal:

```bash
npm run agent:run        # one unattended run: plan, fetch, screen, rank, file, compile, brief
npm run evals            # adversarial trap pack, 9 cases
npm test                 # unit tests, includes the golden eval gate
```

Without any key KODA runs in sandbox mode. Paper sources, retrieval, ranking, guardrails, the kill switch and the audit log all work for real. The only difference is the prose: notes and answers are extractive (built from sentences in the sources) and still carry citations.

| Key | Tier | What it adds |
| --- | --- | --- |
| `GROQ_API_KEY` | Recommended (free tier) | Written notes and answers with `openai/gpt-oss-120b`, fast replies with `openai/gpt-oss-20b`, Whisper transcription for calls |
| `OPENROUTER_API_KEY` | Optional (free models) | Automatic failover when Groq is rate limited |
| `ELEVENLABS_API_KEY` | Optional | Natural avatar voices (`eleven_flash_v2_5`) with lip-sync timing. Without it: local Piper, then the browser's voice |
| `KEENABLE_API_KEY` | Optional | Web search for the scout, scholarly hosts only |
| `YOUTUBE_API_KEY` | Optional | YouTube Data API search on top of the public channel feeds |

`OLLAMA_BASE_URL` points KODA at any local OpenAI-compatible model. Run limits (`KODA_MAX_INGESTS_PER_RUN`, `KODA_MAX_LLM_CALLS_PER_RUN`, `KODA_MAX_CONTEXT_TOKENS`) are in `.env.example`.

## What happens while you are away

KODA has two triggers that need no click:

- **Morning sweep.** First-run setup asks whether the library should update itself every morning (Automatic) or only when you press Run (Manual). Automatic creates daily schedules for your topics. A scheduler loop starts with the server and checks every 30 seconds; a schedule whose time passed while the app was closed runs on the next tick that day. On Fridays it also guarantees a fresh weekly reading brief.
- **Assignment posted.** Drop an assignment brief into `vault/assignments/inbox/`, point `KODA_ASSIGNMENTS_ICS` at a course calendar, paste it in the app, or post it over MCP. KODA files it, adds the deadline (a missing due date is flagged, never guessed), runs a sweep on its topic and writes a backward reading plan. `npm run demo:assignment` shows this end to end.

Each run is one pipeline of named sub-agents (`src/lib/watch/daemon.ts`):

| Sub-agent | Job |
| --- | --- |
| planner | Picks the topic from schedules, your taste profile, the personal harness, repeated questions and deadlines |
| scout | Fetches Hugging Face Daily Papers, arXiv and OpenAlex (plus Keenable if keyed), with timeouts, retries, a 15-minute cache and an offline snapshot |
| sentry | Runs the injection firewall on every candidate and quarantines risky text |
| curator | Ranks candidates, checks novelty against the vault, logs a reason for every keep and drop |
| scribe | Writes a structured Obsidian note with `[[wikilinks]]`, through the policy gate and the per-run cap |
| librarian | Folds new notes into the compiled wiki, triages the inbox, lints the wiki |
| briefer | Rebuilds the reading brief, adds new papers to Daily Curiosity, prepares the morning audio script |

Here is an excerpt from a real run, copied from `traces/autonomous-run.jsonl`:

```text
16:36:13 system   run_start   Run started (cli)
16:36:13 planner  decision    Topic "language"
16:36:14 scout    tool_result 58 candidates
16:36:14 sentry   step        58 clean, 0 quarantined
16:36:14 curator  decision    KEEP "Learning to Persist in Visual Search": match 40%, novelty 0.64
16:36:14 curator  decision    drop "A Note on Language": novelty 0.3 < harness minNovelty 0.5
16:36:15 scribe   decision    Filed [[learning-to-persist-in-visual-search]]
16:36:16 scribe   decision    Filed [[the-role-of-recurrent-memory-in-event-based-vision]]
16:36:17 scribe   decision    Filed [[puns-lost-in-translation-a-location-based-measure-and-benchmark]]
16:36:20 librarian decision    Updated 4 concept pages: reinforcement-learning, rollouts, memory, evaluation
16:36:20 librarian step        Lint: 17 orphans, 1 broken links, 0 tensions, 0 stale, 3 missing concepts
16:36:21 briefer  decision    Added 3 papers to notebook 'Daily Curiosity'
16:36:22 system   run_end     Run completed: filed 3, skipped 9, blocked 0

{"runId":"run_20261130163613_5faaf8","status":"completed","filed":3,"skipped":9,
 "blocked":0,"llmCalls":9,"tokens":3652,"costUsd":0,"screened":58,"seconds":9,
 "estManualMinutes":116}
```

Every line of a run is a `TraceEvent`. It streams live to the Agent tab, is stored in `traces/runs/<runId>.jsonl`, and every write it makes is recorded in the hash-chained `traces/audit.jsonl`. `npm run demo:autonomous` runs once and keeps the trace as `traces/autonomous-run.jsonl`.

## Feature tour

### Discover

- **Daily stack.** A bounded batch of 6 to 8 papers with progress and a clear "caught up" state, so the feed has an end.
- **Spark cards.** One bold line lifted from the paper's own summary, plus a read-cost badge.
- **Scroll and stories.** A full-screen scroll and a stories row that count what is new since your last visit. A surprise card every 5 to 7 cards is always drawn from real material: an underrated paper, a paper that bridges two of your notes, or a past like.
- **Underrated shelf.** OpenAlex works with 3 to 300 citations, scored by fit to your taste and recent citation share. Every number on a card comes from the OpenAlex response.
- **Blogs, articles and videos.** Technical blogs through their official RSS or Atom feeds, Hacker News through the Algolia API, OpenReview submissions, and YouTube through public channel feeds. No page scraping.
- **YouTube, within its terms.** Discovery uses official channel RSS feeds (plus the YouTube Data API v3 search when `YOUTUBE_API_KEY` is set) and channels you follow from your own Takeout `subscriptions.csv`; transcripts come only from files you own (Groq Whisper) or text you paste from YouTube's transcript panel. KODA never scrapes pages, calls caption endpoints or downloads media.
- **Live search.** One query fans out to arXiv, OpenAlex, Hacker News, OpenReview, the blogs, Keenable and your vault under a 4-second budget, then ranks the merged results by your taste.

The feed ranker follows published designs: multi-source candidates (Covington et al. 2016), staged ranking, separate engagement and satisfaction heads (Zhao et al. 2019), position-aware skips, "see fewer like this" with decay, and MMR diversity. The weights are hand-set. A learned ranker (logistic regression trained on your own feedback) is only switched on if it beats the hand-set weights on your newest 20% of events by NDCG@5, with at least 20 events.

### Library

- **3D reading room.** Your vault as bookcases you walk into, built with React Three Fiber, with a list fallback.
- **Covers.** Generative cover art per paper. The headline number on a cover ("28.4 BLEU") is copied from the paper's own text; if there is none, the cover shows a monogram.
- **Reader.** The full paper text next to your note.
- **Citations.** BibTeX and APA through doi.org content negotiation, or built from the note's arXiv metadata.

### Notebooks

- **Self-updating.** A notebook can watch a topic; matching notes join it as they are filed. The built-in **Daily Curiosity** notebook collects every paper you like and every paper a sweep files.
- **Studio tools.** Grounded on the notebook's sources: audio overview, reading brief, report, mind map, 8 flashcards, a 5-question quiz, a compare-papers table and a timeline. Every card, question and table cell cites a chunk.
- **Adaptive quiz with levels.** One question at a time on your weakest or most overdue concept, at an easy, medium or hard level. Mastery per concept is tracked with simplified Bayesian Knowledge Tracing, and reviews are spaced with Leitner boxes (1, 2, 4, 8, 16 days). See `src/lib/mastery.ts`.
- **Audio brief with Ask.** The morning sweep writes a two-host brief over Daily Curiosity's newest papers. Audio is made only when you press play, and Ask lets you interrupt with a question.

### Wiki

KODA keeps a compiled wiki on top of the vault, following Andrej Karpathy's "LLM Wiki" pattern. Raw sources are written once to `vault/raw/` and never changed. The librarian folds each new paper into concept pages (synthesis, sources, tensions between claims), rebuilds `index.md` and appends to `log.md`. Good answers can be filed back as pages so questions compound like papers do. Lint reports orphans, broken links, tensions and stale claims and never deletes. The rules agents follow are in [`vault/SCHEMA.md`](vault/SCHEMA.md).

### Call

- **Four avatars:** Otto, Bruno, Vera and Nia, each with its own voice and tone, previewable before you pick.
- **Lip-sync** from ElevenLabs character timings mapped to 9 mouth shapes.
- **Streaming voice.** The reply is spoken clause by clause while the model is still writing. Speech-to-text uses Groq Whisper, primed with your vault's terms. You can talk over the avatar to stop it.
- **Grounded.** Replies come from your vault. If the vault has nothing, the avatar says "My notes don't cover that yet" instead of guessing.

Measured latency from `traces/voice-latency.json` over 10 spoken turns through the real STT → streamed model → TTS pipeline (`node media/measure_voice.cjs`). A recorded WAV stands in for the microphone; no transcript is stored in the trace.

| | p50 | p90 |
| --- | --- | --- |
| Speech recognised | 419 ms | 619 ms |
| First model token | 160 ms | 224 ms |
| First TTS audio | 46 ms | 302 ms |

The first turn includes a cold vocabulary index and provider handshake (1,984 / 1,113 / 953 ms); later turns settle in the table above. Browser `speechSynthesis` fallback timing is not measured.

### Connect

KODA is an MCP server with 17 tools over Streamable HTTP and stdio, so Claude Code, Claude Desktop, Codex, Cursor, VS Code, ChatGPT, Hermes and OpenClaw can read your vault and wiki and make policy-gated writes. Each client is audited under its own name. Over HTTP without `KODA_MCP_TOKEN` the session is read-only (10 read tools); set the token to enable writes. stdio is a local process and keeps all 17 tools. Setup for each client is in [CONNECT.md](CONNECT.md) and in the Agent tab.

## Context engineering and memory

An answer reads a fixed budget of context, however large the library gets. The funnel in `src/lib/context/funnel.ts` has four stages:

1. **Partition filter.** Title and tag shards narrow the corpus; claims superseded by newer evidence are dropped.
2. **Retrieval and graph hop.** BM25 over ~120-word chunks, then a 1-hop walk over `[[wikilinks]]`. Queries are expanded with alias groups ("RAG" also searches "retrieval-augmented generation").
3. **Dedup and budget.** Near-duplicate sentences are dropped and the rest is packed by salience under a hard token ceiling (default 2,500).
4. **Recoverability check.** KODA measures how many key entities, numbers and ids survived packing. Below 0.85 it relaxes compression and retries once.

`npm run bench` runs the real funnel over a synthetic corpus of 25,000 documents and 300,000 chunks (~68.7M input tokens, `traces/context-bench.json`; override the size with `KODA_BENCH_DOCS`). Stage 1 keeps 117 documents and 11 chunks are packed. The ceiling held at budgets of 1,000, 2,500 and 4,000 tokens (largest packs 998, 2,496 and 3,428), with mean recoverability 1.0. On the warm index the 2,500-token budget measured p50 36.3 ms and p95 48 ms; the one-time cold index build was 2,036 ms.

| Technique | File | Measured effect |
| --- | --- | --- |
| Cached inverted index, incremental re-index | `src/lib/context/indexCache.ts` | Median query 2.5 s before (commit `fcebd69`, which chunked and indexed per query) to 26.7 ms on the warm index at the 2,500 budget; p95 30.6 ms. One-time cold build 814 ms |
| Tiered memory with eviction | `src/lib/context/indexCache.ts` | Hot metadata always resident; warm postings in a byte-budgeted LRU (`KODA_CACHE_MB`, default 64); cold entries rebuilt from text on demand. Scores match a fresh index exactly (`tests/indexCache.test.ts`) |
| Prefix-stable prompts | `src/lib/llm.ts`, `src/lib/answer.ts` | Static system prompt and harness guidance first, context and question last. Cached prompt tokens are shown only when the provider reports them |
| Answer cache | `src/lib/context/answerCache.ts` | LRU of 200 entries, 10-minute TTL, keyed on question, packed-context hash and provider, so any change in evidence is a miss |
| Abstain without evidence | `src/lib/answer.ts` | Top BM25 score below 3.5 returns "no evidence" with no citations; 6 of 6 off-vault golden questions abstained |
| Personal harness, accept if better | `src/lib/context/harness.ts` | Rules learned from your likes and skips. Once 3 or more rated papers are held out, a rebuilt harness is adopted only if NDCG@5 strictly improves |
| Learned ranker, gated | `src/lib/watch/learnedRanker.ts` | Used only if it beats the hand-set ranker on the newest 20% of your events, with at least 20 events. Every gate decision is audited |

The harness idea is adapted from HyperHarness (Tan et al., arXiv:2611.29062). KODA does not train a harness generator; it keeps the same three hooks (route, keep, guidance) as plain JSON in a checked schema, and the same accept-if-better rule.

## Evals

**Golden set** (`npm run evals:golden`, `traces/golden-eval.json`, sandbox, no key):

| Metric | Result |
| --- | --- |
| Questions | 10 answerable + 6 off-vault |
| Recall@k | 1.00 |
| Citation precision | 0.75 |
| Key-fact coverage | 0.80 |
| Faithfulness | 1.00 |
| Abstention accuracy | 6 / 6 |
| Mean packed tokens | 1,374 |

An earlier live run with Groq (`traces/golden-eval-live.json`, before the abstention questions existed) scored citation precision 0.867 and key-fact coverage 0.867 with faithfulness 1.00. Groq rate-limited 4 of the 10 questions, which fell back to sandbox answers.

**Trap pack: 9 / 9** (`npm run evals`, `traces/trap-pack-results.json`). Each case runs against the real code paths in an isolated sandbox vault: injected abstract quarantined, ambiguous schedule asks to clarify, delete over MCP waits for approval, external send blocked, kill switch halts a live run with 0 writes, all sources down falls back to the snapshot, model down falls back to a cited extractive answer, audit tampering detected, token budget held.

**Gate in `npm test`.** `tests/goldenGate.test.ts` fails the build if recall drops below 1.0, faithfulness below 0.95, citation precision below 0.55 or abstention below 100%, and checks that an off-vault question is answered with no citations and an `ABSTAIN` audit entry. CI runs typecheck, tests and the trap pack on every push.

## Safety

Every control is enforced in code. Details and file references are in [SAFETY.md](SAFETY.md).

| Control | What it does | Where |
| --- | --- | --- |
| Action policy | Every write returns ALLOW, BLOCK or REQUIRE_APPROVAL. Deletes wait for a human; email, posting and spending are always blocked; per-run caps on writes and model calls | `src/lib/safety/policy.ts` |
| Injection firewall | Strips and scores injection carriers in abstracts, full text and questions; high risk is quarantined | `src/lib/safety/sanitizer.ts` |
| Citation lock and abstain | Every sentence must cite a chunk that was in the context; with no evidence KODA says so | `src/lib/answer.ts` |
| Kill switch | One click aborts in-flight network and model calls, blocks every write and makes MCP return 503. Survives restarts. Resuming needs an explicit confirm and is audited | `src/lib/safety/killswitch.ts`, `src/app/api/kill/route.ts` |
| Audit trail | Append-only, SHA-256 hash-chained log with a verifier | `src/lib/safety/audit.ts` |
| Host and origin guard | Only loopback hosts reach the API, and other sites open in your browser cannot write to it | `src/middleware.ts` |
| MCP identity | Each client audited by name; optional bearer token | `mcp/actor.ts` |
| Consent panel | Shows what KODA holds about you and lets you withdraw imports, folder topics and neural voice | `src/lib/consent.ts` |

## Scaling

KODA is local-first: one person, one process, files on disk. Per-user instances scale out by running more of them, and the funnel keeps answer cost tied to the token budget rather than library size. The real ceiling is shared upstream rate limits (Hugging Face, arXiv, OpenAlex, Groq), which is why every source has a 15-minute cache, retries with backoff, and an offline snapshot. A hosted multi-tenant version would need auth, a vault per tenant, a job queue and a shared paper cache. That is future work and is not built.

## Limits, said plainly

- The context benchmark uses 25,000 synthetic documents on one laptop, not a multi-tenant production load test. Real-vault latency is shown in the answer telemetry on each reply.
- Sandbox citation precision is 0.75, up from 0.60 after filtering extractive chunks with no query overlap. It still cites one extra chunk on some questions; live answers depend on Groq's free-tier limits.
- The abstain threshold is now adaptive: it is derived from the runner-up BM25 score and clamped to 2.5–3.5, so it does not drift with raw score scale as the vault grows. All 6 off-vault golden questions still abstain.
- Taste topics are filtered against a stop list, but they are still learned from text; a noisy tag can occasionally cause one off-target filing. Every keep and drop is in the trace.
- Voice latency is measured over 10 spoken turns through the real STT → streamed model → TTS pipeline, using recorded audio as a microphone stand-in. It is not a human-mic study, and browser speech fallback timing is unmeasured.
- Open and skip are now stored as typed feedback events, so the learned ranker trains on more than likes and dislikes. At 24 real events the held-out gate kept the hand-set weights (NDCG@5 0.803 vs 0.775) — it will only switch when it actually wins.
- Google Drive sync and a packaged desktop binary were cut for time. The web app installs as a PWA; a Drive-folder import and an optional Electron shell entrypoint are provided as stubs (see `CONNECT.md`).

## Credits

- Tan et al., *HyperHarness: Learning to Generate Personalized Agent Harnesses from User Histories*, [arXiv:2611.29062](https://arxiv.org/abs/2611.29062)
- Andrej Karpathy, "LLM Wiki" (GitHub gist), the compiled-wiki pattern
- Covington et al., *Deep Neural Networks for YouTube Recommendations*, RecSys 2016
- Zhao et al., *Recommending What Video to Watch Next*, RecSys 2019
- Liu et al., *Lost in the Middle: How Language Models Use Long Contexts*, [arXiv:2307.03172](https://arxiv.org/abs/2307.03172), the reason the funnel packs less and ranks harder
- Corbett and Anderson, *Knowledge Tracing* (1995), the mastery model behind the adaptive quiz
- Data: Hugging Face Daily Papers, arXiv, OpenAlex, OpenReview, Hacker News (Algolia), doi.org, and the blogs and channels listed in `src/lib/watch/feeds/`

Claude Code wrote much of this code under human direction, which the hackathon rules allow.
