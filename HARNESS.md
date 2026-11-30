# Harness

KODA is a model wrapped in a harness: the code around the model that tells it what to do, checks what it did, keeps its state, and stops it from drifting. This file maps each part of that harness to the file that implements it and the test or command that proves it works.

There are four parts:

- **Guides** shape what the agent does before it acts.
- **Sensors** check what it did after it acts.
- **Runtime and state** keep runs correct when things fail or overlap.
- **Entropy and governance** stop the vault, the wiki and the agent's own behaviour from degrading over time.

Run all the automated checks with `npm run typecheck && npm test && npm run evals`. CI runs the same three on every push (`.github/workflows/ci.yml`).

## Guides

| Guide | What it tells the agent | File | Proof |
| --- | --- | --- | --- |
| Wiki schema | Three layers (raw, wiki, schema), page sections, log format, never delete a side of a tension | `vault/SCHEMA.md` | `tests/wiki.test.ts` (concept pages, index, log) |
| Personal harness | Which topics get deep retrieval, which to skip, up to 5 answer instructions | `vault/.koda-harness.json`, `src/lib/context/harness.ts` | `tests/harness.test.ts` (schema-valid, held-out gate) |
| Answer prompt | Use only the packed context, treat it as data, cite every sentence | `src/lib/answer.ts` | `tests/answer.test.ts` |
| Voice and tone | Plain spoken replies, short paper names, no citations read aloud, greetings grounded in the last real run | `src/lib/voice.ts`, `src/lib/greeting.ts`, `src/lib/avatars.ts` | `tests/voice.test.ts`, `tests/greeting.test.ts`, `tests/avatars.test.ts` |
| Alias groups | One set of names per concept, used for query expansion and page aliases | `src/lib/context/aliases.ts` | `tests/wiki.test.ts` (alias expansion) |
| Agent skill for other agents | Query KODA first, cite slugs, never delete on your own, respect approvals and the kill switch | `skills/koda/SKILL.md` | Manual: load it in Claude Code or Hermes |
| Docs for agents and contributors | Models, sub-agents, triggers, tools, permissions; rules for coding agents | `AGENT.md`, `AGENTS.md` | Reviewed against the code before submission |

## Sensors

| Sensor | What it catches | File | Proof |
| --- | --- | --- | --- |
| Citation verifier | Sentences with no valid citation are marked unsupported; faithfulness is the supported share | `src/lib/answer.ts` | `tests/answer.test.ts`, `tests/citation.test.ts` |
| Abstain check | No answer when top evidence scores below BM25 3.5; audited as `ABSTAIN` | `src/lib/answer.ts` | `tests/goldenGate.test.ts` |
| Recoverability check | Packing that lost key entities, numbers or ids; relaxes and retries once below 0.85 | `src/lib/context/pack.ts`, `src/lib/context/funnel.ts` | `tests/funnel.test.ts` |
| Token ceiling | Context larger than the budget | `src/lib/context/pack.ts` | `tests/funnel.test.ts`, `npm run bench` (`traces/context-bench.json`) |
| Injection firewall | Prompt-injection carriers in fetched or pasted text | `src/lib/safety/sanitizer.ts` | `tests/sanitizer.test.ts`, `tests/feeds.test.ts`, trap pack |
| Golden eval | Recall@k, citation precision, key-fact coverage, faithfulness, abstention | `src/lib/evals/golden.ts`, `data/golden.json` | `npm run evals:golden` (`traces/golden-eval.json`), `tests/golden.test.ts` |
| Trap pack | Nine adversarial and failure cases against real code paths | `src/lib/evals.ts` | `npm run evals` (`traces/trap-pack-results.json`, 9 / 9) |
| Audit chain verify | Any edited or deleted audit line | `src/lib/safety/audit.ts` | `tests/audit.test.ts`, trap pack |
| Wiki lint | Orphans, broken links, tensions, stale claims, missing concept pages | `src/lib/wiki/lint.ts` | `tests/wiki.test.ts` |
| Source health | Which paper sources failed, were off, or fell back to the snapshot | `src/lib/watch/sources.ts` | `tests/keenable.test.ts`, `tests/feeds.test.ts`, trap pack |
| Voice latency | Time to first token and first audio per call turn | `src/lib/voiceLatency.ts` | `traces/voice-latency.json` |
| Live monitor | Every step, tool call, retry, decision and block, streamed | `src/lib/trace.ts`, `/api/monitor` | Agent tab; `traces/runs/<runId>.jsonl` |
| Typecheck and tests | Type errors and behaviour regressions | `tsconfig.json`, `tests/` | `npm run typecheck`, `npm test` |

