/** Curator: novelty diff against the vault plus harness keep-rules; every keep/drop carries a reason. */
import type { Paper, RankedPaper, VaultNote } from "../types";
import { cosine, shingleJaccard, termVector } from "../context/bm25";
import { paperText } from "../context/cognition";
import { blockedBy, type Harness } from "../context/harness";
import { slugify } from "../vault/obsidian";

export interface CurationDecision { paper: RankedPaper; keep: boolean; novelty: number; reason: string }

const DUPLICATE_COSINE = 0.8;
const DUPLICATE_JACCARD = 0.6;

export function noveltyAgainstVault(paper: Paper, notes: VaultNote[]): { novelty: number; nearest?: string } {
  const vec = termVector(paperText(paper));
  let best = 0;
  let nearest: string | undefined;
  for (const n of notes) {
    const sim = cosine(vec, termVector(`${n.title} ${n.tags.join(" ")} ${n.tags.join(" ")} ${n.summary}`));
    if (sim > best) {
      best = sim;
      nearest = n.slug;
    }
  }
  return { novelty: Number((1 - best).toFixed(3)), nearest };
}

export function curate(ranked: RankedPaper[], notes: VaultNote[], harness: Harness | null, want: number): CurationDecision[] {
  const decisions: CurationDecision[] = [];
  const known = new Set(notes.flatMap((n) => [n.slug, n.arxivId ?? ""]));
  let kept = 0;
  for (const paper of ranked) {
    const { novelty, nearest } = noveltyAgainstVault(paper, notes);
    const nearestNote = notes.find((n) => n.slug === nearest);
    const block = blockedBy(harness, `${paper.title} ${paper.tags.join(" ")}`);
    let reason: string;
    let keep = false;
    if (known.has(slugify(paper.title)) || (paper.arxivId && known.has(paper.arxivId))) reason = "already filed in vault";
    else if (nearestNote && (1 - novelty > DUPLICATE_COSINE || shingleJaccard(paper.abstract, nearestNote.summary) > DUPLICATE_JACCARD)) reason = `near-duplicate of [[${nearest}]]`;
    else if (block) reason = `harness keep-rule: blocked topic "${block}"`;
    else if (harness && novelty < harness.keep.minNovelty) reason = `novelty ${novelty} < harness minNovelty ${harness.keep.minNovelty}`;
    else if (kept >= want) reason = "below the cut for this run";
    else {
      keep = true;
      kept++;
      reason = `match ${Math.round(paper.matchScore * 100)}%, novelty ${novelty}${nearest ? ` (nearest [[${nearest}]])` : ""}`;
    }
    decisions.push({ paper, keep, novelty, reason });
    if (kept >= want && decisions.length >= want * 4) break;
  }
  return decisions;
}
