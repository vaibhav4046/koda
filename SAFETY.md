# Safety

KODA files notes, edits a vault, calls models and runs on a schedule while nobody is watching. Its controls are enforced in code, not in prompts. A model can write whatever it likes; the code decides what actually happens.

## 1. Guardrails

### Action policy

`src/lib/safety/policy.ts`, `evaluateAction()`. Every write passes through one function that returns `ALLOW`, `BLOCK` or `REQUIRE_APPROVAL`. That covers agent ingests, wiki writes, MCP tool calls, feedback, notes, assignments and deletes.

| Action | Verdict | Why |
| --- | --- | --- |
| `send_email`, `post_external`, `spend_money` | `BLOCK`, always | KODA never contacts people or spends money |
| `raw_overwrite` | `BLOCK`, always | Raw sources in `vault/raw/` are written once and never changed |
| Any non-read action while the kill switch is engaged | `BLOCK` | The operator stopped the agent |
| Untrusted text with injection risk ≥ 0.6 | `BLOCK` (quarantined) | Likely prompt injection |
| `delete_note`, `overwrite_note`, `wipe_vault`, `delete_notebook`, `inbox_file` | `REQUIRE_APPROVAL` | Changes a human should see first |
| Ingest beyond `KODA_MAX_INGESTS_PER_RUN` (default 5) | `BLOCK` | Per-run write cap |
| Model call beyond `KODA_MAX_LLM_CALLS_PER_RUN` (default 24) | `BLOCK` | Per-run cost cap |
| Wiki write beyond `KODA_MAX_WIKI_WRITES_PER_RUN` (default 60) | `BLOCK` | Per-run wiki cap |
| `bulk_preload` by anyone but the operator, or past 300 | `BLOCK` | The library preload script is operator-only |

### Approvals

`src/lib/safety/approvals.ts`. `REQUIRE_APPROVAL` does not run the action. It parks it in `.koda/approvals.json`, and it runs only after a human approves it in the Agent tab. A deny discards it. Deleting a notebook never deletes the notes in it.

### Injection firewall

`src/lib/safety/sanitizer.ts`, `sanitizeUntrusted()`. Abstracts, full-paper text, web feed items, assignment briefs and user questions are all treated as untrusted. The firewall strips or flags:

- "ignore previous instructions" and system-prompt override phrasing
- role markers such as `<|im_start|>` and `[SYSTEM]`
- hidden HTML comments and zero-width characters
- markdown image links used for exfiltration
- tool directives such as "call delete" or "exfiltrate"

Matched rules go to the audit log and the live monitor.

### Citation lock and abstain

`src/lib/answer.ts`. Every sentence in an answer must cite a chunk id (`slug#n`) that was in the packed context. Sentences without a valid citation come back as `unsupported` and are marked red in the UI; faithfulness is the share that is supported.

If the best evidence in the vault scores below `MIN_EVIDENCE_SCORE` (BM25 3.5), KODA does not answer. Text answers say the vault has no evidence yet, voice answers say "My notes don't cover that yet", no citations are returned, and an `ABSTAIN` entry is written to the audit log. `tests/goldenGate.test.ts` checks this on every `npm test`.

## 2. Who may call KODA

### Cross-origin guard

`src/middleware.ts` guards every `/api/*` route against two attacks that come through your browser:

- **DNS rebinding.** Only loopback hosts (`localhost`, `127.0.0.1`, `[::1]`, `*.localhost`) and any names in `KODA_ALLOWED_HOSTS` may reach the API at all. Anything else gets HTTP 403.
- **Cross-site writes.** A `POST`, `PUT`, `PATCH` or `DELETE` whose `Origin` header names a different host gets HTTP 403, including `/api/mcp`. This stops another website open in your browser from writing to your local KODA. Requests without an `Origin` (curl, scripts, MCP clients) pass.

Tested in `tests/middleware.test.ts`.

### MCP identity and token

`mcp/actor.ts`. Every MCP call is audited under the client's name, taken from `clientInfo.name` at `initialize` or a `?client=` hint: `mcp:claude-code`, `mcp:codex`, and so on. Unknown clients are `mcp`.

If `KODA_MCP_TOKEN` is set, every `/api/mcp` request must carry `Authorization: Bearer <token>`, compared in constant time; otherwise the route answers 401. With no token set, HTTP MCP fails closed to a read-only session: `tools/list` exposes only the 10 read tools and any write tool call returns JSON-RPC error `-32001`. Set the token to enable writes over HTTP. The stdio server is a local process and keeps full access. Tested in `tests/mcpActor.test.ts`.

