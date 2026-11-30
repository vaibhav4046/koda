/**
 * "Snap & learn": a screenshot of a slide or figure -> plain-words explanation via a Groq vision model,
 * then a read-only vault search for the paper it likely comes from. The image is never written to disk.
 */
import { sanitizeUntrusted } from "@/lib/safety/sanitizer";
import { runSearch } from "@/lib/search";
import { listNotes } from "@/lib/vault/obsidian";
import { fetchWithRetry } from "@/lib/watch/http";

export const SNAP_MAX_BYTES = 4 * 1024 * 1024;
export const SNAP_TYPES = ["image/png", "image/jpeg"] as const;
// Llama 4 Scout/Maverick are no longer listed for this key; qwen3.8-27b is the account's image-input model (GET /models, 2026-11-30).
const VISION_MODEL = process.env.GROQ_VISION_MODEL ?? "qwen/qwen3.8-27b";

export interface SnapResult {
  explanation: string;
  extractedText: string;
  likelyPaper: string;
  matches: string[];
}

/** Returns an error message, or null when the upload is acceptable. */
export function validateSnap(file: { type: string; size: number } | null): string | null {
  if (!file) return "attach a screenshot as form field \"image\"";
  if (!(SNAP_TYPES as readonly string[]).includes(file.type)) return "only PNG or JPEG screenshots are accepted";
  if (file.size === 0) return "the image is empty";
  if (file.size > SNAP_MAX_BYTES) return "the image is larger than 4 MB";
  return null;
}

const PROMPT = `You are looking at a screenshot from a lecture, slide or paper.
Reply with JSON only: {"explanation": string, "extractedText": string, "likelyPaper": string}
- explanation: describe the diagram/slide in plain words for a student (4-6 sentences).
- extractedText: the visible text, verbatim, newline-separated.
- likelyPaper: the title of the paper this most likely comes from, or "" if unsure.`;

interface GroqBody { choices?: { message?: { content?: string } }[] }

function field(obj: Record<string, unknown>, key: string): string {
  const v = obj[key];
  return typeof v === "string" ? v.trim() : "";
}

export async function snapAndLearn(bytes: ArrayBuffer, mime: string, key: string): Promise<SnapResult> {
  const dataUrl = `data:${mime};base64,${Buffer.from(bytes).toString("base64")}`;
  const res = await fetchWithRetry("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    retries: 1,
    timeoutMs: 45_000,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: VISION_MODEL,
      temperature: 0.2,
      max_completion_tokens: 1200,
      response_format: { type: "json_object" },
      messages: [{ role: "user", content: [{ type: "text", text: PROMPT }, { type: "image_url", image_url: { url: dataUrl } }] }],
    }),
  });
  const raw = ((await res.json()) as GroqBody).choices?.[0]?.message?.content ?? "{}";
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)) as Record<string, unknown>;
  } catch {
    parsed = { explanation: raw };
  }
  const clean = (s: string) => sanitizeUntrusted(s, "groq-vision").cleanText;
  const explanation = clean(field(parsed, "explanation"));
  const extractedText = clean(field(parsed, "extractedText"));
  const likelyPaper = clean(field(parsed, "likelyPaper"));
  const query = likelyPaper || extractedText.slice(0, 200);
  const hits = query ? (await runSearch(query, { searchers: {} })).vault.slice(0, 3) : [];
  const notes = listNotes();
  const matches = hits.flatMap((p) => {
    const slug = p.id.startsWith("vault:") ? p.id.slice(6) : notes.find((n) => n.arxivId && p.id === `arxiv:${n.arxivId}`)?.slug;
    return slug ? [slug] : [];
  });
  return { explanation, extractedText, likelyPaper, matches };
}
