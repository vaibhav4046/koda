# Near Miss: the website that could have written to my agent

My Near Miss write-up for Agentware 2026, run by Hackathon Raptors (https://raptors.dev). The Near Miss prize is backed by FileClerk (https://fileclerk.co.uk/). Project: [KODA](https://github.com/vaibhav4046/koda).

## Hook

On build day I ran a read-only security audit against my own running agent. One request was a plain curl: `POST /api/mcp` with `Origin: https://evil.example` and `content-type: text/plain`. It came back 200 with the full tool list. The same Origin sent to `/api/approvals` got a 403.

That gap was the whole problem. I had guarded the endpoints I thought of as dangerous and exempted the one that agents talk to.

## What happened

KODA is a research agent. It watches arXiv, Hugging Face and OpenAlex, files papers into an Obsidian vault, and answers from it. I built the safety layer first: an action policy, approvals for deletes, a kill switch, a hash-chained audit log. I was pleased with it.

The audit found two HIGH issues, and neither was in the policy code.

1. **The MCP endpoint was open to any web page.** My middleware skipped `/api/mcp` because the comment said "it has its own token check". That check returned true when `KODA_MCP_TOKEN` was unset, and it was unset. The route also parsed JSON whatever the Content-Type. A page can send `text/plain` cross-origin as a CORS "simple request", so there is no preflight. The page cannot read the response, but the write happens. Any tab open on my laptop could have called the note and ingest tools.
2. **DNS rebinding beat the origin guard.** The guard compared `Origin` with `Host`. Under rebinding an attacker chooses both, so they match. The audit sent a fake Host and Origin to the kill endpoint and it passed the middleware. It stopped only because my test sent a wrong confirm value.

The kill switch had the same shape earlier. Before commit e9d9ed8 there was no middleware at all, so a cross-site page could have posted to the reset. That commit added the cross-origin write guard. The reset already needed `confirm: "RESUME"` (commit 6fea3b4) and every resume is audited.

Three more near-misses were not holes, but places where the system claimed more than it had earned.

- **The faithfulness scorer could not fail.** A sentence counted as supported if it cited any chunk id in the pack. Citing a chunk that lacked the claim still scored 1.0.
- **Junk taste topics steered the sweep.** The profile had learned "ternix", "9b", "across" and "models". A planner run chose the topic "language", and an earlier sweep had filed a sociolinguistics chapter into an ML vault. I caught it because every keep and drop is in the run trace.
- **The live model abstained while citing.** Asked about a 2031 Nobel committee, the Groq path said the context held no such statement, then cited a chunk for that sentence. Faithfulness was 0. My 6/6 abstention score had only been measured in sandbox mode.

## Why this matters for agents

A local agent is not local. Anything in your browser can reach it, and an agent's tools are exactly what an attacker wants. "It only listens on localhost" stops being a boundary once a browser is involved.

My guardrails were built against the actors I had imagined: the model, a malicious paper, a confused user. The holes were in the ones I had not: another website, a rebound hostname, my own scorer. My tests were green throughout. A pass whose job was to break the thing found them.

A metric that cannot fail is decoration.

## The fix in code

- **Host allowlist.** `src/middleware.ts` refuses every `/api/*` request with a 403 unless the Host is `localhost`, `127.0.0.1`, `[::1]`, `*.localhost`, or listed in `KODA_ALLOWED_HOSTS`. An attacker cannot pick a Host the allowlist accepts.
- **Origin check on MCP.** The exemption is gone. Real MCP clients send no Origin and browsers always do, so cross-origin writes get 403 and Origin-less clients pass. Two tests pin both sides.
- **Fail closed without a token.** HTTP MCP with no token is read-only: `tools/list` shows only read tools and write calls return `-32001`.
- **A scorer that can fail.** Every number in a sentence must appear in the cited chunk, plus at least one content word. A test cites "99.9% accuracy on ImageNet" to a MemGPT chunk and expects a flag.
- **Abstention drops citations.** If the final answer reads as a non-answer, citations are stripped and the audit records ABSTAIN.

Limits remain. The scorer is lexical, not entailment. The abstention check is a regex, and the topic fix is a stoplist, not a cure.

## What I'd tell other builders

- **Audit your exemptions first.** Find the path your guard skips and the comment explaining why. Mine was a no-op.
- **Make your metric fail on purpose.** Give the scorer a wrong answer with a valid citation. If it scores 1.0, you do not have a scorer.
- **Log decisions, not just outcomes.** I found the junk-topic problem because every keep and drop was traced.

Tidy, checkable file handling is the same idea elsewhere; FileClerk (https://fileclerk.co.uk/) is built around that kind of work.

---
