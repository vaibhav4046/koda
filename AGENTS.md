# AGENTS.md

Rules for coding agents (Claude Code, Codex, Cursor and others) that change KODA's code. Humans follow the same rules. Read [AGENT.md](AGENT.md) for how the runtime agent works, [SAFETY.md](SAFETY.md) for the controls you must not weaken, and [HARNESS.md](HARNESS.md) for which test covers what.

## Setup

```bash
npm ci
npm run typecheck && npm test && npm run evals
```

No key is needed. Without `GROQ_API_KEY` everything runs in sandbox mode. Vitest does not load `.env`, and the golden gate and the trap pack's model-down case run with the model disabled.

## Code

- **Small files.** Keep a file focused on one job and under about 250 lines; split before 300. The largest file today is `src/lib/types.ts` at about 300 lines.
- **Typed.** TypeScript is `strict` with `noImplicitAny`. Give exported functions explicit parameter and return types. Do not use `any`; take `unknown` and narrow it.
- **Validate at the edge.** Every API route and MCP tool parses its input with zod (`parseBody` in `src/lib/api.ts`, `shape` in `mcp/core.ts`).
- **Pure where possible.** Parsing, ranking, packing and formatting live in pure functions with no I/O, so they can be tested directly. I/O goes through `src/lib/fsio.ts`, which honours `KODA_ROOT` so tests run in a temp folder.
- **No new dependencies** unless a few lines of code cannot do the job. Say why in the commit body.
- **Untrusted text is data.** Anything fetched, pasted, imported or read from a note goes through `sanitizeUntrusted()` before it reaches a prompt or the vault. Prompts must say the context is data, not instructions.

## Every write goes through the gate

Any code that writes to `vault/`, `.koda/` or a notebook, starts a run, or calls a model inside a run must:

1. Call `evaluateAction()` in `src/lib/safety/policy.ts` with a named action and the current per-run counts.
2. Respect the verdict: `BLOCK` stops, `REQUIRE_APPROVAL` goes through `requestApproval()` and does not run the action.
3. Record the outcome with `appendAudit()` in `src/lib/safety/audit.ts`.
4. Pass the run's `AbortSignal` into every `fetch` and model call, and check `assertNotKilled()` between steps.

New destructive actions go in `NEEDS_APPROVAL`. Nothing may send email, post, or spend money. Raw files in `vault/raw/` are write-once. Do not add a way around any of this, including "temporary" flags.

New MCP tools go in `mcp/core.ts` with `write: true` if they change anything; `callTool()` then applies the kill switch, the policy and the audit log for you.

## Tests to run

Before every commit:

```bash
npm run typecheck
npm test            # includes the golden eval gate (tests/goldenGate.test.ts)
npm run evals       # trap pack, must stay 9 / 9
```

Also run these when you touch the matching area:

| You changed | Also run |
| --- | --- |
| Retrieval, packing, answers, prompts | `npm run evals:golden` and compare with `traces/golden-eval.json` |
| The funnel or index cache | `npm run bench` and compare with `traces/context-bench.json` |
| The daemon or a sub-agent | `npm run agent:run` and read the trace |

Write a test for every behaviour change, next to the existing ones in `tests/`. Do not lower a threshold in `tests/goldenGate.test.ts` to make a change pass; fix the change, or explain the trade-off to the owner and let them decide.

## Commits

- Conventional commits, lower case, scoped, matching the history: `feat(wiki): ...`, `fix(review): ...`, `perf(context): ...`, `test: ...`, `chore: ...`.
- One logical change per commit.
- Put measured numbers in the message only if you measured them, and say how.
- Do not add AI attribution trailers to commit messages.

## Never commit

- `.env` or any `.env.*` other than `.env.example`. Keys belong in `.env` only.
- `.koda/` (local state), `traces/runs/`, `traces/events.jsonl`, `traces/last-run.json`, `.KODA_KILL`, `media/`, `.claude/`. These are already in `.gitignore`; do not force-add them.
- Real personal data in tests or seed notes.
