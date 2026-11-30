"use client";

import { useCallback, useMemo, useState } from "react";
import type { RankedPaper } from "@/lib/types";
import { useResource } from "./api";
import { useKoda } from "./KodaContext";
import { useColumnCount, useFlip } from "./exploreLayout";
import { sendSignal, useSkipSignals } from "./exploreSignals";
import type { ExploreResponseX, RankedPaperX, Shelf, ShelfPaperX } from "./exploreTypes";
import ExploreSearch from "./ExploreSearch";
import ExploreToolbar from "./ExploreToolbar";
import type { ExploreMode } from "./ExploreToolbar";
import FinishCard from "./feed/FinishCard";
import PaperGrid, { GridSkeleton } from "./feed/PaperGrid";
import ScrollFeed, { InfiniteFeed } from "./feed/ScrollFeed";
import StackBar from "./feed/StackBar";
import { stackPaper, useDailyStack } from "./feed/useDailyStack";
import { useStackActions } from "./feed/useStackActions";
import { useStudyCards, type StudyCard } from "./feed/useStudyCards";
import PaperModal from "./PaperModal";
import styles from "./Explore.module.css";

const topTaste = (data: ExploreResponseX) => [...data.taste].sort((a, b) => b.weight - a.weight).slice(0, 3);

/**
 * Explore opens on Today's Stack (6–8 items, then a stopping cue). The full catalogue — shelves and the
 * infinite scroll feed — unlocks only when the user picks "Browse deeper archive".
 */
