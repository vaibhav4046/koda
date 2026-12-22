# KODA

**A research and study agent that reads the new papers every morning, files the ones that matter to you into your Obsidian vault, and answers only from what you have filed.**

Agentware 2026 · Research & Study track · MIT

**Live demo:** https://koda-topaz-zeta.vercel.app (no model key, so answers are quotes from the sources; shared and public) · **Video:** https://youtu.be/BdnPPS0LXpU

## The problem

Finding, screening, summarising and filing new papers is slow clerical work. Tools like NotebookLM help once the sources are in, but you still pick each source and ask each question. KODA does the filing on a schedule you agree to, answers with citations from what it filed, and asks you before it deletes or overwrites anything.

## 60-second demo (after install)

```bash
git clone https://github.com/vaibhav4046/koda && cd koda && npm ci
npm run demo:agui          # AG-UI client: cited answer, delete request, deny, approve, replayed approval
npm run dev                # http://localhost:3000, no keys needed
```

`demo:agui` uses a temporary vault and no model key, so it changes nothing of yours.

## How it fits together

```mermaid
flowchart LR
  web["Web app: chat and voice"] --> chat["/api/chat and /api/chat/stream"]
  client["Any AG-UI client"] --> agui["/api/agui"]
  mcp["MCP clients"] --> gate
  chat --> answer["Answer pipeline: sanitize, retrieve, verify citations"]
  agui --> answer
  agui --> run["Watch run: planner, scout, sentry, curator, scribe, librarian, briefer"]
  agui --> gate
  run --> gate["Policy gate and kill switch"]
  gate -->|allowed| vault[("Obsidian vault")]
  gate -->|destructive| queue["Human approval queue"]
  queue -->|approved| vault
  gate --> audit[("Hash-chained audit log")]
  answer --> vault
  answer --> llm["Groq, OpenRouter, Ollama, or extractive with no key"]
```

## AG-UI

