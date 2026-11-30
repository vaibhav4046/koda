import { useCallback, useState } from "react";
import type { NoteCard, RankedPaper } from "@/lib/types";
import { errorMessage, getJson, postJson, type FeedbackResponse, type VaultIndex } from "../api";
import type { ExploreResponseX } from "../exploreTypes";
import { useKoda } from "../KodaContext";
import { useTalkThrough } from "./talk";
import type { useDailyStack } from "./useDailyStack";

type Stack = ReturnType<typeof useDailyStack>;

interface Options {
  stack: Stack;
  /** Called with the refreshed for-you feed the feedback route returns (re-ranks the grid). */
  onExplore: (explore: ExploreResponseX, paper: RankedPaper, action: "like" | "dislike") => void;
}

const vaultSlugFor = (paper: RankedPaper, notes: NoteCard[]): string | undefined =>
  notes.find((n) => (paper.arxivId && n.arxivId === paper.arxivId) || n.title.toLowerCase() === paper.title.toLowerCase())?.slug;

/** Like / Not for me / Talk this through, shared by grid, modal and scroll feed; keeps Today's Stack in step. */
export function useStackActions({ stack, onExplore }: Options) {
  const { toast, refreshStatus } = useKoda();
  const talk = useTalkThrough();
  const [pulseKey, setPulse] = useState(0);
  const [tuned, setTuned] = useState<string | null>(null);
  const { mark, reorder, notes, reloadVault } = stack;

  const feedback = useCallback(
    async (paper: RankedPaper, action: "like" | "dislike"): Promise<string | undefined> => {
      try {
        const r = await postJson<FeedbackResponse>("/api/explore/feedback", { paper, action });
        const filed = r.filed ?? (action === "like" ? vaultSlugFor(paper, notes) : undefined);
        mark(paper.id, action, filed);
        onExplore(r.explore, paper, action);
        if (action === "dislike") {
          const tag = paper.tags[0];
          setTuned(tag ?? "this topic");
          reorder(r.explore.papers.map((p) => p.id));
          toast(`Tuned feed: lowered ${tag ?? "this topic"}.`);
          return undefined;
        }
        setPulse((n) => n + 1);
        refreshStatus();
        let line = r.filed ? "Filed to vault" : "Taste updated";
        if (r.filed) {
          const vault = await getJson<VaultIndex>("/api/vault").catch(() => null);
          const link = vault?.notes.find((n) => n.slug === r.filed)?.links[0];
          if (link) line += ` · Linked to [[${link}]]`;
          line += " · Ready for call";
          reloadVault();
        }
        toast(line);
        return filed;
      } catch (e: unknown) {
        toast(`Feedback failed: ${errorMessage(e)}`);
        return undefined;
      }
    },
    [mark, notes, onExplore, refreshStatus, reloadVault, reorder, toast],
  );

  /** Grounds the call on the paper: uses its vault note, or likes (files) it first. */
  const talkThrough = useCallback(
    async (paper: RankedPaper) => {
      const slug = vaultSlugFor(paper, notes) ?? (await feedback(paper, "like"));
      if (!slug) toast("Could not file this paper, so the call starts without it.");
      talk(slug ? [slug] : [], "paper");
    },
    [feedback, notes, talk, toast],
  );

  return { feedback, talkThrough, talkStack: () => talk(stack.state.likedSlugs, "stack"), pulseKey, tuned };
}