export default function ExploreView() {
  const { openStudio, toast, status } = useKoda();
  const [shelf, setShelf] = useState<Shelf>("for-you");
  const [mode, setMode] = useState<ExploreMode>("grid");
  const [isDeeper, setDeeper] = useState(false);
  const [selected, setSelected] = useState<RankedPaperX | null>(null);
  const forYou = useResource<ExploreResponseX>("/api/explore");
  const other = useResource<ExploreResponseX>(isDeeper && shelf !== "for-you" ? `/api/explore?shelf=${shelf}` : null);
  const res = shelf === "for-you" || !isDeeper ? forYou : other;
  const cols = useColumnCount();
  const { register, capture } = useFlip(res.data);
  const stack = useDailyStack(forYou.data?.papers);

  const onExplore = useCallback(
    (explore: ExploreResponseX, paper: RankedPaper) => {
      setSelected(null);
      capture();
      forYou.setData(explore);
      if (other.data) other.setData({ ...other.data, papers: other.data.papers.filter((p) => p.id !== paper.id) });
    },
    [capture, forYou, other],
  );
  const actions = useStackActions({ stack, onExplore });

  const stackPapers = useMemo(() => {
    const ranked = new Map((forYou.data?.papers ?? []).map((p) => [p.id, p]));
    return stack.state.items.map((i) => stackPaper(i, ranked.get(i.id)));
  }, [stack.state.items, forYou.data]);
  const papers: RankedPaperX[] = isDeeper ? (res.data?.papers ?? []) : stackPapers;
  const positionOf = useCallback((id: string) => papers.findIndex((p) => p.id === id), [papers]);
  const { observe, markOpened } = useSkipSignals((id) => {
    const position = positionOf(id);
    return position < 0 ? undefined : { paper: papers[position], position };
  });
  const registerCard = useCallback(
    (id: string, el: HTMLElement | null) => {
      register(id, el);
      observe(id, el);
    },
    [register, observe],
  );
  const openPaper = useCallback(
    (paper: RankedPaperX) => {
      markOpened(paper.id);
      sendSignal(paper, "open", positionOf(paper.id));
      setSelected(paper);
    },
    [markOpened, positionOf],
  );
  const markSeen = useCallback((p: RankedPaperX) => stack.mark(p.id, "seen"), [stack]);
  const sendToStudio = useCallback(
    async (paper: RankedPaper) => {
      const slug = await actions.feedback(paper, "like");
      if (!slug) toast("Opening Studio without a scoped source.");
      openStudio(slug ? [slug] : []);
    },
    [actions, openStudio, toast],
  );
  // Recall cards come from today's likes, else the latest sweep's filed notes.
  const studySlugs = stack.state.likedSlugs.length ? stack.state.likedSlugs : (status?.lastRun?.filed ?? []);
  const studyCards = useStudyCards(mode === "scroll" ? studySlugs : [], stack.notes);
  const onStudy = useCallback(
    (card: StudyCard) => {
      const note = stack.notes.find((n) => n.slug === card.slug);
      if (note) sendSignal(stackPaper({ id: note.arxivId ? `arxiv:${note.arxivId}` : `vault:${note.slug}`, title: note.title, abstract: note.summary, tags: note.tags, url: note.url ?? "", origin: "sweep" }), "open", 0);
    },
    [stack.notes],
  );
  const scrollFeedback = useCallback(async (p: ShelfPaperX, a: "like" | "dislike") => void (await actions.feedback(p, a)), [actions]);

  const finish = (isScreen: boolean) => (
    <FinishCard progress={stack.progress} likedToday={stack.state.likedTodayIds.length} onTalk={actions.talkStack} onDeeper={() => setDeeper(true)} isScreen={isScreen} />
  );
  const funnel = res.data?.funnel;

  return (
    <section className={styles.view} aria-labelledby="explore-heading">
      <header className={styles.head}>
        <h1 id="explore-heading" className="display display-section">Explore</h1>
        <span className={styles.count}>{isDeeper ? `${papers.length} papers ranked for you` : "Today's stack, then you're done"}</span>
      </header>

      <StackBar progress={stack.progress} vaultCount={status ? status.vaultCount : null} linkCount={stack.notes.length || status?.vaultCount === 0 ? stack.linkCount : null} pulseKey={actions.pulseKey} tuned={actions.tuned} isDeeper={isDeeper} />

      {/* Always rendered: the stack comes from localStorage, so the view toggle must not wait for the ranked feed. */}
      <ExploreToolbar
        shelf={shelf}
        onShelf={setShelf}
        mode={mode}
        onMode={setMode}
        isDeeper={isDeeper}
        taste={forYou.data ? topTaste(forYou.data) : []}
        sources={res.data?.sources ?? forYou.data?.sources ?? {}}
      />

      <ExploreSearch cols={cols} register={registerCard} onOpen={openPaper} />

      {res.error && !res.data && (
        <div className={styles.errorRow}>
          <p className="error-line">Could not load the feed: {res.error}</p>
          <button type="button" className="btn btn-sm" onClick={res.reload}>Retry</button>
        </div>
      )}

      {mode === "scroll" &&
        (isDeeper ? (
          <InfiniteFeed onFeedback={scrollFeedback} studyCards={studyCards} onStudy={onStudy} />
        ) : stack.isReady ? (
          <ScrollFeed items={stackPapers.map((p) => ({ ...p, slot: "for-you" as const }))} onFeedback={scrollFeedback} onSeen={markSeen} footer={finish(true)} studyCards={studyCards} onStudy={onStudy} />
        ) : (
          <GridSkeleton cols={1} />
        ))}

      {mode === "grid" && !isDeeper && (stack.isReady ? <PaperGrid papers={stackPapers} cols={cols} register={registerCard} onOpen={openPaper} onSeen={markSeen} reviewedIds={stack.state.reviewedIds} /> : <GridSkeleton cols={cols} />)}
      {mode === "grid" && !isDeeper && stack.isReady && finish(false)}

      {mode === "grid" && isDeeper && res.isLoading && !res.data && <GridSkeleton cols={cols} />}
      {mode === "grid" && isDeeper && res.data && papers.length === 0 && <p className="empty">No ranked papers on this shelf yet. Run a watch from Today.</p>}
      {mode === "grid" && isDeeper && funnel && papers.length > 0 && (
        <p className={`mono ${styles.funnel}`} aria-label="Ranking funnel">
          <strong>{funnel.sourced ?? 0}</strong> sourced {"→"} {funnel.firstPass ?? 0} {"→"} <strong>{funnel.ranked ?? 0}</strong> ranked {"→"}{" "}
          <strong>{funnel.shown ?? 0}</strong> shown
        </p>
      )}
      {mode === "grid" && isDeeper && papers.length > 0 && <PaperGrid papers={papers} cols={cols} register={registerCard} onOpen={openPaper} />}

      {selected && (
        <PaperModal paper={selected} notes={stack.notes} onClose={() => setSelected(null)} onFeedback={actions.feedback} onOpenStudio={sendToStudio} onTalk={actions.talkThrough} />
      )}
    </section>
  );
}
