/**
 * `npm run demo:agui`: the official @ag-ui/client against the /api/agui handler, in a throwaway vault (no server, no keys).
 * Ask a question, ask for a delete, deny it, ask again, approve it, then replay the approval.
 * Delete and resume need a token, so the demo sets a random one for this process.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { HttpAgent, type BaseEvent } from "@ag-ui/client";
import { POST } from "../src/app/api/agui/route";
import { getNote } from "../src/lib/vault/obsidian";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "koda-agui-"));
process.env.KODA_ROOT = root;
process.env.KODA_LLM_DISABLED = "1";
const token = crypto.randomUUID();
process.env.KODA_MCP_TOKEN = token;
const agent = new HttpAgent({ url: "http://localhost/api/agui", threadId: "demo", headers: { authorization: `Bearer ${token}` }, fetch: (url, init) => POST(new Request(url, init)) });

async function run(title: string, message?: string, approved?: boolean, resume = approved === undefined ? undefined
  : agent.pendingInterrupts.map((i) => ({ interruptId: i.id, status: "resolved" as const, payload: { approved } }))) {
  if (message) agent.addMessage({ id: crypto.randomUUID(), role: "user", content: message });
  const types: string[] = [];
  await agent.runAgent({ resume }, { onEvent: ({ event }: { event: BaseEvent }) => void types.push(event.type) });
  const last = agent.messages.filter((m) => m.role === "assistant" && m.content).at(-1);
  console.log(`\n== ${title}\n${types.join(" ")}`);
  if (agent.pendingInterrupts.length) console.log(`waiting: ${agent.pendingInterrupts[0].message}`);
  else if (typeof last?.content === "string") console.log(`assistant: ${last.content.slice(0, 160)}`);
  console.log(`note "memgpt" exists: ${getNote("memgpt") !== null}`);
  return resume;
}

try {
  await run("question", "What does MemGPT do with memory?");
  console.log(`citations in state: ${agent.state.citations.map((c: { id: string }) => c.id).join(", ")}`);
  await run("ask to delete", "delete note memgpt");
  await run("deny", undefined, false);
  await run("ask again", "delete note memgpt");
  const sent = await run("approve", undefined, true);
  await run("replay the same approval", undefined, undefined, sent);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
