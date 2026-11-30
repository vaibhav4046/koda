/** Pure helpers for the study-pack pipeline: link classification and deterministic reference extraction. */

export type LinkKind = "youtube" | "arxiv" | "doi" | "blog";
export interface ClassifiedLink { kind: LinkKind; url: string; id: string }

const YT_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "www.youtu.be"]);
const ARXIV_ID = /(\d{4}\.\d{4,5})(v\d+)?/;
const DOI_RE = /\b(10\.\d{4,9}\/[^\s"<>]+)/;

/** Returns null for anything that is not an http(s) URL or a bare DOI / arXiv id. */
export function classifyLink(raw: string): ClassifiedLink | null {
  const input = raw.trim();
  if (/^10\.\d{4,9}\//.test(input)) return { kind: "doi", url: `https://doi.org/${input}`, id: input };
  if (/^(arxiv:)?\d{4}\.\d{4,5}(v\d+)?$/i.test(input)) {
    const id = input.match(ARXIV_ID)?.[1] ?? input;
    return { kind: "arxiv", url: `https://arxiv.org/abs/${id}`, id };
  }
  let u: URL;
  try {
    u = new URL(input);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const host = u.hostname.toLowerCase();
  if (YT_HOSTS.has(host)) {
    const id = host.includes("youtu.be") ? u.pathname.slice(1).split("/")[0] : u.searchParams.get("v") ?? u.pathname.match(/\/(?:shorts|embed|live)\/([\w-]+)/)?.[1] ?? "";
    return /^[\w-]{6,20}$/.test(id) ? { kind: "youtube", url: `https://www.youtube.com/watch?v=${id}`, id } : null;
  }
  if (host.endsWith("arxiv.org")) {
    const id = u.pathname.match(ARXIV_ID)?.[1];
    if (id) return { kind: "arxiv", url: `https://arxiv.org/abs/${id}`, id };
  }
  if (host === "doi.org" || host === "dx.doi.org") {
    const id = decodeURIComponent(u.pathname.slice(1));
    if (DOI_RE.test(id)) return { kind: "doi", url: `https://doi.org/${id}`, id };
  }
  return { kind: "blog", url: u.toString(), id: u.toString() };
}

export interface Reference { title: string; why: string }

/**
 * Concept -> foundational paper. Deterministic sandbox fallback when no LLM is configured.
 * ponytail: fixed lookup table; the LLM path covers anything not listed here.
 */
const CANON: { re: RegExp; ref: Reference }[] = [
  { re: /\b(transformer|attention|gpt|self-attention|llm|language model)/i, ref: { title: "Attention Is All You Need", why: "introduces the Transformer and self-attention every GPT is built on" } },
  { re: /\b(resnet|residual|skip connection)/i, ref: { title: "Deep Residual Learning for Image Recognition", why: "residual connections that make deep stacks trainable" } },
  { re: /\b(gpt|language model|nanogpt|llm)/i, ref: { title: "Language Models are Few-Shot Learners", why: "GPT-3: scaling a decoder-only Transformer" } },
  { re: /\b(layer ?norm|normali[sz]ation|gpt)/i, ref: { title: "Layer Normalization", why: "the normalisation used inside each Transformer block" } },
  { re: /\b(dropout|regulari[sz]ation|gpt)/i, ref: { title: "Dropout: A Simple Way to Prevent Neural Networks from Overfitting", why: "the regulariser applied in attention and MLP layers" } },
  { re: /\b(bert|pretrain|masked)/i, ref: { title: "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding", why: "bidirectional pre-training of Transformers" } },
  { re: /\b(diffusion|denoising)/i, ref: { title: "Denoising Diffusion Probabilistic Models", why: "the modern diffusion formulation" } },
  { re: /\b(adam|optimi[sz]er)/i, ref: { title: "Adam: A Method for Stochastic Optimization", why: "the default optimiser for training deep nets" } },
  { re: /\b(rlhf|instruct|chatgpt|alignment)/i, ref: { title: "Training language models to follow instructions with human feedback", why: "RLHF: turning a base model into an assistant" } },
  { re: /\b(lora|fine-?tun)/i, ref: { title: "LoRA: Low-Rank Adaptation of Large Language Models", why: "cheap fine-tuning with low-rank adapters" } },
  { re: /\b(cnn|convolution|imagenet|alexnet)/i, ref: { title: "ImageNet Classification with Deep Convolutional Neural Networks", why: "AlexNet, the start of the deep-learning wave" } },
  { re: /\b(word2vec|embedding)/i, ref: { title: "Efficient Estimation of Word Representations in Vector Space", why: "word2vec: learned word embeddings" } },
];

/** Explicitly quoted titles ("…") and arXiv ids in the text come first, then canonical concept matches. */
export function extractReferencesByKeyword(text: string, max = 5): Reference[] {
  const out: Reference[] = [];
  const seen = new Set<string>();
  const push = (r: Reference) => {
    const k = r.title.toLowerCase();
    if (seen.has(k) || out.length >= max) return;
    seen.add(k);
    out.push(r);
  };
  for (const m of text.matchAll(/["“]([A-Z][^"”\n]{12,120})["”]/g)) push({ title: m[1].trim(), why: "cited by title in the source" });
  for (const m of text.matchAll(/arxiv\.org\/abs\/(\d{4}\.\d{4,5})/gi)) push({ title: m[1], why: "linked arXiv paper" });
  for (const c of CANON) if (c.re.test(text)) push(c.ref);
  return out;
}

/** Normalised title equality used to prefer exact matches from search. */
export const normTitle = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
