"use client";

import { useMemo, useState } from "react";
import { errorMessage, useResource } from "../api";
import type { VaultIndex } from "../api";
import StoriesRow from "../feed/StoriesRow";
import Icon from "../Icon";
import { useKoda } from "../KodaContext";
import DailyBrief from "./DailyBrief";
import { compileFeatured } from "./derive";
import type { WikiConcept } from "./derive";
import FeaturedRow from "./FeaturedRow";
import NotebookCard from "./NotebookCard";
import TodayStrip from "./TodayStrip";
import StudyPackBox from "../StudyPackBox";
import MasteryLine from "./MasteryLine";
import { useNotebooks } from "./useNotebooks";
import styles from "./Home.module.css";

type Layout = "grid" | "list";

interface HomeViewProps {
  /** "all" shows the compiled row and every notebook; "mine" only the notebooks you made. */
  mode: "all" | "mine";
}

export default function HomeView({ mode }: HomeViewProps) {
  const { status, openNotebook, toast } = useKoda();
  const vault = useResource<VaultIndex>("/api/vault");
  const wiki = useResource<{ concepts: WikiConcept[] }>("/api/wiki");
  const book = useNotebooks();
  const [query, setQuery] = useState("");
  const [layout, setLayout] = useState<Layout>("grid");
  const [isCreating, setCreating] = useState(false);

  const notes = useMemo(() => vault.data?.notes ?? [], [vault.data]);
  const featured = useMemo(
    () => compileFeatured(notes, status?.lastRun?.filed ?? [], wiki.data?.concepts ?? null),
    [notes, status?.lastRun?.filed, wiki.data],
  );
  const q = query.trim().toLowerCase();
  const shown = book.notebooks.filter((n) => !q || `${n.title} ${n.watchTopic ?? ""}`.toLowerCase().includes(q));

  const createNotebook = async () => {
    setCreating(true);
    try {
      const nb = await book.create({ title: "Untitled notebook" });
      openNotebook(nb);
    } catch (e: unknown) {
      toast(`Could not create notebook: ${errorMessage(e)}`, "danger");
    } finally {
      setCreating(false);
    }
  };

  return (
    <section className={styles.home} aria-labelledby="home-heading">
      <StudyPackBox />
      {mode === "all" && <StoriesRow notebooks={book.notebooks} notes={notes} />}
      <TodayStrip deadlines={vault.data?.deadlines ?? []} />
      <MasteryLine />
      {mode === "all" && <DailyBrief />}
      <div className={styles.toolbar}>
        <h1 id="home-heading" className="display display-section">
          {mode === "all" ? "Notebooks" : "My notebooks"}
        </h1>
        <div className={styles.tools}>
          <label className={styles.search}>
            <Icon name="search" size={15} />
            <span className="sr-only">Search notebooks</span>
            <input type="search" placeholder="Search notebooks" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <div className={styles.segment} role="group" aria-label="Layout">
            <button type="button" aria-pressed={layout === "grid"} onClick={() => setLayout("grid")} aria-label="Grid view">
              <Icon name="cube" size={15} />
            </button>
            <button type="button" aria-pressed={layout === "list"} onClick={() => setLayout("list")} aria-label="List view">
              <Icon name="list" size={15} />
            </button>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => void createNotebook()} disabled={isCreating}>
            {isCreating ? <span className="spinner" aria-hidden="true" /> : <Icon name="plus" size={15} />}
            New notebook
          </button>
        </div>
      </div>

      {mode === "all" && featured.length > 0 && (
        <FeaturedRow items={featured} onOpen={(c) => openNotebook({ title: c.title, emoji: "✦", slugs: c.slugs })} />
      )}

      <div className={styles.sectionHead}>
        <h2 className={styles.sectionTitle}>Recent notebooks</h2>
        <span className="mono muted">{book.notebooks.length}</span>
      </div>
      {book.error && <p className="error-line">{book.error}</p>}
      {book.isLoading && <div className={styles.grid}>{[0, 1, 2].map((i) => <div key={i} className={`skeleton ${styles.skeleton}`} />)}</div>}
      {!book.isLoading && shown.length === 0 && (
        <p className="empty">{q ? "No notebook matches that search." : "No notebooks yet. Start one, or open a notebook KODA compiled."}</p>
      )}
      <ul className={layout === "grid" ? styles.grid : styles.list}>
        {shown.map((nb) => (
          <li key={nb.id}>
            <NotebookCard notebook={nb} layout={layout} schedules={status?.schedules ?? []} onOpen={() => openNotebook(nb)} book={book} />
          </li>
        ))}
      </ul>
    </section>
  );
}
