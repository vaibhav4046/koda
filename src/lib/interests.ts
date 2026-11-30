/**
 * Learns study topics from ONE local folder the user chose. Privacy rules, enforced here:
 * - only that folder and one level of subfolders, at most MAX_FILES files, symlinks never followed;
 * - only file names (.pdf .md .txt .docx) and the first 2 KB of .md/.txt are read;
 * - nothing leaves the machine and nothing goes to an LLM: topics are plain keyword counts.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { tokenize } from "./context/bm25";

const MAX_FILES = 200;
const MAX_DEPTH = 2;
const PEEK_BYTES = 2048;
const NAME_EXT = new Set([".pdf", ".md", ".txt", ".docx"]);
const PEEK_EXT = new Set([".md", ".txt"]);
const TOP_TOPICS = 12;

// Words that show up in file names and notes but say nothing about what someone studies.
const NOISE = new Set(
  "pdf docx md txt final draft copy notes note new old version paper papers file files document doc untitled read reading week lecture chapter slides homework assignment todo misc report summary page pages et al arxiv arxivid doi tldr http https null true false unread filed related method methods key claims limitations matters koda groq intro introduction conclusion abstract results all model models based towards via www com org html one two three first second also can will just like get got".split(" "),
);

export class FolderError extends Error {}

const isUnder = (child: string, parent: string): boolean => {
  const rel = path.relative(parent, child);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
};

/** Resolves a user-typed path ("Documents\\Research" is taken relative to home) and applies the safety rules. */
export function validateFolder(input: string, home = os.homedir()): string {
  const raw = input.trim().replace(/^["']|["']$/g, "");
  if (!raw) throw new FolderError("Type a folder path.");
  const resolved = path.resolve(path.isAbsolute(raw) ? raw : path.join(home, raw));
  const lower = resolved.toLowerCase();
  if (path.parse(resolved).root === resolved) throw new FolderError("Pick a folder, not a whole drive.");
  const systemDirs = ["c:\\windows", "c:\\program files", "c:\\program files (x86)", "c:\\programdata", "/etc", "/usr", "/bin", "/system", "/library"];
  if (systemDirs.some((d) => lower === d || lower.startsWith(`${d}${path.sep}`))) throw new FolderError("System folders are off limits.");
  const onDataDrive = process.platform === "win32" && lower.startsWith("d:\\");
  if (!isUnder(resolved, home) && !onDataDrive) throw new FolderError("Pick a folder inside your home folder or on the D: drive.");
  let stat: fs.Stats;
  try {
    stat = fs.lstatSync(resolved);
  } catch {
    throw new FolderError("That folder doesn't exist.");
  }
  if (stat.isSymbolicLink()) throw new FolderError("That path is a shortcut (symlink); pick the real folder.");
  if (!stat.isDirectory()) throw new FolderError("That path is a file, not a folder.");
  return resolved;
}

function peek(file: string): string {
  let fd: number | undefined;
  try {
    fd = fs.openSync(file, "r");
    const buf = Buffer.alloc(PEEK_BYTES);
    const n = fs.readSync(fd, buf, 0, PEEK_BYTES, 0);
    return buf.subarray(0, n).toString("utf8");
  } catch {
    return "";
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

/** Breadth-first, depth-limited listing; lstat-only, so symlinked files and folders are skipped. */
function listFiles(dir: string): string[] {
  const files: string[] = [];
  let level = [dir];
  for (let depth = 1; depth <= MAX_DEPTH && level.length && files.length < MAX_FILES; depth++) {
    const next: string[] = [];
    for (const d of level) {
      let entries: fs.Dirent[];
      try {
        entries = fs.readdirSync(d, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const e of entries) {
        if (e.name.startsWith(".") || e.isSymbolicLink()) continue;
        const full = path.join(d, e.name);
        if (e.isDirectory()) next.push(full);
        else if (e.isFile() && NAME_EXT.has(path.extname(e.name).toLowerCase())) files.push(full);
        if (files.length >= MAX_FILES) break;
      }
    }
    level = next;
  }
  return files;
}

export interface FolderScan { folder: string; files: number; topics: string[] }

export function topicsFromText(texts: string[], k = TOP_TOPICS): string[] {
  const counts = new Map<string, number>();
  for (const text of texts) {
    // Count each word once per file, so one long note can't dominate.
    for (const t of new Set(tokenize(text.replace(/[_.]+/g, " ")))) {
      if (t.length < 3 || /^\d/.test(t) || NOISE.has(t)) continue;
      counts.set(t, (counts.get(t) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .filter(([, c]) => c >= 2 || texts.length < 4)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, k)
    .map(([t]) => t);
}

/** Drops YAML/frontmatter keys ("title:", "authors:") and markdown link syntax so only the words people wrote remain. */
const stripKeys = (text: string): string =>
  text
    .replace(/^\s*[\w-]+:/gm, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\[\[|\]\]/g, " ");

export function scanFolder(input: string): FolderScan {
  const folder = validateFolder(input);
  const files = listFiles(folder);
  const texts = files.map((f) => {
    const name = path.basename(f, path.extname(f));
    // File names count twice: they are the most deliberate signal of what a file is about.
    return PEEK_EXT.has(path.extname(f).toLowerCase()) ? `${name} ${name} ${stripKeys(peek(f))}` : `${name} ${name}`;
  });
  return { folder, files: files.length, topics: topicsFromText(texts) };
}