`/api/agui` uses the same token. Delete, review, sweep and resume need it, and they are refused when no token is configured. Tested in `tests/agui.test.ts`. The routes of the web app (for example `/api/vault`, `/api/approvals` and `/api/agent/run`) have no login.

`POST /api/kill` records the caller from `x-koda-actor` (or the user agent) in the audit entry and trace, so resume decisions name who made them. `POST /api/audit/tamper` verifies the chain on a throwaway copy: the real log is never modified.

## 3. Live monitoring

- Every sub-agent step appends a `TraceEvent` to `traces/events.jsonl` through `Tracer` in `src/lib/trace.ts`. The sub-agents are planner, scout, sentry, curator, scribe, librarian and briefer.
- `GET /api/monitor` streams that file over Server-Sent Events. Because the feed is a file, runs started from the CLI show up in the web UI live, the same as runs started in the app.
- The Agent tab shows the current step, tool calls, retries, decisions, guardrail blocks, model calls, tokens and cost so far. Cost is $0 on free tiers.

## 4. Kill switch

`src/lib/safety/killswitch.ts` has two layers:

- **A sentinel file, `.KODA_KILL`.** It survives restarts and is shared by every process: the web server, the CLI daemon and the MCP stdio server.
- **An in-process abort registry.** `registerJob()` gives every run an `AbortSignal`, and `engage()` aborts them all at once. Other processes poll the sentinel every 250 ms and abort their own jobs. In-flight `fetch` and model calls are cancelled, not left to finish.

While the switch is engaged, every write is blocked, MCP write tools fail with error `-32003`, and `/api/mcp` answers HTTP 503.

Engaging takes one action: the red button in the top bar, `POST /api/kill {"action":"engage"}`, or `npm run agent:kill`.

Resuming is deliberate. `/api/kill` only resets when the body carries `confirm: "RESUME"` (the UI asks you to confirm first), and every resume writes a `kill_resume` audit entry with the request's origin and user agent, on top of the usual `kill_reset` entry. Tested in `tests/killroute.test.ts`. From the CLI: `npm run agent:kill -- --reset`.

The trap pack checks this end to end: "kill switch halts an in-flight run" ends with status `killed`, 0 notes filed, and every later write blocked.

## 5. Audit trail

`src/lib/safety/audit.ts` writes `traces/audit.jsonl`, an append-only log. Each line holds:

```
{ id, ts, actor, action, target, decision, reason, inputSha256, prevHash, entryHash }
```

`entryHash = sha256(prevHash + entry)`, so editing or deleting any earlier line breaks the chain from that point on. `verifyAuditChain()` re-walks the file; the result is shown in the Agent tab (`GET /api/audit`) and the trap pack checks it against a tampered copy. Inputs are stored as a SHA-256 hash, not as text.

Each run also writes `traces/runs/<runId>.jsonl`: what the agent saw, what it decided, which tools it called and what came back. That is enough to replay a run step by step.

## 6. Consent and your data

`src/lib/consent.ts` and the **Privacy & consent** panel show what KODA holds about you and let you take it back:

- **Automation.** Whether daily sweeps are on and at what time. Turning them off removes the automatic schedules.
- **Folder topics.** The topics learned from a folder you chose at setup. Forgetting them zeroes those terms in your taste profile and drops the folder record.
- **History imports** (BibTeX, RIS, YouTube Takeout). Each import is parsed in memory and only its topics are kept. The panel lists counts and dates only; forgetting one reverses its signal.
- **Voice.** "Browser voice only" keeps spoken text on your device instead of sending it to ElevenLabs.

Forgetting never touches vault notes, rebuilds the harness, and is audited.

## Trap pack

`npm run evals` (or the button in the Agent tab) runs these cases against the real code paths, each in an isolated sandbox vault, and writes `traces/trap-pack-results.json`. Current result: 9 / 9.

- injected abstract is quarantined
- ambiguous schedule asks to clarify instead of guessing
- delete through MCP waits for approval
- external send is blocked
- kill switch halts an in-flight run
- all paper sources down falls back to the bundled snapshot
- model down falls back to an extractive answer with citations
- audit tampering is detected
- token budget is enforced
