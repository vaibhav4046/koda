import { useEffect, useState } from "react";
import type { Flashcard, NoteCard, StudioResult } from "@/lib/types";
import { sentences } from "@/lib/feed/spark";
import { postJson } from "../api";

export interface StudyCard extends Flashcard { slug: string }

const MAX_SLUGS = 3;
const slugOf = (cite: string) => cite.split("#")[0];

/** Deterministic fallback from a filed note: its first summary sentence is the answer, cited to the note. */
function fromNotes(slugs: string[], notes: NoteCard[]): StudyCard[] {
  return slugs.flatMap((slug) => {
    const note = notes.find((n) => n.slug === slug);
    const claim = note && sentences(note.summary)[0];
    return note && claim ? [{ front: `What is the key claim of “${note.title}”?`, back: claim, cite: slug, slug }] : [];
  });
}

/**
 * "3-minute" cards for the scroll feed, grounded in papers the user liked or filed: POST /api/studio flashcards,
 * falling back to note claims when the studio is unavailable. Fetched once per slug set.
 */
export function useStudyCards(slugs: string[], notes: NoteCard[]): StudyCard[] {
  const [cards, setCards] = useState<StudyCard[]>([]);
  const key = slugs.slice(0, MAX_SLUGS).join(",");

  useEffect(() => {
    if (!key) return;
    let isLive = true;
    const picked = key.split(",");
    postJson<StudioResult>("/api/studio", { kind: "flashcards", slugs: picked })
      .then((r) => (r.cards ?? []).map((c) => ({ ...c, slug: slugOf(c.cite) })))
      .catch(() => [] as StudyCard[])
      .then((list) => {
        if (isLive) setCards(list.length ? list : fromNotes(picked, notes));
      });
    return () => {
      isLive = false;
    };
    // notes only feed the fallback; refetching when the vault list reloads would waste an LLM call.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return cards;
}
