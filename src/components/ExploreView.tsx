"use client";

import { useCallback, useMemo, useState } from "react";
import type { RankedPaper } from "@/lib/types";
import { errorMessage, postJson, useResource } from "./api";
import type { FeedbackResponse } from "./api";
import { useKoda } from "./KodaContext";
import { distribute, useColumnCount, useFlip } from "./exploreLayout";
import { sendSignal, useSkipSignals } from "./exploreSignals";
import type { ExploreResponseX, RankedPaperX } from "./exploreTypes";
import ExploreToolbar from "./ExploreToolbar";
import type { Filter } from "./ExploreToolbar";
import PaperCard from "./PaperCard";
import PaperModal from "./PaperModal";
import type { Aspect } from "./PaperVisual";
import styles from "./Explore.module.css";

const ASPECTS: Aspect[] = ["tall", "square", "wide", "square", "tall", "wide"];
const SKELETON_HEIGHTS = [320, 240, 280, 260, 340, 220];

function applyFilter(data: ExploreResponseX, filter: Filter): RankedPaperX[] {
  if (filter === "trending") return [...data.papers].sort((a, b) => b.upvotes - a.upvotes);
  if (filter === "topics") {
    const top = new Set(topTaste(data).map((t) => t.topic.toLowerCase()));
    return data.papers.filter((p) => p.tags.some((t) => top.has(t.toLowerCase())));
  }
  return data.papers;
}

function topTaste(data: ExploreResponseX) {
  return [...data.taste].sort((a, b) => b.weight - a.weight).slice(0, 3);
}

export default function ExploreView() {
  const { toast, openStudio } = useKoda();
  const res = useResource<ExploreResponseX>("/api/explore");
  const { setData } = res;
  const [filter, setFilter] = useState<Filter>("foryou");
  const [selected, setSelected] = useState<RankedPaperX | null>(null);
  const cols = useColumnCount();
  const { register, capture } = useFlip(res.data);

  const papers = useMemo(() => (res.data ? applyFilter(res.data, filter) : []), [res.data, filter]);
  const indexed = useMemo(() => papers.map((paper, i) => ({ paper, aspect: ASPECTS[i % ASPECTS.length] })), [papers]);
  const columns = distribute(indexed, cols);
  const funnel = res.data?.funnel;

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

  const sendFeedback = useCallback(
    async (paper: RankedPaper, action: "like" | "dislike"): Promise<string | undefined> => {
      try {
        const r = await postJson<FeedbackResponse>("/api/explore/feedback", { paper, action });
        setSelected(null);
        capture();
        setData(r.explore);
        if (r.filed) toast(`Filed to vault → [[${r.filed}]]`);
        else toast(action === "like" ? "Taste updated." : "Noted. Fewer papers like this.");
        return r.filed;
      } catch (e: unknown) {
        toast(`Feedback failed: ${errorMessage(e)}`);
        return undefined;
      }
    },
    [capture, setData, toast],
  );

  const sendToStudio = useCallback(
    async (paper: RankedPaper) => {
      const slug = await sendFeedback(paper, "like");
      if (slug) {
        openStudio([slug]);
      } else {
        toast("Opening Studio without a scoped source.");
        openStudio([]);
      }
    },
    [openStudio, sendFeedback, toast],
  );

  const closeModal = useCallback(() => setSelected(null), []);

  return (
    <section className={styles.view} aria-labelledby="explore-heading">
      <header className={styles.head}>
        <h1 id="explore-heading" className="display display-section">
          Explore
        </h1>
        {res.data && <span className={styles.count}>{res.data.papers.length} papers ranked for you</span>}
      </header>

      {res.data && (
        <ExploreToolbar filter={filter} onFilter={setFilter} taste={topTaste(res.data)} sources={res.data.sources} />
      )}

      {res.isLoading && !res.data && (
        <div className={styles.grid} aria-busy="true" aria-label="Loading papers">
          {distribute(SKELETON_HEIGHTS, cols).map((col, c) => (
            <div key={c} className={styles.column}>
              {col.map((h, i) => (
                <div key={i} className="skeleton" style={{ height: h }} />
              ))}
            </div>
          ))}
        </div>
      )}

      {res.error && !res.data && (
        <div className={styles.errorRow}>
          <p className="error-line">Could not load the feed: {res.error}</p>
          <button type="button" className="btn btn-sm" onClick={res.reload}>
            Retry
          </button>
        </div>
      )}

      {res.data && papers.length === 0 && (
        <p className="empty">
          {filter === "topics" ? "No papers match your top topics yet." : "No ranked papers yet. Run a watch from Today."}
        </p>
      )}

      {funnel && papers.length > 0 && (
        <p className={`mono ${styles.funnel}`} aria-label="Ranking funnel">
          <strong>{funnel.sourced ?? 0}</strong> sourced {"→"} {funnel.firstPass ?? 0} {"→"}{" "}
          <strong>{funnel.ranked ?? 0}</strong> ranked {"→"} <strong>{funnel.shown ?? 0}</strong> shown
        </p>
      )}

      {papers.length > 0 && (
        <div className={styles.grid}>
          {columns.map((col, c) => (
            <div key={c} className={styles.column}>
              {col.map(({ paper, aspect }) => (
                <PaperCard key={paper.id} paper={paper} aspect={aspect} onOpen={openPaper} register={registerCard} />
              ))}
            </div>
          ))}
        </div>
      )}

      {selected && (
        <PaperModal paper={selected} onClose={closeModal} onFeedback={sendFeedback} onOpenStudio={sendToStudio} />
      )}
    </section>
  );
}
