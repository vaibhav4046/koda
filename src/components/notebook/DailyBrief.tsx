"use client";

import { useState } from "react";
import type { DailyAudio } from "@/lib/dailyAudio";
import { errorMessage, postJson, useResource } from "../api";
import Icon from "../Icon";
import { useKoda } from "../KodaContext";
import PodcastPlayer from "../PodcastPlayer";
import styles from "./Home.module.css";

/** "Listen to today's brief": the morning sweep's Brief-mode script over Daily Curiosity. Audio is synthesized only on play. */
export default function DailyBrief() {
  const { toast, killed } = useKoda();
  const res = useResource<{ audio: DailyAudio | null }>("/api/daily");
  const [isPlaying, setPlaying] = useState(false);
  const [isMaking, setMaking] = useState(false);
  const audio = res.data?.audio;

  const make = async () => {
    setMaking(true);
    try {
      const r = await postJson<{ audio: DailyAudio | null }>("/api/daily", {});
      if (!r.audio) toast("Daily Curiosity has no papers yet. Like a paper in Discover or run a sweep.");
      res.setData(r);
    } catch (e: unknown) {
      toast(`Could not make today's brief: ${errorMessage(e)}`, "danger");
    } finally {
      setMaking(false);
    }
  };

  if (res.isLoading) return null;
  if (!audio?.result.script?.length) {
    return (
      <div className={styles.daily}>
        <span className={styles.dailyIcon} aria-hidden="true">☀️</span>
        <p className={styles.dailyText}>No audio brief yet. The morning sweep makes one from Daily Curiosity.</p>
        <button type="button" className="btn btn-sm" onClick={() => void make()} disabled={isMaking || killed}>
          {isMaking ? <span className="spinner" aria-hidden="true" /> : <Icon name="wave" size={14} />} Make it now
        </button>
      </div>
    );
  }

  const label = `Listen to today's brief · ${audio.slugs.length} paper${audio.slugs.length === 1 ? "" : "s"} · ~${audio.minutes} min`;
  return (
    <section className={`${styles.daily} ${isPlaying ? styles.dailyOpen : ""}`} aria-label="Today's audio brief">
      {!isPlaying ? (
        <>
          <button type="button" className={styles.dailyPlay} onClick={() => setPlaying(true)} aria-label={label}>
            <Icon name="play" size={26} />
          </button>
          <p className={styles.dailyText}>
            <strong>{label}</strong>
            <span>Two hosts on Daily Curiosity&apos;s newest papers. Tap Ask to interrupt with a question.</span>
          </p>
        </>
      ) : (
        <div className={`panel ${styles.dailyPlayer}`}>
          <PodcastPlayer script={audio.result.script} slugs={audio.slugs} title="Today's brief" autoPlay isLarge />
        </div>
      )}
    </section>
  );
}
