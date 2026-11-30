"use client";

import { useKoda } from "./KodaContext";

const byHand = (minutes: number): string => (minutes < 60 ? `${minutes} min` : `${Math.round(minutes / 60)} h`);

/** "Screened N papers in S s (≈H h by hand)" from the latest finished run's trace summary. */
export default function TimeSavedLine() {
  const run = useKoda().status?.lastRun;
  if (!run?.screened || run.seconds === undefined || run.estManualMinutes === undefined) return null;
  return (
    <p className="mono muted" title="By-hand estimate assumes about 2 minutes to screen one abstract.">
      Screened {run.screened} papers in {run.seconds} s (≈{byHand(run.estManualMinutes)} by hand)
    </p>
  );
}