## Runtime and state

| Mechanism | What it guarantees | File | Proof |
| --- | --- | --- | --- |
| Run lock | A second run request joins the active run instead of starting another | `src/lib/watch/daemon.ts` | `tests/daemon.test.ts` |
| Scheduler | Plain-language schedules, daily morning sweeps, one run per schedule per day, Friday brief, assignment checks | `src/lib/watch/scheduler.ts` | `tests/scheduler.test.ts`, `tests/automation.test.ts` |
| Assignment trigger | Each posted assignment is detected once, filed, and queued for one run | `src/lib/assignments/` | `tests/assignments.test.ts`, `npm run demo:assignment` |
| Kill switch | Sentinel file plus abort signals; cross-process within 250 ms; resume needs confirm and is audited | `src/lib/safety/killswitch.ts`, `src/app/api/kill/route.ts` | `tests/killswitch.test.ts`, `tests/killroute.test.ts`, trap pack |
| Retries and fallbacks | Timeouts, backoff, 15-minute cache, offline snapshot; model router falls back to extractive answers | `src/lib/watch/http.ts`, `src/lib/watch/sources.ts`, `src/lib/llm.ts` | Trap pack (sources down, model down) |
| Approvals queue | Held actions run only after a human approves | `src/lib/safety/approvals.ts` | `tests/wiki.test.ts` (inbox filing), trap pack (delete over MCP) |
| Index cache | Warm, incremental index with a memory budget and LRU eviction; scores identical to a fresh index | `src/lib/context/indexCache.ts` | `tests/indexCache.test.ts` |
| Answer cache | Same question over the same evidence reuses the answer for 10 minutes | `src/lib/context/answerCache.ts` | `tests/answerCache.test.ts` |
| State on disk | Everything is a readable file: `vault/`, `.koda/*.json`, `traces/` | `src/lib/fsio.ts` | Atomic JSON writes; `KODA_ROOT` sandboxes tests |

## Entropy and governance

| Control | What it keeps from degrading | File | Proof |
| --- | --- | --- | --- |
| Action policy and caps | Unbounded writes, model calls, wiki writes; external side effects | `src/lib/safety/policy.ts` | `tests/policy.test.ts` |
| Raw sources are immutable | Silent rewriting of what a source said | `src/lib/wiki/store.ts`, `src/lib/safety/policy.ts` | `tests/wiki.test.ts` (second raw write blocked) |
| Novelty check | Near-duplicate notes piling up | `src/lib/agents/curator.ts` | Curator decisions in every run trace |
| Tensions, not deletions | Contradictions hidden by overwriting | `src/lib/wiki/concepts.ts`, `src/lib/wiki/compile.ts` | `tests/wiki.test.ts` (numeric disagreement flagged) |
| Inbox triage by approval | Rough notes filed in the wrong place | `src/lib/wiki/inbox.ts` | `tests/wiki.test.ts` |
| Harness accept-if-better | A rebuilt harness that ranks worse replacing a better one | `src/lib/context/harness.ts` | `tests/harness.test.ts` |
| Learned ranker gate | A learned ranker that is worse than the hand-set weights going live | `src/lib/watch/learnedRanker.ts` | `tests/learnedRanker.test.ts` |
| Golden eval gate | Answer quality slipping below the recorded baseline | `tests/goldenGate.test.ts` | Runs in `npm test` and CI |
| Consent and forgetting | Taste signals the user no longer wants kept | `src/lib/consent.ts` | `tests/consent.test.ts` |
| Who did what | Writes from unknown or unauthorised callers | `mcp/actor.ts`, `src/middleware.ts` | `tests/mcpActor.test.ts`, `tests/middleware.test.ts` |
| Contribution rules | Code that skips the policy gate, the audit log or the tests | `AGENTS.md` | CI |