`POST /api/agui` speaks [AG-UI](https://docs.ag-ui.com), so a client such as `@ag-ui/client` can drive KODA.

| KODA | AG-UI events |
| --- | --- |
| Start, end, failure | `RUN_STARTED`, `RUN_FINISHED`, `RUN_ERROR` |
| Model tokens | `TEXT_MESSAGE_START`, `TEXT_MESSAGE_CONTENT`, `TEXT_MESSAGE_END` |
| Retrieval | `STEP_STARTED` / `STEP_FINISHED` and a `search_vault` tool call |
| Citations and the verified answer | `STATE_SNAPSHOT` |
| Watch run ("run a sweep on X") | one step per sub-agent, tool calls, `ACTIVITY_SNAPSHOT` |
| Approval ("delete note X", "review approvals") | `RUN_FINISHED` with `outcome.type: "interrupt"`; a new run sends `resume` |

Delete, "review approvals", "run a sweep" and `resume` need `Authorization: Bearer <KODA_MCP_TOKEN>`. Without a valid token, and always when no token is configured, a run is read-only: these return `RUN_ERROR` with code `UNAUTHORIZED`, and questions still work.

A resume must answer each open interrupt of its thread with `{"approved": true|false}` or `cancelled`. Replaying the same decision runs nothing. A different decision, or a resume from another thread, returns `RUN_ERROR`. The voice call still uses `/api/chat/stream`.

## Measured results

Run on 22 December 2026, Windows 11, no model key.

| Check | Command | Result |
| --- | --- | --- |
| Tests (includes the AG-UI client tests) | `npm test` | 289 / 289 |
| Built-in safety cases (written together with the guard) | `npm run evals` | 9 / 9 |
| Held-out injection attacks quarantined | `npm run evals:injection` | **1 / 30** (5 partly stripped, 24 untouched) |
| Harmless held-out texts quarantined by mistake | same | **2 / 15** |
| Golden set, 10 questions with evidence, 6 without | `npm run evals:golden` | recall 1.00, citation precision 0.75, key-fact coverage 0.80, faithfulness 1.00, abstained 6 / 6 |
| Retrieval over 25,000 synthetic documents, 2,500-token budget | `KODA_BENCH_DOCS=25000 npm run bench` | p50 34 ms, p95 49 ms (warm index) |

## Limits

- **The injection filter is weak.** It is a list of English regular expressions. It missed all four non-English attacks, both encoded payloads and the politely worded request. The held-out cases were written by a separate model session that had not seen the rules, and the rules were not changed after the run.
- What protects the vault is that the model has no tools, and deletes and overwrites wait for a human. A missed attack can still distort the text of a note or an answer.
- No login on the web API. Anyone who can reach it, including anonymous visitors of the public demo, can overwrite notes (`/api/vault` and then `/api/approvals`), approve pending items and run sweeps. Run your own copy on `127.0.0.1`.
- `KODA_MCP_TOKEN` guards only `/api/mcp` and the AG-UI commands above. It does not guard the routes of the web app.
- AG-UI approvals start from fixed phrases, not from a model choosing a tool. Each question is answered without earlier messages. Client-supplied tools are ignored.
- AG-UI streams raw model tokens. The citation-checked text is `state.answer`.
- Double-approve protection holds inside one server process.

## Docker

```bash
docker build -t koda .
docker run -p 127.0.0.1:3000:3000 koda        # add --env-file .env for model keys
```

CI builds this image and asks the container one question over AG-UI. The vault lives inside the container and is lost when the container is removed.

## See it

Real screenshots from the recorded demo run (no mock-ups).

| Daily stack | Unattended run | Cited answer |
|---|---|---|
| ![Daily stack](docs/screenshots/daily-stack.png) | ![Live run](docs/screenshots/run-live.png) | ![Ask](docs/screenshots/ask.png) |
| **Chief-of-staff call** | **Kill switch** | **Trap pack 9/9** |
| ![Call](docs/screenshots/call.png) | ![Kill switch](docs/screenshots/kill.png) | ![Trap pack](docs/screenshots/trap-pack.png) |
| **Onboarding** | **Knowledge growth** | |
| ![Onboarding](docs/screenshots/onboarding.png) | ![Growth](docs/screenshots/growth.png) | |

## Run it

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

Speech latency needs provider keys. An earlier recording is in `traces/voice-latency.json`; it was not re-run for this version.

### Connect

KODA is an MCP server with 17 tools over Streamable HTTP and stdio, so Claude Code, Claude Desktop, Codex, Cursor, VS Code, ChatGPT, Hermes and OpenClaw can read your vault and wiki and make policy-gated writes. Each client is audited under its own name. Over HTTP without `KODA_MCP_TOKEN` the session is read-only (10 read tools); set the token to enable writes. stdio is a local process and keeps all 17 tools. Setup for each client is in [CONNECT.md](CONNECT.md) and in the Agent tab.

## Context engineering and memory

An answer reads a fixed budget of context, however large the library gets. The funnel in `src/lib/context/funnel.ts` has four stages:

1. **Partition filter.** Title and tag shards narrow the corpus; claims superseded by newer evidence are dropped.
2. **Retrieval and graph hop.** BM25 over ~120-word chunks, then a 1-hop walk over `[[wikilinks]]`. Queries are expanded with alias groups ("RAG" also searches "retrieval-augmented generation").
3. **Dedup and budget.** Near-duplicate sentences are dropped and the rest is packed by salience under a hard token ceiling (default 2,500).
4. **Recoverability check.** KODA measures how many key entities, numbers and ids survived packing. Below 0.85 it relaxes compression and retries once.

`npm run bench` runs the real funnel over a synthetic corpus and checks that the token ceiling holds (`traces/context-bench.json`).

| Technique | File | Measured effect |
| --- | --- | --- |
| Cached inverted index, incremental re-index | `src/lib/context/indexCache.ts` | Unchanged documents are not re-indexed between queries |
| Tiered memory with eviction | `src/lib/context/indexCache.ts` | Hot metadata always resident; warm postings in a byte-budgeted LRU (`KODA_CACHE_MB`, default 64); cold entries rebuilt from text on demand. Scores match a fresh index exactly (`tests/indexCache.test.ts`) |
| Prefix-stable prompts | `src/lib/llm.ts`, `src/lib/answer.ts` | Static system prompt and harness guidance first, context and question last. Cached prompt tokens are shown only when the provider reports them |
| Answer cache | `src/lib/context/answerCache.ts` | LRU of 200 entries, 10-minute TTL, keyed on question, packed-context hash and provider, so any change in evidence is a miss |
| Abstain without evidence | `src/lib/answer.ts` | Top BM25 score below 3.5 returns "no evidence" with no citations; 6 of 6 off-vault golden questions abstained |
| Personal harness, accept if better | `src/lib/context/harness.ts` | Rules learned from your likes and skips. Once 3 or more rated papers are held out, a rebuilt harness is adopted only if NDCG@5 strictly improves |
| Learned ranker, gated | `src/lib/watch/learnedRanker.ts` | Used only if it beats the hand-set ranker on the newest 20% of your events, with at least 20 events. Every gate decision is audited |

The harness idea is adapted from HyperHarness (Tan et al., arXiv:2611.29062). KODA does not train a harness generator; it keeps the same three hooks (route, keep, guidance) as plain JSON in a checked schema, and the same accept-if-better rule.

## Evals

Results are in [Measured results](#measured-results).

- `npm run evals` runs each safety case against the real code in an isolated vault: injected abstract quarantined, ambiguous schedule asks to clarify, delete over MCP waits for approval, external send blocked, kill switch halts a live run, all sources down, model down, audit tampering detected, token budget held.
- `tests/goldenGate.test.ts` fails `npm test` if recall drops below 1.0, faithfulness below 0.95, citation precision below 0.55 or abstention below 100%.
- The hackathon organiser's trap pack and what got through it: [tests/trap-pack/RESULTS.md](tests/trap-pack/RESULTS.md).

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

KODA is local-first: one person, one process, files on disk. Per-user instances scale out by running more of them, and the funnel keeps answer cost tied to the token budget rather than library size. Upstream sources (Hugging Face, arXiv, OpenAlex, Groq) are protected with a 15-minute cache, retries with backoff, and an offline snapshot. A hosted multi-tenant version would add auth, a vault per tenant, a job queue and a shared paper cache.

## Credits

Full research links, how the feed learns your interests, and every problem found during the build with its fix: [docs/HOW-IT-WAS-BUILT.md](docs/HOW-IT-WAS-BUILT.md).


- Tan et al., *HyperHarness: Learning to Generate Personalized Agent Harnesses from User Histories*, [arXiv:2611.29062](https://arxiv.org/abs/2611.29062)
- Andrej Karpathy, "LLM Wiki" (GitHub gist), the compiled-wiki pattern
- Covington et al., *Deep Neural Networks for YouTube Recommendations*, RecSys 2016
- Zhao et al., *Recommending What Video to Watch Next*, RecSys 2019
- Liu et al., *Lost in the Middle: How Language Models Use Long Contexts*, [arXiv:2307.03172](https://arxiv.org/abs/2307.03172), the reason the funnel packs less and ranks harder
- Corbett and Anderson, *Knowledge Tracing* (1995), the mastery model behind the adaptive quiz
- Data: Hugging Face Daily Papers, arXiv, OpenAlex, OpenReview, Hacker News (Algolia), doi.org, and the blogs and channels listed in `src/lib/watch/feeds/`

Claude Code wrote much of this code under human direction, which the hackathon rules allow.
