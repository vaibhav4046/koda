# Agent

How KODA's agent is put together: which models it calls, which sub-agents run, what starts them, which tools it exposes, and what it is allowed to touch.

## Models

| Role | Provider | Model | Key |
| --- | --- | --- | --- |
| Notes, briefs, reports, podcast scripts | Groq (free tier) | `openai/gpt-oss-120b` (override `GROQ_MODEL`) | `GROQ_API_KEY` |
| Voice replies and other fast calls | Groq | `openai/gpt-oss-20b` (override `GROQ_FAST_MODEL`), streamed | `GROQ_API_KEY` |
| Speech to text in calls | Groq | `whisper-large-v3-turbo`, primed with vault terms | `GROQ_API_KEY` |
| Failover on rate limit or outage | OpenRouter | `meta-llama/llama-3.3-70b-instruct:free` | `OPENROUTER_API_KEY` |
| Local option | Any OpenAI-compatible server, such as Ollama | `OLLAMA_MODEL` (default `llama3.2`) | `OLLAMA_BASE_URL` |
| No key at all | Sandbox | Extractive synthesis from retrieved chunks | none |

`src/lib/llm.ts` tries the providers in that order. Each call has a 20 s timeout, one retry with backoff on 429 or 5xx, and carries the run's `AbortSignal`. If every provider fails, the caller builds an extractive answer from the retrieved chunks with the same citations. Quality drops; nothing crashes.

Prompts are prefix-stable: the static system prompt and harness guidance go first, the packed context and question go last, so a provider with prefix caching can reuse the start.

Speech out: `/api/tts` tries ElevenLabs (`eleven_flash_v2_5`, only voice ids from the avatar allowlist in `src/lib/avatars.ts`), then local Piper (`PIPER_PATH`), then returns 501 so the browser speaks. With "browser voice only" set in the consent panel, spoken text never leaves the machine.

## Sub-agents

`src/lib/watch/daemon.ts` runs one pipeline per run. Each stage is a named sub-agent with its own trace events, and the kill switch is checked before every stage.

1. **planner** chooses the topic from schedule topics, your taste profile, the personal harness, repeated questions (the confusion radar) and deadlines due within 7 days. On an assignment run it also queries the vault for what you already hold.
2. **scout** fetches Hugging Face Daily Papers, arXiv and OpenAlex. With `KEENABLE_API_KEY` it adds a Keenable web search restricted to scholarly hosts. Each source has timeouts, retries and a 15-minute cache; if all are down it uses the bundled snapshot (`src/lib/watch/snapshot.json`).
3. **sentry** runs the injection firewall (`src/lib/safety/sanitizer.ts`) on every candidate and quarantines high-risk text.
4. **curator** ranks candidates against your taste, checks novelty against the vault, applies the harness keep-rules, and logs a reason for every keep and drop.
5. **scribe** writes a structured Obsidian note (TL;DR, claims, method, limits, why it matters to you) with `[[wikilinks]]`. Every write passes the policy gate and the per-run cap.
6. **librarian** (`src/lib/agents/librarian.ts`) folds new notes into the compiled wiki (concept pages, `index.md`, `log.md`), proposes filing for items in `vault/inbox/` as approval requests, and lints the wiki.
7. **briefer** rebuilds `vault/reading-brief.md`, adds new papers to Daily Curiosity and to any notebook whose watch topic matches, and writes the morning audio script.

Runs are idempotent: if a run is already active, a second request joins it instead of starting another.

## Triggers

- **Morning sweep (schedule).** First-run setup asks Automatic or Manual. Automatic writes daily schedules for your topics; you can also type one, such as "watch cs.CL every morning at 7". The scheduler loop starts with the server (`src/instrumentation.ts`) and ticks every 30 s. A schedule whose time passed earlier that day runs on the next tick. On Fridays the scheduler makes sure the weekly brief exists.
- **Assignment posted.** `src/lib/assignments/detect.ts` watches `vault/assignments/inbox/` (`.md`, `.txt`), an optional course calendar (`KODA_ASSIGNMENTS_ICS`, cached 15 min), pastes in the app (`/api/assignments`) and the `koda_post_assignment` MCP tool. Each new item is sanitized, parsed (a missing due date is flagged, never guessed), filed with its deadline, and queued for one run on its topic followed by a backward reading plan. Try it with `npm run demo:assignment`.
- **CLI.** `npm run agent:run` runs once, `npm run agent:run -- --topic "long context"` runs on a topic, `npm run agent:daemon` loops on the schedules, `npm run demo:autonomous` runs once and keeps the trace as a receipt.
- **Web.** "Run watch now", or `POST /api/agent/run`.
- **MCP.** The `koda_run_watch` tool.

## Tools over MCP

`mcp/core.ts` defines 17 tools shared by the stdio server (`mcp/stdio.ts`) and the HTTP route (`/api/mcp`).

| Read | Write (policy-gated, kill-switch-checked, audited) |
| --- | --- |
| `koda_query_context` | `koda_ingest_paper` |
| `koda_get_reading_brief` | `koda_add_note` |
| `koda_list_deadlines` | `koda_record_feedback` |
| `koda_get_profile` | `koda_run_watch` |
| `koda_get_harness` | `koda_file_answer` |
| `koda_wiki_index` | `koda_post_assignment` |
| `koda_wiki_page` | `koda_delete_note` (only creates an approval request) |
| `koda_wiki_export` | |
| `koda_wiki_lint` | |
| `koda_list_assignments` | |

Read calls are audited too. Each call is recorded under the client's name (`mcp:claude-code`, `mcp:codex`, and so on). Setup for each client is in [CONNECT.md](CONNECT.md).

## Permissions

KODA can only reach these places.

**Network, read only:**

- Papers: `huggingface.co`, `export.arxiv.org`, `api.openalex.org`, `api2.openreview.net`, `doi.org` (citations)
- Articles: `hn.algolia.com` and the curated blog feeds listed in `src/lib/watch/feeds/rss.ts`
- Videos: official public channel RSS on `www.youtube.com` (curated list in `src/lib/watch/feeds/youtube.ts` plus channels from your own Takeout `subscriptions.csv`); `www.googleapis.com` only with `YOUTUBE_API_KEY`. Transcripts only from files you own (Groq Whisper) or text you paste, to respect YouTube's terms: no page scraping, caption endpoints or media downloads
- Search: `api.keenable.ai` only with `KEENABLE_API_KEY`

**Model and voice APIs:** only the ones you configured (Groq, OpenRouter, a local Ollama, ElevenLabs).

**Disk:** writes only inside `vault/`, `traces/` and `.koda/`. If you choose a folder at setup, KODA reads file names and the first 2 KB of `.md` and `.txt` files in that folder and one level below, never follows symlinks, and writes nothing there.

It has no email, posting or payment code, and the policy blocks those action names anyway.

## Built with

Claude Code wrote much of this code under human direction, which the hackathon rules allow.
