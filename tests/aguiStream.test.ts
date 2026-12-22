/** Token streaming through /api/agui, with a fake model: each delta becomes TEXT_MESSAGE_CONTENT. */
import { HttpAgent } from "@ag-ui/client";
import { describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/agui/route";
import { useTempRoot } from "./helpers";

vi.mock("@/lib/llmStream", () => ({
  canStream: () => true,
  streamGroq: async function* () {
    yield "MemGPT pages memory ";
    yield "";
    yield "in and out [memgpt#0].";
  },
}));

describe("AG-UI token streaming", () => {
  useTempRoot();

  it("forwards each non-empty delta and keeps the verified answer in state", async () => {
    const a = new HttpAgent({ url: "http://localhost/api/agui", threadId: "t", fetch: (url, init) => POST(new Request(url, init)) });
    a.addMessage({ id: "u1", role: "user", content: "What does MemGPT do with memory?" });
    const deltas: string[] = [];
    await a.runAgent({}, { onTextMessageContentEvent: ({ event }) => void deltas.push(event.delta) });
    expect(deltas).toEqual(["MemGPT pages memory ", "in and out [memgpt#0]."]);
    expect(a.state.citations[0].id).toBe("memgpt#0");
  });
});
