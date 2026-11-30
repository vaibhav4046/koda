/** Resolves what a phone shared (title / text / url) into something KODA can file. Pure, no I/O. */

export type SharedItem =
  | { kind: "paper"; arxivId: string; url: string; title: string }
  | { kind: "web"; url: string; title: string; note: string };

const ARXIV = [
  /arxiv\.org\/(?:abs|pdf)\/(\d{4}\.\d{4,5})/i,
  /huggingface\.co\/papers\/(\d{4}\.\d{4,5})/i,
  /doi\.org\/10\.48550\/arxiv\.(\d{4}\.\d{4,5})/i,
];

/** First http(s) URL in the url param, else in the text (Android often puts the link in `text`). */
export function sharedUrl(url?: string, text?: string): URL | null {
  for (const candidate of [url, ...(text?.match(/https?:\/\/\S+/g) ?? [])]) {
    if (!candidate) continue;
    try {
      const u = new URL(candidate.trim());
      if (u.protocol === "https:" || u.protocol === "http:") return u;
    } catch {
      /* not a URL; try the next candidate */
    }
  }
  return null;
}

export function resolveShare(params: { title?: string; text?: string; url?: string }): SharedItem | null {
  const u = sharedUrl(params.url, params.text);
  if (!u) return null;
  const href = u.toString();
  const id = ARXIV.map((re) => re.exec(href)?.[1]).find(Boolean);
  const title = (params.title?.trim() || u.hostname).slice(0, 140);
  if (id) return { kind: "paper", arxivId: id, url: `https://arxiv.org/abs/${id}`, title };
  const extra = params.text?.replace(href, "").trim();
  return { kind: "web", url: href, title: title.length >= 2 ? title : `Link from ${u.hostname}`, note: `Shared link: ${href}${extra ? `\n\n${extra.slice(0, 2000)}` : ""}` };
}
