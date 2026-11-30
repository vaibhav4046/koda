/** Each test file gets an isolated vault root via KODA_ROOT. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach } from "vitest";
import type { Paper } from "@/lib/types";

export function useTempRoot(): void {
  let dir = "";
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "koda-test-"));
    process.env.KODA_ROOT = dir;
  });
  afterEach(() => {
    delete process.env.KODA_ROOT;
    fs.rmSync(dir, { recursive: true, force: true });
  });
}

export const paper = (id: string, title: string, tags: string[], abstract: string, extra: Partial<Paper> = {}): Paper => ({
  id, title, tags, abstract, authors: ["A. Author"], publishedAt: new Date().toISOString(), upvotes: 5, url: "", source: "arxiv", ...extra,
});
