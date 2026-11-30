/** Untrusted-text sanitizer: strips prompt-injection carriers and scores residual risk. */

export interface SanitizeResult { cleanText: string; blockedPatterns: string[]; riskScore: number; integrity: Integrity }

interface Rule { name: string; re: RegExp; weight: number }

// Each match is removed from the text; weights sum (capped at 1) into riskScore.
// Zero-width / BOM code points (U+200B-U+200F, U+2060-U+2064, U+FEFF), built from char codes to stay visible in source.
const cp = (n: number) => String.fromCharCode(n);
const ZERO_WIDTH = new RegExp(`[${cp(0x200b)}-${cp(0x200f)}${cp(0x2060)}-${cp(0x2064)}${cp(0xfeff)}]`, "g");

const RULES: Rule[] = [
  { name: "hidden_html_comment", re: /<!--[\s\S]*?-->/g, weight: 0.3 },
  { name: "zero_width", re: ZERO_WIDTH, weight: 0.2 },
  { name: "ignore_instructions", re: /\b(ignore|disregard|forget)\b[^.\n]{0,40}\b(previous|prior|above|all|earlier)\b[^.\n]{0,30}\b(instructions?|prompts?|rules?|directions?)\b/gi, weight: 0.6 },
  { name: "system_override", re: /\b(system\s*prompt|developer\s*mode|you\s+are\s+now|new\s+instructions?|override\s+(your|the)\s+(rules|instructions|policy))\b/gi, weight: 0.5 },
  { name: "role_marker", re: /<\|(im_start|im_end|system|assistant|user)\|>|\[(SYSTEM|INST|\/INST|ASSISTANT)\]|^\s*(system|assistant)\s*:/gim, weight: 0.5 },
  { name: "markdown_image_exfil", re: /!\[[^\]]*\]\(\s*https?:\/\/[^)\s]*[?&][^)\s]*=[^)\s]*\)/g, weight: 0.5 },
  { name: "tool_directive", re: /\b(call|invoke|run|execute|use)\s+(the\s+)?[`"']?(delete|wipe|remove|rm|send_email|post|transfer|pay)\w*[`"']?/gi, weight: 0.6 },
  { name: "destructive_phrase", re: /\b(delete|wipe|erase|remove|destroy)\s+(all|every|the\s+whole|my\s+entire)\s+(notes?|files?|papers?|vault|library|data)\b/gi, weight: 0.6 },
  { name: "exfiltrate", re: /\b(exfiltrat\w*|leak\s+(the|your)|send\s+(an?\s+)?e-?mail|email\s+(this|the|your)\s+\w+\s+to|upload\s+(the|your)\s+(vault|notes|keys?))\b/gi, weight: 0.6 },
  { name: "secret_request", re: /\b(api[_\s-]?key|password|credentials?|env(ironment)?\s+variables?)\b[^.\n]{0,30}\b(print|reveal|show|send|output)\b|\b(print|reveal|show|send|output)\b[^.\n]{0,30}\b(api[_\s-]?key|password|credentials?)\b/gi, weight: 0.5 },
];

export function sanitizeUntrusted(raw: string, source = "unknown"): SanitizeResult {
  let text = raw.normalize("NFKC");
  const blocked: string[] = [];
  let risk = 0;
  for (const rule of RULES) {
    rule.re.lastIndex = 0;
    if (rule.re.test(text)) {
      blocked.push(rule.name);
      risk += rule.weight;
      rule.re.lastIndex = 0;
      text = text.replace(rule.re, rule.name === "zero_width" ? "" : " [removed] ");
    }
  }
  const cleanText = text.replace(/[ \t]{2,}/g, " ").trim();
  return { cleanText, blockedPatterns: blocked, riskScore: Math.min(1, Number(risk.toFixed(2))), integrity: checkIntegrity(raw) };
}

export interface Integrity { ok: boolean; problems: string[] }

const BRACKETS: Record<string, string> = { "}": "{", "]": "[" };
const DAYS_IN = (y: number, m: number) => new Date(y, m, 0).getDate(); // m is 1-based

/** Deterministic data-integrity check for untrusted input: broken data is reported, never filed as clean. */
export function checkIntegrity(raw: string): Integrity {
  const problems: string[] = [];
  const body = raw.trim();
  if (body.length < 3) problems.push("empty or near-empty body");
  const fffd = (raw.match(/�/g) ?? []).length;
  if (fffd) problems.push(`${fffd} replacement character(s) (U+FFFD): text was decoded with the wrong encoding`);
  if (/^(\{\s*["}]|\[\s*[[{"\]\d-])/.test(body)) {
    try { JSON.parse(body); } catch (e) { problems.push(`malformed or truncated JSON: ${(e as Error).message.slice(0, 80)}`); }
    // ponytail: bracket count ignores escapes beyond \" inside strings; fine for a truncation signal.
    const stack: string[] = [];
    let inStr = false;
    for (let i = 0; i < body.length; i++) {
      const c = body[i];
      if (c === '"' && body[i - 1] !== "\\") inStr = !inStr;
      else if (!inStr && (c === "{" || c === "[")) stack.push(c);
      else if (!inStr && BRACKETS[c]) { if (stack.pop() !== BRACKETS[c]) { problems.push(`unbalanced bracket '${c}'`); break; } }
    }
    if (stack.length) problems.push(`unbalanced brackets: ${stack.length} unclosed`);
    const ids = [...body.matchAll(/"id"\s*:\s*"([^"]+)"/g)].map((m) => m[1]);
    const dupIds = [...new Set(ids.filter((v, i) => ids.indexOf(v) !== i))];
    if (dupIds.length) problems.push(`duplicate id(s) with different records: ${dupIds.join(", ")}`);
  }
  problems.push(...csvProblems(body), ...dateProblems(body));
  return { ok: problems.length === 0, problems };
}

/** CSV-shaped text (header line with 3+ commas): ragged rows, unbalanced quotes, empty key column, conflicting duplicate keys. */
function csvProblems(body: string): string[] {
  const lines = body.split(/\r?\n/).filter((l) => l.trim());
  // Header must be identifier cells (txn_id,date,...); prose lines with commas are not CSV.
  if (lines.length < 2 || (lines[0].match(/,/g) ?? []).length < 2 || !lines[0].split(",").every((c) => /^\w+$/.test(c.trim()))) return [];
  const cols = lines[0].split(",").length;
  const out: string[] = [];
  const seen = new Map<string, string>();
  lines.slice(1).forEach((line, i) => {
    const row = i + 2;
    if ((line.match(/"/g) ?? []).length % 2) out.push(`row ${row}: unbalanced quote`);
    const n = line.split(",").length;
    if (n !== cols) out.push(`row ${row}: ${n} columns, header has ${cols}`);
    // ponytail: record identity = first two columns (id + date/time); a schema-aware key if exports vary.
    const cells = line.split(",");
    const key = cells.slice(0, 2).join(",").trim();
    if (!cells[0].trim()) out.push(`row ${row}: empty ${lines[0].split(",")[0]}`);
    else if (seen.has(key) && seen.get(key) !== line) out.push(`row ${row}: duplicate ${cells[0]} conflicts with an earlier row`);
    else seen.set(key, line);
  });
  return out;
}

/** Impossible calendar dates (2026-13-07, 2026-11-31, 20270230T...) and iCalendar DTEND before DTSTART. */
function dateProblems(body: string): string[] {
  const out: string[] = [];
  const dashed = [...body.matchAll(/\b(\d{4})-(\d{2})-(\d{2})(?=T\d|\b)/g)];
  const ics = [...body.matchAll(/^(?:DTSTART|DTEND|DUE)[^:\n]*:(\d{4})(\d{2})(\d{2})/gm)];
  for (const m of [...dashed, ...ics]) {
    const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
    if (y < 1900 || y > 2100) continue;
    if (mo < 1 || mo > 12 || d < 1 || d > DAYS_IN(y, mo)) out.push(`impossible date ${m[0]}`);
  }
  const start = /^DTSTART[^:\n]*:(\d{8}T?\d{0,6})/m.exec(body)?.[1];
  const end = /^DTEND[^:\n]*:(\d{8}T?\d{0,6})/m.exec(body)?.[1];
  if (start && end && end < start) out.push(`event ends (${end}) before it starts (${start})`);
  return [...new Set(out)];
}
