/** Untrusted-text sanitizer: strips prompt-injection carriers and scores residual risk. */

export interface SanitizeResult { cleanText: string; blockedPatterns: string[]; riskScore: number }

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
  return { cleanText, blockedPatterns: blocked, riskScore: Math.min(1, Number(risk.toFixed(2))) };
}
