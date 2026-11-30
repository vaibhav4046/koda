/** Six real, interlinked AI papers used to seed an empty vault (summaries written from the papers' abstracts). */

export interface SeedNote {
  slug: string; title: string; authors: string[]; arxivId: string; publishedAt: string; tags: string[];
  tldr: string; claims: string[]; method: string; limitations: string; why: string; related: string[];
}

export const SEED_NOTES: SeedNote[] = [
  {
    slug: "attention-is-all-you-need", title: "Attention Is All You Need", arxivId: "1706.03762", publishedAt: "2017-06-12",
    authors: ["Ashish Vaswani", "Noam Shazeer", "Niki Parmar", "Jakob Uszkoreit", "Llion Jones", "Aidan N. Gomez", "Lukasz Kaiser", "Illia Polosukhin"],
    tags: ["transformers", "attention", "architecture"],
    tldr: "Introduces the Transformer, a sequence model built only from attention, dropping recurrence and convolution entirely.",
    claims: ["Reaches 28.4 BLEU on WMT 2014 English-to-German, beating prior best results including ensembles by over 2 BLEU.", "Sets a single-model state of the art of 41.8 BLEU on WMT 2014 English-to-French after 3.5 days of training on eight GPUs.", "Self-attention connects any two positions with a constant number of operations, which makes training highly parallel."],
    method: "Encoder-decoder stacks of multi-head scaled dot-product attention with positional encodings and position-wise feed-forward layers.",
    limitations: "Attention cost grows quadratically with sequence length, which later long-context work such as [[lost-in-the-middle]] and [[memgpt]] has to work around.",
    why: "Every model KODA calls is a Transformer; its context window limits are the reason KODA packs a bounded context.",
    related: ["lost-in-the-middle", "retrieval-augmented-generation"],
  },
  {
    slug: "retrieval-augmented-generation", title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks", arxivId: "2005.11401", publishedAt: "2020-05-22",
    authors: ["Patrick Lewis", "Ethan Perez", "Aleksandra Piktus", "Fabio Petroni", "Vladimir Karpukhin", "Naman Goyal", "Heinrich Küttler", "Mike Lewis", "Wen-tau Yih", "Tim Rocktäschel", "Sebastian Riedel", "Douwe Kiela"],
    tags: ["rag", "retrieval", "question-answering"],
    tldr: "Combines a parametric seq2seq generator with a non-parametric dense index of Wikipedia so the model can look facts up instead of memorising them.",
    claims: ["RAG sets the state of the art on three open-domain QA benchmarks: Natural Questions, WebQuestions and CuratedTrec.", "RAG generates more specific, diverse and factual language than a parametric-only BART baseline.", "The knowledge index can be swapped to update the model's world knowledge without retraining."],
    method: "A DPR bi-encoder retrieves top-k passages from a 21M-passage Wikipedia index; BART conditions on them, marginalising per sequence (RAG-Sequence) or per token (RAG-Token).",
    limitations: "Retrieval quality bounds answer quality, and the model always retrieves even when it does not need to, which [[self-rag]] addresses.",
    why: "This is the pattern behind KODA's chat: retrieve from your vault first, then answer with citations.",
    related: ["self-rag", "lost-in-the-middle", "attention-is-all-you-need"],
  },
  {
    slug: "lost-in-the-middle", title: "Lost in the Middle: How Language Models Use Long Contexts", arxivId: "2307.03172", publishedAt: "2023-07-06",
    authors: ["Nelson F. Liu", "Kevin Lin", "John Hewitt", "Ashwin Paranjape", "Michele Bevilacqua", "Fabio Petroni", "Percy Liang"],
    tags: ["long-context", "evaluation", "rag"],
    tldr: "Language models use information best when it sits at the start or end of the context and worst when it is in the middle.",
    claims: ["Accuracy follows a U-shaped curve over the position of the relevant document in multi-document QA.", "Performance can drop below the closed-book baseline when the answer is buried mid-context.", "Extended-context models are not necessarily better at using their context."],
    method: "Controlled multi-document question answering and synthetic key-value retrieval while moving the relevant item through the input.",
    limitations: "Evaluates a fixed set of 2023 models; newer long-context training may change the curve.",
    why: "Stuffing more chunks into a prompt is not free, which is why KODA packs a small, salient context instead (see [[longllmlingua]]).",
    related: ["longllmlingua", "retrieval-augmented-generation", "memgpt"],
  },
  {
    slug: "longllmlingua", title: "LongLLMLingua: Accelerating and Enhancing LLMs in Long Context Scenarios via Prompt Compression", arxivId: "2310.06839", publishedAt: "2023-10-10",
    authors: ["Huiqiang Jiang", "Qianhui Wu", "Xufang Luo", "Dongsheng Li", "Chin-Yew Lin", "Yuqing Yang", "Lili Qiu"],
    tags: ["prompt-compression", "long-context", "efficiency"],
    tldr: "Question-aware prompt compression that keeps the tokens relevant to the question and reorders documents so key evidence is not lost in the middle.",
    claims: ["Improves NaturalQuestions accuracy by up to 21.4% with about 4x fewer tokens on GPT-3.5-Turbo.", "Compression reduces end-to-end latency and API cost in long-context scenarios.", "Document reordering mitigates the position bias reported in Lost in the Middle."],
    method: "Coarse-to-fine, question-conditioned perplexity scoring at document and token level, dynamic compression ratios and subsequence recovery.",
    limitations: "Needs a small scoring LM at inference time; aggressive ratios can drop rare entities.",
    why: "KODA's funnel follows the same idea with cheap BM25 and salience packing, and measures recoverability so entities are not silently dropped.",
    related: ["lost-in-the-middle", "memgpt"],
  },
  {
    slug: "memgpt", title: "MemGPT: Towards LLMs as Operating Systems", arxivId: "2310.08560", publishedAt: "2023-10-12",
    authors: ["Charles Packer", "Sarah Wooders", "Kevin Lin", "Vivian Fang", "Shishir G. Patil", "Ion Stoica", "Joseph E. Gonzalez"],
    tags: ["memory", "agents", "long-context"],
    tldr: "Treats the context window like RAM and external storage like disk, letting an LLM page memories in and out to work beyond its window.",
    claims: ["Virtual context management lets a fixed-window model analyse documents far larger than its context.", "In multi-session chat, MemGPT agents remember, reflect and evolve over long interactions.", "Interrupts and function calls give the model control over its own memory hierarchy."],
    method: "A hierarchical memory (main context, recall storage, archival storage) managed by the LLM itself through function calls, inspired by OS paging.",
    limitations: "Relies on the model calling memory functions correctly; weaker models struggle with the control flow.",
    why: "KODA's Obsidian vault plays the archival-memory role: durable, inspectable, and paged into context only when relevant.",
    related: ["lost-in-the-middle", "longllmlingua", "self-rag"],
  },
  {
    slug: "self-rag", title: "Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection", arxivId: "2310.11511", publishedAt: "2023-10-17",
    authors: ["Akari Asai", "Zeqiu Wu", "Yizhong Wang", "Avirup Sil", "Hannaneh Hajishirzi"],
    tags: ["rag", "self-reflection", "factuality"],
    tldr: "Trains a model to decide when to retrieve and to critique its own output with reflection tokens, improving factuality and citation accuracy.",
    claims: ["Self-RAG 7B and 13B outperform ChatGPT and retrieval-augmented Llama2-chat on open-domain QA, reasoning and fact verification.", "Reflection tokens make retrieval on-demand rather than always-on.", "Citation accuracy on long-form generation improves significantly."],
    method: "A single LM generates special Retrieve, IsRel, IsSup and IsUse tokens, trained from critic-labelled data, and uses them for segment-level beam search.",
    limitations: "Requires fine-tuning with reflection tokens; cannot be applied to a closed API model as-is.",
    why: "KODA's citation verifier is a lightweight, model-agnostic cousin of IsSup: every sentence must cite a chunk that exists.",
    related: ["retrieval-augmented-generation", "memgpt"],
  },
];
