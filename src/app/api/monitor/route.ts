import fs from "node:fs";
import { paths } from "@/lib/fsio";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const POLL_MS = 500;
const HEARTBEAT_MS = 15_000;
const BACKLOG = 50;

const sizeOf = (file: string): number => {
  try {
    return fs.statSync(file).size;
  } catch {
    return 0;
  }
};

function readRange(file: string, start: number, end: number): string {
  const fd = fs.openSync(file, "r");
  try {
    const buf = Buffer.alloc(end - start);
    fs.readSync(fd, buf, 0, buf.length, start);
    return buf.toString("utf8");
  } finally {
    fs.closeSync(fd);
  }
}

/** SSE tail of traces/events.jsonl: last 50 events on connect, then new lines as they land. */
export function GET(req: Request): Response {
  const file = paths.events();
  const enc = new TextEncoder();
  let poll: ReturnType<typeof setInterval> | undefined;
  let beat: ReturnType<typeof setInterval> | undefined;
  const stop = () => {
    clearInterval(poll);
    clearInterval(beat);
  };

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (line: string) => controller.enqueue(enc.encode(`data: ${line}\n\n`));
      let offset = sizeOf(file);
      const backlog = offset ? readRange(file, 0, offset).split("\n").filter(Boolean).slice(-BACKLOG) : [];
      backlog.forEach(send);
      let partial = "";
      poll = setInterval(() => {
        const size = sizeOf(file);
        if (size < offset) offset = 0; // file was truncated or replaced
        if (size === offset) return;
        const chunk = partial + readRange(file, offset, size);
        offset = size;
        const lines = chunk.split("\n");
        partial = lines.pop() ?? "";
        lines.filter(Boolean).forEach(send);
      }, POLL_MS);
      beat = setInterval(() => controller.enqueue(enc.encode(": ping\n\n")), HEARTBEAT_MS);
      req.signal.addEventListener("abort", () => {
        stop();
        try {
          controller.close();
        } catch {
          // already closed by the client
        }
      });
    },
    cancel: stop,
  });

  return new Response(stream, {
    headers: { "content-type": "text/event-stream", "cache-control": "no-cache, no-transform", connection: "keep-alive" },
  });
}
